import type { Metadata } from "next";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getIetPricing } from "@/lib/iet/pricing";
import Link from "next/link";
import IetClient from "@/components/iet/IetClient";
import IetWorkedExamplesGuide from "@/components/iet/IetWorkedExamplesGuide";
import { ShareBar } from "@/components/social/ShareBar";
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl } from "@/lib/seo";
import { adaptStaticPageSeo } from "@/lib/seo/adapters/static-pages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = adaptStaticPageSeo({
  title: "UPSC Prelims Elimination Techniques (IET) & MCQ Tool",
  description:
    "Master UPSC elimination techniques, smart guessing UPSC prelims strategies, and UPSC MCQ tricks with the interactive IET practice tool.",
  canonicalPath: "/iet",
  titleAbsolute: true,
}).metadata;

const IET_FAQS = [
  {
    q: "What is the Intelligent Elimination Technique (IET) in UPSC Prelims?",
    a: "IET is a structured method to analyze UPSC Prelims MCQ statements for extreme words, factual swaps, scope distortion, and internal contradictions so you can reliably eliminate wrong options and raise accuracy.",
  },
  {
    q: "Does smart guessing still work in the new UPSC Prelims 'How many pairs/statements' pattern?",
    a: "Yes. While pure option-pairing shortcuts are less frequent, evaluating each statement individually for extreme qualifiers ('only', 'all', 'never'), Ministry/Act swaps, and scientific impossibility consistently narrows choices and improves net score.",
  },
  {
    q: "How many questions should I attempt in UPSC Prelims using elimination techniques?",
    a: "With 1/3rd negative marking (+2 / −0.66 per question), any question where you eliminate two options gives a positive expected value of +0.67 marks per attempt (0.5 × 2 + 0.5 × −2/3 = +0.67). Most toppers safely attempt 80–90 questions by combining core knowledge with disciplined elimination.",
  },
  {
    q: "Can I practice official UPSC Prelims MCQs with this IET tool?",
    a: "Yes. Paste or enter any MCQ stem and options to get a step-by-step elimination breakdown highlighting logical clues, red flags, and probability reasoning.",
  },
  {
    q: "Is IET useful for BPSC and State PCS Prelims too?",
    a: "Absolutely. Statement-based and multi-option questions in BPSC, UPPSC, and other State PCS Prelims follow similar examiner framing, making elimination skills directly transferable.",
  },
] as const;

export default async function IetPage() {
  const [pricing, session] = await Promise.all([getIetPricing(), auth()]);
  let hasIetPurchase = false;
  if (session?.user?.id) {
    const purchase = await prisma.itemPurchase.findUnique({
      where: {
        userId_itemType_itemId: {
          userId: session.user.id,
          itemType: "iet",
          itemId: "iet",
        },
      },
      select: { id: true },
    });
    hasIetPurchase = Boolean(purchase);
  }

  const ietJsonLd = [
    buildBreadcrumbListJsonLd([
      { name: "Home", url: canonicalUrl("/") },
      { name: "Elimination Techniques (IET)", url: canonicalUrl("/iet") },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "AspirantBook IET — UPSC Prelims Elimination Tool",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      url: canonicalUrl("/iet"),
      offers: {
        "@type": "Offer",
        price: String(pricing.price ?? 0),
        priceCurrency: "INR",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: "Intelligent Elimination Techniques (IET): Examiner Psychology & Solved UPSC Examples",
      description:
        "Free UPSC Prelims strategy guide featuring worked MCQ examples across Ancient History, Science & Technology, Indian Economy, and Modern History with step-by-step elimination logic.",
      url: canonicalUrl("/iet"),
      educationalLevel: "UPSC Civil Services Prelims",
      learningResourceType: "Worked Examples Guide",
      isAccessibleForFree: true,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: IET_FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ];

  return (
    <>
      <SeoJsonLd schemas={ietJsonLd} />
      <IetClient
        pricing={{ price: pricing.price, originalPrice: pricing.originalPrice }}
        initialHasIetPurchase={hasIetPurchase}
      />

      <div className="mx-auto max-w-7xl px-3 sm:px-6 py-4">
        <div className="rounded-2xl border border-border bg-card p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-semibold text-foreground">
            Found this elimination technique helpful? Share it with your study group.
          </p>
          <ShareBar
            title="UPSC Prelims Intelligent Elimination Technique — Free AI Tool + Solved PYQs"
            url={canonicalUrl("/iet")}
            label="Share"
          />
        </div>
      </div>

      {/* Server-rendered worked examples guide (does not interfere with IET engine above) */}
      <IetWorkedExamplesGuide />

      {/* Frequently Asked Questions matching FAQPage JSON-LD */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-16">
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7 space-y-3">
          <h2 className="text-xl font-bold text-foreground">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2">
            {IET_FAQS.map((item) => (
              <details
                key={item.q}
                className="rounded-xl border border-border bg-background p-3.5"
              >
                <summary className="cursor-pointer min-h-11 flex items-center text-sm font-semibold text-foreground">
                  {item.q}
                </summary>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/test-series/upsc-prelims-2027"
              className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground hover:border-primary/50 hover:text-primary transition-colors"
            >
              UPSC Prelims 2027 Test Series →
            </Link>
            <Link
              href="/pyqs/bpsc"
              className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground hover:border-primary/50 hover:text-primary transition-colors"
            >
              BPSC Prelims PYQs Hub →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
