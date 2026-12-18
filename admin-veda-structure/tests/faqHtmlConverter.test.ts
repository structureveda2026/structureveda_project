import test from "node:test";
import assert from "node:assert/strict";
import {
  faqsToCombinedHtml,
  parseCombinedHtmlToFaqs,
  createEmptyFaqHtmlSnippet,
  stripHtmlToText,
  convertBulkPastedContentToFaqHtml,
} from "../src/utils/faqHtmlConverter.ts";

test("converts canonical { question, answer } and legacy { q, a } FAQs into H2 + answer HTML", () => {
  const html = faqsToCombinedHtml([
    {
      question: "What is Surya Puja?",
      answer: "<p>Surya Puja is a traditional <strong>Vedic worship</strong>.</p>",
    },
    {
      q: "What are the benefits?",
      a: "Vitality and clarity.\n\nPerformed with Sankalp.",
    },
  ]);

  assert.equal(
    html,
    [
      "<h2>What is Surya Puja?</h2>",
      "<p>Surya Puja is a traditional <strong>Vedic worship</strong>.</p>",
      "<h2>What are the benefits?</h2>",
      "<p>Vitality and clarity.</p>",
      "<p>Performed with Sankalp.</p>",
    ].join("\n")
  );
});

test("round-trips rich answer formatting: paragraphs, headings (H3), lists, bold, italic, underline, links", () => {
  const originalFaqs = [
    {
      question: "How is the Puja performed?",
      answer:
        '<h3>Ceremony Flow</h3><p>Includes <strong>Sankalp</strong>, <em>Mantra</em>, and <u>Aarti</u>.</p><ul><li>Step 1</li><li>Step 2</li></ul><ol><li>First</li><li>Second</li></ol><p>See <a href="https://vedastructure.com/puja?a=1&b=2" target="_blank" rel="noopener noreferrer" title="a > b">details</a>.</p>',
    },
    {
      question: "Who performs it?",
      answer: "<p>Experienced Kashi Pandits.</p>",
    },
  ];

  const combined = faqsToCombinedHtml(originalFaqs);
  const parsed = parseCombinedHtmlToFaqs(combined);

  assert.equal(parsed.isValid, true);
  assert.equal(parsed.isEmptyDocument, false);
  assert.deepEqual(parsed.issues, []);
  assert.equal(parsed.faqs.length, 2);
  assert.equal(parsed.faqs[0].question, "How is the Puja performed?");
  assert.equal(parsed.faqs[0].answer, originalFaqs[0].answer);
  assert.equal(parsed.faqs[1].question, "Who performs it?");
  assert.equal(parsed.faqs[1].answer, "<p>Experienced Kashi Pandits.</p>");
});

test("demotes H1/H2 tags inside existing answers to H3 so answers never split into extra FAQs", () => {
  const combined = faqsToCombinedHtml([
    {
      question: "What is included in Samagri?",
      answer: "<h2>Samagri List</h2><ul><li>Ghee</li><li>Flowers</li></ul>",
    },
  ]);

  const parsed = parseCombinedHtmlToFaqs(combined);
  assert.equal(parsed.isValid, true);
  assert.equal(parsed.faqs.length, 1);
  assert.equal(parsed.faqs[0].question, "What is included in Samagri?");
  assert.equal(
    parsed.faqs[0].answer,
    "<h3>Samagri List</h3><ul><li>Ghee</li><li>Flowers</li></ul>"
  );
});

test("normalizes contentEditable divs, spacers, comments, and entities during parsing", () => {
  const editorHtml = [
    "<!--StartFragment-->",
    "<div><h2>Can I attend online?&nbsp;</h2></div>",
    "<div>Yes, live stream is available.</div>",
    "<div><br></div>",
    "<p>Second paragraph<p>Third paragraph",
    "<h2>What about Prasad?</h2>",
    "<div><br></div>",
    "<p>Dispatched within 5 days.</p>",
    "<p><br></p>",
  ].join("");

  const parsed = parseCombinedHtmlToFaqs(editorHtml);
  assert.equal(parsed.isValid, true);
  assert.equal(parsed.faqs.length, 2);
  assert.equal(parsed.faqs[0].question, "Can I attend online?");
  assert.equal(
    parsed.faqs[0].answer,
    "<p>Yes, live stream is available.</p><p>Second paragraph</p><p>Third paragraph</p>"
  );
  assert.equal(parsed.faqs[1].question, "What about Prasad?");
  assert.equal(parsed.faqs[1].answer, "<p>Dispatched within 5 days.</p>");
});

