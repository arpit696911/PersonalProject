'use client'

import { useState, useEffect } from 'react';

export default function AdminDrawsPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [drawCount, setDrawCount] = useState<number | null>(null);
  const [countLoading, setCountLoading] = useState(true);

  useEffect(() => {
    fetch('/api/run-draw')
      .then(res => res.json())
      .then(data => {
        setDrawCount(data.count);
        setCountLoading(false);
      })
      .catch(err => {
        console.error(err);
        setCountLoading(false);
      });
  }, []);

  const handleRunDraw = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/run-draw', {
        method: 'POST'
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || data.error || 'Failed to execute draw. Please try again');
      }

      setResult({
        draw_sequence: data.draw_sequence,
        winning_numbers: data.winning_numbers,
        winners_count: data.winners_count,
        message: data.message
      });
      
      if (drawCount !== null) {
        setDrawCount(drawCount + 1);
      }

    } catch (err: any) {
      setError(err.message || 'Failed to execute draw. Please try again');
    } finally {
      setLoading(false);
    }
  };

  const isMaxReached = drawCount !== null && drawCount >= 5;

  return (
    <div className="space-y-10 animate-in fade-in duration-500 max-w-2xl">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Draw Execution</h1>
        {!countLoading && drawCount !== null && (
          <p className="text-lg font-medium text-gray-600 mt-2">
            {isMaxReached ? "All 5 draws completed for this month" : `Draw ${drawCount + 1} of 5 for this month`}
          </p>
        )}
      </div>

      <div className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-2xl p-8 shadow-sm">

        {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl font-bold border border-red-100">{error}</div>}

        <button
          onClick={handleRunDraw}
          disabled={loading || countLoading || isMaxReached}
          className="w-full bg-blue-600 text-white rounded-xl py-4 font-black tracking-wide hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
        >
          {loading ? 'Processing...' : isMaxReached ? 'Max Draws Reached' : 'Run Draw'}
        </button>

        {result && (
          <div className="mt-8 p-6 bg-gray-50 dark:bg-zinc-900/50 rounded-xl border border-gray-100 dark:border-zinc-800">
            <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Draw {result.draw_sequence} Results</h3>
            {result.message && <p className="text-amber-600 font-bold text-sm mb-3">{result.message}</p>}
            <div className="space-y-3 font-medium text-gray-700 dark:text-gray-300">
              <p>Winning Numbers: [{result.winning_numbers?.join(', ')}]</p>
              <p>Winners Count: {result.winners_count}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
