/**
 * Audio Exercise Seeder
 * ======================
 * Creates listening comprehension exercises linked to audio files
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const audioExercises = [
  // N5 Audio Exercises
  {
    level: "N5",
    category: "LISTENING",
    front: "Listening Exercise 1",
    back: "Listen and answer: What time does the store open?",
    meaning: "Time expression practice",
    exampleSentence: "お店は何時に開きますか。",
    exampleTranslation: "What time does the store open?",
    audioUrl: "/api/audio/1.mp3",
    tags: ["listening", "n5", "time", "daily-life"],
  },
  {
    level: "N5",
    category: "LISTENING",
    front: "Listening Exercise 2",
    back: "Listen and answer: Where is the person going?",
    meaning: "Location and direction",
    exampleSentence: "どこに行きますか。",
    exampleTranslation: "Where are you going?",
    audioUrl: "/api/audio/2.mp3",
    tags: ["listening", "n5", "location", "direction"],
  },
  {
    level: "N5",
    category: "LISTENING",
    front: "Listening Exercise 3",
    back: "Listen and answer: What does the person want to eat?",
    meaning: "Food vocabulary",
    exampleSentence: "何を食べたいですか。",
    exampleTranslation: "What do you want to eat?",
    audioUrl: "/api/audio/3.mp3",
    tags: ["listening", "n5", "food", "daily-life"],
  },
  {
    level: "N5",
    category: "LISTENING",
    front: "Listening Exercise 4",
    back: "Listen and identify: What day of the week is mentioned?",
    meaning: "Days of the week",
    exampleSentence: "何曜日ですか。",
    exampleTranslation: "What day of the week is it?",
    audioUrl: "/api/audio/4.mp3",
    tags: ["listening", "n5", "time", "calendar"],
  },
  {
    level: "N5",
    category: "LISTENING",
    front: "Listening Exercise 5",
    back: "Listen and answer: How many people are there?",
    meaning: "Counting people",
    exampleSentence: "何人いますか。",
    exampleTranslation: "How many people are there?",
    audioUrl: "/api/audio/5.mp3",
    tags: ["listening", "n5", "numbers", "counters"],
  },
  {
    level: "N5",
    category: "LISTENING",
    front: "Listening Exercise 6",
    back: "Listen and answer: What is the weather like?",
    meaning: "Weather expressions",
    exampleSentence: "天気はどうですか。",
    exampleTranslation: "How's the weather?",
    audioUrl: "/api/audio/6.mp3",
    tags: ["listening", "n5", "weather", "adjectives"],
  },
  {
    level: "N5",
    category: "LISTENING",
    front: "Listening Exercise 7",
    back: "Listen and answer: What does the person do on weekends?",
    meaning: "Hobby and activities",
    exampleSentence: "週末は何をしますか。",
    exampleTranslation: "What do you do on weekends?",
    audioUrl: "/api/audio/7.mp3",
    tags: ["listening", "n5", "hobbies", "weekend"],
  },
  {
    level: "N5",
    category: "LISTENING",
    front: "Listening Exercise 8",
    back: "Listen and answer: How much does it cost?",
    meaning: "Shopping and prices",
    exampleSentence: "いくらですか。",
    exampleTranslation: "How much is it?",
    audioUrl: "/api/audio/8.mp3",
    tags: ["listening", "n5", "shopping", "money"],
  },
  {
    level: "N5",
    category: "LISTENING",
    front: "Listening Exercise 9",
    back: "Listen and answer: Where is the bathroom?",
    meaning: "Asking for directions",
    exampleSentence: "トイレはどこですか。",
    exampleTranslation: "Where is the bathroom?",
    audioUrl: "/api/audio/9.mp3",
    tags: ["listening", "n5", "location", "questions"],
  },
  {
    level: "N5",
    category: "LISTENING",
    front: "Listening Exercise 10",
    back: "Listen and answer: What time do they meet?",
    meaning: "Making plans",
    exampleSentence: "何時に会いますか。",
    exampleTranslation: "What time shall we meet?",
    audioUrl: "/api/audio/10.mp3",
    tags: ["listening", "n5", "time", "plans"],
  },

  // N4 Audio Exercises  
  {
    level: "N4",
    category: "LISTENING",
    front: "Listening Exercise 11",
    back: "Listen and answer: Why is the person late?",
    meaning: "Giving reasons",
    exampleSentence: "どうして遅れましたか。",
    exampleTranslation: "Why were you late?",
    audioUrl: "/api/audio/11.mp3",
    tags: ["listening", "n4", "reasons", "explanation"],
  },
  {
    level: "N4",
    category: "LISTENING",
    front: "Listening Exercise 12",
    back: "Listen and answer: What happened yesterday?",
    meaning: "Past events narrative",
    exampleSentence: "昨日何がありましたか。",
    exampleTranslation: "What happened yesterday?",
    audioUrl: "/api/audio/12.mp3",
    tags: ["listening", "n4", "past", "narrative"],
  },
  {
    level: "N4",
    category: "LISTENING",
    front: "Listening Exercise 13",
    back: "Listen and answer: What are the person's plans?",
    meaning: "Future intentions",
    exampleSentence: "これからどうするつもりですか。",
    exampleTranslation: "What do you intend to do from now?",
    audioUrl: "/api/audio/13.mp3",
    tags: ["listening", "n4", "future", "plans"],
  },
  {
    level: "N4",
    category: "LISTENING",
    front: "Listening Exercise 14",
    back: "Listen and identify: What's the speaker's opinion?",
    meaning: "Expressing opinions",
    exampleSentence: "あなたはどう思いますか。",
    exampleTranslation: "What do you think?",
    audioUrl: "/api/audio/14.mp3",
    tags: ["listening", "n4", "opinion", "expression"],
  },
  {
    level: "N4",
    category: "LISTENING",
    front: "Listening Exercise 15",
    back: "Listen and answer: What problem occurred?",
    meaning: "Describing problems",
    exampleSentence: "どんな問題がありましたか。",
    exampleTranslation: "What kind of problem occurred?",
    audioUrl: "/api/audio/15.mp3",
    tags: ["listening", "n4", "problems", "difficulty"],
  },

  // N3 Audio Exercises
  {
    level: "N3",
    category: "LISTENING",
    front: "Listening Exercise 16",
    back: "Listen and summarize: What's the main point?",
    meaning: "Main idea comprehension",
    exampleSentence: "話の要点は何ですか。",
    exampleTranslation: "What's the main point of the story?",
    audioUrl: "/api/audio/16.mp3",
    tags: ["listening", "n3", "summary", "main-idea"],
  },
  {
    level: "N3",
    category: "LISTENING",
    front: "Listening Exercise 17",
    back: "Listen and infer: What will happen next?",
    meaning: "Prediction and inference",
    exampleSentence: "次に何が起こると思いますか。",
    exampleTranslation: "What do you think will happen next?",
    audioUrl: "/api/audio/17.mp3",
    tags: ["listening", "n3", "inference", "prediction"],
  },
  {
    level: "N3",
    category: "LISTENING",
    front: "Listening Exercise 18",
    back: "Listen and analyze: What's the speaker's attitude?",
    meaning: "Understanding tone and attitude",
    exampleSentence: "話し手の態度はどうですか。",
    exampleTranslation: "What's the speaker's attitude?",
    audioUrl: "/api/audio/18.mp3",
    tags: ["listening", "n3", "attitude", "tone"],
  },
  {
    level: "N3",
    category: "LISTENING",
    front: "Listening Exercise 19",
    back: "Listen and identify: What's the relationship between speakers?",
    meaning: "Social relationships",
    exampleSentence: "二人の関係は何ですか。",
    exampleTranslation: "What's the relationship between the two people?",
    audioUrl: "/api/audio/19.mp3",
    tags: ["listening", "n3", "relationships", "context"],
  },
  {
    level: "N3",
    category: "LISTENING",
    front: "Listening Exercise 20",
    back: "Listen and answer: What's the cause of the situation?",
    meaning: "Cause and effect",
    exampleSentence: "その原因は何ですか。",
    exampleTranslation: "What's the cause of that?",
    audioUrl: "/api/audio/20.mp3",
    tags: ["listening", "n3", "cause", "logic"],
  },

  // N2 Audio Exercises
  {
    level: "N2",
    category: "LISTENING",
    front: "Listening Exercise 21",
    back: "Listen and interpret: What's implied but not stated?",
    meaning: "Reading between the lines",
    exampleSentence: "暗示されていることは何ですか。",
    exampleTranslation: "What is being implied?",
    audioUrl: "/api/audio/21.mp3",
    tags: ["listening", "n2", "implication", "nuance"],
  },
  {
    level: "N2",
    category: "LISTENING",
    front: "Listening Exercise 22",
    back: "Listen and evaluate: What's the speaker's true intention?",
    meaning: "Understanding intentions",
    exampleSentence: "話し手の本当の意図は何ですか。",
    exampleTranslation: "What's the speaker's true intention?",
    audioUrl: "/api/audio/22.mp3",
    tags: ["listening", "n2", "intention", "depth"],
  },
  {
    level: "N2",
    category: "LISTENING",
    front: "Listening Exercise 23",
    back: "Listen and critique: What assumptions does the speaker make?",
    meaning: "Critical listening",
    exampleSentence: "話し手はどんな仮定をしていますか。",
    exampleTranslation: "What assumptions is the speaker making?",
    audioUrl: "/api/audio/23.mp3",
    tags: ["listening", "n2", "assumptions", "critical"],
  },

  // N1 Audio Exercises
  {
    level: "N1",
    category: "LISTENING",
    front: "Listening Exercise 24",
    back: "Listen and analyze: What rhetorical devices are used?",
    meaning: "Advanced discourse analysis",
    exampleSentence: "どんな修辞技法が使われていますか。",
    exampleTranslation: "What rhetorical devices are being used?",
    audioUrl: "/api/audio/24.mp3",
    tags: ["listening", "n1", "rhetoric", "analysis"],
  },
  {
    level: "N1",
    category: "LISTENING",
    front: "Listening Exercise 25",
    back: "Listen and evaluate: What cultural context is important?",
    meaning: "Cultural comprehension",
    exampleSentence: "どんな文化的背景が重要ですか。",
    exampleTranslation: "What cultural background is important?",
    audioUrl: "/api/audio/25.mp3",
    tags: ["listening", "n1", "culture", "context"],
  },
];

async function main() {
  console.log("🎧 Audio Exercise Seeder");
  console.log("═══════════════════════════════════════\n");

  let imported = 0;
  let skipped = 0;

  console.log(`Processing ${audioExercises.length} audio exercises...\n`);

  for (const exercise of audioExercises) {
    try {
      await prisma.studyCard.create({
        data: {
          level: exercise.level as any,
          category: exercise.category as any,
          front: exercise.front,
          back: exercise.back,
          meaning: exercise.meaning,
          exampleSentence: exercise.exampleSentence,
          exampleTranslation: exercise.exampleTranslation,
          audioUrl: exercise.audioUrl,
          tags: exercise.tags,
        },
      });
      imported++;
    } catch {
      skipped++;
    }
  }

  console.log(`\n✅ Done!`);
  console.log(`   Imported: ${imported} audio exercises`);
  console.log(`   Skipped: ${skipped} (duplicates or errors)`);

  // Summary by level
  console.log(`\n📊 Audio Exercises by Level:`);
  const n5 = audioExercises.filter(c => c.level === "N5").length;
  const n4 = audioExercises.filter(c => c.level === "N4").length;
  const n3 = audioExercises.filter(c => c.level === "N3").length;
  const n2 = audioExercises.filter(c => c.level === "N2").length;
  const n1 = audioExercises.filter(c => c.level === "N1").length;

  console.log(`   N5: ${n5} exercises`);
  console.log(`   N4: ${n4} exercises`);
  console.log(`   N3: ${n3} exercises`);
  console.log(`   N2: ${n2} exercises`);
  console.log(`   N1: ${n1} exercises`);

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("❌ Seeding failed:", error);
  await prisma.$disconnect();
  process.exit(1);
});
