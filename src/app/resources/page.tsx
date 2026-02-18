'use client';

import { useState } from 'react';

interface Resource {
  title: string;
  description: string;
  url: string;
  category: string;
  level?: string;
  tags: string[];
}

export default function ResourcesPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Curated resources from Awesome-Japanese
  const resources: Resource[] = [
    // Beginner Guides
    {
      title: "r/LearnJapanese Starter's Guide",
      description: "Comprehensive guide for beginners from the LearnJapanese subreddit community",
      url: "https://www.reddit.com/r/LearnJapanese/wiki/index/startersguide",
      category: "Guides",
      level: "Beginner",
      tags: ["guide", "beginner", "free"]
    },
    {
      title: "Tae Kim's Guide to Japanese Grammar",
      description: "Well-structured free grammar guide covering Japanese fundamentals",
      url: "https://www.guidetojapanese.org/learn/grammar",
      category: "Guides",
      level: "Beginner",
      tags: ["grammar", "free", "comprehensive"]
    },
    {
      title: "The Moe Way",
      description: "Modern guide with setup for visual novel text hooks and immersion tools",
      url: "https://learnjapanese.moe/guide/",
      category: "Guides",
      level: "All Levels",
      tags: ["guide", "immersion", "free"]
    },

    // Textbooks
    {
      title: "Genki Textbook Series",
      description: "The most popular Japanese textbook series for beginners",
      url: "http://genki.japantimes.co.jp/index_en",
      category: "Textbooks",
      level: "Beginner",
      tags: ["textbook", "structured", "paid"]
    },
    {
      title: "Tobira Gateway to Advanced Japanese",
      description: "Intermediate textbook for students with 250-300 hours of study",
      url: "http://tobiraweb.9640.jp/",
      category: "Textbooks",
      level: "Intermediate",
      tags: ["textbook", "intermediate", "paid"]
    },

    // Hiragana & Katakana
    {
      title: "Tofugu's Hiragana Guide",
      description: "Mnemonics-based approach to learn hiragana in 1-2 hours",
      url: "https://www.tofugu.com/japanese/learn-hiragana/",
      category: "Kana",
      level: "Beginner",
      tags: ["hiragana", "free", "mnemonics"]
    },
    {
      title: "Tofugu's Katakana Guide",
      description: "Mnemonics-based approach to learn katakana in 1-2 hours",
      url: "https://www.tofugu.com/japanese/learn-katakana/",
      category: "Kana",
      level: "Beginner",
      tags: ["katakana", "free", "mnemonics"]
    },

    // Kanji
    {
      title: "WaniKani",
      description: "SRS-based kanji learning system with mnemonics and radicals",
      url: "https://www.wanikani.com/",
      category: "Kanji",
      level: "All Levels",
      tags: ["kanji", "srs", "paid", "app"]
    },
    {
      title: "Kanji Koohii",
      description: "Community-driven kanji mnemonics based on Heisig's method",
      url: "https://kanji.koohii.com/",
      category: "Kanji",
      level: "All Levels",
      tags: ["kanji", "mnemonics", "free"]
    },

    // Vocabulary
    {
      title: "Anki",
      description: "Powerful SRS flashcard system with thousands of community decks",
      url: "https://apps.ankiweb.net/",
      category: "Vocabulary",
      level: "All Levels",
      tags: ["vocabulary", "srs", "free", "desktop"]
    },
    {
      title: "Memrise",
      description: "Gamified vocabulary learning with official and community courses",
      url: "https://www.memrise.com/",
      category: "Vocabulary",
      level: "All Levels",
      tags: ["vocabulary", "gamified", "free", "app"]
    },

    // Dictionaries
    {
      title: "Jisho.org",
      description: "Powerful Japanese-English dictionary with examples and stroke order",
      url: "https://jisho.org/",
      category: "Dictionaries",
      level: "All Levels",
      tags: ["dictionary", "free", "comprehensive"]
    },
    {
      title: "Takoboto",
      description: "Offline Japanese dictionary app with JLPT levels and examples",
      url: "https://takoboto.jp/",
      category: "Dictionaries",
      level: "All Levels",
      tags: ["dictionary", "free", "mobile", "offline"]
    },

    // Reading Practice
    {
      title: "NHK News Web Easy",
      description: "Simplified Japanese news with furigana for learners",
      url: "https://www3.nhk.or.jp/news/easy/",
      category: "Reading",
      level: "Intermediate",
      tags: ["reading", "news", "free", "furigana"]
    },
    {
      title: "Satori Reader",
      description: "Graded reading content with audio and detailed explanations",
      url: "https://www.satorireader.com/",
      category: "Reading",
      level: "All Levels",
      tags: ["reading", "audio", "paid"]
    },

    // Listening Practice
    {
      title: "JapanesePod101",
      description: "Audio and video lessons for all levels with transcripts",
      url: "https://www.japanesepod101.com/",
      category: "Listening",
      level: "All Levels",
      tags: ["listening", "podcast", "paid"]
    },

    // Community
    {
      title: "r/LearnJapanese",
      description: "Active Reddit community with 750k+ learners",
      url: "https://www.reddit.com/r/LearnJapanese/",
      category: "Community",
      level: "All Levels",
      tags: ["community", "forum", "free"]
    },
    {
      title: "HelloTalk",
      description: "Language exchange app to practice with native speakers",
      url: "https://www.hellotalk.com/",
      category: "Community",
      level: "All Levels",
      tags: ["community", "exchange", "free", "app"]
    },

    // Tools
    {
      title: "Yomichan",
      description: "Browser extension for instant dictionary lookups with popup definitions",
      url: "https://foosoft.net/projects/yomichan/",
      category: "Tools",
      level: "All Levels",
      tags: ["tool", "browser", "free", "dictionary"]
    },
    {
      title: "rikaikun (Chrome)",
      description: "Browser extension for hovering over Japanese text for instant translations",
      url: "https://chrome.google.com/webstore/detail/rikaikun/jipdnfibhldikgcjhfnomkfpcebammhp",
      category: "Tools",
      level: "All Levels",
      tags: ["tool", "browser", "free", "chrome"]
    }
  ];

  const categories = ['all', 'Guides', 'Textbooks', 'Kana', 'Kanji', 'Vocabulary', 'Dictionaries', 'Reading', 'Listening', 'Community', 'Tools'];

  const filteredResources = selectedCategory === 'all' 
    ? resources 
    : resources.filter(r => r.category === selectedCategory);

  const getCategoryIcon = (category: string) => {
    const icons: any = {
      Guides: '📚',
      Textbooks: '📖',
      Kana: '🔤',
      Kanji: '㊙️',
      Vocabulary: '📝',
      Dictionaries: '📕',
      Reading: '📰',
      Listening: '🎧',
      Community: '👥',
      Tools: '🔧'
    };
    return icons[category] || '🌟';
  };

  const getLevelColor = (level?: string) => {
    if (!level) return 'bg-gray-100 text-gray-600';
    if (level === 'Beginner') return 'bg-green-100 text-green-800';
    if (level === 'Intermediate') return 'bg-yellow-100 text-yellow-800';
    if (level === 'Advanced') return 'bg-red-100 text-red-800';
    return 'bg-blue-100 text-blue-800';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            🌟 Curated Learning Resources
          </h1>
          <p className="text-gray-600 text-lg max-w-3xl mx-auto">
            Handpicked resources from the Awesome-Japanese community collection. 
            Find the best tools, textbooks, and platforms to accelerate your Japanese learning journey.
          </p>
        </div>

        {/* Category Filter */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category !== 'all' && getCategoryIcon(category)} {category === 'all' ? 'All Resources' : category}
              </button>
            ))}
          </div>
          <div className="mt-4 text-center text-sm text-gray-600">
            Showing <span className="font-semibold text-purple-600">{filteredResources.length}</span> resources
          </div>
        </div>

        {/* Resources Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((resource, index) => (
            <a
              key={index}
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 hover:scale-105 p-6 border-2 border-transparent hover:border-purple-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="text-4xl">{getCategoryIcon(resource.category)}</div>
                {resource.level && (
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getLevelColor(resource.level)}`}>
                    {resource.level}
                  </span>
                )}
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {resource.title}
              </h3>

              <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                {resource.description}
              </p>

              <div className="flex flex-wrap gap-2">
                {resource.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 bg-purple-50 text-purple-700 rounded-lg text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-4 text-purple-600 font-semibold text-sm flex items-center gap-2">
                Visit Resource →
              </div>
            </a>
          ))}
        </div>

        {/* Footer Note */}
        <div className="mt-16 text-center bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-8">
          <p className="text-gray-700 mb-2">
            💡 <strong>Want to explore more?</strong>
          </p>
          <p className="text-gray-600 text-sm">
            Check out the full{' '}
            <a
              href="https://github.com/yudataguy/Awesome-Japanese"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-600 font-semibold hover:underline"
            >
              Awesome-Japanese
            </a>{' '}
            GitHub repository for an extensive collection of Japanese learning resources.
          </p>
        </div>
      </div>
    </div>
  );
}