test("supports Add FAQ snippet append and deleting a complete Q&A section", () => {
  const initial = faqsToCombinedHtml([
    { question: "First Question?", answer: "<p>First Answer</p>" },
    { question: "Second Question?", answer: "<p>Second Answer</p>" },
  ]);

  const withAdded = `${initial}${createEmptyFaqHtmlSnippet(true)}`;
  const afterAdd = parseCombinedHtmlToFaqs(withAdded);
  assert.equal(afterAdd.isValid, true);
  assert.equal(afterAdd.faqs.length, 3);
  assert.equal(afterAdd.faqs[2].question, "New Question?");

  // Delete middle FAQ section cleanly
  const afterRemoveSecond = [
    "<h2>First Question?</h2>",
    "<p>First Answer</p>",
    "<h2>New Question?</h2>",
    "<p>Write your answer here...</p>",
  ].join("\n");
  const parsedAfterDelete = parseCombinedHtmlToFaqs(afterRemoveSecond);
  assert.equal(parsedAfterDelete.isValid, true);
  assert.equal(parsedAfterDelete.faqs.length, 2);
  assert.deepEqual(
    parsedAfterDelete.faqs.map((f) => f.question),
    ["First Question?", "New Question?"]
  );
});

test("treats completely empty or blank contentEditable HTML as valid empty document", () => {
  for (const emptyHtml of ["", "   ", "<p><br></p>", "<br>", "<div>&nbsp;</div>"]) {
    const parsed = parseCombinedHtmlToFaqs(emptyHtml);
    assert.equal(parsed.isValid, true);
    assert.equal(parsed.isEmptyDocument, true);
    assert.deepEqual(parsed.faqs, []);
    assert.deepEqual(parsed.issues, []);
  }
});

test("rejects non-empty unparseable content, leading orphan text, empty questions, and missing answers", () => {
  const noHeadings = parseCombinedHtmlToFaqs("<p>Just a paragraph without H2</p>");
  assert.equal(noHeadings.isValid, false);
  assert.equal(noHeadings.issues[0]?.code, "NO_HEADINGS_FOUND");

  const orphanBeforeH2 = parseCombinedHtmlToFaqs(
    "<p>Orphan text</p><h2>Valid Question?</h2><p>Valid Answer</p>"
  );
  assert.equal(orphanBeforeH2.isValid, false);
  assert.equal(orphanBeforeH2.issues[0]?.code, "LEADING_ORPHAN_CONTENT");

  const missingAnswer = parseCombinedHtmlToFaqs(
    "<h2>First Question?</h2><h2>Second Question?</h2><p>Second Answer</p>"
  );
  assert.equal(missingAnswer.isValid, false);
  assert.equal(missingAnswer.issues[0]?.code, "MISSING_ANSWER");

  const emptyQuestion = parseCombinedHtmlToFaqs(
    "<h2><br></h2><p>Orphaned Answer</p>"
  );
  assert.equal(emptyQuestion.isValid, false);
  assert.equal(emptyQuestion.issues[0]?.code, "EMPTY_QUESTION");
});

test("stripHtmlToText decodes entities and normalizes whitespace", () => {
  assert.equal(
    stripHtmlToText("<p>Surya &amp; <strong>Gayatri</strong>&nbsp;Mantra</p>"),
    "Surya & Gayatri Mantra"
  );
});

test("Add FAQ workflow preserves 2 existing FAQs and produces 3 independent FAQ objects without merging", () => {
  const existing = [
    {
      question: "Is physical travel to Kashi required?",
      answer: "<p>No, you can join via live sankalp and video stream.</p>",
    },
    {
      question: "Hi My name is shivam singh?",
      answer: "<p>Original second FAQ answer</p>",
    },
  ];

  const initialCombined = faqsToCombinedHtml(existing);
  assert.equal(parseCombinedHtmlToFaqs(initialCombined).faqs.length, 2);

  // Simulate clicking + Add FAQ
  const afterAddHtml = `${initialCombined}${createEmptyFaqHtmlSnippet(true)}`;
  const afterAddParsed = parseCombinedHtmlToFaqs(afterAddHtml);
  assert.equal(afterAddParsed.isValid, true);
  assert.equal(afterAddParsed.faqs.length, 3);

  // Simulate user editing the newly appended H2 and its answer paragraph
  const editedHtml = afterAddHtml
    .replace("<h2>New Question?</h2>", "<h2>How You are?</h2>")
    .replace(
      "<p>Write your answer here...</p>",
      "<p>shivam singh is the best youtuber in the world</p>"
    );

  const finalParsed = parseCombinedHtmlToFaqs(editedHtml);
  assert.equal(finalParsed.isValid, true);
  assert.deepEqual(finalParsed.faqs, [
    {
      question: "Is physical travel to Kashi required?",
      answer: "<p>No, you can join via live sankalp and video stream.</p>",
    },
    {
      question: "Hi My name is shivam singh?",
      answer: "<p>Original second FAQ answer</p>",
    },
    {
      question: "How You are?",
      answer: "<p>shivam singh is the best youtuber in the world</p>",
    },
  ]);
});

