import assert from "node:assert/strict";
import test from "node:test";
import {
  IET_EBOOK_DESCRIPTION,
  IET_EBOOK_SAMPLE_IMAGES,
  isIetEbook,
  resolveBookDescription,
  resolveBookGalleryImages,
} from "../../lib/books/iet-ebook-fallback";

test("isIetEbook matches slug or title containing Elimination Technique", () => {
  assert.equal(isIetEbook({ slug: "upsc-elimination-technique", title: "Any" }), true);
  assert.equal(isIetEbook({ slug: "other", title: "UPSC Elimination Technique Book" }), true);
  assert.equal(isIetEbook({ slug: "cbse-10", title: "Class 10 Maths" }), false);
});

test("resolveBookDescription returns exact IET description with literal markers for IET book", () => {
  const desc = resolveBookDescription({
    slug: "upsc-elimination-technique",
    title: "IET",
    description: "Old DB text",
  });
  assert.equal(desc, IET_EBOOK_DESCRIPTION);
  assert.ok(desc.includes("<Big number>"));
  assert.ok(desc.includes("<relatively less number>"));
  assert.equal(
    resolveBookDescription({ slug: "other", title: "Other", description: "Keep me" }),
    "Keep me"
  );
});

test("resolveBookGalleryImages appends IET sample images without duplicates", () => {
  const imgs = resolveBookGalleryImages({
    slug: "upsc-elimination-technique",
    title: "IET",
    coverImage: "/cover.png",
    images: ["/cover.png", IET_EBOOK_SAMPLE_IMAGES[0]],
    thumbnails: [],
  });
  assert.equal(imgs[0], "/cover.png");
  assert.equal(imgs.length, 1 + IET_EBOOK_SAMPLE_IMAGES.length);
  for (const s of IET_EBOOK_SAMPLE_IMAGES) {
    assert.ok(imgs.includes(s));
  }
});
