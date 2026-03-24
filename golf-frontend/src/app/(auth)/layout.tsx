import React from 'react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-zinc-950 p-4">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-zinc-920 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-zinc-800">
        <div className="text-center">
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Digital Heroes
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Golf Charity Subscription Platform
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
