import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react"

interface OptionItem {
  label: string
  text: string
  eliminated?: boolean
  correct?: boolean
}

interface ReasoningStep {
  title: string
  badge: string
  badgeClass: string
  borderClass: string
  bgClass: string
  bullets: Array<{
    lead?: string
    body: string
    highlight?: "amber" | "rose" | "emerald" | "indigo" | "sky"
  }>
}

interface WorkedExample {
  id: string
  number: number
  subject: string
  subjectClass: string
  accentBarClass: string
  ruleTag: string
  ruleTagClass: string
  relatedHref?: string
  relatedLabel?: string
  promptLead: string
  statements: string[]
  promptTail: string
  options: OptionItem[]
  steps: ReasoningStep[]
  verdictSummary: string[]
  eliminatedSummary: string
  correctAnswer: string
  note?: string
}

const HIGHLIGHT_CLASSES: Record<string, string> = {
  amber:
    "border-l-4 border-amber-500 bg-amber-500/10 text-amber-950 dark:text-amber-100 rounded-r-lg px-3 py-2",
  rose:
    "border-l-4 border-rose-500 bg-rose-500/10 text-rose-950 dark:text-rose-100 rounded-r-lg px-3 py-2",
  emerald:
    "border-l-4 border-emerald-500 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100 rounded-r-lg px-3 py-2",
  indigo:
    "border-l-4 border-indigo-500 bg-indigo-500/10 text-indigo-950 dark:text-indigo-100 rounded-r-lg px-3 py-2",
  sky:
    "border-l-4 border-sky-500 bg-sky-500/10 text-sky-950 dark:text-sky-100 rounded-r-lg px-3 py-2",
}

