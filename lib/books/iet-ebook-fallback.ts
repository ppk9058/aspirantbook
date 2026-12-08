import type { Book } from "./types";

export const IET_EBOOK_DESCRIPTION = `this group to help aspirants who are constantly failing in prelims by margin of 5-10 marks, despite putting much effort. I’m of the opinion that this happens because of the lack of understanding of the nature of the questions asked and the lack of understanding of the examiners’mind set.
I too faced a similar problem, initially and didn’t make it. Prelims majorly depends on 3 things
1. Consolidation & Revision.
2. Test paper practice every day for exam temperament.
3. Developing methods to solve UPSC-type questions with elimination
This 50 page document will help in #3 .If you are on edge or thinking you are at risk, this document will help you in gaining decisive & crucial 10-15 marks, this document contains many crucial ET
for example-In geography questions UPSC every year changes direction in one statement (from North to south, 30N to 30S etc.).While solving with your knowledge base, if you know that UPSC does this, in some in past year, you can eliminate this.
Similarly, Now UPSC is giving “only” in all statements of a Q. But what if you know this too can be solved, with a combination of <Big number>…+..only. has more chances to be incorrect than <relatively less number>…+..Only.`;

export const IET_EBOOK_SAMPLE_IMAGES: readonly string[] = [
  "/books/upsc-elimination-technique/01-sample.png",
  "/books/upsc-elimination-technique/02-sample.png",
  "/books/upsc-elimination-technique/03-sample.png",
  "/books/upsc-elimination-technique/04-sample.png",
  "/books/upsc-elimination-technique/05-sample.jpg",
];

export function isIetEbook(book: Pick<Book, "slug" | "title">): boolean {
  const slug = (book.slug || "").toLowerCase();
  const title = (book.title || "").toLowerCase();
  return slug.includes("elimination-technique") || title.includes("elimination technique");
}

export function resolveBookDescription(book: Pick<Book, "slug" | "title" | "description">): string {
  if (isIetEbook(book)) {
    return IET_EBOOK_DESCRIPTION;
  }
  return book.description || "";
}

export function resolveBookGalleryImages(
  book: Pick<Book, "slug" | "title" | "coverImage" | "images" | "thumbnails">
): string[] {
  const baseImages =
    book.images && book.images.length > 0
      ? book.images
      : book.thumbnails && book.thumbnails.length > 0
        ? book.thumbnails.map((t) => t.url)
        : book.coverImage
          ? [book.coverImage]
          : [];

  if (!isIetEbook(book)) {
    return baseImages;
  }

  const seen = new Set<string>();
  const combined: string[] = [];
  for (const img of [...baseImages, ...IET_EBOOK_SAMPLE_IMAGES]) {
    if (!img || seen.has(img)) continue;
    seen.add(img);
    combined.push(img);
  }
  return combined;
}
