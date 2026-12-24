import { describe, it, before, after } from "node:test";
import * as assert from "node:assert/strict";
import { prisma } from "../lib/prisma";
import { NextRequest } from "next/server";
import { GET as getCoursesRoute } from "../app/api/v1/courses/route";
import { GET as getCourseDetailRoute } from "../app/api/v1/courses/[id]/route";
import { GET as getCourseLessonRoute } from "../app/api/v1/courses/[id]/lessons/[lessonId]/route";
import { enrollFreeCourse } from "../lib/services/courses.service";
import { GET as getTutorialsRoute } from "../app/api/v1/tutorials/route";
import { GET as getTutorialDetailRoute } from "../app/api/v1/tutorials/[slug]/route";

describe("API v1: Tutorial/Course catalog separation", () => {
  const nonce = Date.now();
  const tutorialSlug = `api-sep-tutorial-${nonce}`;
  const courseSlug = `api-sep-course-${nonce}`;
  let tutorialId = "";
  let courseId = "";
  let userId = "";

  before(async () => {
    const user = await prisma.user.create({
      data: { email: `api-sep-${nonce}@test.local`, name: "API Separation User" },
      select: { id: true },
    });
    userId = user.id;

    const tutorial = await prisma.course.create({
      data: {
        title: `API Separation Tutorial ${nonce}`,
        slug: tutorialSlug,
        description: "Imported HTML tutorial with blank technology",
        technology: "",
        difficulty: "BEGINNER",
        status: "PUBLISHED",
        isPublished: true,
        metadataJson: JSON.stringify({ format: "tutorial", meta: { subject: "Web Development" } }),
        chapters: {
          create: [
            {
              title: "Chapter 1",
              order: 1,
              lessons: {
                create: [
                  {
                    title: "Interactive Lesson",
                    order: 1,
                    type: "READING",
                    content: JSON.stringify([{ t: "html", bid: "b1", x: "<!doctype html><html><body><h1>Hi</h1></body></html>" }]),
                  },
                ],
              },
            },
          ],
        },
      },
    });
    tutorialId = tutorial.id;

    const course = await prisma.course.create({
      data: {
        title: `API Separation Video Course ${nonce}`,
        slug: courseSlug,
        description: "Real video course",
        difficulty: "BEGINNER",
        status: "PUBLISHED",
        isPublished: true,
        price: 0,
        isPremium: false,
        chapters: {
          create: [
            {
              title: "Chapter 1",
              order: 1,
              lessons: {
                create: [
                  {
                    title: "Video Lesson",
                    order: 1,
                    type: "VIDEO",
                    videoUrl: "https://example.com/api-sep.mp4",
                  },
                ],
              },
            },
          ],
        },
      },
    });
    courseId = course.id;
  });

  after(async () => {
    const ids = [tutorialId, courseId].filter(Boolean);
    if (ids.length > 0) {
      await prisma.enrollment.deleteMany({ where: { courseId: { in: ids } } });
      await prisma.lesson.deleteMany({ where: { chapter: { courseId: { in: ids } } } });
      await prisma.chapter.deleteMany({ where: { courseId: { in: ids } } });
      await prisma.course.deleteMany({ where: { id: { in: ids } } });
    }
    if (userId) {
      await prisma.user.deleteMany({ where: { id: userId } });
    }
  });

  it("GET /api/v1/courses lists video courses and excludes tutorials", async () => {
    const req = new NextRequest("http://127.0.0.1:3045/api/v1/courses");
    const res = await getCoursesRoute(req);
    assert.equal(res.status, 200);
    const json = await res.json();
    const ids = json.data.map((c: any) => c.id);
    assert.ok(ids.includes(courseId), "Video course must be listed");
    assert.ok(!ids.includes(tutorialId), "Tutorial must not leak into /api/v1/courses");
  });

  it("GET /api/v1/tutorials lists tutorials and excludes video courses", async () => {
    const req = new NextRequest("http://127.0.0.1:3045/api/v1/tutorials");
    const res = await getTutorialsRoute(req);
    assert.equal(res.status, 200);
    const json = await res.json();
    const slugs = json.data.map((t: any) => t.slug);
    assert.ok(slugs.includes(tutorialSlug), "Tutorial must be listed");
    assert.ok(!slugs.includes(courseSlug), "Video course must not leak into /api/v1/tutorials");
  });

  it("detail routes enforce separation with 404", async () => {
    const tutAsCourse = await getCourseDetailRoute(
      new NextRequest(`http://127.0.0.1:3045/api/v1/courses/${tutorialId}`),
      { params: Promise.resolve({ id: tutorialId }) }
    );
    assert.equal(tutAsCourse.status, 404);

    const courseAsTut = await getTutorialDetailRoute(
      new NextRequest(`http://127.0.0.1:3045/api/v1/tutorials/${courseSlug}`),
      { params: Promise.resolve({ slug: courseSlug }) }
    );
    assert.equal(courseAsTut.status, 404);
  });

  it("tutorial lesson content cannot be fetched or enrolled through the courses API", async () => {
    const tutorial = await prisma.course.findUnique({
      where: { id: tutorialId },
      include: { chapters: { include: { lessons: true } } },
    });
    const lessonId = tutorial?.chapters[0]?.lessons[0]?.id;
    assert.ok(lessonId);

    const lessonAsCourse = await getCourseLessonRoute(
      new NextRequest(`http://127.0.0.1:3045/api/v1/courses/${tutorialId}/lessons/${lessonId}`),
      { params: Promise.resolve({ id: tutorialId, lessonId }) }
    );
    assert.equal(lessonAsCourse.status, 404);

    await assert.rejects(
      () =>
        enrollFreeCourse(
          {
            userId,
            email: "api-sep@test.local",
            name: "API Separation User",
            role: "FREE",
            isGuest: false,
            authMethod: "cookie",
          },
          tutorialId
        ),
      /NOT_FOUND: Course not found/
    );
  });
});
