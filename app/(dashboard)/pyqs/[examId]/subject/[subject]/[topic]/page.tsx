import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SubjectQuestionsView } from "@/components/pyqs/solved/SubjectQuestionsView"
import { getExamSubjectDetail, getStaticSubjectRouteParams, PYQS_BROWSE_BY_SUBJECT_ENABLED } from "@/lib/pyqs/subject-index"
import { canonicalUrl, getBaseUrl } from "@/lib/seo"

export const revalidate = 3600
export const dynamicParams = true

export async function generateStaticParams() {
  if (!PYQS_BROWSE_BY_SUBJECT_ENABLED) return []
  return getStaticSubjectRouteParams("bpsc").topics
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ examId: string; subject: string; topic: string }>
}): Promise<Metadata> {
  if (!PYQS_BROWSE_BY_SUBJECT_ENABLED) {
    return { title: "Topic Not Found", robots: { index: false, follow: false } }
  }
  const { examId, subject, topic } = await params
  const detail = await getExamSubjectDetail(examId, subject, topic)
  if (!detail || !detail.chip) {
    return { title: "Topic Not Found", robots: { index: false, follow: false } }
  }
  const baseUrl = getBaseUrl()
  const path = `/pyqs/${detail.index.examSlug}/subject/${detail.subject.slug}/${detail.chip.slug}`
  const url = canonicalUrl(path, baseUrl) || path
  return {
    title: `${detail.index.examName} ${detail.chip.name} (${detail.subject.name}) PYQs — Solved Questions`,
    description: `${detail.questions.length} solved ${detail.index.examName} questions on ${detail.chip.name} under ${detail.subject.name}, with answers and explanations.`,
    alternates: { canonical: url },
  }
}

export default async function ExamSubjectTopicPage({
  params,
}: {
  params: Promise<{ examId: string; subject: string; topic: string }>
}) {
  if (!PYQS_BROWSE_BY_SUBJECT_ENABLED) {
    notFound()
  }
  const { examId, subject, topic } = await params
  const detail = await getExamSubjectDetail(examId, subject, topic)
  if (!detail || !detail.chip) {
    notFound()
  }
  return (
    <SubjectQuestionsView
      index={detail.index}
      subject={detail.subject}
      chip={detail.chip}
      questions={detail.questions}
    />
  )
}
