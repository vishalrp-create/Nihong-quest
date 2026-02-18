-- AlterTable
ALTER TABLE "GrammarPattern" ADD COLUMN     "romaji" TEXT,
ADD COLUMN     "source" TEXT;

-- AlterTable
ALTER TABLE "Kanji" ADD COLUMN     "components" TEXT[],
ADD COLUMN     "source" TEXT;
