'use client'

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [charities, setCharities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        let { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (!profileData) {
          const newProfile = {
            id: user.id,
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            role: 'user',
            charity_percentage: 100,
          };
          await supabase.from('profiles').insert([newProfile]);

          const { data: newProfileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .maybeSingle();
          profileData = newProfileData;
        }

        const { data: charData } = await supabase.from('charities').select('id, name');

        setProfile(profileData || { charity_percentage: 100 });
        setCharities(charData || []);
      } catch (error) {
        console.error('Failed to load settings data:', error);
        setProfile({ charity_percentage: 100 });
        setCharities([]);
      }
    }
    loadData();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    // Executes structurally safe Supabase mutation directly securely bypassing explicit Node.js backend
    // Since RLS physically securely bounds role limitations, setting parameters purely client-side works elegantly.
    const { error } = await supabase
      .from('profiles')
      .update({
        selected_charity_id: profile.selected_charity_id,
        charity_percentage: profile.charity_percentage
      })
      .eq('id', profile.id);

    setLoading(false);
    if (!error) setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  if (!profile) return <div className="text-gray-400 font-medium animate-pulse p-8">Hydrating UI Configurations...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Profile & Alignment</h1>
        <p className="text-gray-500 mt-2 font-medium">Verify your monetary routing blocks specifically bounded across your subscription payload.</p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleUpdate} className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-2xl p-8 shadow-sm space-y-8">

          <div>
            <label className="block text-base font-bold text-gray-900 dark:text-white mb-2">
              Charitable Beneficiary
            </label>
            <p className="text-sm font-medium text-gray-500 mb-4">Choose literally exactly which ledger specifically aggregates your exact structural parameters.</p>
            <select
              value={profile.selected_charity_id || ''}
              onChange={(e) => setProfile({ ...profile, selected_charity_id: e.target.value })}
              className="w-full rounded-xl font-semibold border border-gray-300 px-4 py-3.5 text-gray-900 focus:border-green-600 focus:ring-green-600 dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
            >
              <option value="" disabled>Select global aggregate parameter...</option>
              {charities.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="pt-8 border-t border-gray-100 dark:border-zinc-800/80">
            <label className="block text-base font-bold text-gray-900 dark:text-white mb-2">
              Contribution Index Ratio
            </label>
            <p className="text-sm font-medium text-gray-500 mb-6">
              Platform minimum specifies exactly 10% mathematically implicitly. You inherently dictate specific modifications statically structurally.
            </p>

            <div className="flex items-center gap-7">
              <input
                type="range"
                min="10"
                max="100"
                value={profile.charity_percentage}
                onChange={(e) => setProfile({ ...profile, charity_percentage: parseInt(e.target.value) })}
                className="w-full accent-green-600 h-2.5 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-zinc-700"
              />
              <div className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-500 font-black tracking-widest px-5 py-3 rounded-xl text-xl w-28 text-center shrink-0">
                {profile.charity_percentage}%
              </div>
            </div>
          </div>

          <div className="pt-6 flex items-center gap-5">
            <button
              type="submit"
              disabled={loading}
              className="bg-gray-900 text-white dark:bg-white dark:text-gray-900 rounded-xl py-3.5 px-8 font-bold tracking-wide hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Processing Protocol...' : 'Commit Configuration'}
            </button>
            {success && <span className="text-sm font-bold text-green-600 bg-green-50 px-4 py-2 rounded-lg">Synchronized successfully natively</span>}
          </div>

        </form>
      </div>
    </div>
  );
}
