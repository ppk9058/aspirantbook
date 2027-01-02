import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SubjectQuestionsView } from "@/components/pyqs/solved/SubjectQuestionsView"
import { getExamSubjectDetail, getStaticSubjectRouteParams, PYQS_BROWSE_BY_SUBJECT_ENABLED } from "@/lib/pyqs/subject-index"
import { canonicalUrl, getBaseUrl } from "@/lib/seo"

export const revalidate = 3600
export const dynamicParams = true

export async function generateStaticParams() {
  if (!PYQS_BROWSE_BY_SUBJECT_ENABLED) return []
  return getStaticSubjectRouteParams("bpsc").subjects
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ examId: string; subject: string }>
}): Promise<Metadata> {
  if (!PYQS_BROWSE_BY_SUBJECT_ENABLED) {
    return { title: "Subject Not Found", robots: { index: false, follow: false } }
  }
  const { examId, subject } = await params
  const detail = await getExamSubjectDetail(examId, subject)
  if (!detail) {
    return { title: "Subject Not Found", robots: { index: false, follow: false } }
  }
  const baseUrl = getBaseUrl()
  const path = `/pyqs/${detail.index.examSlug}/subject/${detail.subject.slug}`
  const url = canonicalUrl(path, baseUrl) || path
  return {
    title: `${detail.index.examName} ${detail.subject.name} PYQs — Solved Questions & Answers`,
    description: `${detail.questions.length} solved ${detail.index.examName} ${detail.subject.name} previous year questions with answers and explanations.`,
    alternates: { canonical: url },
  }
}

export default async function ExamSubjectPage({
  params,
}: {
  params: Promise<{ examId: string; subject: string }>
}) {
  if (!PYQS_BROWSE_BY_SUBJECT_ENABLED) {
    notFound()
  }
  const { examId, subject } = await params
  const detail = await getExamSubjectDetail(examId, subject)
  if (!detail) {
    notFound()
  }
  return (
    <SubjectQuestionsView
      index={detail.index}
      subject={detail.subject}
      chip={null}
      questions={detail.questions}
    />
  )
}
