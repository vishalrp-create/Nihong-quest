'use client';

import { useState, useEffect } from 'react';

interface Kanji {
  id: string;
  character: string;
  onyomi: string[];
  kunyomi: string[];
  meanings: string[];
  jlptLevel: string;
  irodoriNumber: number | null;
  firstLesson: string | null;
  lessonBook: string | null;
  svgPath: string | null;
  strokeCount: number | null;
  components: string[];
  source: string | null;
  exampleWords: any;
}

export default function KanjiPage() {
  const [kanji, setKanji] = useState<Kanji[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState('N5');
  const [selectedBook, setSelectedBook] = useState('all');
  const [selectedKanji, setSelectedKanji] = useState<Kanji | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [sortBy, setSortBy] = useState<'default' | 'strokes'>('strokes');
  const [minStrokes, setMinStrokes] = useState<number | ''>('');
  const [maxStrokes, setMaxStrokes] = useState<number | ''>('');
  const PAGE_SIZE = 200;

  const sortKanji = (items: Kanji[]) => {
    if (sortBy === 'strokes') {
      return [...items].sort((a, b) => (a.strokeCount || 0) - (b.strokeCount || 0));
    }
    return items;
  };

  useEffect(() => {
    setPage(0);
    fetchKanji(0);
  }, [selectedLevel, selectedBook]);

  const fetchKanji = async (pageNum = page) => {
    setLoading(true);
    try {
      let url = `/api/kanji?level=${selectedLevel}&limit=${PAGE_SIZE}&offset=${pageNum * PAGE_SIZE}`;
      if (selectedBook !== 'all') {
        url += `&book=${selectedBook}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        setKanji(data.data);
        setTotalCount(data.totalCount);
      }
    } catch (error) {
      console.error('Error fetching kanji:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-pink-400 to-red-500 bg-clip-text text-transparent mb-4">
            📝 Kanji Study
          </h1>
          <p className="text-gray-400 text-lg">
            Learn all 2,136 Jouyou kanji with stroke order diagrams &mdash; merged from Irodori &amp; nihongo-master
          </p>
        </div>

        {/* Stroke Learning Guide */}
        <div className="bg-gradient-to-r from-red-900/20 to-pink-900/20 border-2 border-pink-500/30 rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-bold text-pink-400 mb-3">✍️ Stroke Learning Guide</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="font-semibold text-pink-300">📊 Stroke Count Difficulty</p>
              <p className="text-gray-400">Fewer strokes = Easier to learn. Start with 1-5 stroke kanji and gradually increase complexity.</p>
            </div>
            <div>
              <p className="font-semibold text-pink-300">🔢 JLPT Levels</p>
              <p className="text-gray-400">N5 (244 kanji) → N1 (544 kanji). Master basic kanji first before advancing to higher levels.</p>
            </div>
            <div>
              <p className="font-semibold text-pink-300">💾 Stroke Order Rules</p>
              <p className="text-gray-400">Click any kanji to see correct stroke order. Follow the numbered diagram to practice writing correctly.</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-wrap gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">JLPT Level</label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="px-4 py-2 bg-gray-800 border border-gray-700 text-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                <option value="N5">N5 (Beginner)</option>
                <option value="N4">N4 (Elementary)</option>
                <option value="N3">N3 (Intermediate)</option>
                <option value="N2">N2 (Upper-Intermediate)</option>
                <option value="N1">N1 (Advanced)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Source / Book</label>
              <select
                value={selectedBook}
                onChange={(e) => setSelectedBook(e.target.value)}
                className="px-4 py-2 bg-gray-800 border border-gray-700 text-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                <option value="all">All Sources</option>
                <option value="入門">Irodori 入門</option>
                <option value="初級1">Irodori 初級1</option>
                <option value="初級2">Irodori 初級2</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Sort by Difficulty</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'default' | 'strokes')}
                className="px-4 py-2 bg-gray-800 border border-gray-700 text-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                <option value="default">Default Order</option>
                <option value="strokes">Stroke Count (Easiest First)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Min Strokes</label>
              <input
                type="number"
                min="1"
                max="30"
                value={minStrokes}
                onChange={(e) => setMinStrokes(e.target.value ? parseInt(e.target.value) : '')}
                placeholder="1"
                className="px-4 py-2 bg-gray-800 border border-gray-700 text-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent w-20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Max Strokes</label>
              <input
                type="number"
                min="1"
                max="30"
                value={maxStrokes}
                onChange={(e) => setMaxStrokes(e.target.value ? parseInt(e.target.value) : '')}
                placeholder="30"
                className="px-4 py-2 bg-gray-800 border border-gray-700 text-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent w-20"
              />
            </div>

            <div className="flex-1 flex items-end">
              <div className="text-sm text-gray-400">
                <span className="font-semibold text-pink-400">{totalCount}</span> kanji
              </div>
            </div>
          </div>
        </div>


        {/* Kanji Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-pink-500 mx-auto"></div>
            <p className="mt-4 text-gray-400">Loading kanji...</p>
          </div>
        ) : (
          <>
          <div className="grid grid-cols-6 md:grid-cols-10 lg:grid-cols-15 gap-3">
            {sortKanji(kanji).filter((k) => {
              const sc = k.strokeCount || 0;
              const min = minStrokes === '' ? 0 : minStrokes;
              const max = maxStrokes === '' ? 100 : maxStrokes;
              return sc >= min && sc <= max;
            }).map((k) => {
              const allReadings = [...(k.onyomi || []), ...(k.kunyomi || [])];
              return (
              <button
                key={k.id}
                onClick={() => setSelectedKanji(k)}
                className="aspect-auto bg-gray-800 rounded-xl shadow-md hover:shadow-xl hover:scale-110 transition-all duration-200 flex flex-col items-center justify-center hover:bg-gradient-to-br hover:from-pink-900/40 hover:to-red-900/40 border-2 border-gray-700 hover:border-pink-500/50 relative group p-2 min-h-24"
              >
                <span className="text-3xl font-bold text-gray-100">{k.character}</span>
                <div className="text-[10px] text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center gap-0.5 mt-1">
                  {allReadings.length > 0 && (
                    <div className="text-pink-400 font-medium leading-tight">
                      {allReadings.join(' • ')}
                    </div>
                  )}
                  {k.strokeCount && <div className="text-gray-400">✍️ {k.strokeCount}画</div>}
                  <div className="truncate max-w-full px-1 text-gray-400">{k.meanings[0] || ''}</div>
                </div>
                {k.strokeCount && (
                  <div className="absolute bottom-1 right-1 text-xs font-semibold rounded-full bg-pink-500/30 text-pink-300 w-5 h-5 flex items-center justify-center border border-pink-500/50">
                    {k.strokeCount}
                  </div>
                )}
              </button>
            );
            })}
          </div>

          {/* Pagination */}
          {totalCount > PAGE_SIZE && (
            <div className="flex justify-center items-center gap-4 mt-8">
              <button
                onClick={() => { const p = page - 1; setPage(p); fetchKanji(p); }}
                disabled={page === 0}
                className="px-5 py-2 bg-gray-800 rounded-lg shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed text-pink-400 font-medium transition-all border border-gray-700 hover:border-pink-500/50"
              >
                ← Prev
              </button>
              <span className="text-sm text-gray-400">
                Page <span className="font-semibold text-pink-400">{page + 1}</span> of{' '}
                <span className="font-semibold">{Math.ceil(totalCount / PAGE_SIZE)}</span>
              </span>
              <button
                onClick={() => { const p = page + 1; setPage(p); fetchKanji(p); }}
                disabled={(page + 1) * PAGE_SIZE >= totalCount}
                className="px-5 py-2 bg-gray-800 rounded-lg shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed text-pink-400 font-medium transition-all border border-gray-700 hover:border-pink-500/50"
              >
                Next →
              </button>
            </div>
          )}
          </>
        )}

        {/* Kanji Detail Modal */}
        {selectedKanji && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50" onClick={() => setSelectedKanji(null)}>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="p-8">
                {/* Close button */}
                <button
                  onClick={() => setSelectedKanji(null)}
                  className="float-right text-gray-500 hover:text-gray-300 text-2xl"
                >
                  ×
                </button>

                {/* Character */}
                <div className="text-center mb-8">
                  <div className="text-9xl font-bold mb-4 text-gray-100">{selectedKanji.character}</div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <span className="inline-block px-4 py-1 bg-gradient-to-r from-pink-500 to-red-500 text-white rounded-full text-sm font-semibold">
                      {selectedKanji.jlptLevel}
                    </span>
                    {selectedKanji.strokeCount && (
                      <span className="inline-block px-4 py-1 bg-gradient-to-r from-orange-400 to-red-400 text-white rounded-full text-sm font-semibold">
                        ✍️ {selectedKanji.strokeCount} Strokes
                      </span>
                    )}
                    {selectedKanji.firstLesson && (
                      <span className="inline-block px-4 py-1 bg-gray-800 border border-gray-700 text-gray-300 rounded-full text-sm">
                        {selectedKanji.firstLesson}
                      </span>
                    )}
                    {selectedKanji.source && (
                      <span className="inline-block px-3 py-1 bg-gray-800 border border-gray-700 text-gray-300 rounded-full text-xs">
                        {selectedKanji.source}
                      </span>
                    )}
                  </div>
                  {selectedKanji.meanings.length > 0 && (
                    <p className="mt-3 text-xl text-gray-300 font-medium">
                      {selectedKanji.meanings.join(', ')}
                    </p>
                  )}

                  {/* Stroke Difficulty Indicator */}
                  {selectedKanji.strokeCount && (
                    <div className="mt-6 bg-gray-800 rounded-lg p-4">
                      <p className="text-xs font-semibold text-gray-400 mb-2">STROKE DIFFICULTY</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-700 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              selectedKanji.strokeCount <= 4 ? 'bg-green-500 w-1/4' :
                              selectedKanji.strokeCount <= 8 ? 'bg-yellow-500 w-1/2' :
                              selectedKanji.strokeCount <= 12 ? 'bg-orange-500 w-3/4' :
                              'bg-red-500 w-full'
                            }`}
                          />
                        </div>
                        <span className="text-xs font-bold text-gray-300">
                          {selectedKanji.strokeCount <= 4 ? 'Easy' :
                           selectedKanji.strokeCount <= 8 ? 'Medium' :
                           selectedKanji.strokeCount <= 12 ? 'Hard' :
                           'Very Hard'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Components */}
                  {selectedKanji.components && selectedKanji.components.length > 0 && (
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <span className="text-xs text-gray-500 mr-1 self-center">Components:</span>
                      {selectedKanji.components.map((c, i) => (
                        <span key={i} className="px-2 py-1 bg-gray-800 text-gray-300 rounded text-lg border border-gray-700">
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Stroke Diagram */}
                {selectedKanji.svgPath && (
                  <div className="mb-8 bg-gradient-to-br from-blue-900/30 to-blue-800/20 rounded-xl p-6 border-2 border-blue-500/30">
                    <h3 className="text-2xl font-bold mb-4 text-blue-400">✍️ Stroke Order Practice</h3>
                    <div className="flex flex-col items-center gap-4">
                      <img 
                        src={selectedKanji.svgPath} 
                        alt={`Stroke order for ${selectedKanji.character}`}
                        className="w-72 h-72 bg-gray-800 rounded-lg p-4 border-2 border-blue-500/30"
                      />
                      <div className="w-full bg-gray-800 rounded-lg p-4 text-sm text-gray-300 space-y-2 border border-gray-700">
                        <p><strong>📝 How to Practice:</strong></p>
                        <ul className="list-disc list-inside space-y-1 text-xs text-gray-400">
                          <li>Follow the stroke order shown in the diagram above (numbered 1-{selectedKanji.strokeCount})</li>
                          <li>Use a pen and paper or digital device to write the kanji multiple times</li>
                          <li>Pay attention to stroke direction and starting points</li>
                          <li>Practice slowly at first, then gradually increase speed</li>
                          <li>Repeat 5-10 times until you can write it without looking at the diagram</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* Readings */}
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/20 rounded-xl p-6 border border-blue-500/30">
                    <h3 className="text-lg font-semibold mb-3 text-blue-400">音読み (On'yomi)</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedKanji.onyomi.length > 0 ? (
                        selectedKanji.onyomi.map((reading, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 bg-blue-900/40 text-blue-300 rounded-lg text-lg font-medium border border-blue-500/30"
                          >
                            {reading}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500 italic">No on'yomi readings</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-green-900/30 to-green-800/20 rounded-xl p-6 border border-green-500/30">
                    <h3 className="text-lg font-semibold mb-3 text-green-400">訓読み (Kun'yomi)</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedKanji.kunyomi.length > 0 ? (
                        selectedKanji.kunyomi.map((reading, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 bg-green-900/40 text-green-300 rounded-lg text-lg font-medium border border-green-500/30"
                          >
                            {reading}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500 italic">No kun'yomi readings</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Example Words */}
                {selectedKanji.exampleWords && Array.isArray(selectedKanji.exampleWords) && selectedKanji.exampleWords.length > 0 && (
                  <div className="bg-gradient-to-br from-pink-900/30 to-red-900/20 rounded-xl p-6 border border-pink-500/30">
                    <h3 className="text-xl font-semibold mb-4 text-pink-400">📚 Example Words & Pronunciations</h3>
                    <div className="space-y-3">
                      {selectedKanji.exampleWords.slice(0, 10).map((word: any, i: number) => (
                        <div key={i} className="bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-700 hover:border-pink-500/30 transition-colors">
                          <div className="flex items-start gap-3 flex-wrap">
                            <div className="flex-1">
                              {/* Word and Reading */}
                              <div className="flex items-baseline gap-2 flex-wrap mb-2">
                                <span className="text-2xl font-bold text-gray-100">{word.word}</span>
                                {word.reading && (
                                  <span className="text-sm text-pink-300 font-medium">
                                    【{word.reading}】
                                  </span>
                                )}
                              </div>
                              {/* Meaning */}
                              {word.meaning && (
                                <p className="text-sm text-gray-400 leading-relaxed">
                                  {word.meaning}
                                </p>
                              )}
                            </div>
                          </div>
                          {word.book && word.lesson && (
                            <div className="text-xs text-gray-500 mt-2">
                              {word.book} 第{word.lesson}課
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
