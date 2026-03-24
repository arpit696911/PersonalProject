'use client'

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AdminWinnersPage() {
    const [winners, setWinners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const supabase = createClient();

    // Fetch winners logically implicitly
    const loadWinners = async () => {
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

    useEffect(() => {
        loadWinners();
    }, []);

    const handleMarkPaid = async (id: string) => {
        setUpdatingId(id);
        try {
            const res = await fetch('/api/admin/winners/mark-paid', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ winnerId: id })
            });
            if (res.ok) {
                await loadWinners();
            }
        } catch (e) {
            console.error(e);
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Winners Management</h1>
                <p className="text-gray-500 mt-2 font-medium">Coordinate pending payouts explicitly seamlessly resolving verified tiers.</p>
            </div>

            <div className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-10 text-center text-gray-500 font-medium animate-pulse">Loading verified beneficiaries...</div>
                ) : (
                    winners.length > 0 ? (
                        <table className="w-full text-left text-sm text-gray-600 dark:text-gray-400">
                            <thead className="bg-gray-50 dark:bg-zinc-900/50 text-gray-500 font-bold border-b border-gray-200 dark:border-zinc-800">
                                <tr>
                                    <th className="px-6 py-4">User ID</th>
                                    <th className="px-6 py-4">Amount</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                                {winners.map(w => (
                                    <tr key={w.id} className="hover:bg-gray-50 dark:hover:bg-zinc-800/30 transition-colors">
                                        <td className="px-6 py-4 font-mono text-xs">{w.user_id}</td>
                                        <td className="px-6 py-4 font-bold text-green-600 dark:text-green-500">${w.prize_amount}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 text-xs font-bold rounded-lg uppercase tracking-wide ${w.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {w.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {w.status !== 'paid' && (
                                                <button
                                                    onClick={() => handleMarkPaid(w.id)}
                                                    disabled={updatingId === w.id}
                                                    className="bg-gray-900 text-white dark:bg-white dark:text-gray-900 px-4 py-2 rounded-lg font-bold text-xs disabled:opacity-50"
                                                >
                                                    {updatingId === w.id ? 'Updating...' : 'Mark as Paid'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="p-10 text-center font-medium text-gray-500">No winners instantiated across the platform historically.</div>
                    )
                )}
            </div>
        </div>
    );
}
