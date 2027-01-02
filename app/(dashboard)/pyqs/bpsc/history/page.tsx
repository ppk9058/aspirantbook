import type { Metadata } from "next"
import { notFound } from "next/navigation"
import BpscSpokePageView from "@/components/pyqs/BpscSpokePageView"
import { getBpscSpokeBySlug } from "@/lib/pyqs/bpsc-programmatic-data"
import { canonicalUrl } from "@/lib/seo"

export const revalidate = 3600
const spoke = getBpscSpokeBySlug("history")!

export const metadata: Metadata = {
  title: spoke.metaTitle,
  description: spoke.metaDescription,
  alternates: { canonical: canonicalUrl(`/pyqs/bpsc/${spoke.slug}`) },
}

export default function BpscHistoryPage() {
  if (!spoke) notFound()
  return <BpscSpokePageView spoke={spoke} />
}
