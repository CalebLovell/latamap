-- AlterTable
ALTER TABLE "Leader" ADD COLUMN     "leaningSource" TEXT NOT NULL DEFAULT 'latamap',
ADD COLUMN     "leaningSourceUrl" TEXT;

-- CreateTable
CREATE TABLE "RegimePeriod" (
    "id" SERIAL NOT NULL,
    "countryId" INTEGER NOT NULL,
    "regime" INTEGER NOT NULL,
    "startYear" INTEGER NOT NULL,
    "endYear" INTEGER,
    "source" TEXT NOT NULL,
    "sourceUrl" TEXT,

    CONSTRAINT "RegimePeriod_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RegimePeriod_countryId_idx" ON "RegimePeriod"("countryId");

-- AddForeignKey
ALTER TABLE "RegimePeriod" ADD CONSTRAINT "RegimePeriod_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
