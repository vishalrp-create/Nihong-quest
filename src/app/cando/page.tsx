'use client';

import { useState, useEffect } from 'react';

interface CanDoStatement {
  id: string;
  statement: string;
  statementEn: string | null;
  skillType: 'SPEAKING' | 'LISTENING' | 'READING' | 'WRITING' | 'INTERACTION';
  cefrLevel: string;
  jlptLevel: string;
  lessonBook: string;
  topicName: string;
  lessonTitle: string;
  activityTitle: string | null;
}

export default function CanDoPage() {
  const [statements, setStatements] = useState<CanDoStatement[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState('N5');
  const [selectedSkill, setSelectedSkill] = useState('all');
  const [selectedCEFR, setSelectedCEFR] = useState('all');

  useEffect(() => {
    fetchStatements();
  }, [selectedLevel, selectedSkill, selectedCEFR]);

  const fetchStatements = async () => {
    setLoading(true);
    try {
      let url = `/api/cando?level=${selectedLevel}&limit=300`;
      if (selectedSkill !== 'all') {
        url += `&skill=${selectedSkill}`;
      }
      if (selectedCEFR !== 'all') {
        url += `&cefr=${selectedCEFR}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        setStatements(data.data);
      }
    } catch (error) {
      console.error('Error fetching Can-Do statements:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSkillIcon = (skill: string) => {
    const icons: any = {
      SPEAKING: '🗣️',
      LISTENING: '👂',
      READING: '📖',
      WRITING: '✍️',
      INTERACTION: '💬'
    };
    return icons[skill] || '📝';
  };

  const getSkillColor = (skill: string) => {
    const colors: any = {
      SPEAKING: 'bg-blue-100 text-blue-800 border-blue-300',
      LISTENING: 'bg-green-100 text-green-800 border-green-300',
      READING: 'bg-purple-100 text-purple-800 border-purple-300',
      WRITING: 'bg-orange-100 text-orange-800 border-orange-300',
      INTERACTION: 'bg-pink-100 text-pink-800 border-pink-300'
    };
    return colors[skill] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getCEFRColor = (level: string) => {
    const colors: any = {
      A1: 'bg-green-500',
      A2: 'bg-lime-500',
      B1: 'bg-yellow-500',
      B2: 'bg-orange-500',
      C1: 'bg-red-500',
      C2: 'bg-purple-500'
    };
    return colors[level] || 'bg-gray-500';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-4">
            🎯 Can-Do Statements
          </h1>
          <p className="text-gray-600 text-lg">
            Track 224 competency-based learning objectives from the Irodori curriculum
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">JLPT Level</label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="N5">N5 (Beginner)</option>
                <option value="N4">N4 (Elementary)</option>
                <option value="N3">N3 (Intermediate)</option>
                <option value="N2">N2 (Upper-Intermediate)</option>
                <option value="N1">N1 (Advanced)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Skill Type</label>
              <select
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">All Skills</option>
                <option value="SPEAKING">🗣️ Speaking</option>
                <option value="LISTENING">👂 Listening</option>
                <option value="READING">📖 Reading</option>
                <option value="WRITING">✍️ Writing</option>
                <option value="INTERACTION">💬 Interaction</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">CEFR Level</label>
              <select
                value={selectedCEFR}
                onChange={(e) => setSelectedCEFR(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">All CEFR Levels</option>
                <option value="A1">A1 (Breakthrough)</option>
                <option value="A2">A2 (Waystage)</option>
                <option value="B1">B1 (Threshold)</option>
                <option value="B2">B2 (Vantage)</option>
                <option value="C1">C1 (Advanced)</option>
                <option value="C2">C2 (Mastery)</option>
              </select>
            </div>
          </div>

          <div className="mt-4 text-sm text-gray-600 text-center">
            Showing <span className="font-semibold text-green-600">{statements.length}</span> Can-Do statements
          </div>
        </div>

        {/* Can-Do Statements List */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading Can-Do statements...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {statements.map((statement) => (
              <div
                key={statement.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-200 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="text-4xl">{getSkillIcon(statement.skillType)}</div>
                    <div className="flex-1">
                      <p className="text-lg text-gray-900 leading-relaxed mb-3">
                        {statement.statement}
                      </p>
                      <div className="flex flex-wrap gap-2 items-center">
                        <span className={`px-3 py-1 rounded-lg text-xs font-semibold border-2 ${getSkillColor(statement.skillType)}`}>
                          {statement.skillType}
                        </span>
                        <span className={`${getCEFRColor(statement.cefrLevel)} text-white px-3 py-1 rounded-lg text-xs font-bold`}>
                          {statement.cefrLevel}
                        </span>
                        <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-lg text-xs font-medium">
                          {statement.jlptLevel}
                        </span>
                        <span className="text-xs text-gray-500">
                          {statement.topicName}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {statement.activityTitle && (
                  <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
                    <span className="font-semibold">Activity:</span> {statement.activityTitle}
                  </div>
                )}
              </div>
            ))}

            {statements.length === 0 && (
              <div className="text-center py-20">
                <p className="text-gray-500 text-lg">No Can-Do statements found for this selection.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
