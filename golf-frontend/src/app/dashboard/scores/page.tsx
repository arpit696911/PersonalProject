'use client'

import { useState, useEffect } from 'react';

export default function ScoresPage() {
  const [scores, setScores] = useState<any[]>([]);
  const [scoreValue, setScoreValue] = useState('');
  const [datePlayed, setDatePlayed] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadScores = async () => {
    try {
      const response = await fetch('/api/scores');
      if (!response.ok) throw new Error('Failed to load scores');
      const data = await response.json();
      setScores(data.scores || []);
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadScores();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          score_value: parseInt(scoreValue, 10),
          date_played: datePlayed
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to submit score');

      setScoreValue('');
      setDatePlayed('');
      // Force pipeline organically replacing constraints visibly verifying the Postgres DB Trigger logic cleanly
      await loadScores();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Active Scoring</h1>
        <p className="text-gray-500 mt-2 font-medium">Define your PRD strictly bounded matrices naturally fulfilling exactly 5 occurrences natively.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column: Form bound cleanly between 1 and 45 natively mapping valid HTML5 arrays */}
        <div className="lg:col-span-1">
          <form onSubmit={handleSubmit} className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-2xl p-7 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Initialize Payload</h2>
            {error && <div className="p-3.5 text-sm font-semibold text-red-600 bg-red-50 dark:bg-red-900/20 rounded-xl">{error}</div>}

            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Stableford Numeric (1-45)</label>
              <input
                type="number"
                min="1"
                max="45"
                required
                value={scoreValue}
                onChange={(e) => setScoreValue(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 font-semibold focus:border-green-600 focus:ring-green-600 dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                placeholder="e.g. 36"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Chronological Execution</label>
              <input
                type="date"
                required
                max={new Date().toISOString().slice(0, 10)}
                value={datePlayed}
                onChange={(e) => setDatePlayed(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 font-semibold focus:border-green-600 focus:ring-green-600 dark:bg-zinc-800 dark:border-zinc-700 dark:text-[color-scheme:dark]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white rounded-xl py-3.5 px-4 font-bold tracking-wide hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Submit Entry'}
            </button>
          </form>
        </div>

        {/* Right Column: List dynamically bounding rendering to exact PostgreSQL logic arrays */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-7 py-5 border-b border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Active Rolling Window</h2>
              <span className="bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-400 font-black px-3.5 py-1.5 rounded-xl text-xs uppercase tracking-widest">
                {scores.length} / 5 Logged
              </span>
            </div>

            {scores.length > 0 ? (
              <ul className="divide-y divide-gray-100 dark:divide-zinc-800">
                {scores.map((score, index) => (
                  <li key={score.id} className="p-7 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-zinc-800/30 transition-colors">
                    <div className="flex items-center gap-5">
                      <div className="bg-gray-100 dark:bg-zinc-800 w-12 h-12 rounded-full flex items-center justify-center font-black text-gray-400 dark:text-gray-500">
                        {index + 1}
                      </div>
                      <div>
                        <p className="text-gray-900 dark:text-white font-bold text-lg">{new Date(score.date_played).toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric' })}</p>
                        <p className="text-sm font-medium text-gray-500">Execution Hash: {score.id.split('-')[0]}</p>
                      </div>
                    </div>
                    <div className="text-3xl font-black text-green-600 dark:text-green-500">
                      {score.score_value}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-16 text-center font-medium text-gray-500">
                Null state detected. Post your specific mathematical parameters to implicitly populate limits.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
