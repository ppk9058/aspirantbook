import type { Metadata } from "next";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getIetPricing } from "@/lib/iet/pricing";
import IetClient from "@/components/iet/IetClient";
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
    a: "With 1/3rd negative marking, any question where you eliminate two options gives a positive expected value (+0.50 marks per attempt on average). Most toppers safely attempt 80–90 questions by combining core knowledge with disciplined elimination.",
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

const SOLVED_IET_EXAMPLES = [
  {
    title: "Example 1 — Extreme Qualifier Trap (Environment / Polity)",
    question:
      "Consider: (1) Under the Wildlife (Protection) Act, 1972, all plants in India are strictly prohibited from being cultivated anywhere. (2) Scheduled VI lists specific plants requiring a licence to cultivate.",
    elimination:
      "Statement 1 uses the extreme absolute 'all plants ... anywhere' — clearly false since agriculture and gardening are allowed. Eliminating Statement 1 leaves only Statement 2 as correct.",
    answer: "Statement 2 only",
  },
  {
    title: "Example 2 — Institutional / Ministry Swap (Governance)",
    question:
      "Consider: (1) The Monetary Policy Committee (MPC) is chaired by the Union Finance Minister. (2) MPC determines the benchmark policy repo rate to achieve the inflation target.",
    elimination:
      "UPSC frequently swaps constitutional or statutory heads. The RBI Governor — not the Finance Minister — chairs the MPC. Eliminating Statement 1 confirms Statement 2 only.",
    answer: "Statement 2 only",
  },
  {
    title: "Example 3 — Scope Overgeneralization (Science & Tech)",
    question:
      "Consider: (1) Bio-rock technology is exclusively used for extracting rare earth minerals from deep-sea vents. (2) It uses low-voltage electricity in seawater to accelerate mineral accretion for coral reef restoration.",
    elimination:
      "The restrictive word 'exclusively' tied to an unrelated domain (deep-sea mining) flags Statement 1 as a distractor. Statement 2 aligns accurately with marine conservation principles.",
    answer: "Statement 2 only",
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

      {/* Server-rendered static SEO guide for crawlers and learners */}
      <section className="mx-auto max-w-7xl px-3 sm:px-6 pb-16 space-y-8">
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7 space-y-3">
          <h2 className="text-xl font-bold text-foreground">
            How Intelligent Elimination Technique (IET) Works in UPSC Prelims
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            In UPSC Civil Services Prelims, knowing every factual detail is impossible. The Intelligent Elimination Technique (IET) combines core conceptual clarity with structured reasoning—spotting extreme qualifiers (<em>only, all, never, exclusively</em>), institutional swaps (Ministry, Act, or Chairperson mismatches), and scientific or logical contradictions—so you systematically rule out incorrect statements and maximize net marks under 1/3rd negative marking.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7 space-y-4">
          <h2 className="text-xl font-bold text-foreground">
            3 UPSC Prelims-Style MCQs Solved with Elimination Logic
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SOLVED_IET_EXAMPLES.map((ex) => (
              <article
                key={ex.title}
                className="rounded-xl border border-border bg-background p-4 space-y-2"
              >
                <h3 className="text-sm font-bold text-foreground">{ex.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{ex.question}</p>
                <p className="text-xs text-foreground/90 leading-relaxed">
                  <strong>Elimination:</strong> {ex.elimination}
                </p>
                <p className="text-xs font-semibold text-primary">Answer: {ex.answer}</p>
              </article>
            ))}
          </div>
        </div>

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
                <summary className="cursor-pointer text-sm font-semibold text-foreground">
                  {item.q}
                </summary>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
