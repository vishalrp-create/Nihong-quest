'use client';

import { useState, useEffect } from 'react';

interface GrammarPattern {
  id: string;
  pattern: string;
  patternNumber: string | null;
  title: string | null;
  exampleSentence: string;
  translation: string | null;
  jlptLevel: string;
  lessonBook: string;
  topicName: string | null;
  lessonTitle: string | null;
  difficulty: number;
  romaji: string | null;
  source: string | null;
}

export default function GrammarPage() {
  const [patterns, setPatterns] = useState<GrammarPattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState('N5');
  const [selectedBook, setSelectedBook] = useState('all');
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 100;

  useEffect(() => {
    setPage(0);
    fetchPatterns(0);
  }, [selectedLevel, selectedBook]);

  const fetchPatterns = async (pageNum = page) => {
    setLoading(true);
    try {
      let url = `/api/grammar?level=${selectedLevel}&limit=${PAGE_SIZE}&offset=${pageNum * PAGE_SIZE}`;
      if (selectedBook !== 'all') {
        url += `&book=${selectedBook}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        setPatterns(data.data);
        setTotalCount(data.totalCount);
      }
    } catch (error) {
      console.error('Error fetching grammar patterns:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: number) => {
    const colors = [
      'bg-green-100 text-green-800',
      'bg-blue-100 text-blue-800',
      'bg-yellow-100 text-yellow-800',
      'bg-orange-100 text-orange-800',
      'bg-red-100 text-red-800'
    ];
    return colors[Math.min(difficulty - 1, 4)];
  };

  const getDifficultyLabel = (difficulty: number) => {
    const labels = ['Basic', 'Elementary', 'Intermediate', 'Advanced', 'Expert'];
    return labels[Math.min(difficulty - 1, 4)];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            📖 Grammar Patterns
          </h1>
          <p className="text-gray-600 text-lg">
            Master 1,082 grammar patterns from Irodori &amp; JLPT N5–N1
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-wrap gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">JLPT Level</label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="N5">N5 (Beginner)</option>
                <option value="N4">N4 (Elementary)</option>
                <option value="N3">N3 (Intermediate)</option>
                <option value="N2">N2 (Upper-Intermediate)</option>
                <option value="N1">N1 (Advanced)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Source / Book</label>
              <select
                value={selectedBook}
                onChange={(e) => setSelectedBook(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Sources</option>
                <option value="入門">Irodori 入門</option>
                <option value="初級1">Irodori 初級1</option>
                <option value="初級2">Irodori 初級2</option>
                <option value="JLPT N5">JLPT N5</option>
                <option value="JLPT N4">JLPT N4</option>
                <option value="JLPT N3">JLPT N3</option>
                <option value="JLPT N2">JLPT N2</option>
                <option value="JLPT N1">JLPT N1</option>
              </select>
            </div>

            <div className="flex-1"></div>

            <div className="flex items-end">
              <div className="text-sm text-gray-600">
                <span className="font-semibold text-blue-600">{totalCount}</span> patterns
              </div>
            </div>
          </div>
        </div>

        {/* Grammar Pattern List */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading grammar patterns...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {patterns.map((pattern) => (
              <div
                key={pattern.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-200 p-6 border-l-4 border-blue-500"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {pattern.patternNumber && (
                      <span className="text-3xl">{pattern.patternNumber}</span>
                    )}
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-1">
                        {pattern.pattern}
                      </h3>
                      {pattern.topicName && (
                        <p className="text-sm text-gray-500">
                          {pattern.topicName} → {pattern.lessonTitle}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(pattern.difficulty)}`}>
                      {getDifficultyLabel(pattern.difficulty)}
                    </span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                      {pattern.lessonBook}
                    </span>
                    {pattern.source && (
                      <span className={`text-xs px-2 py-0.5 rounded-full ${pattern.source === 'irodori' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                        {pattern.source}
                      </span>
                    )}
                  </div>
                </div>

                {/* Example Sentence */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
                  <div className="mb-2">
                    <span className="text-xs font-semibold text-blue-800 uppercase tracking-wide">Example</span>
                  </div>
                  <p className="text-xl text-gray-900 mb-2 font-medium">
                    {pattern.exampleSentence}
                  </p>
                  {pattern.romaji && (
                    <p className="text-sm text-gray-500 mb-1 italic">
                      {pattern.romaji}
                    </p>
                  )}
                  {pattern.translation && (
                    <p className="text-gray-600 italic">
                      {pattern.translation}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {patterns.length === 0 && (
              <div className="text-center py-20">
                <p className="text-gray-500 text-lg">No grammar patterns found for this selection.</p>
              </div>
            )}

            {/* Pagination */}
            {totalCount > PAGE_SIZE && (
              <div className="flex justify-center items-center gap-4 mt-8">
                <button
                  onClick={() => { const p = page - 1; setPage(p); fetchPatterns(p); }}
                  disabled={page === 0}
                  className="px-5 py-2 bg-white rounded-lg shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed text-blue-600 font-medium transition-all"
                >
                  ← Prev
                </button>
                <span className="text-sm text-gray-600">
                  Page <span className="font-semibold text-blue-600">{page + 1}</span> of{' '}
                  <span className="font-semibold">{Math.ceil(totalCount / PAGE_SIZE)}</span>
                </span>
                <button
                  onClick={() => { const p = page + 1; setPage(p); fetchPatterns(p); }}
                  disabled={(page + 1) * PAGE_SIZE >= totalCount}
                  className="px-5 py-2 bg-white rounded-lg shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed text-blue-600 font-medium transition-all"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
