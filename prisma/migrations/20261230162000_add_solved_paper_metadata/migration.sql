-- CreateEnum
CREATE TYPE "SolvedPaperSourceType" AS ENUM ('OFFICIAL', 'MEMORY_BASED');

-- CreateEnum
CREATE TYPE "SolvedAnswerKeyStatus" AS ENUM ('FINAL', 'PROVISIONAL', 'UNOFFICIAL', 'PENDING');

-- CreateEnum
CREATE TYPE "SolvedPaperStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "SolvedPaper" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "exam" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "examDate" TIMESTAMP(3),
    "shift" TEXT,
    "setCode" TEXT,
    "title" TEXT NOT NULL,
    "shortTitle" TEXT NOT NULL,
    "description" TEXT,
    "languages" TEXT[] DEFAULT ARRAY['en']::TEXT[],
    "questionCount" INTEGER NOT NULL,
    "sourceType" "SolvedPaperSourceType" NOT NULL DEFAULT 'OFFICIAL',
    "answerKeyStatus" "SolvedAnswerKeyStatus" NOT NULL DEFAULT 'PROVISIONAL',
    "r2Key" TEXT NOT NULL,
    "r2KeyHi" TEXT,
    "r2PdfKey" TEXT,
    "contentVersion" INTEGER NOT NULL DEFAULT 1,
    "status" "SolvedPaperStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SolvedPaper_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SolvedPaper_slug_key" ON "SolvedPaper"("slug");

-- CreateIndex
CREATE INDEX "SolvedPaper_exam_status_year_idx" ON "SolvedPaper"("exam", "status", "year");

-- CreateIndex
CREATE INDEX "SolvedPaper_status_updatedAt_idx" ON "SolvedPaper"("status", "updatedAt");
