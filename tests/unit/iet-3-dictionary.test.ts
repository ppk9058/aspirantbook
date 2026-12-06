import test from "node:test";
import assert from "node:assert/strict";
import { detectDeterministicHits } from "../../lib/iet/detector";

test("IET-3 dictionary (a): each of the 7 PDF words fires IET-3", () => {
  const words = [
    "Always",
    "drastically",
    "All the time",
    "All",
    "Completely",
    "fully",
    "enormously",
  ];

  for (const w of words) {
    const stmt = `1. This policy ${w} affects outcomes.`;
    const hits = detectDeterministicHits({
      questionType: "code",
      statements: [stmt],
      options: ["1 only", "None", "Both", "Neither"],
    });
    const iet3 = hits.find((h) => h.rule_id === "IET-3");
    assert.ok(iet3, `Expected IET-3 to fire for PDF word "${w}"`);
    assert.equal(iet3.quoted_span.toLowerCase(), w.toLowerCase());
  }
});

test("IET-3 dictionary (b): 'only' and non-PDF words do NOT fire IET-3", () => {
  const nonPdfWords = [
    "only",
    "none",
    "totally absent",
    "any",
    "most",
    "eliminate",
    "elimination",
    "legally binding",
  ];

  for (const w of nonPdfWords) {
    const stmt = `1. It applies ${w} in this context.`;
    const hits = detectDeterministicHits({
      questionType: "code",
      statements: [stmt],
      options: ["1 only", "None", "Both", "Neither"],
    });
    const iet3 = hits.find((h) => h.rule_id === "IET-3");
    assert.equal(iet3, undefined, `Expected IET-3 NOT to fire for non-PDF word "${w}"`);
  }
});

test("IET-3 dictionary (c): PDF GST question fires IET-3 on Statements 2 and 3 only", () => {
  const hits = detectDeterministicHits({
    questionType: "code",
    statements: [
      "1. It will replace multiple taxes collected by multiple authorities and will thus create a single market in India.",
      "2. It will drastically reduce the 'Current Account Deficit' of India and will enable it to increase its foreign exchange reserves.",
      "3. It will enormously increase the growth and size of the economy of India and will enable it to overtake China in the near future.",
    ],
    options: ["1 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
  });

  const s1 = hits.filter((h) => h.target === "1" && h.rule_id === "IET-3");
  const s2 = hits.filter((h) => h.target === "2" && h.rule_id === "IET-3");
  const s3 = hits.filter((h) => h.target === "3" && h.rule_id === "IET-3");

  assert.equal(s1.length, 0);
  assert.equal(s2.length, 1);
  assert.equal(s2[0].quoted_span, "drastically");
  assert.equal(s3.length, 1);
  assert.equal(s3[0].quoted_span, "enormously");
});
