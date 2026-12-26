export interface FaqInputItem {
  question?: string;
  answer?: string;
  q?: string;
  a?: string;
}

export interface NormalizedFaqItem {
  question: string;
  answer: string;
}

export interface FaqParseIssue {
  code:
    | "LEADING_ORPHAN_CONTENT"
    | "EMPTY_QUESTION"
    | "MISSING_ANSWER"
    | "NO_HEADINGS_FOUND";
  message: string;
  faqIndex?: number;
}

export interface ParsedFaqHtmlResult {
  faqs: NormalizedFaqItem[];
  issues: FaqParseIssue[];
  isValid: boolean;
  isEmptyDocument: boolean;
}

interface TextAstNode {
  type: "text";
  text: string;
}

interface ElementAstNode {
  type: "element";
  tag: string;
  attrsRaw: string;
  selfClosing: boolean;
  children: AstNode[];
}

type AstNode = TextAstNode | ElementAstNode;

const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

const BLOCK_TAGS = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "dd",
  "details",
  "dialog",
  "div",
  "dl",
  "dt",
  "fieldset",
  "figcaption",
  "figure",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hgroup",
  "hr",
  "li",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "table",
  "ul",
]);

const WRAPPER_CONTAINER_TAGS = new Set([
  "html",
  "body",
  "section",
  "article",
  "main",
]);

const INLINE_WRAPPER_TAGS = new Set(["b", "strong", "span", "font", "em", "i", "u"]);

const NAMED_ENTITIES: Record<string, string> = {
  nbsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  bull: "•",
  hellip: "…",
};

// Explicit FAQ label prefixes: Q1., Q1:, Q:, Question:, Question 1., etc.
const EXPLICIT_Q_PREFIX_RE = /^(?:Q\d*\s*[.:)-]|Question(?:\s*\d+)?\s*[.:)-])\s+(.+)$/i;
// Explicit answer label prefixes: A:, A1:, Ans:, Answer:
const EXPLICIT_A_PREFIX_RE = /^(?:A\d*|Ans(?:wer)?)\s*[.:)-]\s*/i;
// Numbered question line ending with question mark: 1. What is...? or 2) Why is...?
const NUMBERED_QUESTION_MARK_RE = /^\d+\s*[.)]\s+(.+[?？])\s*$/;
// Numbered line (even without ?), used only when element itself is standalone bold heading
const NUMBERED_ANY_RE = /^\d+\s*[.)]\s+(.+)$/;
// Markdown heading line: ### What is...?
const MARKDOWN_HEADING_RE = /^#{1,6}\s+(.+)$/;

export function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function decodeHtmlEntities(value: string): string {
  return String(value).replace(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
    (match, entity: string) => {
      const lower = entity.toLowerCase();
      if (lower.startsWith("#x")) {
        const codePoint = Number.parseInt(lower.slice(2), 16);
        return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : match;
      }
      if (lower.startsWith("#")) {
        const codePoint = Number.parseInt(lower.slice(1), 10);
        return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : match;
      }
      return NAMED_ENTITIES[lower] ?? match;
    }
  );
}

export function hasHtmlTags(value: string): boolean {
  return typeof value === "string" && /<\/?[a-z][\s\S]*?>/i.test(value);
}

function findTagEnd(html: string, startIndex: number): number {
  let quote: '"' | "'" | null = null;
  for (let i = startIndex + 1; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ">") {
      return i;
    }
  }
  return -1;
}

