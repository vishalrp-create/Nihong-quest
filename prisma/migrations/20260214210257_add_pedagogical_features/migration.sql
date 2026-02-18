-- CreateEnum
CREATE TYPE "SkillType" AS ENUM ('SPEAKING', 'LISTENING', 'READING', 'WRITING', 'INTERACTION');

-- CreateEnum
CREATE TYPE "CEFRLevel" AS ENUM ('A1', 'A2', 'B1', 'B2', 'C1', 'C2');

-- CreateEnum
CREATE TYPE "ResourceType" AS ENUM ('TEXTBOOK', 'WEBSITE', 'APP', 'VIDEO', 'PODCAST', 'DICTIONARY', 'COMMUNITY', 'TOOL', 'COURSE');

-- CreateTable
CREATE TABLE "Kanji" (
    "id" TEXT NOT NULL,
    "character" TEXT NOT NULL,
    "onyomi" TEXT[],
    "kunyomi" TEXT[],
    "meanings" TEXT[],
    "jlptLevel" "JLPTLevel" NOT NULL,
    "grade" INTEGER,
    "frequency" INTEGER,
    "strokeCount" INTEGER,
    "irodoriNumber" INTEGER,
    "firstLesson" TEXT,
    "lessonBook" TEXT,
    "lessonNumber" INTEGER,
    "svgPath" TEXT,
    "svgData" TEXT,
    "radicals" TEXT[],
    "exampleWords" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Kanji_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GrammarPattern" (
    "id" TEXT NOT NULL,
    "pattern" TEXT NOT NULL,
    "patternNumber" TEXT,
    "title" TEXT,
    "explanation" TEXT,
    "exampleSentence" TEXT NOT NULL,
    "translation" TEXT,
    "jlptLevel" "JLPTLevel" NOT NULL,
    "lessonBook" TEXT NOT NULL,
    "topicName" TEXT,
    "lessonTitle" TEXT,
    "orderInLesson" INTEGER NOT NULL,
    "maruguotoMapping" TEXT,
    "relatedPatterns" TEXT[],
    "difficulty" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GrammarPattern_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CanDoStatement" (
    "id" TEXT NOT NULL,
    "statement" TEXT NOT NULL,
    "statementEn" TEXT,
    "skillType" "SkillType" NOT NULL,
    "cefrLevel" "CEFRLevel" NOT NULL,
    "jlptLevel" "JLPTLevel",
    "lessonBook" TEXT NOT NULL,
    "topicName" TEXT NOT NULL,
    "lessonTitle" TEXT NOT NULL,
    "activityNumber" INTEGER,
    "activityTitle" TEXT,
    "jfCanDoCode" TEXT,
    "jfCanDoText" TEXT,
    "jfCategory" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CanDoStatement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CanDoProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "canDoId" TEXT NOT NULL,
    "confidenceLevel" INTEGER NOT NULL DEFAULT 1,
    "lastPracticed" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CanDoProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningResource" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT,
    "description" TEXT,
    "type" "ResourceType" NOT NULL,
    "category" TEXT,
    "level" "JLPTLevel",
    "isFree" BOOLEAN NOT NULL DEFAULT true,
    "isMobile" BOOLEAN NOT NULL DEFAULT false,
    "requiresJapaneseUI" BOOLEAN NOT NULL DEFAULT false,
    "requiresJapanIP" BOOLEAN NOT NULL DEFAULT false,
    "recommendationScore" INTEGER DEFAULT 0,
    "tags" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearningResource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Kanji_character_key" ON "Kanji"("character");

-- CreateIndex
CREATE UNIQUE INDEX "Kanji_irodoriNumber_key" ON "Kanji"("irodoriNumber");

-- CreateIndex
CREATE INDEX "Kanji_jlptLevel_idx" ON "Kanji"("jlptLevel");

-- CreateIndex
CREATE INDEX "Kanji_irodoriNumber_idx" ON "Kanji"("irodoriNumber");

-- CreateIndex
CREATE INDEX "GrammarPattern_jlptLevel_lessonBook_idx" ON "GrammarPattern"("jlptLevel", "lessonBook");

-- CreateIndex
CREATE INDEX "GrammarPattern_pattern_idx" ON "GrammarPattern"("pattern");

-- CreateIndex
CREATE INDEX "CanDoStatement_jlptLevel_skillType_idx" ON "CanDoStatement"("jlptLevel", "skillType");

-- CreateIndex
CREATE INDEX "CanDoStatement_cefrLevel_idx" ON "CanDoStatement"("cefrLevel");

-- CreateIndex
CREATE UNIQUE INDEX "CanDoProgress_userId_canDoId_key" ON "CanDoProgress"("userId", "canDoId");

-- CreateIndex
CREATE INDEX "LearningResource_type_level_idx" ON "LearningResource"("type", "level");

-- AddForeignKey
ALTER TABLE "CanDoProgress" ADD CONSTRAINT "CanDoProgress_canDoId_fkey" FOREIGN KEY ("canDoId") REFERENCES "CanDoStatement"("id") ON DELETE CASCADE ON UPDATE CASCADE;
