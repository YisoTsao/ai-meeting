-- AlterTable
ALTER TABLE "summaries" ADD COLUMN     "actionItems" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "keyQuotes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "nextSteps" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "participants" TEXT[] DEFAULT ARRAY[]::TEXT[];