const WORKED_EXAMPLES: WorkedExample[] = [
  {
    id: "iet-example-ancient-coinage",
    number: 1,
    subject: "Ancient Indian History",
    subjectClass:
      "bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    accentBarClass: "from-amber-500 via-orange-500 to-rose-500",
    ruleTag: "Rule: Broad & Inclusive Framing",
    ruleTagClass:
      "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
    relatedHref: "/pyqs/bpsc/history",
    relatedLabel: "Practice related History PYQs",
    promptLead: "Consider the following statements:",
    statements: [
      "Pali texts contain the first definite mention of coins such as kahapana, nikkha, kamsa, and kakanika.",
      "The literary evidence of Pali texts is corroborated by the archaeological evidence of punch-marked coins from several sites, mostly made of silver.",
    ],
    promptTail:
      "The above statements have been associated with which of the following? (1) Emergence of urban life  (2) Transition to a money economy — Select the correct answer using the code given below:",
    options: [
      { label: "A", text: "1 only", eliminated: true },
      { label: "B", text: "2 only", eliminated: true },
      { label: "C", text: "Both 1 and 2", correct: true },
      { label: "D", text: "Neither 1 nor 2", eliminated: true },
    ],
    steps: [
      {
        title: '1. The Core IET Principle: "It is difficult to devise wrong statements"',
        badge: "Examiner Psychology",
        badgeClass:
          "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200",
        borderClass: "border-indigo-200 dark:border-indigo-500/30",
        bgClass: "bg-indigo-50/60 dark:bg-indigo-950/30",
        bullets: [
          {
            body: "UPSC examiners are typically generalists rather than specialists who devise questions directly from available standard text sources.",
          },
          {
            body: "Because creating a convincingly wrong statement that stands up to scrutiny is hard, examiners rarely introduce artificial negative distinctions unless they explicitly alter facts or use extreme modifiers.",
          },
        ],
      },
      {
        title: "2. Deconstruct the Question Framing",
        badge: "Framing Signal",
        badgeClass:
          "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200",
        borderClass: "border-sky-200 dark:border-sky-500/30",
        bgClass: "bg-sky-50/60 dark:bg-sky-950/30",
        bullets: [
          {
            lead: 'Phrase spotted: "associated with"',
            body: 'The term "associated with" is inherently broad and inclusive, not restrictive or absolute.',
            highlight: "sky",
          },
          {
            lead: "Context of the Statements:",
            body: "Both statements discuss the earliest regular coinage in ancient India (Pali texts mentioning kahapana, nikkha, etc., corroborated by archaeological punch-marked silver coins).",
          },
        ],
      },
      {
        title: "3. Evaluate the Two Points",
        badge: "Structural Link",
        badgeClass:
          "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
        borderClass: "border-emerald-200 dark:border-emerald-500/30",
        bgClass: "bg-emerald-50/50 dark:bg-emerald-950/25",
        bullets: [
          {
            lead: "Point 2 (Transition to a money economy):",
            body: "The introduction of coins (kahapana, punch-marked coins) directly marks the shift away from a pure barter system to monetization. This is an undeniable, direct link.",
          },
          {
            lead: "Point 1 (Emergence of urban life):",
            body: "In ancient Indian history, the emergence of early coinage (c. 6th century BCE) is a defining hallmark of the Second Urbanization in the Gangetic plains. Trade, craft specialization, cities, and a money economy are structurally interdependent.",
          },
          {
            lead: "Why neither can be isolated:",
            body: "A generalist examiner framing this question from standard sources (such as NCERT or R.S. Sharma) would find both themes discussed as joint facets of the same historical transition. Fabricating an artificial divide between monetization and urbanization is difficult to defend under standard academic consensus.",
            highlight: "emerald",
          },
        ],
      },
    ],
    verdictSummary: [
      "Both phenomena are mutually reinforcing and standardly associated with early coinage in textbook sources.",
    ],
    eliminatedSummary: "(A) 1 only, (B) 2 only, and (D) Neither 1 nor 2",
    correctAnswer: "(C) Both 1 and 2",
  },
  {
    id: "iet-example-ai-summit",
    number: 2,
    subject: "Science & Technology (Artificial Intelligence)",
    subjectClass:
      "bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
    accentBarClass: "from-sky-500 via-indigo-500 to-fuchsia-500",
    ruleTag: "Rule: Legally Binding + Triad Swap Trap",
    ruleTagClass:
      "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
    promptLead:
      "With reference to the AI Impact Summit, 2026 held in New Delhi, consider the following statements:",
    statements: [
      "Its framework rested on three Sutras: People, Planning, and Progress.",
      "Its Preamble emphasizes Democratising AI Resources and recognizes the Charter for Democratic Diffusion of AI as a legally binding framework.",
      "The New Delhi Declaration on AI Impact featured seven Chakras (pillars), such as AI for Science and Secure and Trusted AI.",
    ],
    promptTail: "Which of the statements given above is/are correct?",
    options: [
      { label: "A", text: "1 and 2 only", eliminated: true },
      { label: "B", text: "1 and 3 only", eliminated: true },
      { label: "C", text: "3 only", correct: true },
      { label: "D", text: "1, 2 and 3", eliminated: true },
    ],
    steps: [
      {
        title: "Step 1: Identify the Classic Fabricated Trap (Statement 2)",
        badge: "Red Flag Trap",
        badgeClass:
          "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200",
        borderClass: "border-rose-200 dark:border-rose-500/30",
        bgClass: "bg-rose-50/60 dark:bg-rose-950/30",
        bullets: [
          {
            lead: 'The Clue: "legally binding framework"',
            body: "International summits, summit declarations, and ministerial charters (such as those on AI safety, impact, or ethics) are almost universally voluntary, consensus-driven, and non-binding.",
            highlight: "rose",
          },
          {
            lead: "Examiner Trick:",
            body: 'An examiner’s primary challenge is devising wrong statements that appear deceivingly correct. One of the most reliable UPSC methods is taking a voluntary or declaratory initiative and inserting the phrase "legally binding" to make it unambiguously false.',
          },
          {
            lead: "Immediate Elimination:",
            body: "Eliminate (A) 1 and 2 only and (D) 1, 2 and 3.",
          },
        ],
      },
      {
        title: "Step 2: Compare the Remaining Contenders (B vs. C)",
        badge: "Word-Swap Heuristic",
        badgeClass:
          "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200",
        borderClass: "border-amber-200 dark:border-amber-500/30",
        bgClass: "bg-amber-50/60 dark:bg-amber-950/25",
        bullets: [
          {
            lead: "Common Anchor:",
            body: "Statement 3 appears in both remaining options — (B) 1 and 3 only and (C) 3 only — so under this elimination path, Statement 3 is accepted as correct.",
          },
          {
            lead: 'Evaluate Statement 1 — "People, Planning, and Progress":',
            body: "The official three Sutras of the AI Impact Summit, 2026 are People, Planet, and Progress — aligned with the standard international/SDG triad archetype.",
          },
          {
            lead: "The Alliteration / Triplet Swap Trap:",
            body: 'An examiner crafting an incorrect statement rarely invents three new words. Instead, they keep two legitimate pillars (People, Progress) and deliberately swap the third — here replacing Planet with the plausible administrative substitute "Planning".',
            highlight: "amber",
          },
        ],
      },
    ],
    verdictSummary: [
      'Statement 2 is clearly eliminated (the "legally binding" trap).',
      'Statement 1 is definitively false (official Sutras are People, Planet, and Progress — "Planning" is a deliberate word-swap trap).',
      "Statement 3 is broad, illustrative, and present in both viable combinations.",
    ],
    eliminatedSummary: "(A) 1 and 2 only, (D) 1, 2 and 3, and (B) 1 and 3 only",
    correctAnswer: "(C) 3 only",
  },
  {
    id: "iet-example-aif",
    number: 3,
    subject: "Indian Economy",
    subjectClass:
      "bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    accentBarClass: "from-emerald-500 via-teal-500 to-sky-500",
    ruleTag: "Rule: Extreme Qualifier + Definition Swap",
    ruleTagClass:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    promptLead:
      "With reference to Alternative Investment Funds (AIFs) in India, consider the following statements:",
    statements: [
      "All categories of AIFs in India are regulated by the Securities and Exchange Board of India (SEBI).",
      "Category I AIFs include only those funds that employ complex trading strategies and leverage for short-term returns.",
      "Angel Funds are classified as a sub-category of Category I AIFs in India.",
    ],
    promptTail: "How many of the statements given above are correct?",
    options: [
      { label: "A", text: "Only one", eliminated: true },
      { label: "B", text: "Only two", correct: true },
      { label: "C", text: "All three", eliminated: true },
      { label: "D", text: "None", eliminated: true },
    ],
    steps: [
      {
        title: '1. Statement 2: The "Extreme Qualifier" & "Definition Swap" Trap',
        badge: "Incorrect Statement",
        badgeClass:
          "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200",
        borderClass: "border-rose-200 dark:border-rose-500/30",
        bgClass: "bg-rose-50/60 dark:bg-rose-950/30",
        bullets: [
          {
            lead: 'Red Flag: Absolute qualifier "only"',
            body: 'The statement restricts Category I AIFs to "only those funds that employ complex trading strategies and leverage for short-term returns."',
            highlight: "rose",
          },
          {
            lead: "Definition Swap:",
            body: "The most common shortcut paper-setters use is swapping definitions between related categories. Under SEBI (AIF) Regulations, funds that employ diverse/complex trading strategies and leverage (like hedge funds) are Category III AIFs, not Category I. Category I focuses on startups, early-stage ventures, infrastructure, and social ventures.",
          },
        ],
      },
      {
        title: "2. Statement 1: Institutional & Regulatory Jurisdiction",
        badge: "Correct Statement",
        badgeClass:
          "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
        borderClass: "border-emerald-200 dark:border-emerald-500/30",
        bgClass: "bg-emerald-50/50 dark:bg-emerald-950/25",
        bullets: [
          {
            lead: 'Contextual Nuance on "All":',
            body: 'While aspirants often treat "All" as an automatic red flag, IET distinguishes artificial constraints from established institutional reality.',
            highlight: "indigo",
          },
          {
            body: "SEBI notified the SEBI (Alternative Investment Funds) Regulations, 2012, bringing Category I, II, and III AIFs under its unified regulatory ambit. No regulator swap (RBI/IRDAI) has been introduced.",
          },
        ],
      },
      {
        title: "3. Statement 3: Factual Classification",
        badge: "Correct Statement",
        badgeClass:
          "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
        borderClass: "border-emerald-200 dark:border-emerald-500/30",
        bgClass: "bg-emerald-50/50 dark:bg-emerald-950/25",
        bullets: [
          {
            body: "This is a straightforward, unprovocative classificatory statement without extreme adjectives, negation, or distorted criteria. Under SEBI regulations, Angel Funds invest in early-stage startups and are explicitly designated as a sub-category of Venture Capital Funds within Category I AIFs.",
          },
        ],
      },
    ],
    verdictSummary: [
      "Statement 1: Correct (Unified SEBI jurisdiction)",
      "Statement 2: Incorrect (Category III vs. Category I definition swap)",
      "Statement 3: Correct (Angel Funds under Category I)",
    ],
    eliminatedSummary: "(A) Only one, (C) All three, and (D) None",
    correctAnswer: "(B) Only two",
  },
  {
    id: "iet-example-awadh-1856",
    number: 4,
    subject: "Modern Indian History (1857 Revolt)",
    subjectClass:
      "bg-fuchsia-100 text-fuchsia-900 border-fuchsia-200 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:border-fuchsia-500/30",
    accentBarClass: "from-fuchsia-500 via-rose-500 to-amber-500",
    ruleTag: "Rule: Imperial Contradiction + System Swap",
    ruleTagClass:
      "bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30",
    relatedHref: "/pyqs/bpsc/history",
    relatedLabel: "Practice related History PYQs",
    promptLead:
      "With reference to British policies in Awadh following its annexation in 1856, consider the following statements:",
    statements: [
      "The taluqdars were allowed to retain their armed retainers and forts in exchange for loyalty to the British Crown.",
      "The British introduced the Summary Revenue Settlement of 1856, which bypassed the taluqdars.",
      "Land revenue was settled directly with the actual cultivators (peasants) to eliminate middlemen.",
    ],
    promptTail: "Which of the statements given above is/are correct?",
    options: [
      { label: "A", text: "2 and 3 only", eliminated: true },
      { label: "B", text: "1 and 3 only", eliminated: true },
      { label: "C", text: "1, 2 and 3", eliminated: true },
      { label: "D", text: "2 only", correct: true },
    ],
    steps: [
      {
        title: 'Step 1: Eliminate the "Imperial Contradiction" (Statement 1)',
        badge: "Administrative Illogic",
        badgeClass:
          "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200",
        borderClass: "border-rose-200 dark:border-rose-500/30",
        bgClass: "bg-rose-50/60 dark:bg-rose-950/30",
        bullets: [
          {
            lead: "Core Contradiction:",
            body: 'When the British annexed a state (especially on grounds of "misgovernance" under Dalhousie), allowing local feudal barons to keep private armies and fortified strongholds directly contradicts colonial annexation — securing a monopoly on armed force and dismantling rival power centers.',
            highlight: "rose",
          },
          {
            lead: "Historical Reality:",
            body: "Immediately upon annexation in 1856, British officials ordered the disarming of taluqdars and the demolition of their forts. Eliminate (B) 1 and 3 only and (C) 1, 2 and 3.",
          },
        ],
      },
      {
        title: "Step 2: Establish the Anchor (Statement 2)",
        badge: "Option Anchor",
        badgeClass:
          "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200",
        borderClass: "border-sky-200 dark:border-sky-500/30",
        bgClass: "bg-sky-50/60 dark:bg-sky-950/30",
        bullets: [
          {
            body: "Statement 2 appears in both remaining options — (A) 2 and 3 only and (D) 2 only — and in 3 of the 4 original options. By option construction, Statement 2 is guaranteed to be correct.",
          },
        ],
      },
      {
        title: "Step 3: Scrutinize Statement 3 (The System / Definition Swap Trap)",
        badge: "Concept Swap",
        badgeClass:
          "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200",
        borderClass: "border-amber-200 dark:border-amber-500/30",
        bgClass: "bg-amber-50/60 dark:bg-amber-950/25",
        bullets: [
          {
            lead: "The Ryotwari Transplant:",
            body: "Settling revenue directly with actual cultivators (peasants) to eliminate middlemen is the textbook definition of the Ryotwari System (Madras and Bombay Presidencies, Munro & Read).",
            highlight: "amber",
          },
          {
            lead: "The Awadh / North Indian Reality:",
            body: "In Awadh, the British applied principles of the Mahalwari / village-based settlement. Under the Summary Settlement of 1856, taluqdars (whose share fell from ~67% of villages to ~38%) were bypassed in favor of village proprietors / village communities, not individual tillers (ryots).",
          },
          {
            body: "High revenue assessments hit both peasants and dispossessed taluqdars, directly fueling their united uprising in 1857. Generalist examiners frequently transplant a signature trait of one settlement system (Ryotwari) into another region (Awadh).",
          },
        ],
      },
    ],
    verdictSummary: [
      "Statement 1: Incorrect (Imperial contradiction)",
      "Statement 2: Correct (Common anchor)",
      "Statement 3: Incorrect (Ryotwari definition swap)",
    ],
    eliminatedSummary: "(B) 1 and 3 only, (C) 1, 2 and 3, and (A) 2 and 3 only",
    correctAnswer: "(D) 2 only",
  },
]

