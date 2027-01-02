import Link from "next/link"
import { ArrowRight, BookOpen, BrainCircuit, Compass, FileText, FlaskConical, Sparkles } from "lucide-react"

interface FeaturedCluster {
  href: string
  badge: string
  title: string
  description: string
  Icon: typeof Sparkles
  accentClass: string
}

const FEATURED_CLUSTERS: readonly FeaturedCluster[] = [
  {
    href: "/tutorials/agentic-engineering-zero-to-hero",
    badge: "AI Engineering",
    title: "Agentic Engineering: Zero to Hero",
    description: "Production tool calling, multi-agent swarms, evaluation & 2026–2027 architecture.",
    Icon: BrainCircuit,
    accentClass: "border-indigo-500/25 bg-indigo-500/5 text-indigo-700 dark:text-indigo-300",
  },
  {
    href: "/tutorials/genai-engineer-zero-to-hero-pia8",
    badge: "GenAI Track",
    title: "GenAI Engineer: Zero to Hero",
    description: "LLM systems, RAG pipelines, structured outputs, and scalable deployment guides.",
    Icon: Sparkles,
    accentClass: "border-fuchsia-500/25 bg-fuchsia-500/5 text-fuchsia-700 dark:text-fuchsia-300",
  },
  {
    href: "/tutorials/bihar-geography-lab",
    badge: "Bihar Special",
    title: "Bihar Geography Lab",
    description: "Interactive notes on rivers, plains, minerals, soils, and climate for BPSC Prelims.",
    Icon: Compass,
    accentClass: "border-emerald-500/25 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300",
  },
  {
    href: "/tutorials/bpsc-biology-interactive-notes-1-8",
    badge: "BPSC Science",
    title: "BPSC Biology Interactive Notes",
    description: "High-yield human biology, botany, vitamins & NCERT-aligned PYQ revision notes.",
    Icon: FlaskConical,
    accentClass: "border-teal-500/25 bg-teal-500/5 text-teal-700 dark:text-teal-300",
  },
  {
    href: "/pyqs/bpsc",
    badge: "Solved PYQs",
    title: "BPSC Prelims PYQs (1992–2026)",
    description: "Bilingual free PDFs, 71st & 70th solved papers, and topic-wise practice sets.",
    Icon: FileText,
    accentClass: "border-amber-500/25 bg-amber-500/5 text-amber-800 dark:text-amber-300",
  },
  {
    href: "/iet",
    badge: "Free AI Tool",
    title: "UPSC Elimination Tool (IET)",
    description: "Intelligent Elimination Technique with worked MCQs & smart guessing math.",
    Icon: BookOpen,
    accentClass: "border-sky-500/25 bg-sky-500/5 text-sky-700 dark:text-sky-300",
  },
] as const

interface FeaturedClustersStripProps {
  heading?: string
  subheading?: string
  className?: string
}

export function FeaturedClustersStrip({
  heading = "Top-Ranked Guides, Solved PYQs & Interactive Tools",
  subheading = "Explore our most popular 2026–2027 updated learning clusters across UPSC, BPSC, and AI Engineering.",
  className = "",
}: FeaturedClustersStripProps) {
  return (
    <section
      aria-labelledby="featured-clusters-heading"
      className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 ${className}`}
    >
      <div className="space-y-1.5 mb-5">
        <h2
          id="featured-clusters-heading"
          className="text-xl sm:text-2xl font-black tracking-tight text-foreground"
        >
          {heading}
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
          {subheading}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {FEATURED_CLUSTERS.map(({ href, badge, title, description, Icon, accentClass }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs hover:border-primary/50 hover:shadow-md transition-all min-h-[44px]"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${accentClass}`}>
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{badge}</span>
                </span>
                <ArrowRight
                  className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary shrink-0"
                  aria-hidden="true"
                />
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-foreground group-hover:text-primary transition-colors leading-snug">
                {title}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
