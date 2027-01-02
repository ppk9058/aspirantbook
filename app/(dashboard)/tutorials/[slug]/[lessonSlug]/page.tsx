import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import { SeoJsonLd } from "@/lib/seo"
import { adaptTutorialLessonSeo } from "@/lib/seo/adapters/tutorials"
import { AspirantbookTutorialView } from "@/components/editor/AspirantbookTutorialView"
import {
  deriveLessonSlug,
  findLessonBySlug,
  extractLessonText,
} from "@/lib/tutorials/lesson-slug"
import { loadTutorialWithLessons } from "@/lib/tutorials/tutorial-loader"

// Lesson routes must resolve from live data. Previously this route was ISR
// (`revalidate = 3600`) and called notFound() when the loader returned null
// (including build-time DB absence), which caused Next to cache a 404 for
// derived lesson slugs such as `/tutorials/<slug>/<title>-<id-suffix>`.
export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; lessonSlug: string }>
}): Promise<Metadata> {
  const { slug, lessonSlug } = await params

  const tutorialData = await loadTutorialWithLessons(slug)
  if (!tutorialData) {
    return {
      title: "Tutorial Lesson Not Found",
      robots: { index: false, follow: false },
    }
  }

  const { course, allLessons } = tutorialData
  const matchedLesson = findLessonBySlug(allLessons, lessonSlug)
  if (!matchedLesson) {
    return {
      title: "Tutorial Lesson Not Found",
      robots: { index: false, follow: false },
    }
  }

  const derivedSlug = deriveLessonSlug(matchedLesson)
  const previewText = extractLessonText(matchedLesson.content, 155)

  const isSingleLessonCourse = allLessons.length === 1
  const seo = adaptTutorialLessonSeo(
    {
      title: course.title,
      slug: course.slug || slug,
    },
    {
      id: matchedLesson.id,
      title: matchedLesson.title,
      slug: derivedSlug,
      description: previewText,
      isGated: Boolean((matchedLesson as any).isLockedForGuest),
      isPublished: Boolean((course as any).isPublished !== false),
      createdAt: (matchedLesson as any).createdAt || (course as any).createdAt,
      updatedAt: (matchedLesson as any).updatedAt || (course as any).updatedAt,
    }
  )

  if (isSingleLessonCourse) {
    const canonicalRoot = `/tutorials/${course.slug || slug}`
    return {
      ...seo.metadata,
      alternates: {
        ...(seo.metadata.alternates || {}),
        canonical: canonicalRoot,
      },
    }
  }

  return seo.metadata
}

export default async function TutorialLessonPage({
  params,
}: {
  params: Promise<{ slug: string; lessonSlug: string }>
}) {
  const { slug, lessonSlug } = await params

  const tutorialData = await loadTutorialWithLessons(slug)
  if (!tutorialData) {
    notFound()
  }

  const { course, chapters, allLessons, isEditor } = tutorialData
  const matchedLesson = findLessonBySlug(allLessons, lessonSlug)
  if (!matchedLesson) {
    notFound()
  }

  const derivedSlug = deriveLessonSlug(matchedLesson)
  const previewText = extractLessonText(matchedLesson.content, 155)

  const seo = adaptTutorialLessonSeo(
    {
      title: course.title,
      slug: course.slug || slug,
    },
    {
      id: matchedLesson.id,
      title: matchedLesson.title,
      slug: derivedSlug,
      description: previewText,
      isGated: Boolean((matchedLesson as any).isLockedForGuest),
      isPublished: Boolean((course as any).isPublished !== false),
      createdAt: (matchedLesson as any).createdAt || (course as any).createdAt,
      updatedAt: (matchedLesson as any).updatedAt || (course as any).updatedAt,
    }
  )

  return (
    <>
      <SeoJsonLd schemas={seo.jsonLd} />
      <AspirantbookTutorialView
        course={course as any}
        chapters={chapters as any}
        isEditor={isEditor}
        initialActiveLessonId={matchedLesson.id}
      />
    </>
  )
}
