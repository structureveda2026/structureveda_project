import DOMPurify from "dompurify";

const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "h1",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "a",
  "blockquote",
  "div",
  "span",
];

const ALLOWED_ATTR = ["href", "target", "rel", "style"];

const FORBID_TAGS = [
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "form",
  "input",
  "textarea",
  "select",
  "button",
  "svg",
  "math",
];

const FORBID_ATTR = [
  "onclick",
  "ondblclick",
  "onerror",
  "onload",
  "onmouseover",
  "onmouseenter",
  "onmouseleave",
  "onfocus",
  "onblur",
  "onsubmit",
  "onchange",
  "oninput",
  "onkeydown",
  "onkeyup",
];

let hookRegistered = false;
function ensureAnchorHook() {
  if (hookRegistered || typeof DOMPurify?.addHook !== "function") return;
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      const href = (node.getAttribute("href") || "").trim();
      if (href && !/^(https?:|mailto:|tel:|\/|#)/i.test(href)) {
        node.removeAttribute("href");
      }
      if (node.getAttribute("target") === "_blank") {
        node.setAttribute("rel", "noopener noreferrer");
      }
    }
  });
  hookRegistered = true;
}

/**
 * Checks whether a string contains HTML markup tags.
 */
export function hasHtmlTags(value) {
  if (typeof value !== "string") return false;
  return /<\/?[a-z][\s\S]*?>/i.test(value);
}

/**
 * Sanitizes HTML markup using DOMPurify with strict allowlists.
 */
export function sanitizeRichTextHtml(rawHtml) {
  if (typeof rawHtml !== "string" || !rawHtml.trim()) return "";
  ensureAnchorHook();
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    FORBID_TAGS,
    FORBID_ATTR,
    ALLOW_DATA_ATTR: false,
  });
}

/**
 * Extracts readable plain text from HTML (useful for single-line hero summaries).
 */
export function stripHtmlToPlainText(rawHtml) {
  if (typeof rawHtml !== "string" || !rawHtml.trim()) return "";
  if (!hasHtmlTags(rawHtml)) return rawHtml.trim();
  if (typeof DOMParser !== "undefined") {
    const clean = sanitizeRichTextHtml(rawHtml);
    const doc = new DOMParser().parseFromString(clean, "text/html");
    return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
  }
  return rawHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Reusable Rich Text Description Renderer
 * - Renders sanitized HTML from Admin Rich Text Editor (`CompactRichTextEditor`)
 * - Preserves plain-text multi-paragraph descriptions seamlessly
 */
const RitualRichTextDescription = ({ content, className = "" }) => {
  if (typeof content !== "string" || !content.trim()) {
    return null;
  }

  if (!hasHtmlTags(content)) {
    const paragraphs = content
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    return (
      <div className={`veda-rich-text ${className}`}>
        {paragraphs.map((para, idx) => (
          <p key={idx} className="whitespace-pre-line">
            {para}
          </p>
        ))}
      </div>
    );
  }

  const sanitizedHtml = sanitizeRichTextHtml(content);

  return (
    <div
      className={`veda-rich-text ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
};

export default RitualRichTextDescription;