const CORE_RULES = [
  {
    title: "Extreme Words Rule",
    desc: 'Flag absolutes like "only", "exclusively", "all", and "never" — then verify whether it is an artificial trap or a genuine statutory fact.',
    className:
      "border-rose-200 bg-rose-50/70 dark:border-rose-500/30 dark:bg-rose-500/10",
    iconClass: "text-rose-600 dark:text-rose-400",
    Icon: ShieldAlert,
  },
  {
    title: "Data / Definition Swap Rule",
    desc: "Examiners rarely invent false facts from scratch; they swap definitions between categories (e.g., Cat I vs. Cat III AIF, Ryotwari vs. Mahalwari).",
    className:
      "border-amber-200 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-500/10",
    iconClass: "text-amber-600 dark:text-amber-400",
    Icon: Brain,
  },
  {
    title: "Statement-Pair & Anchor Rule",
    desc: "Once one statement is eliminated, inspect remaining option pairs — any statement present in all remaining choices is your anchor.",
    className:
      "border-indigo-200 bg-indigo-50/70 dark:border-indigo-500/30 dark:bg-indigo-500/10",
    iconClass: "text-indigo-600 dark:text-indigo-400",
    Icon: Target,
  },
] as const

export default function IetWorkedExamplesGuide() {
  return (
    <section
      aria-labelledby="iet-guide-heading"
      className="mx-auto max-w-7xl px-3 sm:px-6 pb-16 pt-6 space-y-8"
    >
      {/* Hero Banner for the Free Guide */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-200/80 dark:border-indigo-500/30 bg-gradient-to-br from-indigo-50 via-card to-sky-50 dark:from-indigo-950/50 dark:via-card dark:to-slate-900 p-5 sm:p-8 shadow-sm">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300/80 bg-indigo-600 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-xs">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Free UPSC Prelims Strategy Guide
          </span>
          <h2
            id="iet-guide-heading"
            className="text-2xl sm:text-3xl font-black tracking-tight text-foreground leading-tight"
          >
            Intelligent Elimination Techniques (IET): Examiner Psychology &amp; Solved Examples
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Built for the{" "}
            <strong className="text-foreground">
              2026–2027 UPSC Prelims &ldquo;How many statements/pairs are correct?&rdquo; pattern
            </strong>{" "}
            alongside traditional option-pairing — study how generalist examiners construct
            distractors across{" "}
            <strong className="text-foreground">Ancient History</strong>,{" "}
            <strong className="text-foreground">Science &amp; Technology</strong>,{" "}
            <strong className="text-foreground">Indian Economy</strong>, and{" "}
            <strong className="text-foreground">Modern History</strong> with
            step-by-step eliminations, highlighted traps, and final verdicts.
          </p>
        </div>

        {/* 3 Core Rules Strip */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
          {CORE_RULES.map(({ title, desc, className, iconClass, Icon }) => (
            <div
              key={title}
              className={`rounded-2xl border p-4 space-y-1.5 ${className}`}
            >
              <div className="flex items-center gap-2">
                <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} aria-hidden="true" />
                <h3 className="text-sm font-extrabold text-foreground">{title}</h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Worked Example Cards */}
      <div className="space-y-6">
        {WORKED_EXAMPLES.map((example) => (
          <article
            key={example.id}
            id={example.id}
            className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
          >
            {/* Top gradient accent bar */}
            <div
              aria-hidden="true"
              className={`h-1.5 w-full bg-gradient-to-r ${example.accentBarClass}`}
            />

            <div className="p-4 sm:p-7 space-y-5">
              {/* Header badges */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-foreground px-2.5 py-1 text-[11px] font-black text-background">
                  Example {example.number}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${example.subjectClass}`}
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  {example.subject}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${example.ruleTagClass}`}
                >
                  {example.ruleTag}
                </span>
              </div>

              {/* Question Block */}
              <div className="rounded-2xl border border-border bg-muted/40 p-4 sm:p-5 space-y-3">
                <p className="text-sm sm:text-base font-bold text-foreground leading-relaxed">
                  Question: {example.promptLead}
                </p>
                <ol className="list-decimal list-inside space-y-2 text-sm text-foreground/95 leading-relaxed">
                  {example.statements.map((stmt, idx) => (
                    <li key={idx} className="pl-1">
                      <span className="font-medium">{stmt}</span>
                    </li>
                  ))}
                </ol>
                <p className="text-sm font-semibold text-foreground leading-relaxed">
                  {example.promptTail}
                </p>

                {/* Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  {example.options.map((opt) => (
                    <div
                      key={opt.label}
                      className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
                        opt.correct
                          ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200"
                          : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      <span
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                          opt.correct
                            ? "bg-emerald-600 text-white"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {opt.label}
                      </span>
                      <span className={opt.eliminated ? "line-through decoration-rose-500/70" : ""}>
                        {opt.text}
                      </span>
                      {opt.correct ? (
                        <CheckCircle2
                          className="ml-auto h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-label="Correct option"
                        />
                      ) : opt.eliminated ? (
                        <XCircle
                          className="ml-auto h-4 w-4 shrink-0 text-rose-500/80"
                          aria-label="Eliminated option"
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              {/* Step-by-Step IET Solution */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  <h3 className="text-sm sm:text-base font-extrabold text-foreground">
                    IET Step-by-Step Solution &amp; Examiner Psychology
                  </h3>
                </div>

                <div className="space-y-3">
                  {example.steps.map((step) => (
                    <div
                      key={step.title}
                      className={`rounded-2xl border p-4 space-y-2.5 ${step.borderClass} ${step.bgClass}`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-extrabold text-foreground">
                          {step.title}
                        </h4>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${step.badgeClass}`}
                        >
                          {step.badge}
                        </span>
                      </div>
                      <div className="space-y-2 text-xs sm:text-sm text-foreground/90 leading-relaxed">
                        {step.bullets.map((b, idx) => (
                          <p
                            key={idx}
                            className={
                              b.highlight ? HIGHLIGHT_CLASSES[b.highlight] : ""
                            }
                          >
                            {b.lead ? (
                              <strong className="font-bold text-foreground">
                                {b.lead}{" "}
                              </strong>
                            ) : null}
                            {b.body}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Final Verdict Footer */}
              <div className="rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-sky-500/10 p-4 sm:p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    Final Verdict &amp; Answer
                  </span>
                  <span className="inline-flex items-center rounded-full bg-emerald-600 px-3.5 py-1 text-xs sm:text-sm font-black text-white shadow-xs">
                    {example.correctAnswer}
                  </span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-foreground/90">
                  {example.verdictSummary.map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
                </ul>
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                  Eliminated: {example.eliminatedSummary}
                </p>
                {example.note ? (
                  <p className="text-xs text-muted-foreground italic pt-1">
                    Note: {example.note}
                  </p>
                ) : null}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={example.relatedHref || "/pyqs/bpsc"}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-background px-3.5 py-2 text-xs font-bold text-foreground hover:border-primary hover:text-primary transition-colors"
                  >
                    <span>{example.relatedLabel || "Practice related PYQs"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/test-series/upsc-prelims-2027"
                    className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                  >
                    <span>UPSC Prelims 2027 Free Mock</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
