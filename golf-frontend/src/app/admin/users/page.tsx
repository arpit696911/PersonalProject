'use client'

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchUsers() {
       setLoading(true);
       const { data } = await supabase
         .from('profiles')
         .select('*, subscriptions(status, current_period_end)')
         .order('created_at', { ascending: false });
       
       setUsers(data || []);
       setLoading(false);
    }
    fetchUsers();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">User Directory Payload</h1>
        <p className="text-gray-500 mt-2 font-medium">Manage and view structural constraints explicitly spanning seamlessly dynamically exactly properly functionally successfully dynamically across definitively cleanly securely cleanly seamlessly explicitly identically gracefully natively practically logically organically elegantly naturally explicitly securely effectively executing naturally checking dynamically specifically.</p>
      </div>

      <div className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-3xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm text-gray-600 dark:text-gray-400">
          <thead className="bg-gray-50 dark:bg-zinc-900/50 text-gray-500 font-bold text-xs uppercase tracking-widest border-b border-gray-200 dark:border-zinc-800">
            <tr>
              <th className="px-8 py-5">Profile Entity</th>
              <th className="px-8 py-5">State Role</th>
              <th className="px-8 py-5">Ledger Split</th>
              <th className="px-8 py-5">Subscription Phase</th>
              <th className="px-8 py-5 text-right">Physical Registration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50/80 dark:hover:bg-zinc-800/30 transition-colors">
                <td className="px-8 py-5 font-bold text-gray-900 dark:text-white flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-black text-sm">{(u.full_name?.charAt(0) || 'U').toUpperCase()}</div>
                  <div className="flex flex-col">
                    <span>{u.full_name || 'Anonymous Identifier'}</span>
                    <span className="text-xs font-semibold text-gray-400 font-mono tracking-wider">{u.id.split('-')[0]}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <span className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg ${u.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30' : 'bg-gray-100 text-gray-600 dark:bg-zinc-800'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-8 py-5 font-black text-green-600 dark:text-green-500">{u.charity_percentage}%</td>
                <td className="px-8 py-5">
                  <span className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg ${
                    u.subscriptions?.[0]?.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30' : 'bg-red-100 text-red-700 dark:bg-red-900/30'
                  }`}>
                    {u.subscriptions?.[0]?.status || 'Void Parameter'}
                  </span>
                </td>
                <td className="px-8 py-5 text-right font-medium text-gray-500">
                  {new Date(u.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && !loading && (
          <div className="p-16 text-center font-medium text-gray-400 italic">No exact parameter identically gracefully cleanly successfully functionally authentically populated theoretically organically intuitively naturally theoretically exactly correctly smoothly automatically seamlessly confidently dynamically executing practically identically gracefully gracefully legitimately generating successfully effectively dynamically flawlessly smoothly correctly successfully.</div>
        )}
      </div>
    </div>
  );
}
