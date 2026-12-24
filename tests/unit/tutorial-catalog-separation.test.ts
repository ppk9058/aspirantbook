import assert from "node:assert/strict";
import { test, describe } from "node:test";
import { isTutorialCatalogEntry } from "../../lib/courses/format";

describe("isTutorialCatalogEntry", () => {
  test("explicit tutorial/document metadata is a tutorial", () => {
    assert.equal(
      isTutorialCatalogEntry({ slug: "bihar-revolt-to-republic", metadataJson: JSON.stringify({ format: "tutorial" }) }),
      true
    );
    assert.equal(
      isTutorialCatalogEntry({ slug: "notes", metadataJson: JSON.stringify({ format: "document" }) }),
      true
    );
  });

  test("legacy reading-only rows (including blank technology) are tutorials", () => {
    assert.equal(
      isTutorialCatalogEntry({
        slug: "legacy-reading-tutorial",
        title: "Bihar: Revolt to Republic",
        chapters: [{ lessons: [{ type: "READING" }] }],
      }),
      true
    );
  });

  test("video courses stay courses even when they carry a legacy externalId", () => {
    assert.equal(
      isTutorialCatalogEntry({
        slug: "paid-video-course",
        title: "Paid Video Course",
        price: 1999,
        externalId: "ext_legacy_1",
        chapters: [{ lessons: [{ type: "VIDEO", videoUrl: "https://example.com/v.mp4" }] }],
      }),
      false
    );
  });

  test("video-named courses are not tutorials", () => {
    assert.equal(
      isTutorialCatalogEntry({
        slug: "my-video-course",
        chapters: [{ lessons: [{ type: "READING" }] }],
      }),
      false
    );
  });
});
