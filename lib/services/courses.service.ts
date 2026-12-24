import { prisma } from "@/lib/prisma";
import { Viewer } from "@/lib/api/v1/viewer";
import {
  CourseSummaryDto,
  CourseDetailDto,
  CourseChapterDto,
  CourseLessonItemDto,
  CourseLessonDetailDto,
  MyLearningDto,
  MyLearningItemDto,
  CareerTrackDto,
  CareerTrackDetailDto,
} from "@aspirantbook/shared";

import { parseCourseMetadata, readSectionFlags } from "@/lib/courses/metadata-schema";
import { deriveRatingDistribution } from "@/lib/courses/ratings";
import { loadCourseSyllabus } from "@/lib/courses/syllabus";
import { generateCourseCoverSvg, isValidThumbnailUrl } from "@/lib/courses/cover-fallback";
import { isTutorialCatalogEntry } from "@/lib/courses/format";

export async function getCoursesList(
  viewer: Viewer,
  query?: { category?: string; search?: string; cursor?: string; limit?: number }
): Promise<CourseSummaryDto[]> {
  const where: any = { isPublished: true };
  if (query?.category && query.category !== "All") {
    where.difficulty = query.category;
  }
  if (query?.search) {
    where.title = { contains: query.search, mode: "insensitive" };
  }

  const courses = await prisma.course.findMany({
    where,
    include: {
      units: { orderBy: { order: "asc" } },
      chapters: {
        include: {
          lessons: {
            select: {
              id: true,
              type: true,
              videoUrl: true,
              attachmentType: true,
              attachmentName: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: query?.limit ? Math.min(query.limit, 50) : 50,
  });

  // Text tutorials live exclusively under /tutorials (v1 /tutorials).
  const courseRows = courses.filter((c) => !isTutorialCatalogEntry(c));

  let enrolledSet = new Set<string>();
  if (viewer.userId) {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: viewer.userId },
      select: { courseId: true },
    });
    enrolledSet = new Set(enrollments.map((e) => e.courseId));
  }

  return courseRows.map((c) => {
    const chaptersCount = c.chapters.length;
    let lessonsCount = 0;
    c.chapters.forEach((ch) => {
      lessonsCount += ch.lessons.length;
    });

    return {
      id: c.id,
      title: c.title,
      slug: c.slug,
      description: c.description,
      thumbnailUrl: c.thumbnailUrl,
      difficulty: c.difficulty,
      duration: c.duration,
      rating: c.rating,
      enrollmentCount: c.enrollmentCount,
      isFree: (c.price ?? 0) === 0 || !c.isPremium,
      price: c.price ?? 0,
      chaptersCount,
      lessonsCount,
      isEnrolled: enrolledSet.has(c.id),
    };
  });
}

export async function getCourseDetail(
  viewer: Viewer,
  courseIdOrSlug: string
): Promise<CourseDetailDto> {
  const course = await prisma.course.findFirst({
    where: {
      OR: [{ id: courseIdOrSlug }, { slug: courseIdOrSlug }],
      isPublished: true,
    },
    include: {
      units: { orderBy: { order: "asc" } },
      chapters: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  if (!course) {
    throw new Error("NOT_FOUND: Course not found");
  }

  // Tutorials are served by /api/v1/tutorials, never the courses detail route.
  if (isTutorialCatalogEntry(course)) {
    throw new Error("NOT_FOUND: Course not found");
  }

  let isEnrolled = false;
  let completedLessonIds = new Set<string>();

  if (viewer.userId) {
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: viewer.userId,
          courseId: course.id,
        },
      },
    });
    isEnrolled = Boolean(enrollment);

    const lessonIds = course.chapters.flatMap((ch) => ch.lessons.map((l) => l.id));
    const progresses = await prisma.progress.findMany({
      where: {
        userId: viewer.userId,
        lessonId: { in: lessonIds },
        completed: true,
      },
      select: { lessonId: true },
    });
    completedLessonIds = new Set(progresses.map((p) => p.lessonId));
  }

  const isCourseFree = (course.price ?? 0) === 0 || !course.isPremium;

  const chapters: CourseChapterDto[] = course.chapters.map((ch) => {
    const lessons: CourseLessonItemDto[] = ch.lessons.map((l) => {
      const isLocked = !isEnrolled && !isCourseFree && !l.isTrial;
      return {
        id: l.id,
        title: l.title,
        durationText: l.durationText || `${l.duration || 10} mins`,
        duration: l.duration,
        isTrial: l.isTrial,
        order: l.order,
        isLocked,
        isCompleted: completedLessonIds.has(l.id),
        titleHi: l.titleHi,
        scheduledAt: l.scheduledAt ? l.scheduledAt.toISOString() : null,
      };
    });

    return {
      id: ch.id,
      title: ch.title,
      order: ch.order,
      titleHi: ch.titleHi,
      unitId: ch.unitId,
      subtopics: ch.subtopics,
      subtopicsHi: ch.subtopicsHi,
      lessons,
    };
  });

  let totalLessons = 0;
  chapters.forEach((ch) => {
    totalLessons += ch.lessons.length;
  });

// ── Additive v2 payload ────────────────────────────────────────────────────
  const metaResult = parseCourseMetadata(course.metadataJson);
  const meta = metaResult.ok ? metaResult.data : {};
  const sections = readSectionFlags(meta);

  const safeThumbnail = isValidThumbnailUrl(course.thumbnailUrl)
    ? course.thumbnailUrl!
    : generateCourseCoverSvg({
        title: course.title,
        category: course.technology || undefined,
        brand: (meta as any).brand || undefined,
      });

  const courseSummary: CourseSummaryDto = {
    id: course.id,
    title: course.title,
    slug: course.slug,
    description: course.description,
    thumbnailUrl: safeThumbnail,
    difficulty: course.difficulty,
    duration: course.duration,
    rating: course.rating,
    enrollmentCount: course.enrollmentCount,
    isFree: isCourseFree,
    price: course.price ?? 0,
    chaptersCount: chapters.length,
    lessonsCount: totalLessons,
    isEnrolled,
    titleHi: course.titleHi,
    subtitle: course.subtitle,
    subtitleHi: course.subtitleHi,
    descriptionHi: course.descriptionHi,
  };

  const units = ((course as any).units || []).map((unit: any) => ({
    id: unit.id,
    title: unit.title,
    titleHi: unit.titleHi,
    tags: unit.tags,
    order: unit.order,
  }));

  const reviews = await prisma.review.findMany({
    where: { courseId: course.id },
    select: { rating: true },
  });
  const ratingSummary = deriveRatingDistribution(reviews);

  const syllabusView = await loadCourseSyllabus(course.id);

  return {
    course: courseSummary,
    chapters,
    isEnrolled,
    units,
    hero: {
      metrics: (meta.heroMetrics || []).map((m) => ({
        value: m.value,
        valueHi: m.valueHi,
        label: m.label,
        labelHi: m.labelHi,
      })),
      pillTags: meta.pillTags || [],
      pillTagsHi: meta.pillTagsHi || [],
      firstClassDate: meta.firstClassDate || null,
      lateJoinerText: meta.lateJoinerTemplate || null,
      lateJoinerTextHi: meta.lateJoinerTemplateHi || null,
      instructor: meta.instructor || null,
    },
    teachers: (meta.teachers || []).map((t) => ({
      name: t.name,
      nameHi: t.nameHi,
      role: t.role ?? null,
      roleHi: t.roleHi ?? null,
      subject: t.subject ?? null,
      experience: t.experience ?? null,
      qualification: t.qualification ?? null,
      qualificationHi: t.qualificationHi ?? null,
      avatar: t.avatar ?? null,
      bio: t.bio ?? null,
      bioHi: t.bioHi ?? null,
    })),
    faqs: (meta.faqs || []).map((f) => ({
      question: f.question,
      questionHi: f.questionHi,
      answer: f.answer,
      answerHi: f.answerHi,
    })),
    aboutHighlights: meta.aboutHighlights || [],
    aboutHighlightsHi: meta.aboutHighlightsHi || [],
    ratingSummary,
    syllabus: {
      hasSyllabus: syllabusView.hasSyllabus,
      papers: syllabusView.papers.map((paper) => ({
        id: paper.id,
        key: paper.key,
        title: paper.title,
        titleHi: paper.titleHi,
        marks: paper.marks,
        durationMinutes: paper.durationMinutes,
        introText: paper.introText,
        introTextHi: paper.introTextHi,
        sections: paper.sections.map((section) => ({
          id: section.id,
          title: section.title,
          titleHi: section.titleHi,
          subtopics: section.subtopics,
          subtopicsHi: section.subtopicsHi,
          unitId: section.unitId,
          unitTitle: section.unitTitle,
          totalQuestions: section.stats.totalQuestions,
          byYear: section.stats.byYear,
        })),
      })),
    },
    sections,
    theme: (course.theme as any) || (meta as any).theme || null,
    goalLabel: (meta as any).goalLabel || meta.targetText || course.technology || null,
    goalLabelHi: (meta as any).goalLabelHi || null,
    enrollCtaLabel: (meta as any).enrollCtaLabel || null,
    enrollCtaLabelHi: (meta as any).enrollCtaLabelHi || null,
    enrollHelperText: (meta as any).enrollHelperText || null,
    enrollHelperTextHi: (meta as any).enrollHelperTextHi || null,
    badges: (meta as any).badges || null,
    whatYouGet: (meta as any).whatYouGet || [],
    howItWorks: (meta as any).howItWorks || [],
    tabsConfig: (meta as any).tabsConfig || null,
  };
}

export async function enrollFreeCourse(
  viewer: Viewer,
  courseId: string
): Promise<{ success: boolean; enrolledAt: string }> {
  if (!viewer.userId) {
    throw new Error("UNAUTHORIZED: Must be logged in to enroll in course");
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      price: true,
      isPremium: true,
      isPublished: true,
      metadataJson: true,
      externalId: true,
      chapters: {
        select: {
          lessons: {
            select: {
              type: true,
              videoUrl: true,
              attachmentType: true,
              attachmentName: true,
            },
          },
        },
      },
    },
  });

  if (!course || !course.isPublished) {
    throw new Error("NOT_FOUND: Course not found or not published");
  }

  // Text tutorials are read under /tutorials; they are not enrollable courses.
  if (isTutorialCatalogEntry(course)) {
    throw new Error("NOT_FOUND: Course not found or not published");
  }

  const isFree = (course.price ?? 0) === 0 || !course.isPremium;
  if (!isFree) {
    throw new Error("FORBIDDEN: Paid courses must be purchased on website");
  }

  const enrollment = await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: viewer.userId,
        courseId,
      },
    },
    update: {},
    create: {
      userId: viewer.userId,
      courseId,
    },
  });

  await prisma.course.update({
    where: { id: courseId },
    data: { enrollmentCount: { increment: 1 } },
  });

  return {
    success: true,
    enrolledAt: enrollment.enrolledAt.toISOString(),
  };
}

