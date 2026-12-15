-- AlterTable
ALTER TABLE "Book" ADD COLUMN     "original_price" INTEGER,
ALTER COLUMN "price" DROP NOT NULL,
ALTER COLUMN "price" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ExamSeries" ADD COLUMN     "original_price" INTEGER,
ADD COLUMN     "price" INTEGER;

-- CreateTable
CREATE TABLE "ItemPurchase" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "itemType" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "orderId" TEXT,
    "paymentId" TEXT,
    "amount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ItemPurchase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ItemPurchase_userId_idx" ON "ItemPurchase"("userId");

-- CreateIndex
CREATE INDEX "ItemPurchase_itemType_itemId_idx" ON "ItemPurchase"("itemType", "itemId");

-- CreateIndex
CREATE UNIQUE INDEX "ItemPurchase_userId_itemType_itemId_key" ON "ItemPurchase"("userId", "itemType", "itemId");

-- AddForeignKey
ALTER TABLE "ItemPurchase" ADD CONSTRAINT "ItemPurchase_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
