'use client'

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function DashboardOverview() {
  const [profile, setProfile] = useState<any>(null);
  const [subscription, setSubscription] = useState<any>(null);
  const [winnings, setWinnings] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      try {
        // Pulls active token natively secured explicitly via Layout bounds
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // 1. Seed charities if empty
        const { data: existingCharities } = await supabase
          .from('charities')
          .select('id')
          .limit(1);

        if (!existingCharities || existingCharities.length === 0) {
          await supabase.from('charities').insert([
            { name: 'Global Health Initiative', description: 'Medical aid for vulnerable communities' },
            { name: 'Youth Education Fund', description: 'Scholarships for underprivileged youth' },
            { name: 'Wildlife Conservation', description: 'Protecting endangered species and habitats' }
          ]);
        }

        // 2. Fetch or create profile safely
        let { data: profileData } = await supabase
          .from('profiles')
          .select('*, charities(name)')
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
            .select('*, charities(name)')
            .eq('id', user.id)
            .maybeSingle();
          profileData = newProfileData;
        }

        // 3. Fetch subscription safely
        const { data: subData } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        // 4. Fetch winnings securely via explicit API route layer
        let winsData: any[] = [];
        try {
          const { fetchApi } = await import('@/lib/api/client');
          const wData = await fetchApi('/winnings', { method: 'GET' });
          winsData = wData.winnings || [];
        } catch (e) {
          console.error('Failed to fetch winnings payload:', e);
        }

        setProfile(profileData || { charity_percentage: 0 });
        setSubscription(subData || { status: 'inactive' });
        setWinnings(winsData || []);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
        setProfile({ charity_percentage: 0 });
        setSubscription({ status: 'error' });
        setWinnings([]);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Overview</h1>
        <p className="text-gray-500 mt-2 font-medium">Manage your subscription constraints and mathematically track your impact.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PRD Requirement: Subscription status (active / inactive / renewal date) */}
        <div className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex justify-between">
            Billing State
            {subscription && (
              <span className={`px-2.5 py-1 text-xs tracking-wider font-bold rounded-full uppercase ${subscription.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' : 'bg-red-100 text-red-700'
                }`}>
                {subscription.status}
              </span>
            )}
          </h2>
          {subscription ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-zinc-800/80">
                <span className="text-gray-500 font-medium">Billing Interval</span>
                <span className="text-gray-900 dark:text-white font-bold capitalize">{subscription.plan_interval} Plan</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Renewing Period</span>
                <span className="text-gray-900 dark:text-white font-bold">
                  {new Date(subscription.current_period_end).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-gray-400 animate-pulse font-medium">Synchronizing payment ledgers...</div>
          )}
        </div>

        {/* PRD Requirement: Selected charity and contribution percentage */}
        <div className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Your Legacy</h2>
          {profile ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-zinc-800/80">
                <span className="text-gray-500 font-medium">Supported Network</span>
                <span className="text-gray-900 dark:text-white font-bold text-right">{profile.charities?.name || 'Globally Undefined'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Ledger Allocation</span>
                <span className="text-green-600 dark:text-green-500 font-black text-xl">{profile.charity_percentage}%</span>
              </div>
            </div>
          ) : (
            <div className="text-gray-400 animate-pulse font-medium">Evaluating profile allocations...</div>
          )}
        </div>
      </div>

      {/* PRD Requirement: Winnings overview securely iterating verification boundaries */}
      <div className="bg-white dark:bg-zinc-920 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/50">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Historical Winnings Payload</h2>
        </div>
        <div className="p-0">
          {winnings.length > 0 ? (
            <table className="w-full text-left text-sm text-gray-600 dark:text-gray-400">
              <thead className="bg-white dark:bg-zinc-920 text-gray-400 font-semibold text-xs tracking-wider uppercase border-b border-gray-100 dark:border-zinc-800/80">
                <tr>
                  <th className="px-6 py-4">Draw Matrix</th>
                  <th className="px-6 py-4">Mathematical Evaluation</th>
                  <th className="px-6 py-4">Financial Split</th>
                  <th className="px-6 py-4">Processing Metric</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-zinc-800/60">
                {winnings.map((win) => (
                  <tr key={win.id} className="hover:bg-gray-50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-5 text-gray-900 dark:text-white font-bold">{win.draws?.draw_month}</td>
                    <td className="px-6 py-5 font-semibold text-green-700 dark:text-green-500">{win.match_tier} Numbers</td>
                    <td className="px-6 py-5 font-black">${win.prize_amount}</td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1.5 text-xs font-bold rounded-lg uppercase tracking-wide ${win.status === 'paid' ? 'bg-green-100 text-green-700' :
                        win.status.includes('pending') ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                        {win.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-10 text-center font-medium text-gray-500">
              No winnings yet. Enter your scores to participate in the next draw!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