function parseHtmlFragmentToAst(rawHtml: string): AstNode[] {
  const html = String(rawHtml || "");
  const root: ElementAstNode = {
    type: "element",
    tag: "#root",
    attrsRaw: "",
    selfClosing: false,
    children: [],
  };
  const stack: ElementAstNode[] = [root];

  const appendNode = (node: AstNode) => {
    stack[stack.length - 1].children.push(node);
  };

  const closeTagOnStack = (targetTag: string) => {
    for (let i = stack.length - 1; i >= 1; i--) {
      if (stack[i].tag === targetTag) {
        stack.length = i;
        return true;
      }
    }
    return false;
  };

  let cursor = 0;
  while (cursor < html.length) {
    const ltIndex = html.indexOf("<", cursor);
    if (ltIndex === -1) {
      const trailing = html.slice(cursor);
      if (trailing) appendNode({ type: "text", text: trailing });
      break;
    }

    if (ltIndex > cursor) {
      appendNode({ type: "text", text: html.slice(cursor, ltIndex) });
    }

    // HTML comment
    if (html.startsWith("<!--", ltIndex)) {
      const commentEnd = html.indexOf("-->", ltIndex + 4);
      cursor = commentEnd === -1 ? html.length : commentEnd + 3;
      continue;
    }

    // DOCTYPE or processing instruction
    if (html.startsWith("<!", ltIndex) || html.startsWith("<?", ltIndex)) {
      const tagEnd = findTagEnd(html, ltIndex);
      cursor = tagEnd === -1 ? html.length : tagEnd + 1;
      continue;
    }

    const tagEnd = findTagEnd(html, ltIndex);
    if (tagEnd === -1) {
      appendNode({ type: "text", text: html.slice(ltIndex) });
      break;
    }

    const inside = html.slice(ltIndex + 1, tagEnd).trim();
    cursor = tagEnd + 1;

    if (!inside) {
      appendNode({ type: "text", text: "<>" });
      continue;
    }

    // Closing tag
    if (inside.startsWith("/")) {
      const closeNameMatch = inside.slice(1).trim().match(/^([a-z][a-z0-9:-]*)/i);
      if (closeNameMatch) {
        closeTagOnStack(closeNameMatch[1].toLowerCase());
      }
      continue;
    }

    const openMatch = inside.match(/^([a-z][a-z0-9:-]*)([\s\S]*)$/i);
    if (!openMatch) {
      appendNode({ type: "text", text: `<${inside}>` });
      continue;
    }

    const tagName = openMatch[1].toLowerCase();
    let attrsRaw = openMatch[2] || "";
    const explicitSelfClosing = attrsRaw.trimEnd().endsWith("/");
    if (explicitSelfClosing) {
      attrsRaw = attrsRaw.trimEnd().slice(0, -1);
    }

    // Skip raw script/style/title blocks completely for safety
    if (tagName === "script" || tagName === "style" || tagName === "title") {
      if (!explicitSelfClosing) {
        const closeRe = new RegExp(`</${tagName}\\s*>`, "i");
        const rest = html.slice(cursor);
        const match = closeRe.exec(rest);
        cursor = match ? cursor + match.index + match[0].length : html.length;
      }
      continue;
    }

    // HTML5 implicit closing rules for paragraphs and list items
    const currentTop = stack[stack.length - 1].tag;
    if (currentTop === "p" && BLOCK_TAGS.has(tagName)) {
      stack.pop();
    } else if (tagName === "li" && currentTop === "li") {
      stack.pop();
    }

    const element: ElementAstNode = {
      type: "element",
      tag: tagName,
      attrsRaw: attrsRaw.trim(),
      selfClosing: VOID_TAGS.has(tagName) || explicitSelfClosing,
      children: [],
    };
    appendNode(element);

    if (!element.selfClosing) {
      stack.push(element);
    }
  }

  return root.children;
}

function serializeAstNode(node: AstNode): string {
  if (node.type === "text") {
    return node.text;
  }
  const attrs = node.attrsRaw ? ` ${node.attrsRaw}` : "";
  if (VOID_TAGS.has(node.tag)) {
    return `<${node.tag}${attrs}>`;
  }
  const inner = node.children.map(serializeAstNode).join("");
  if (node.selfClosing && !inner) {
    return `<${node.tag}${attrs} />`;
  }
  return `<${node.tag}${attrs}>${inner}</${node.tag}>`;
}

function serializeAstNodes(nodes: AstNode[]): string {
  return nodes.map(serializeAstNode).join("");
}

