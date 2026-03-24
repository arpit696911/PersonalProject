'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SubscribePage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/mock-subscribe', {
        method: 'POST',
      });
      const data = await response.json();
      if (data.success) {
        // Force router refresh so middleware sees the new subscription status immediately
        router.refresh();
        router.push('/dashboard');
      } else {
        throw new Error(data.error || 'Failed to activate subscription');
      }
    } catch (error) {
      console.error('Subscribe error:', error);
      alert('Subscription failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-white dark:bg-zinc-950">
      <div className="max-w-2xl w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl p-10 sm:p-16 text-center shadow-xl">
        <div className="mx-auto w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-8">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight mb-4 text-gray-900 dark:text-white">Active Subscription Required</h1>
        <p className="text-gray-500 mb-10 text-lg leading-relaxed dark:text-gray-400">
          To enter scores, manage your charity allocations, and qualify for the monthly prize draws, you need an active membership.
        </p>

        <div className="bg-gray-50 dark:bg-zinc-800 rounded-2xl p-6 mb-10 text-left border border-gray-100 dark:border-zinc-700">
          <div className="flex justify-between items-center mb-4">
            <span className="font-bold text-gray-900 dark:text-white">Pro Membership</span>
            <span className="text-2xl font-black text-green-600">$20<span className="text-sm text-gray-500 font-medium">/mo</span></span>
          </div>
          <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
            <li className="flex items-center gap-3">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Unlimited Stableford Score Entries
            </li>
            <li className="flex items-center gap-3">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Automatic Entry into Monthly Prize Pools
            </li>
            <li className="flex items-center gap-3">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Select Your Exact Charity Cut Target
            </li>
          </ul>
        </div>

        <button
          onClick={handleCheckout}
          disabled={loading}
          className="w-full py-4 px-6 bg-gray-900 text-white dark:bg-white dark:text-gray-900 font-bold rounded-xl shadow-md hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:scale-100"
        >
          {loading ? 'Processing...' : 'Securely Subscribe via Stripe'}
        </button>

        <button
          onClick={() => router.push('/dashboard')}
          className="mt-6 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
        >
          Return to Dashboard
        </button>
      </div>
    </main>
  );
}