/**
 * B13: this read used to load the whole course (every chapter, every lesson,
 * including each lesson's content and slides) to find one lesson, and then write
 * to `Progress` — a mutation on a GET, executed before the access check, so even
 * a locked lesson created a progress row for the learner.
 *
 * It now selects just the course header row, the requested lesson (verified to
 * belong to the course), and a list of lesson ids for prev/next navigation.
 * Nothing is written: progress is recorded only through the explicit progress
 * endpoint. Missing media/duration is returned as null instead of a
 * sample-video URL and a made-up "10 mins".
 */
export async function getCourseLesson(
  viewer: Viewer,
  courseSlug: string,
  lessonId: string
): Promise<CourseLessonDetailDto> {
  const course = await prisma.course.findFirst({
    where: {
      OR: [{ id: courseSlug }, { slug: courseSlug }],
      isPublished: true,
    },
    select: {
      id: true,
      title: true,
      slug: true,
      price: true,
      isPremium: true,
      metadataJson: true,
      externalId: true,
      chapters: {
        select: {
          lessons: {
            select: {
              type: true,
              videoUrl: true,
              attachmentType: true,
              attachmentName: true,
            },
          },
        },
      },
    },
  });

  if (!course) {
    throw new Error("NOT_FOUND: Course not found");
  }

  // Tutorial lessons are served by /api/v1/tutorials/:slug/lessons/:id.
  if (isTutorialCatalogEntry(course)) {
    throw new Error("NOT_FOUND: Course not found");
  }

  const targetLesson = await prisma.lesson.findFirst({
    where: {
      id: lessonId,
      chapter: { courseId: course.id },
    },
    select: {
      id: true,
      title: true,
      videoUrl: true,
      content: true,
      duration: true,
      durationText: true,
      isTrial: true,
      chapter: { select: { title: true } },
    },
  });

  if (!targetLesson) {
    throw new Error("NOT_FOUND: Lesson not found");
  }

  // Read-only access state. No upsert: opening a lesson is a GET.
  let isEnrolled = false;
  let isCompleted = false;

  if (viewer.userId) {
    const [enrollment, progress] = await Promise.all([
      prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: viewer.userId,
            courseId: course.id,
          },
        },
        select: { id: true },
      }),
      prisma.progress.findUnique({
        where: {
          userId_lessonId: {
            userId: viewer.userId,
            lessonId,
          },
        },
        select: { completed: true },
      }),
    ]);

    isEnrolled = Boolean(enrollment);
    isCompleted = Boolean(progress?.completed);
  }

  const isCourseFree = (course.price ?? 0) === 0 || !course.isPremium;
  const isLocked = !isEnrolled && !isCourseFree && !targetLesson.isTrial;

  if (isLocked) {
    throw new Error("FORBIDDEN: Lesson is locked. Please enroll in this course to watch.");
  }

  // Ids only: enough to compute prev/next in the same chapter-then-lesson order
  // the old full include used, without loading any lesson bodies.
  const orderedLessons = await prisma.lesson.findMany({
    where: { chapter: { courseId: course.id } },
    select: { id: true },
    orderBy: [{ chapter: { order: "asc" } }, { order: "asc" }],
  });

  const targetIdx = orderedLessons.findIndex((l) => l.id === lessonId);
  const prevLessonId = targetIdx > 0 ? orderedLessons[targetIdx - 1].id : null;
  const nextLessonId =
    targetIdx >= 0 && targetIdx < orderedLessons.length - 1
      ? orderedLessons[targetIdx + 1].id
      : null;

  return {
    id: targetLesson.id,
    title: targetLesson.title,
    courseTitle: course.title,
    courseSlug: course.slug,
    chapterTitle: targetLesson.chapter.title,
    videoUrl: targetLesson.videoUrl ?? null,
    content: targetLesson.content ?? null,
    durationText:
      targetLesson.durationText ??
      (targetLesson.duration ? `${targetLesson.duration} mins` : null),
    isCompleted,
    isLocked: false,
    navigation: {
      prevLessonId,
      nextLessonId,
    },
  };
}