function extractRawTextFromAst(node: AstNode): string {
  if (node.type === "text") {
    return decodeHtmlEntities(node.text);
  }
  if (node.tag === "br" || node.tag === "hr") {
    return " ";
  }
  const inner = node.children.map(extractRawTextFromAst).join("");
  if (BLOCK_TAGS.has(node.tag)) {
    return ` ${inner} `;
  }
  return inner;
}

function extractNodePlainText(node: AstNode): string {
  return extractRawTextFromAst(node).replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}

export function stripHtmlToText(rawHtml: string): string {
  if (typeof rawHtml !== "string" || !rawHtml.trim()) return "";
  const ast = parseHtmlFragmentToAst(rawHtml);
  return ast
    .map(extractRawTextFromAst)
    .join("")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsH2(node: AstNode): boolean {
  if (node.type === "text") return false;
  if (node.tag === "h2") return true;
  return node.children.some(containsH2);
}

function containsBlockElement(nodes: AstNode[]): boolean {
  return nodes.some(
    (child) =>
      child.type === "element" &&
      (BLOCK_TAGS.has(child.tag) || containsBlockElement(child.children))
  );
}

function isSpacerNode(node: AstNode): boolean {
  if (node.type === "text") {
    return decodeHtmlEntities(node.text).replace(/\u00a0/g, " ").trim().length === 0;
  }
  if (node.tag === "br") return true;
  if (node.tag === "p" || node.tag === "div" || node.tag === "span") {
    return extractNodePlainText(node).length === 0 && !containsNestedSemanticMedia(node);
  }
  return false;
}

function containsNestedSemanticMedia(node: ElementAstNode): boolean {
  return node.children.some(
    (child) =>
      child.type === "element" &&
      (child.tag === "img" || child.tag === "hr" || containsNestedSemanticMedia(child))
  );
}

function flattenTopLevelContainers(nodes: AstNode[]): AstNode[] {
  const result: AstNode[] = [];
  for (const node of nodes) {
    if (node.type === "element") {
      const isWrapperElement =
        WRAPPER_CONTAINER_TAGS.has(node.tag) ||
        (node.tag === "div" && containsH2(node)) ||
        (node.tag === "div" && containsBlockElement(node.children)) ||
        (INLINE_WRAPPER_TAGS.has(node.tag) && containsBlockElement(node.children));

      if (isWrapperElement) {
        result.push(...flattenTopLevelContainers(node.children));
        continue;
      }
    }
    result.push(node);
  }
  return result;
}

function isStandaloneBoldElement(node: ElementAstNode): boolean {
  if (node.tag !== "p" && node.tag !== "div") return false;
  const nonEmptyChildren = node.children.filter((child) => !isSpacerNode(child));
  if (nonEmptyChildren.length !== 1) return false;
  const only = nonEmptyChildren[0];
  return only.type === "element" && (only.tag === "strong" || only.tag === "b");
}

function stripQuestionPrefix(rawText: string, allowNumberedStrip: boolean): string {
  const text = rawText.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  const explicitMatch = text.match(EXPLICIT_Q_PREFIX_RE);
  if (explicitMatch) {
    return explicitMatch[1].trim();
  }
  const mdMatch = text.match(MARKDOWN_HEADING_RE);
  if (mdMatch) {
    const inner = mdMatch[1].trim();
    return stripQuestionPrefix(inner, allowNumberedStrip);
  }
  if (allowNumberedStrip) {
    const numberedMatch = text.match(NUMBERED_ANY_RE);
    if (numberedMatch) {
      return numberedMatch[1].trim();
    }
  }
  return text;
}

function isLikelyAutoQuestionCandidate(
  text: string,
  options: { isStandaloneBold: boolean; isHeading3Or1: boolean; allowNonH2Questions: boolean }
): { matched: boolean; extractedQuestion: string } {
  const trimmed = text.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  if (!trimmed) return { matched: false, extractedQuestion: "" };

  // 1. Explicit Q1., Q1:, Q:, Question:, Question 1. — ALWAYS recognized regardless of bold/heading
  const explicitMatch = trimmed.match(EXPLICIT_Q_PREFIX_RE);
  if (explicitMatch) {
    return { matched: true, extractedQuestion: explicitMatch[1].trim() };
  }

  // 2. Markdown heading lines (# / ## / ###)
  const mdMatch = trimmed.match(MARKDOWN_HEADING_RE);
  if (mdMatch) {
    return {
      matched: true,
      extractedQuestion: stripQuestionPrefix(mdMatch[1], true),
    };
  }

  // 3. Numbered question ending with question mark (1. What is Surya Puja?)
  const numberedQMatch = trimmed.match(NUMBERED_QUESTION_MARK_RE);
  if (numberedQMatch) {
    return { matched: true, extractedQuestion: numberedQMatch[1].trim() };
  }

  // 4. H1/H3 or standalone bold numbered heading when document has no explicit <h2> structure
  if (options.allowNonH2Questions) {
    if (options.isHeading3Or1) {
      return {
        matched: true,
        extractedQuestion: stripQuestionPrefix(trimmed, true),
      };
    }
    if (options.isStandaloneBold) {
      const numberedBoldMatch = trimmed.match(NUMBERED_ANY_RE);
      if (numberedBoldMatch) {
        return { matched: true, extractedQuestion: numberedBoldMatch[1].trim() };
      }
    }
  }

  return { matched: false, extractedQuestion: "" };
}

function splitNodesAtBrIfBulkLines(nodes: AstNode[], splitQuestionMarkBr = false): AstNode[] {
  const expanded: AstNode[] = [];

  for (const node of nodes) {
    // Handle multi-line plain text nodes (e.g. from HTML textarea / pasted raw text)
    if (node.type === "text") {
      const raw = node.text;
      if (!raw.trim()) {
        expanded.push(node);
        continue;
      }
      if (raw.includes("\n")) {
        const lines = raw.split(/\r?\n/);
        const hasQuestionLine = lines.some((line) => {
          const t = line.trim();
          return (
            EXPLICIT_Q_PREFIX_RE.test(t) ||
            NUMBERED_QUESTION_MARK_RE.test(t) ||
            MARKDOWN_HEADING_RE.test(t)
          );
        });
        if (hasQuestionLine) {
          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;
            expanded.push({
              type: "element",
              tag: "p",
              attrsRaw: "",
              selfClosing: false,
              children: [{ type: "text", text: trimmedLine }],
            });
          }
          continue;
        }
      }
      expanded.push(node);
      continue;
    }

    // Handle <p> or <div> containing <br> where a line inside matches Q1. / 1. ...? / A:
    if ((node.tag === "p" || node.tag === "div") && node.children.some((c) => c.type === "element" && c.tag === "br")) {
      const segments: AstNode[][] = [[]];
      for (const child of node.children) {
        if (child.type === "element" && child.tag === "br") {
          segments.push([]);
        } else {
          segments[segments.length - 1].push(child);
        }
      }

      const segmentTexts = segments.map((seg) =>
        seg.map(extractRawTextFromAst).join("").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim()
      );

      const hasQuestionOrAnswerSegment =
        segmentTexts.some(
          (t) =>
            EXPLICIT_Q_PREFIX_RE.test(t) ||
            NUMBERED_QUESTION_MARK_RE.test(t) ||
            MARKDOWN_HEADING_RE.test(t) ||
            EXPLICIT_A_PREFIX_RE.test(t)
        ) || (splitQuestionMarkBr && segmentTexts.length >= 2 && /[?？]$/.test(segmentTexts[0]));

      if (hasQuestionOrAnswerSegment && segments.length > 1) {
        for (const seg of segments) {
          const nonEmpty = seg.some((n) => !isSpacerNode(n));
          if (!nonEmpty) continue;
          expanded.push({
            type: "element",
            tag: "p",
            attrsRaw: "",
            selfClosing: false,
            children: seg,
          });
        }
        continue;
      }
    }

    expanded.push(node);
  }

  return expanded;
}

