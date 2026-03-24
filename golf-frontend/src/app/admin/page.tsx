'use client'

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState({ users: 0, subs: 0, charityTotal: 0 });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchStats() {
      setLoading(true);
      const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      const { count: scoreCount } = await supabase.from('scores').select('*', { count: 'exact', head: true });
      const { count: drawCount } = await supabase.from('draws').select('*', { count: 'exact', head: true });

      setStats({ users: userCount || 0, subs: scoreCount || 0, charityTotal: drawCount || 0 });
      setLoading(false);
    }
    fetchStats();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-gray-500 mt-2 font-medium">Manage your platform and execute draws securely.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm hover:scale-[1.02] transition-transform">
          <h2 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Total Users</h2>
          {loading ? <div className="h-12 bg-gray-100 dark:bg-zinc-800 animate-pulse rounded-xl w-1/2"></div> : <p className="text-5xl font-black text-gray-900 dark:text-white">{stats.users}</p>}
        </div>
        <div className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm hover:scale-[1.02] transition-transform">
          <h2 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Total Scores Logged</h2>
          {loading ? <div className="h-12 bg-gray-100 dark:bg-zinc-800 animate-pulse rounded-xl w-1/2"></div> : <p className="text-5xl font-black text-blue-600 dark:text-blue-500">{stats.subs}</p>}
        </div>
        <div className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm hover:scale-[1.02] transition-transform">
          <h2 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Total Draws Executed</h2>
          {loading ? <div className="h-12 bg-gray-100 dark:bg-zinc-800 animate-pulse rounded-xl w-1/2"></div> : <p className="text-5xl font-black text-green-600 dark:text-green-500">{stats.charityTotal}</p>}
        </div>
      </div>
    </div>
  );
}