test("supports multiple consecutive Add FAQ appends and re-opening round-trip", () => {
  let doc = faqsToCombinedHtml([
    { question: "First FAQ?", answer: "<p>First answer</p>" },
  ]);

  doc = `${doc}${createEmptyFaqHtmlSnippet(true)}`;
  doc = `${doc}${createEmptyFaqHtmlSnippet(true)}`;

  const parsedThree = parseCombinedHtmlToFaqs(doc);
  assert.equal(parsedThree.isValid, true);
  assert.equal(parsedThree.faqs.length, 3);

  // Simulate editing FAQ 1 answer after appending new FAQs + Visual->HTML->Preview round-trip
  const updatedDoc = doc.replace(
    "<p>First answer</p>",
    "<p>Updated first answer with <strong>bold</strong> and <a href=\"https://vedastructure.com\">link</a></p>"
  );
  const savedFaqs = parseCombinedHtmlToFaqs(updatedDoc).faqs;
  const reopenedHtml = faqsToCombinedHtml(savedFaqs);
  const reparsed = parseCombinedHtmlToFaqs(reopenedHtml);

  assert.equal(reparsed.isValid, true);
  assert.equal(reparsed.faqs.length, 3);
  assert.equal(
    reparsed.faqs[0].answer,
    "<p>Updated first answer with <strong>bold</strong> and <a href=\"https://vedastructure.com\">link</a></p>"
  );
});

test("pasting 10 numbered FAQs detects all 10, formats each as H2, and round-trips on reopen", () => {
  const tenPlainFaqs = Array.from({ length: 10 }, (_, idx) => {
    const num = idx + 1;
    return `${num}. What is question number ${num}?\nAnswer for question ${num} with Vedic guidance.`;
  }).join("\n\n");

  const formattedHtml = convertBulkPastedContentToFaqHtml("", tenPlainFaqs);
  assert.ok(formattedHtml, "Expected bulk-pasted 10 FAQs to auto-convert into H2 HTML");

  const h2Matches = formattedHtml.match(/<h2>/g) || [];
  assert.equal(h2Matches.length, 10);

  const parsed = parseCombinedHtmlToFaqs(formattedHtml);
  assert.equal(parsed.isValid, true);
  assert.equal(parsed.faqs.length, 10);
  assert.equal(parsed.faqs[0].question, "What is question number 1?");
  assert.equal(parsed.faqs[9].question, "What is question number 10?");
  assert.equal(
    parsed.faqs[4].answer,
    "<p>Answer for question 5 with Vedic guidance.</p>"
  );

  // Reopen round-trip
  const reopenedHtml = faqsToCombinedHtml(parsed.faqs);
  const reparsed = parseCombinedHtmlToFaqs(reopenedHtml);
  assert.equal(reparsed.isValid, true);
  assert.equal(reparsed.faqs.length, 10);
  assert.deepEqual(reparsed.faqs, parsed.faqs);
});

test("detects Q1./Q2./Q3. and Q1: formats without requiring bold styling", () => {
  const plainQDot = `Q1. What is Surya Puja?
Surya Puja is a traditional Vedic worship dedicated to Lord Surya.

Q2. Why is Lord Surya worshipped?
Lord Surya is worshipped as the source of light and energy.

Q3: What are the benefits of performing Surya Puja?
Surya Puja is traditionally performed to seek blessings for good health.`;

  const converted = convertBulkPastedContentToFaqHtml("", plainQDot);
  assert.ok(converted);
  const parsed = parseCombinedHtmlToFaqs(converted);
  assert.equal(parsed.isValid, true);
  assert.equal(parsed.faqs.length, 3);
  assert.deepEqual(
    parsed.faqs.map((f) => f.question),
    [
      "What is Surya Puja?",
      "Why is Lord Surya worshipped?",
      "What are the benefits of performing Surya Puja?",
    ]
  );
  assert.equal(
    parsed.faqs[1].answer,
    "<p>Lord Surya is worshipped as the source of light and energy.</p>"
  );
});