function stripLeadingAnswerPrefixFromAst(nodes: AstNode[]): AstNode[] {
  if (nodes.length === 0) return nodes;
  const clone = structuredCloneSafe(nodes);

  const stripFromFirstText = (targetNodes: AstNode[]): boolean => {
    for (let i = 0; i < targetNodes.length; i++) {
      const n = targetNodes[i];
      if (n.type === "text") {
        const decoded = decodeHtmlEntities(n.text);
        if (!decoded.trim()) continue;
        if (EXPLICIT_A_PREFIX_RE.test(decoded.trimStart())) {
          n.text = decoded.trimStart().replace(EXPLICIT_A_PREFIX_RE, "");
          return true;
        }
        return false;
      }
      if (n.tag === "br") continue;
      if (n.children.length > 0) {
        const didStrip = stripFromFirstText(n.children);
        if (didStrip) {
          // If an inline label wrapper like <strong>Answer:</strong> became empty, drop it
          if (
            INLINE_WRAPPER_TAGS.has(n.tag) &&
            extractNodePlainText(n).length === 0
          ) {
            targetNodes.splice(i, 1);
          }
          return true;
        }
        return false;
      }
    }
    return false;
  };

  if (clone[0].type === "element" && (clone[0].tag === "p" || clone[0].tag === "div")) {
    stripFromFirstText(clone[0].children);
  } else {
    stripFromFirstText(clone);
  }

  return clone.filter((n) => !isSpacerNode(n));
}