export async function updateCourseLessonProgress(
  viewer: Viewer,
  lessonId: string,
  completed: boolean,
  timeSpent?: number
): Promise<{ success: boolean }> {
  if (!viewer.userId) {
    throw new Error("UNAUTHORIZED: Must be logged in to update lesson progress");
  }

  await prisma.progress.upsert({
    where: {
      userId_lessonId: {
        userId: viewer.userId,
        lessonId,
      },
    },
    update: {
      completed,
      lastAccessed: new Date(),
      ...(timeSpent ? { timeSpent: { increment: timeSpent } } : {}),
    },
    create: {
      userId: viewer.userId,
      lessonId,
      completed,
      timeSpent: timeSpent || 0,
    },
  });

  return { success: true };
}

export async function getMyLearning(viewer: Viewer): Promise<MyLearningDto> {
  if (!viewer.userId) {
    throw new Error("UNAUTHORIZED: Must be logged in to access My Learning");
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: viewer.userId },
    include: {
      course: {
        include: {
          chapters: {
            include: {
              lessons: { select: { id: true } },
            },
          },
        },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });

  const allLessonIds = enrollments.flatMap((e) =>
    e.course.chapters.flatMap((ch) => ch.lessons.map((l) => l.id))
  );

  const completedProgresses = await prisma.progress.findMany({
    where: {
      userId: viewer.userId,
      lessonId: { in: allLessonIds },
      completed: true,
    },
    select: { lessonId: true },
  });

  const completedSet = new Set(completedProgresses.map((p) => p.lessonId));

  const enrolledCourses: MyLearningItemDto[] = enrollments.map((e) => {
    const courseLessons = e.course.chapters.flatMap((ch) => ch.lessons.map((l) => l.id));
    const totalLessons = courseLessons.length;
    const completedCount = courseLessons.filter((id) => completedSet.has(id)).length;
    const progressPercent =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    return {
      courseId: e.course.id,
      title: e.course.title,
      slug: e.course.slug,
      thumbnailUrl: e.course.thumbnailUrl,
      totalLessons,
      completedLessons: completedCount,
      progressPercent,
      enrolledAt: e.enrolledAt.toISOString(),
      lastLessonId: courseLessons[0] || null,
    };
  });

  return { enrolledCourses };
}

