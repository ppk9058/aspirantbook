-- CreateTable
CREATE TABLE "IetRun" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "guestKeyHash" TEXT,
    "ipHash" TEXT,
    "question" TEXT NOT NULL,
    "options" JSONB NOT NULL,
    "resultJson" JSONB,
    "status" TEXT NOT NULL DEFAULT 'completed',
    "modelUsed" TEXT,
    "claimedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IetRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IetUserQuota" (
    "userId" TEXT NOT NULL,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IetUserQuota_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "IetUsageDay" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IetUsageDay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IetGuestQuota" (
    "keyHash" TEXT NOT NULL,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IetGuestQuota_pkey" PRIMARY KEY ("keyHash")
);

-- CreateIndex
CREATE INDEX "IetRun_userId_createdAt_idx" ON "IetRun"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "IetRun_guestKeyHash_idx" ON "IetRun"("guestKeyHash");

-- CreateIndex
CREATE INDEX "IetRun_ipHash_idx" ON "IetRun"("ipHash");

-- CreateIndex
CREATE UNIQUE INDEX "IetUsageDay_userId_day_key" ON "IetUsageDay"("userId", "day");