function structuredCloneSafe<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function normalizeAnswerNodes(nodes: AstNode[]): AstNode[] {
  // Trim leading and trailing spacer nodes first
  let start = 0;
  let end = nodes.length - 1;
  while (start <= end && isSpacerNode(nodes[start])) start++;
  while (end >= start && isSpacerNode(nodes[end])) end--;

  const trimmed = nodes.slice(start, end + 1);
  if (trimmed.length === 0) return [];

  const normalized: AstNode[] = [];
  let inlineBuffer: AstNode[] = [];

  const flushInlineBuffer = () => {
    const hasMeaningfulInline = inlineBuffer.some((n) => !isSpacerNode(n));
    if (hasMeaningfulInline) {
      normalized.push({
        type: "element",
        tag: "p",
        attrsRaw: "",
        selfClosing: false,
        children: inlineBuffer,
      });
    }
    inlineBuffer = [];
  };

  for (const node of trimmed) {
    if (node.type === "text") {
      inlineBuffer.push(node);
      continue;
    }

    if (node.tag === "div" && !containsBlockElement(node.children)) {
      flushInlineBuffer();
      if (!isSpacerNode(node)) {
        normalized.push({
          type: "element",
          tag: "p",
          attrsRaw: "",
          selfClosing: false,
          children: node.children,
        });
      }
      continue;
    }

    if (BLOCK_TAGS.has(node.tag)) {
      flushInlineBuffer();
      normalized.push(node);
    } else {
      inlineBuffer.push(node);
    }
  }

  flushInlineBuffer();
  return stripLeadingAnswerPrefixFromAst(normalized);
}

function normalizeAnswerForCombinedEditor(rawAnswer: string): string {
  const trimmed = String(rawAnswer || "").trim();
  if (!trimmed) {
    return "<p><br></p>";
  }

  if (!hasHtmlTags(trimmed)) {
    const paragraphs = trimmed
      .split(/\r?\n\s*\r?\n/)
      .map((para) => para.trim())
      .filter(Boolean);

    if (paragraphs.length === 0) {
      return "<p><br></p>";
    }

    return paragraphs
      .map((para) => `<p>${escapeHtml(para).replace(/\r?\n/g, "<br>")}</p>`)
      .join("\n");
  }

  // Reserve <h2> strictly for FAQ Questions by demoting answer <h1>/<h2> to <h3>
  const demoted = trimmed
    .replace(/<(h[12])(\b[^>]*)?>/gi, "<h3$2>")
    .replace(/<\/h[12]>/gi, "</h3>");

  const ast = parseHtmlFragmentToAst(demoted);
  const normalizedNodes = normalizeAnswerNodes(ast);
  const serialized = serializeAstNodes(normalizedNodes).trim();
  return serialized || "<p><br></p>";
}