test("detects Question:/Answer: format with multi-paragraph answers", () => {
  const qaText = `Question: What is Surya Puja?
Answer: Surya Puja is a traditional Vedic worship.

It is performed by experienced Kashi Pandits at sunrise.

Question: Can family members join?
Answer: Yes, Sankalp includes family names and gotra.`;

  const converted = convertBulkPastedContentToFaqHtml("", qaText);
  assert.ok(converted);
  const parsed = parseCombinedHtmlToFaqs(converted);
  assert.equal(parsed.isValid, true);
  assert.equal(parsed.faqs.length, 2);
  assert.equal(parsed.faqs[0].question, "What is Surya Puja?");
  assert.equal(
    parsed.faqs[0].answer,
    "<p>Surya Puja is a traditional Vedic worship.</p><p>It is performed by experienced Kashi Pandits at sunrise.</p>"
  );
  assert.equal(parsed.faqs[1].question, "Can family members join?");
  assert.equal(
    parsed.faqs[1].answer,
    "<p>Yes, Sankalp includes family names and gotra.</p>"
  );
});

test("preserves rich HTML paste (ChatGPT/Word/Docs) with bold, italic, underline, lists, and links", () => {
  const richHtml = `
    <b style="font-weight:normal" id="docs-internal-guid-123">
      <p style="color: rgb(13, 13, 13);"><span style="font-weight: 700;">1. What is Surya Puja?</span></p>
      <p>Surya Puja involves <span style="font-style: italic;">mantra</span>, <span style="text-decoration: underline;">arghya</span>, and <a href="https://vedastructure.com/puja" target="_blank">booking details</a>.</p>
      <ul><li>Pure Cow Ghee</li><li>Fresh Flowers</li></ul>
      <p>2. Why perform Surya Puja in Kashi?</p>
      <p>Kashi holds sacred Vedic lineage.</p>
    </b>
  `;

  const converted = convertBulkPastedContentToFaqHtml(richHtml, "");
  assert.ok(converted);
  const parsed = parseCombinedHtmlToFaqs(converted);
  assert.equal(parsed.isValid, true);
  assert.equal(parsed.faqs.length, 2);
  assert.equal(parsed.faqs[0].question, "What is Surya Puja?");
  assert.ok(parsed.faqs[0].answer.includes("<em>mantra</em>"));
  assert.ok(parsed.faqs[0].answer.includes("<u>arghya</u>"));
  assert.ok(parsed.faqs[0].answer.includes("<ul><li>Pure Cow Ghee</li><li>Fresh Flowers</li></ul>"));
  assert.ok(parsed.faqs[0].answer.includes('href="https://vedastructure.com/puja"'));
  assert.equal(parsed.faqs[1].question, "Why perform Surya Puja in Kashi?");
});

test("handles ChatGPT-style <ol><li> FAQ lists while keeping numbered lists inside answers intact", () => {
  const chatGptOl = `
    <ol>
      <li><p><strong>What is Surya Puja?</strong><br>Worship of Lord Surya for vitality.</p></li>
      <li><p><strong>How is it conducted?</strong></p><ol><li>Sankalp</li><li>Arghya</li></ol></li>
    </ol>
  `;

  const convertedFromOl = convertBulkPastedContentToFaqHtml(chatGptOl, "");
  assert.ok(convertedFromOl);
  const parsedOl = parseCombinedHtmlToFaqs(convertedFromOl);
  assert.equal(parsedOl.isValid, true);
  assert.equal(parsedOl.faqs.length, 2);
  assert.equal(parsedOl.faqs[1].answer, "<ol><li>Sankalp</li><li>Arghya</li></ol>");

  // Also test plain-text numbered items inside an answer (must NOT split into extra FAQs!)
  const numberedWithListInsideAnswer = `1. What are the ritual steps?
Follow these steps carefully:
1. Morning Snan
2. Surya Arghya
3. Aditya Hridaya Stotra

2. Can I participate remotely?
Yes, remote Sankalp is available.`;

  const convertedPlain = convertBulkPastedContentToFaqHtml("", numberedWithListInsideAnswer);
  assert.ok(convertedPlain);
  const parsedPlain = parseCombinedHtmlToFaqs(convertedPlain);
  assert.equal(parsedPlain.isValid, true);
  assert.equal(parsedPlain.faqs.length, 2);
  assert.equal(parsedPlain.faqs[0].question, "What are the ritual steps?");
  assert.ok(parsedPlain.faqs[0].answer.includes("1. Morning Snan"));
  assert.ok(parsedPlain.faqs[0].answer.includes("3. Aditya Hridaya Stotra"));
  assert.equal(parsedPlain.faqs[1].question, "Can I participate remotely?");
});

test("does not mistake a plain snippet inside an answer for a bulk FAQ replacement", () => {
  const plainSnippet = convertBulkPastedContentToFaqHtml(
    "<ol><li>Pure Desi Cow Ghee</li><li>Sacred Herbs</li></ol>",
    "1. Pure Desi Cow Ghee\n2. Sacred Herbs"
  );
  assert.equal(plainSnippet, null);
});


