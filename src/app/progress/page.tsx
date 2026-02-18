import { BarChart3, Calendar, Flame, Target, BookOpen, Trophy } from "lucide-react";

// Demo stats — replace with real DB queries once connected
const stats = {
  totalCards: 156,
  cardsStudied: 89,
  accuracy: 78,
  streak: 5,
  todayReviews: 23,
  pendingReviews: 12,
};

const levelProgress = [
  { level: "N5", total: 800, studied: 340, mastered: 210, color: "bg-green-500" },
  { level: "N4", total: 1500, studied: 120, mastered: 45, color: "bg-blue-500" },
  { level: "N3", total: 3750, studied: 30, mastered: 5, color: "bg-yellow-500" },
  { level: "N2", total: 6000, studied: 0, mastered: 0, color: "bg-orange-500" },
  { level: "N1", total: 10000, studied: 0, mastered: 0, color: "bg-red-500" },
];

const categoryProgress = [
  { name: "Kanji", studied: 85, total: 200, icon: "漢" },
  { name: "Vocabulary", studied: 210, total: 800, icon: "語" },
  { name: "Grammar", studied: 45, total: 120, icon: "文" },
  { name: "Reading", studied: 12, total: 50, icon: "読" },
  { name: "Listening", studied: 8, total: 30, icon: "聴" },
];

const recentSessions = [
  { date: "Today", level: "N5", category: "Kanji", cards: 15, accuracy: 80 },
  { date: "Today", level: "N5", category: "Vocabulary", cards: 23, accuracy: 87 },
  { date: "Yesterday", level: "N5", category: "Grammar", cards: 10, accuracy: 70 },
  { date: "2 days ago", level: "N4", category: "Kanji", cards: 8, accuracy: 62 },
];

export default function ProgressPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <BarChart3 className="text-pink-400" />
          Progress Dashboard
        </h1>
        <p className="text-gray-400 mt-2">Track your JLPT study journey</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: "Cards Studied", value: stats.cardsStudied, icon: BookOpen, color: "text-blue-400" },
          { label: "Total Cards", value: stats.totalCards, icon: Target, color: "text-gray-400" },
          { label: "Accuracy", value: `${stats.accuracy}%`, icon: Trophy, color: "text-green-400" },
          { label: "Day Streak", value: stats.streak, icon: Flame, color: "text-orange-400" },
          { label: "Today", value: stats.todayReviews, icon: Calendar, color: "text-pink-400" },
          { label: "Pending", value: stats.pendingReviews, icon: BarChart3, color: "text-yellow-400" },
        ].map((stat) => (
          <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
            <stat.icon size={20} className={`mx-auto mb-2 ${stat.color}`} />
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Level Progress */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">JLPT Level Progress</h2>
        <div className="space-y-3">
          {levelProgress.map((lp) => {
            const pct = lp.total > 0 ? Math.round((lp.studied / lp.total) * 100) : 0;
            const masteredPct = lp.total > 0 ? Math.round((lp.mastered / lp.total) * 100) : 0;
            return (
              <div key={lp.level} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className={`font-black text-lg`}>{lp.level}</span>
                    <span className="text-sm text-gray-400">
                      {lp.studied} / {lp.total} studied
                    </span>
                  </div>
                  <span className="text-sm font-mono text-gray-400">{pct}%</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                  <div className="h-full flex">
                    <div
                      className={`${lp.color} transition-all duration-500`}
                      style={{ width: `${masteredPct}%` }}
                    />
                    <div
                      className={`${lp.color} opacity-40 transition-all duration-500`}
                      style={{ width: `${pct - masteredPct}%` }}
                    />
                  </div>
                </div>
                <div className="flex justify-between text-xs text-gray-600 mt-1">
                  <span>{lp.mastered} mastered</span>
                  <span>{lp.total - lp.studied} remaining</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Category Progress */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Category Breakdown</h2>
        <div className="grid md:grid-cols-5 gap-4">
          {categoryProgress.map((cp) => {
            const pct = cp.total > 0 ? Math.round((cp.studied / cp.total) * 100) : 0;
            return (
              <div key={cp.name} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
                <div className="text-3xl mb-2">{cp.icon}</div>
                <h3 className="font-bold text-sm">{cp.name}</h3>
                <p className="text-2xl font-bold mt-1">{pct}%</p>
                <p className="text-xs text-gray-500">
                  {cp.studied} / {cp.total}
                </p>
                <div className="w-full bg-gray-800 rounded-full h-1.5 mt-2">
                  <div
                    className="bg-pink-500 h-1.5 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Sessions */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Recent Study Sessions</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-gray-500">
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-4 py-3 text-left font-medium">Level</th>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-right font-medium">Cards</th>
                <th className="px-4 py-3 text-right font-medium">Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {recentSessions.map((session, i) => (
                <tr key={i} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                  <td className="px-4 py-3 text-gray-400">{session.date}</td>
                  <td className="px-4 py-3">
                    <span className="bg-green-500/20 text-green-400 px-2 py-0.5 rounded text-xs font-bold">
                      {session.level}
                    </span>
                  </td>
                  <td className="px-4 py-3">{session.category}</td>
                  <td className="px-4 py-3 text-right font-mono">{session.cards}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-mono ${session.accuracy >= 80 ? "text-green-400" : session.accuracy >= 60 ? "text-yellow-400" : "text-red-400"}`}>
                      {session.accuracy}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