function sanitizePastedAstNodes(nodes: AstNode[]): AstNode[] {
  const cleanAttrsForElement = (tag: string, attrsRaw: string): { attrsRaw: string; wrapTags: string[] } => {
    const wrapTags: string[] = [];
    if (tag === "span" && attrsRaw) {
      if (/font-weight\s*:\s*(?:bold|[6-9]\d{2})/i.test(attrsRaw)) wrapTags.push("strong");
      if (/font-style\s*:\s*italic/i.test(attrsRaw)) wrapTags.push("em");
      if (/text-decoration[^;]*underline/i.test(attrsRaw)) wrapTags.push("u");
    }

    if (tag === "a" && attrsRaw) {
      const hrefMatch = attrsRaw.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawHref = (hrefMatch?.[1] || hrefMatch?.[2] || hrefMatch?.[3] || "").trim();
      if (rawHref && /^(https?:|mailto:|tel:|\/|#)/i.test(rawHref)) {
        const targetBlank = /\btarget\s*=\s*["']?_blank/i.test(attrsRaw);
        return {
          attrsRaw: targetBlank
            ? `href="${escapeHtml(rawHref)}" target="_blank" rel="noopener noreferrer"`
            : `href="${escapeHtml(rawHref)}"`,
          wrapTags,
        };
      }
      return { attrsRaw: "", wrapTags };
    }

    return { attrsRaw: "", wrapTags };
  };

  const transformNode = (node: AstNode): AstNode[] => {
    if (node.type === "text") {
      return [node];
    }

    const cleanedChildren = node.children.flatMap(transformNode);

    // Strip pure noise wrapper tags while keeping their children
    if (node.tag === "meta" || node.tag === "link") {
      return [];
    }

    if (node.tag === "b" && /font-weight\s*:\s*normal/i.test(node.attrsRaw)) {
      return cleanedChildren;
    }

    const { attrsRaw, wrapTags } = cleanAttrsForElement(node.tag, node.attrsRaw);

    if (node.tag === "span") {
      let current: AstNode[] = cleanedChildren;
      for (let i = wrapTags.length - 1; i >= 0; i--) {
        current = [
          {
            type: "element",
            tag: wrapTags[i],
            attrsRaw: "",
            selfClosing: false,
            children: current,
          },
        ];
      }
      return current;
    }

    if (node.tag === "a" && !attrsRaw) {
      return cleanedChildren;
    }

    return [
      {
        type: "element",
        tag: node.tag,
        attrsRaw,
        selfClosing: node.selfClosing,
        children: cleanedChildren,
      },
    ];
  };

  return nodes.flatMap(transformNode);
}

/**
 * Converts bulk-pasted HTML or plain text (e.g. from ChatGPT, Word, Google Docs)
 * into clean H2 + formatted answer blocks when valid FAQs are detected.
 * Returns null if the pasted snippet does not represent recognizable FAQs (so single-answer text pastes normally).
 */
export function convertBulkPastedContentToFaqHtml(
  pastedHtml: string,
  pastedPlainText: string
): string | null {
  const tryParseSource = (htmlSource: string): string | null => {
    if (!htmlSource.trim()) return null;
    const parsed = parseCombinedHtmlToFaqs(htmlSource);
    if (parsed.isValid && parsed.faqs.length > 0) {
      return faqsToCombinedHtml(parsed.faqs);
    }
    return null;
  };

  if (pastedHtml && pastedHtml.trim()) {
    const rawAst = parseHtmlFragmentToAst(pastedHtml);
    const cleanedAst = sanitizePastedAstNodes(rawAst);
    const cleanedHtml = serializeAstNodes(cleanedAst);
    const fromHtml = tryParseSource(cleanedHtml);
    if (fromHtml) return fromHtml;
  }

  if (pastedPlainText && pastedPlainText.trim()) {
    const plainLines = pastedPlainText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (plainLines.length > 0) {
      const plainAsHtml = plainLines
        .map((line) => `<p>${escapeHtml(line)}</p>`)
        .join("\n");
      const fromPlain = tryParseSource(plainAsHtml);
      if (fromPlain) return fromPlain;
    }
  }

  return null;
}

/**
 * Converts an array of FAQ objects into a single combined HTML document
 * where every question is an <h2> followed directly by its formatted answer.
 */
export function faqsToCombinedHtml(faqs: FaqInputItem[]): string {
  if (!Array.isArray(faqs) || faqs.length === 0) {
    return "";
  }

  const blocks: string[] = [];

  for (const faq of faqs) {
    if (!faq || typeof faq !== "object") continue;
    const question = (faq.question ?? faq.q ?? "").trim();
    const answer = (faq.answer ?? faq.a ?? "").trim();

    if (!question && !answer) continue;

    const headingHtml = `<h2>${escapeHtml(question || "New Question?")}</h2>`;
    const answerHtml = normalizeAnswerForCombinedEditor(answer);
    blocks.push(`${headingHtml}\n${answerHtml}`);
  }

  return blocks.join("\n");
}

/**
 * Generates an appendable HTML snippet for adding a new Question + Answer inside the unified editor.
 */
export function createEmptyFaqHtmlSnippet(hasExistingContent: boolean): string {
  const snippet = "<h2>New Question?</h2>\n<p>Write your answer here...</p>";
  return hasExistingContent ? `\n${snippet}` : snippet;
}

function tryExpandOrderedFaqList(
  olNode: ElementAstNode,
  allowNonH2Questions: boolean
): Array<{ question: string; answerNodes: AstNode[] }> | null {
  const listItems = olNode.children.filter(
    (c): c is ElementAstNode => c.type === "element" && c.tag === "li" && !isSpacerNode(c)
  );
  if (listItems.length === 0) return null;

  const extracted: Array<{ question: string; answerNodes: AstNode[] }> = [];

  for (const li of listItems) {
    const innerFlattened = flattenTopLevelContainers(li.children);
    const innerNodes = splitNodesAtBrIfBulkLines(innerFlattened, true).filter(
      (n) => !isSpacerNode(n)
    );
    if (innerNodes.length < 2) {
      // Single-line <li> like "1. Pure cow ghee" cannot be a standalone Q + A FAQ
      return null;
    }

    const firstNode = innerNodes[0];
    const firstText = extractNodePlainText(firstNode);
    const isStrongHeader =
      firstNode.type === "element" &&
      (firstNode.tag === "strong" ||
        firstNode.tag === "b" ||
        firstNode.tag === "h2" ||
        firstNode.tag === "h3" ||
        isStandaloneBoldElement(firstNode));

    const looksLikeQuestion =
      EXPLICIT_Q_PREFIX_RE.test(firstText) ||
      /[?？]$/.test(firstText) ||
      (allowNonH2Questions && isStrongHeader);

    if (!looksLikeQuestion) {
      return null;
    }

    const cleanQ = stripQuestionPrefix(firstText, true);
    const answerNodes = innerNodes.slice(1);
    const answerText = answerNodes.map(extractNodePlainText).join(" ").trim();
    if (!cleanQ || !answerText) {
      return null;
    }

    extracted.push({ question: cleanQ, answerNodes });
  }

  return extracted.length > 0 ? extracted : null;
}

/**
 * Safely parses a single combined HTML document (including auto-detected pasted Q1./1./Question:/H3 blocks)
 * back into validated `{ question, answer }` FAQ items.
 * Never drops non-empty unparseable content silently.
 */
export function parseCombinedHtmlToFaqs(rawHtml: string): ParsedFaqHtmlResult {
  const ast = parseHtmlFragmentToAst(rawHtml || "");
  const flattened = flattenTopLevelContainers(ast);
  const nodes = splitNodesAtBrIfBulkLines(flattened);

  const totalPlainText = nodes
    .map(extractNodePlainText)
    .join(" ")
    .trim();

  if (!totalPlainText) {
    return {
      faqs: [],
      issues: [],
      isValid: true,
      isEmptyDocument: true,
    };
  }

  const hasH2InDoc = nodes.some((n) => n.type === "element" && n.tag === "h2");
  const allowNonH2Questions = !hasH2InDoc;

  const sections: Array<{ question: string; answerNodes: AstNode[] }> = [];
  let currentSection: { question: string; answerNodes: AstNode[] } | null = null;
  let hasLeadingOrphan = false;

  for (const node of nodes) {
    if (node.type === "element" && node.tag === "h2") {
      if (currentSection) {
        sections.push(currentSection);
      }
      const rawH2Text = extractNodePlainText(node);
      // Preserve plain H2 question text; only strip explicit Q1./Question: if pasted with label
      const cleanQuestion = EXPLICIT_Q_PREFIX_RE.test(rawH2Text)
        ? stripQuestionPrefix(rawH2Text, false)
        : rawH2Text;
      currentSection = { question: cleanQuestion, answerNodes: [] };
      continue;
    }

    // If document starts with a ChatGPT/HTML <ol> where every <li> is a full Q+A block, expand it
    if (
      !currentSection &&
      allowNonH2Questions &&
      node.type === "element" &&
      node.tag === "ol"
    ) {
      const expandedList = tryExpandOrderedFaqList(node, allowNonH2Questions);
      if (expandedList) {
        sections.push(...expandedList);
        continue;
      }
    }

    // Never split genuine HTML lists (<ol> / <ul>) inside an existing answer into new questions
    const isHtmlList =
      node.type === "element" && (node.tag === "ol" || node.tag === "ul");

    if (!isHtmlList && node.type === "element") {
      const text = extractNodePlainText(node);
      const isHeading3Or1 = node.tag === "h3" || node.tag === "h1";
      const isStandaloneBold = isStandaloneBoldElement(node);

      const candidate = isLikelyAutoQuestionCandidate(text, {
        isStandaloneBold,
        isHeading3Or1,
        allowNonH2Questions,
      });

      if (candidate.matched) {
        if (currentSection) {
          sections.push(currentSection);
        }
        currentSection = { question: candidate.extractedQuestion, answerNodes: [] };
        continue;
      }
    }

    if (!currentSection) {
      if (!isSpacerNode(node)) {
        hasLeadingOrphan = true;
      }
    } else {
      currentSection.answerNodes.push(node);
    }
  }

  if (currentSection) {
    sections.push(currentSection);
  }

  const issues: FaqParseIssue[] = [];

  if (sections.length === 0) {
    issues.push({
      code: "NO_HEADINGS_FOUND",
      message:
        "No FAQ questions detected. Format each question as Heading 2 (H2) or start lines with Q1., 1. ...?, or Question: with its answer directly below.",
    });
    return {
      faqs: [],
      issues,
      isValid: false,
      isEmptyDocument: false,
    };
  }

  if (hasLeadingOrphan) {
    issues.push({
      code: "LEADING_ORPHAN_CONTENT",
      message:
        "Content appears before the first question. Format it as Heading 2 (H2) or a question prefix (Q1. / 1. ...?) or move it under a question.",
    });
  }

  const faqs: NormalizedFaqItem[] = sections.map((sec, idx) => {
    const faqNumber = idx + 1;
    const question = sec.question.trim();
    const normalizedAnswer = normalizeAnswerNodes(sec.answerNodes);
    const answer = serializeAstNodes(normalizedAnswer).trim();
    const answerPlainText = stripHtmlToText(answer);

    if (!question) {
      issues.push({
        code: "EMPTY_QUESTION",
        faqIndex: faqNumber,
        message: `FAQ #${faqNumber} has an empty Heading 2 (H2) question.`,
      });
    }

    if (!answerPlainText) {
      issues.push({
        code: "MISSING_ANSWER",
        faqIndex: faqNumber,
        message: question
          ? `Question "${question}" is missing answer content directly below it.`
          : `FAQ #${faqNumber} is missing answer content directly below its heading.`,
      });
    }

    return { question, answer };
  });

  return {
    faqs,
    issues,
    isValid: issues.length === 0 && faqs.length > 0,
    isEmptyDocument: false,
  };
}
