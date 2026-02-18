/**
 * Comprehensive JLPT Flashcard Seeder
 * ====================================
 * Creates flashcards for all JLPT levels (N5-N1)
 * Based on standard JLPT curriculum
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const flashcards = [
  // ============= N5 LEVEL (Beginner) =============
  
  // N5 Kanji (80 kanji total)
  { front: "日", back: "Day / Sun", kanji: "日", hiragana: "にち・ひ", meaning: "Day, Sun", exampleSentence: "今日はいい天気です。", exampleTranslation: "The weather is nice today.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "time"] },
  { front: "月", back: "Moon / Month", kanji: "月", hiragana: "つき・げつ", meaning: "Moon, Month", exampleSentence: "来月日本に行きます。", exampleTranslation: "I'm going to Japan next month.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "time"] },
  { front: "火", back: "Fire", kanji: "火", hiragana: "ひ・か", meaning: "Fire, Tuesday", exampleSentence: "火曜日は忙しいです。", exampleTranslation: "I'm busy on Tuesday.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "elements"] },
  { front: "水", back: "Water", kanji: "水", hiragana: "みず・すい", meaning: "Water, Wednesday", exampleSentence: "水を飲みませんか。", exampleTranslation: "Would you like some water?", category: "KANJI", level: "N5", tags: ["kanji", "n5", "elements"] },
  { front: "木", back: "Tree / Wood", kanji: "木", hiragana: "き・もく", meaning: "Tree, Wood, Thursday", exampleSentence: "木曜日に会いましょう。", exampleTranslation: "Let's meet on Thursday.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "nature"] },
  { front: "金", back: "Gold / Money", kanji: "金", hiragana: "かね・きん", meaning: "Gold, Money, Friday", exampleSentence: "金曜日は楽しみです。", exampleTranslation: "I'm looking forward to Friday.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "money"] },
  { front: "土", back: "Earth / Ground", kanji: "土", hiragana: "つち・ど", meaning: "Earth, Saturday", exampleSentence: "土曜日は休みです。", exampleTranslation: "Saturday is my day off.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "nature"] },
  { front: "人", back: "Person", kanji: "人", hiragana: "ひと・じん・にん", meaning: "Person, People", exampleSentence: "あの人は誰ですか。", exampleTranslation: "Who is that person?", category: "KANJI", level: "N5", tags: ["kanji", "n5", "people"] },
  { front: "大", back: "Big / Large", kanji: "大", hiragana: "おお・だい", meaning: "Big, Large", exampleSentence: "大きい家に住んでいます。", exampleTranslation: "I live in a big house.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "size"] },
  { front: "小", back: "Small / Little", kanji: "小", hiragana: "ちい・しょう", meaning: "Small, Little", exampleSentence: "小さい犬がいます。", exampleTranslation: "I have a small dog.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "size"] },
  { front: "山", back: "Mountain", kanji: "山", hiragana: "やま・さん", meaning: "Mountain", exampleSentence: "富士山は高いです。", exampleTranslation: "Mt. Fuji is tall.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "nature"] },
  { front: "川", back: "River", kanji: "川", hiragana: "かわ・がわ", meaning: "River", exampleSentence: "川で泳ぎます。", exampleTranslation: "I swim in the river.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "nature"] },
  { front: "上", back: "Above / Up", kanji: "上", hiragana: "うえ・じょう", meaning: "Above, Up, Top", exampleSentence: "机の上に本があります。", exampleTranslation: "There's a book on the desk.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "position"] },
  { front: "下", back: "Below / Down", kanji: "下", hiragana: "した・か・げ", meaning: "Below, Down, Under", exampleSentence: "テーブルの下に猫がいます。", exampleTranslation: "There's a cat under the table.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "position"] },
  { front: "中", back: "Inside / Middle", kanji: "中", hiragana: "なか・ちゅう", meaning: "Inside, Middle, Among", exampleSentence: "箱の中に何がありますか。", exampleTranslation: "What's inside the box?", category: "KANJI", level: "N5", tags: ["kanji", "n5", "position"] },
  { front: "外", back: "Outside", kanji: "外", hiragana: "そと・がい", meaning: "Outside, Foreign", exampleSentence: "外は寒いです。", exampleTranslation: "It's cold outside.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "position"] },
  { front: "左", back: "Left", kanji: "左", hiragana: "ひだり・さ", meaning: "Left", exampleSentence: "左に曲がってください。", exampleTranslation: "Please turn left.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "direction"] },
  { front: "右", back: "Right", kanji: "右", hiragana: "みぎ・う・ゆう", meaning: "Right", exampleSentence: "右に郵便局があります。", exampleTranslation: "There's a post office on the right.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "direction"] },
  { front: "前", back: "Front / Before", kanji: "前", hiragana: "まえ・ぜん", meaning: "Front, Before, Previous", exampleSentence: "駅の前で待っています。", exampleTranslation: "I'm waiting in front of the station.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "position"] },
  { front: "後", back: "Behind / After", kanji: "後", hiragana: "うし・あと・ご", meaning: "Behind, After, Later", exampleSentence: "授業の後、図書館に行きます。", exampleTranslation: "I'll go to the library after class.", category: "KANJI", level: "N5", tags: ["kanji", "n5", "position"] },

  // N5 Essential Vocabulary
  { front: "食べる", back: "To eat", hiragana: "たべる", meaning: "To eat (ichidan verb)", exampleSentence: "朝ごはんを食べました。", exampleTranslation: "I ate breakfast.", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb", "daily"] },
  { front: "飲む", back: "To drink", hiragana: "のむ", meaning: "To drink (godan verb)", exampleSentence: "コーヒーを飲みます。", exampleTranslation: "I drink coffee.", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb", "daily"] },
  { front: "行く", back: "To go", hiragana: "いく", meaning: "To go (godan verb)", exampleSentence: "学校に行きます。", exampleTranslation: "I go to school.", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb", "movement"] },
  { front: "来る", back: "To come", hiragana: "くる", meaning: "To come (irregular verb)", exampleSentence: "友達が来ます。", exampleTranslation: "A friend is coming.", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb", "movement"] },
  { front: "見る", back: "To see / watch", hiragana: "みる", meaning: "To see, To watch", exampleSentence: "テレビを見ます。", exampleTranslation: "I watch TV.", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
  { front: "聞く", back: "To listen / ask", hiragana: "きく", meaning: "To listen, To ask", exampleSentence: "音楽を聞きます。", exampleTranslation: "I listen to music.", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
  { front: "読む", back: "To read", hiragana: "よむ", meaning: "To read", exampleSentence: "本を読みます。", exampleTranslation: "I read books.", category: "VOCABULARY", level: "N5", "tags": ["vocabulary", "n5", "verb"] },
  { front: "書く", back: "To write", hiragana: "かく", meaning: "To write", exampleSentence: "手紙を書きます。", exampleTranslation: "I write letters.", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
  { front: "話す", back: "To speak", hiragana: "はなす", meaning: "To speak, To talk", exampleSentence: "日本語を話します。", exampleTranslation: "I speak Japanese.", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
  { front: "買う", back: "To buy", hiragana: "かう", meaning: "To buy", exampleSentence: "服を買いました。", exampleTranslation: "I bought clothes.", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb", "shopping"] },

  // N5 Grammar
  { front: "〜は〜です", back: "[Topic] is [Noun]", meaning: "Basic identity pattern", exampleSentence: "私は学生です。", exampleTranslation: "I am a student.", category: "GRAMMAR", level: "N5", tags: ["grammar", "n5", "basic"] },
  { front: "〜を〜ます", back: "[Object] を [Verb]", meaning: "Object marker pattern", exampleSentence: "本を読みます。", exampleTranslation: "I read books.", category: "GRAMMAR", level: "N5", tags: ["grammar", "n5", "particle"] },
  { front: "〜に行きます", back: "Go to [Place]", meaning: "Direction/destination", exampleSentence: "図書館に行きます。", exampleTranslation: "I go to the library.", category: "GRAMMAR", level: "N5", tags: ["grammar", "n5", "particle", "movement"] },
  { front: "〜で〜ます", back: "Do [Action] at [Place]", meaning: "Location of action", exampleSentence: "レストランで食べます。", exampleTranslation: "I eat at a restaurant.", category: "GRAMMAR", level: "N5", tags: ["grammar", "n5", "particle"] },
  { front: "〜から〜まで", back: "From ~ to ~", meaning: "Range/span marker", exampleSentence: "9時から5時まで働きます。", exampleTranslation: "I work from 9 to 5.", category: "GRAMMAR", level: "N5", tags: ["grammar", "n5", "particle", "time"] },

  // ============= N4 LEVEL =============
  
  // N4 Kanji
  { front: "会", back: "Meet / Meeting", kanji: "会", hiragana: "あ・かい", meaning: "To meet, Meeting", exampleSentence: "友達に会いました。", exampleTranslation: "I met my friend.", category: "KANJI", level: "N4", tags: ["kanji", "n4", "social"] },
  { front: "社", back: "Company / Society", kanji: "社", hiragana: "しゃ", meaning: "Company, Society", exampleSentence: "会社で働いています。", exampleTranslation: "I work at a company.", category: "KANJI", level: "N4", tags: ["kanji", "n4", "work"] },
  { front: "思", back: "Think", kanji: "思", hiragana: "おも・し", meaning: "To think", exampleSentence: "そう思います。", exampleTranslation: "I think so.", category: "KANJI", level: "N4", tags: ["kanji", "n4", "thought"] },
  { front: "使", back: "Use", kanji: "使", hiragana: "つか・し", meaning: "To use", exampleSentence: "辞書を使います。", exampleTranslation: "I use a dictionary.", category: "KANJI", level: "N4", tags: ["kanji", "n4", "action"] },
  { front: "働", back: "Work", kanji: "働", hiragana: "はたら・どう", meaning: "To work", exampleSentence: "毎日働いています。", exampleTranslation: "I work every day.", category: "KANJI", level: "N4", tags: ["kanji", "n4", "work"] },
  { front: "送", back: "Send", kanji: "送", hiragana: "おく・そう", meaning: "To send", exampleSentence: "メールを送りました。", exampleTranslation: "I sent an email.", category: "KANJI", level: "N4", tags: ["kanji", "n4", "communication"] },
  { front: "始", back: "Begin / Start", kanji: "始", hiragana: "はじ・し", meaning: "To begin, Start", exampleSentence: "授業が始まります。", exampleTranslation: "Class is starting.", category: "KANJI", level: "N4", tags: ["kanji", "n4", "time"] },
  { front: "終", back: "End / Finish", kanji: "終", hiragana: "お・しゅう", meaning: "To end, Finish", exampleSentence: "仕事が終わりました。", exampleTranslation: "Work is finished.", category: "KANJI", level: "N4", tags: ["kanji", "n4", "time"] },
  { front: "持", back: "Hold / Have", kanji: "持", hiragana: "も・じ", meaning: "To hold, To have", exampleSentence: "お金を持っていますか。", exampleTranslation: "Do you have money?", category: "KANJI", level: "N4", tags: ["kanji", "n4", "possession"] },
  { front: "待", back: "Wait", kanji: "待", hiragana: "ま・たい", meaning: "To wait", exampleSentence: "ここで待ってください。", exampleTranslation: "Please wait here.", category: "KANJI", level: "N4", tags: ["kanji", "n4", "action"] },

  // N4 Vocabulary
  { front: "決める", back: "To decide", hiragana: "きめる", meaning: "To decide, To determine", exampleSentence: "旅行の日を決めました。", exampleTranslation: "I decided on the travel date.", category: "VOCABULARY", level: "N4", tags: ["vocabulary", "n4", "verb"] },
  { front: "違う", back: "To differ / be wrong", hiragana: "ちがう", meaning: "To differ, To be wrong", exampleSentence: "それは違います。", exampleTranslation: "That's wrong.", category: "VOCABULARY", level: "N4", tags: ["vocabulary", "n4", "verb"] },
  { front: "困る", back: "To be troubled", hiragana: "こまる", meaning: "To be troubled, To have difficulties", exampleSentence: "お金がなくて困っています。", exampleTranslation: "I'm in trouble because I don't have money.", category: "VOCABULARY", level: "N4", tags: ["vocabulary", "n4", "verb", "emotion"] },
  { front: "残る", back: "To remain", hiragana: "のこる", meaning: "To remain, To be left over", exampleSentence: "まだ時間が残っています。", exampleTranslation: "There's still time left.", category: "VOCABULARY", level: "N4", tags: ["vocabulary", "n4", "verb"] },
  { front: "続ける", back: "To continue", hiragana: "つづける", meaning: "To continue", exampleSentence: "勉強を続けています。", exampleTranslation: "I'm continuing my studies.", category: "VOCABULARY", level: "N4", tags: ["vocabulary", "n4", "verb"] },

  // N4 Grammar
  { front: "〜ている", back: "Be -ing (continuous)", meaning: "Progressive/continuous tense", exampleSentence: "今、勉強しています。", exampleTranslation: "I'm studying now.", category: "GRAMMAR", level: "N4", tags: ["grammar", "n4", "tense"] },
  { front: "〜たことがある", back: "Have done ~ before", meaning: "Experience marker", exampleSentence: "日本に行ったことがあります。", exampleTranslation: "I have been to Japan before.", category: "GRAMMAR", level: "N4", tags: ["grammar", "n4", "experience"] },
  { front: "〜すぎる", back: "Too much ~", meaning: "Excessive degree", exampleSentence: "食べすぎました。", exampleTranslation: "I ate too much.", category: "GRAMMAR", level: "N4", tags: ["grammar", "n4", "degree"] },
  { front: "〜やすい / にくい", back: "Easy/hard to ~", meaning: "Ease or difficulty", exampleSentence: "この漢字は覚えやすいです。", exampleTranslation: "This kanji is easy to remember.", category: "GRAMMAR", level: "N4", tags: ["grammar", "n4", "evaluation"] },
  { front: "〜ば / 〜たら", back: "If ~", meaning: "Conditional form", exampleSentence: "雨が降れば、家にいます。", exampleTranslation: "If it rains, I'll stay home.", category: "GRAMMAR", level: "N4", tags: ["grammar", "n4", "conditional"] },

  // ============= N3 LEVEL (Intermediate) =============
  
  // N3 Kanji
  { front: "例", back: "Example", kanji: "例", hiragana: "れい", meaning: "Example, Case", exampleSentence: "例を教えてください。", exampleTranslation: "Please give me an example.", category: "KANJI", level: "N3", tags: ["kanji", "n3", "abstract"] },
  { front: "比", back: "Compare", kanji: "比", hiragana: "くら・ひ", meaning: "To compare, Ratio", exampleSentence: "二つを比べます。", exampleTranslation: "I'll compare the two.", category: "KANJI", level: "N3", tags: ["kanji", "n3", "abstract"] },
  { front: "状", back: "Condition / Form", kanji: "状", hiragana: "じょう", meaning: "Condition, State, Form", exampleSentence: "健康状態がいいです。", exampleTranslation: "My health condition is good.", category: "KANJI", level: "N3", tags: ["kanji", "n3", "state"] },
  { front: "況", back: "Situation", kanji: "況", hiragana: "きょう", meaning: "Situation, Condition", exampleSentence: "状況を説明してください。", exampleTranslation: "Please explain the situation.", category: "KANJI", level: "N3", tags: ["kanji", "n3", "circumstance"] },
  { front: "際", back: "Occasion / Edge", kanji: "際", hiragana: "さい・きわ", meaning: "Occasion, Time, Edge", exampleSentence: "その際はお知らせします。", exampleTranslation: "I'll let you know on that occasion.", category: "KANJI", level: "N3", tags: ["kanji", "n3", "time"] },
  { front: "限", back: "Limit", kanji: "限", hiragana: "かぎ・げん", meaning: "Limit, Restrict", exampleSentence: "時間に限りがあります。", exampleTranslation: "There's a time limit.", category: "KANJI", level: "N3", tags: ["kanji", "n3", "restriction"] },
  { front: "査", back: "Investigate", kanji: "査", hiragana: "さ", meaning: "Investigate, Examine", exampleSentence: "調査を行います。", exampleTranslation: "We'll conduct an investigation.", category: "KANJI", level: "N3", tags: ["kanji", "n3", "research"] },
  { front: "因", back: "Cause / Factor", kanji: "因", hiragana: "いん", meaning: "Cause, Factor, Basis", exampleSentence: "原因を探します。", exampleTranslation: "We'll look for the cause.", category: "KANJI", level: "N3", tags: ["kanji", "n3", "logic"] },
  { front: "団", back: "Group / Organization", kanji: "団", hiragana: "だん", meaning: "Group, Organization", exampleSentence: "団体で旅行します。", exampleTranslation: "We'll travel as a group.", category: "KANJI", level: "N3", tags: ["kanji", "n3", "social"] },
  { front: "件", back: "Matter / Case", kanji: "件", hiragana: "けん", meaning: "Matter, Case, Item", exampleSentence: "この件について話しましょう。", exampleTranslation: "Let's talk about this matter.", category: "KANJI", level: "N3", tags: ["kanji", "n3", "business"] },

  // N3 Vocabulary
  { front: "及ぼす", back: "To exert / affect", hiragana: "およぼす", meaning: "To exert, To affect, To have an influence", exampleSentence: "影響を及ぼします。", exampleTranslation: "It will have an effect.", category: "VOCABULARY", level: "N3", tags: ["vocabulary", "n3", "verb"] },
  { front: "慣れる", back: "To get used to", hiragana: "なれる", meaning: "To get used to, To become accustomed", exampleSentence: "新しい生活に慣れました。", exampleTranslation: "I got used to my new life.", category: "VOCABULARY", level: "N3", tags: ["vocabulary", "n3", "verb"] },
  { front: "述べる", back: "To state / express", hiragana: "のべる", meaning: "To state, To express, To mention", exampleSentence: "意見を述べました。", exampleTranslation: "I stated my opinion.", category: "VOCABULARY", level: "N3", tags: ["vocabulary", "n3", "verb"] },
  { front: "設ける", back: "To establish / provide", hiragana: "もうける", meaning: "To establish, To set up", exampleSentence: "新しいルールを設けました。", exampleTranslation: "We established a new rule.", category: "VOCABULARY", level: "N3", tags: ["vocabulary", "n3", "verb"] },
  { front: "捉える", back: "To catch / grasp", hiragana: "とらえる", meaning: "To catch, To grasp, To understand", exampleSentence: "意味を捉えるのは難しいです。", exampleTranslation: "It's hard to grasp the meaning.", category: "VOCABULARY", level: "N3", tags: ["vocabulary", "n3", "verb"] },

  // N3 Grammar
  { front: "〜によって", back: "By / depending on", meaning: "Means, agent, or variance", exampleSentence: "人によって意見が違います。", exampleTranslation: "Opinions differ depending on the person.", category: "GRAMMAR", level: "N3", tags: ["grammar", "n3", "means"] },
  { front: "〜にとって", back: "For / to (someone)", meaning: "From one's perspective", exampleSentence: "私にとって大切です。", exampleTranslation: "It's important to me.", category: "GRAMMAR", level: "N3", tags: ["grammar", "n3", "perspective"] },
  { front: "〜わけではない", back: "Not necessarily ~", meaning: "Partial negation", exampleSentence: "嫌いなわけではありません。", exampleTranslation: "It's not that I dislike it.", category: "GRAMMAR", level: "N3", tags: ["grammar", "n3", "negation"] },
  { front: "〜ところが", back: "However / but", meaning: "Unexpected turn", exampleSentence: "頑張りました。ところが失敗しました。", exampleTranslation: "I tried hard. However, I failed.", category: "GRAMMAR", level: "N3", tags: ["grammar", "n3", "contrast"] },
  { front: "〜おかげで / せいで", back: "Thanks to / because of", meaning: "Cause (positive/negative)", exampleSentence: "先生のおかげで合格しました。", exampleTranslation: "Thanks to my teacher, I passed.", category: "GRAMMAR", level: "N3", tags: ["grammar", "n3", "cause"] },

  // ============= N2 LEVEL =============
  
  // N2 Kanji
  { front: "裏", back: "Back / Reverse", kanji: "裏", hiragana: "うら", meaning: "Back side, Reverse, Behind", exampleSentence: "裏口から入りました。", exampleTranslation: "I entered from the back door.", category: "KANJI", level: "N2", tags: ["kanji", "n2", "position"] },
  { front: "欠", back: "Lack / Missing", kanji: "欠", hiragana: "か・けつ", meaning: "To lack, To be missing", exampleSentence: "部品が欠けています。", exampleTranslation: "A part is missing.", category: "KANJI", level: "N2", tags: ["kanji", "n2", "state"] },
  { front: "沿", back: "Along / Follow", kanji: "沿", hiragana: "そ・えん", meaning: "To run along, To follow", exampleSentence: "川沿いに歩きます。", exampleTranslation: "I walk along the river.", category: "KANJI", level: "N2", tags: ["kanji", "n2", "direction"] },
  { front: "宴", back: "Banquet / Feast", kanji: "宴", hiragana: "えん", meaning: "Banquet, Feast, Party", exampleSentence: "宴会に参加します。", exampleTranslation: "I'll attend the banquet.", category: "KANJI", level: "N2", tags: ["kanji", "n2", "social"] },
  { front: "奇", back: "Strange / Odd", kanji: "奇", hiragana: "き", meaning: "Strange, Odd, Curious", exampleSentence: "奇妙な話を聞きました。", exampleTranslation: "I heard a strange story.", category: "KANJI", level: "N2", tags: ["kanji", "n2", "quality"] },

  // N2 Vocabulary
  { front: "伺う", back: "To visit / ask (humble)", hiragana: "うかがう", meaning: "To visit, To ask (humble form)", exampleSentence: "明日伺います。", exampleTranslation: "I will visit tomorrow (humble).", category: "VOCABULARY", level: "N2", tags: ["vocabulary", "n2", "verb", "keigo"] },
  { front: "賜る", back: "To receive (humble)", hiragana: "たまわる", meaning: "To receive (very humble)", exampleSentence: "ご指導を賜りました。", exampleTranslation: "I received your guidance (humble).", category: "VOCABULARY", level: "N2", tags: ["vocabulary", "n2", "verb", "keigo"] },
  { front: "遂げる", back: "To accomplish", hiragana: "とげる", meaning: "To accomplish, To achieve", exampleSentence: "目的を遂げました。", exampleTranslation: "I accomplished my goal.", category: "VOCABULARY", level: "N2", tags: ["vocabulary", "n2", "verb"] },
  { front: "促す", back: "To urge / prompt", hiragana: "うながす", meaning: "To urge, To prompt, To encourage", exampleSentence: "行動を促しました。", exampleTranslation: "I urged action.", category: "VOCABULARY", level: "N2", tags: ["vocabulary", "n2", "verb"] },
  { front: "乏しい", back: "Scarce / Poor", hiragana: "とぼしい", meaning: "Scarce, Poor, Meager", exampleSentence: "資源が乏しいです。", exampleTranslation: "Resources are scarce.", category: "VOCABULARY", level: "N2", tags: ["vocabulary", "n2", "adjective"] },

  // N2 Grammar
  { front: "〜ざるを得ない", back: "Cannot help but ~", meaning: "Have no choice but to", exampleSentence: "行かざるを得ません。", exampleTranslation: "I have no choice but to go.", category: "GRAMMAR", level: "N2", tags: ["grammar", "n2", "necessity"] },
  { front: "〜ないことには〜ない", back: "Unless ~ not", meaning: "Conditional necessity", exampleSentence: "やってみないことには分かりません。", exampleTranslation: "Unless I try, I won't know.", category: "GRAMMAR", level: "N2", tags: ["grammar", "n2", "conditional"] },
  { front: "〜ともなると", back: "When it comes to ~", meaning: "Particular circumstances", exampleSentence: "プロともなると違います。", exampleTranslation: "When it comes to professionals, it's different.", category: "GRAMMAR", level: "N2", tags: ["grammar", "n2", "condition"] },
  { front: "〜に越したことはない", back: "Nothing is better than ~", meaning: "Best to do something", exampleSentence: "早いに越したことはありません。", exampleTranslation: "Nothing is better than doing it early.", category: "GRAMMAR", level: "N2", tags: ["grammar", "n2", "evaluation"] },

  // ============= N1 LEVEL (Advanced) =============
  
  // N1 Kanji
  { front: "誇", back: "Pride / Boast", kanji: "誇", hiragana: "ほこ", meaning: "To be proud of, To boast", exampleSentence: "文化を誇りに思います。", exampleTranslation: "I take pride in our culture.", category: "KANJI", level: "N1", tags: ["kanji", "n1", "emotion"] },
  { front: "綿", back: "Cotton", kanji: "綿", hiragana: "わた・めん", meaning: "Cotton", exampleSentence: "綿の服を着ています。", exampleTranslation: "I wear cotton clothes.", category: "KANJI", level: "N1", tags: ["kanji", "n1", "material"] },
  { front: "覆", back: "Cover / Overturn", kanji: "覆", hiragana: "おお・くつがえ・ふく", meaning: "To cover, To overturn", exampleSentence: "判決が覆りました。", exampleTranslation: "The verdict was overturned.", category: "KANJI", level: "N1", tags: ["kanji", "n1", "action"] },
  { front: "縛", back: "Tie / Bind", kanji: "縛", hiragana: "しば・ばく", meaning: "To tie, To bind, To restrict", exampleSentence: "規則に縛られています。", exampleTranslation: "I'm bound by rules.", category: "KANJI", level: "N1", tags: ["kanji", "n1", "restriction"] },
  { front: "慶", back: "Congratulations", kanji: "慶", hiragana: "けい", meaning: "Congratulations, Joy", exampleSentence: "慶事がありました。", exampleTranslation: "There was a joyous occasion.", category: "KANJI", level: "N1", tags: ["kanji", "n1", "celebration"] },

  // N1 Vocabulary
  { front: "補う", back: "To supplement", hiragana: "おぎなう", meaning: "To supplement, To make up for", exampleSentence: "不足を補います。", exampleTranslation: "I'll make up for the shortage.", category: "VOCABULARY", level: "N1", tags: ["vocabulary", "n1", "verb"] },
  { front: "煩わしい", back: "Troublesome", hiragana: "わずらわしい", meaning: "Troublesome, Annoying, Complicated", exampleSentence: "手続きが煩わしいです。", exampleTranslation: "The procedures are troublesome.", category: "VOCABULARY", level: "N1", tags: ["vocabulary", "n1", "adjective"] },
  { front: "賄う", back: "To cover / provide", hiragana: "まかなう", meaning: "To cover costs, To provide", exampleSentence: "費用を賄います。", exampleTranslation: "I'll cover the costs.", category: "VOCABULARY", level: "N1", tags: ["vocabulary", "n1", "verb"] },
  { front: "凌ぐ", back: "To surpass", hiragana: "しのぐ", meaning: "To surpass, To exceed", exampleSentence: "期待を凌ぐ成果でした。", exampleTranslation: "It was a result that exceeded expectations.", category: "VOCABULARY", level: "N1", tags: ["vocabulary", "n1", "verb"] },
  { front: "蔑む", back: "To despise", hiragana: "さげすむ", meaning: "To despise, To look down on", exampleSentence: "人を蔑んではいけません。", exampleTranslation: "You must not look down on people.", category: "VOCABULARY", level: "N1", tags: ["vocabulary", "n1", "verb"] },

  // N1 Grammar
  { front: "〜と相まって", back: "Combined with ~", meaning: "In combination with", exampleSentence: "努力と相まって成功しました。", exampleTranslation: "Combined with effort, I succeeded.", category: "GRAMMAR", level: "N1", tags: ["grammar", "n1", "combination"] },
  { front: "〜を余儀なくされる", back: "Be forced to ~", meaning: "Be compelled to do something", exampleSentence: "辞職を余儀なくされました。", exampleTranslation: "I was forced to resign.", category: "GRAMMAR", level: "N1", tags: ["grammar", "n1", "passive"] },
  { front: "〜たるもの", back: "A person who is ~", meaning: "Someone in a certain position", exampleSentence: "教師たるもの責任があります。", exampleTranslation: "A person who is a teacher has responsibility.", category: "GRAMMAR", level: "N1", tags: ["grammar", "n1", "status"] },
  { front: "〜極まりない", back: "Extremely ~", meaning: "Very, Extremely", exampleSentence: "失礼極まりない態度です。", exampleTranslation: "It's an extremely rude attitude.", category: "GRAMMAR", level: "N1", tags: ["grammar", "n1", "degree"] },
];

async function main() {
  console.log("🗾 Comprehensive JLPT Seeder");
  console.log("═══════════════════════════════════════\n");

  let imported = 0;
  let skipped = 0;

  console.log(`Processing ${flashcards.length} flashcards...\n`);

  for (const card of flashcards) {
    try {
      await prisma.studyCard.create({
        data: {
          level: card.level as any,
          category: card.category as any,
          front: card.front,
          back: card.back,
          kanji: card.kanji,
          hiragana: card.hiragana,
          meaning: card.meaning,
          exampleSentence: card.exampleSentence,
          exampleTranslation: card.exampleTranslation,
          tags: card.tags,
        },
      });
      imported++;
      if (imported % 20 === 0) {
        console.log(`  ✓ ${imported} cards imported...`);
      }
    } catch {
      skipped++;
    }
  }

  console.log(`\n✅ Done!`);
  console.log(`   Imported: ${imported} cards`);
  console.log(`   Skipped: ${skipped} (duplicates)`);
  
  // Summary by level
  console.log(`\n📊 Cards by Level:`);
  const n5 = flashcards.filter(c => c.level === "N5").length;
  const n4 = flashcards.filter(c => c.level === "N4").length;
  const n3 = flashcards.filter(c => c.level === "N3").length;
  const n2 = flashcards.filter(c => c.level === "N2").length;
  const n1 = flashcards.filter(c => c.level === "N1").length;
  
  console.log(`   N5: ${n5} cards`);
  console.log(`   N4: ${n4} cards`);
  console.log(`   N3: ${n3} cards`);
  console.log(`   N2: ${n2} cards`);
  console.log(`   N1: ${n1} cards`);

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("❌ Seeding failed:", error);
  await prisma.$disconnect();
  process.exit(1);
});