export async function getCareerTracks(viewer: Viewer): Promise<CareerTrackDto[]> {
  const tracks = await prisma.track.findMany({
    where: { isPublished: true },
    include: {
      courses: { select: { courseId: true } },
    },
    orderBy: { order: "asc" },
  });

  return tracks.map((t) => ({
    id: t.id,
    title: t.title,
    slug: t.slug,
    type: t.type,
    description: t.description,
    thumbnail: t.thumbnail,
    totalCourses: t.courses.length,
  }));
}

export async function getCareerTrackDetail(
  viewer: Viewer,
  trackIdOrSlug: string
): Promise<CareerTrackDetailDto> {
  const track = await prisma.track.findFirst({
    where: {
      OR: [{ id: trackIdOrSlug }, { slug: trackIdOrSlug }],
      isPublished: true,
    },
    include: {
      courses: {
        include: {
          course: true,
        },
      },
    },
  });

  if (!track) {
    throw new Error("NOT_FOUND: Career track not found");
  }

  let enrolledSet = new Set<string>();
  if (viewer.userId) {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: viewer.userId },
      select: { courseId: true },
    });
    enrolledSet = new Set(enrollments.map((e) => e.courseId));
  }

  const courses = track.courses.map((tc) => ({
    id: tc.course.id,
    title: tc.course.title,
    slug: tc.course.slug,
    thumbnailUrl: tc.course.thumbnailUrl,
    difficulty: tc.course.difficulty,
    duration: tc.course.duration,
    isEnrolled: enrolledSet.has(tc.course.id),
  }));

  return {
    track: {
      id: track.id,
      title: track.title,
      slug: track.slug,
      type: track.type,
      description: track.description,
      thumbnail: track.thumbnail,
      totalCourses: courses.length,
    },
    courses,
  };
}
