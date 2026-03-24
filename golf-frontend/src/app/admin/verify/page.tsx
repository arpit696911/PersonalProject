'use client'

import { useState, useEffect } from 'react';

export default function VerificationPage() {
  const [winners, setWinners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    loadWinners();
  }, []);

  const loadWinners = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/winners');
      if (res.ok) {
        const data = await res.json();
        setWinners(data.winners || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (winner_id: string) => {
    setMessage(null);
    try {
      const res = await fetch('/api/verify-winner', {
        method: 'POST',
        body: JSON.stringify({ winner_id }),
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        setMessage("Winner marked as paid");
        await loadWinners();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Payout Verification</h1>
        <p className="text-gray-500 mt-2 font-medium">Verify and confirm payouts securely.</p>
      </div>

      <div className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-sm p-6">
        {message && <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl font-bold border border-green-100">{message}</div>}

        {loading ? (
          <div className="text-gray-500 font-medium">Loading winners...</div>
        ) : winners.length > 0 ? (
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-400">
            <thead className="bg-gray-50 dark:bg-zinc-900/50 text-gray-500 font-bold text-xs uppercase tracking-widest border-b border-gray-200 dark:border-zinc-800">
              <tr>
                <th className="px-6 py-4">User ID</th>
                <th className="px-6 py-4">Draw ID</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
              {winners.map((win) => (
                <tr key={win.id} className="hover:bg-gray-50/80 dark:hover:bg-zinc-800/30 transition-all">
                  <td className="px-6 py-4 font-mono text-xs">{win.user_id?.substring(0, 8)}...</td>
                  <td className="px-6 py-4 font-mono text-xs text-gray-400">{win.draw_id?.substring(0, 8)}...</td>
                  <td className="px-6 py-4 font-black text-green-700 dark:text-green-500">${win.prize_amount}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 text-xs font-bold rounded-lg uppercase tracking-widest ${win.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>{win.status.replace('_', ' ')}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {win.status !== 'paid' ? (
                      <button onClick={() => handleVerify(win.id)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest shadow-sm">
                        Verify
                      </button>
                    ) : (
                      <span className="text-green-600 font-bold text-xs uppercase tracking-widest">Paid</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-10 text-center font-medium text-gray-400 italic">No verification records found.</div>
        )}
      </div>
    </div>
  );
}
