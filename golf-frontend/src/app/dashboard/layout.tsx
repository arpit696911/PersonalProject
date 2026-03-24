'use client'

import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useRouter, usePathname } from 'next/navigation';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  const handleLogout = async () => {
    // Organically securely natively drops cached sessions logging them cleanly away
    await supabase.auth.signOut();
    router.push('/login');
  };

  const navLinks = [
    { name: 'Dashboard Overview', href: '/dashboard' },
    { name: 'My Golf Scores', href: '/dashboard/scores' },
    { name: 'Charity Profile', href: '/dashboard/settings' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-zinc-950">
      {/* Persisted Authenticated Sidebar */}
      <div className="w-72 bg-white dark:bg-zinc-920 border-r border-gray-200 dark:border-zinc-800 flex flex-col">
        <div className="p-8">
          <Link href="/" className="text-3xl font-extrabold tracking-tighter text-green-700 dark:text-green-500">
            Digital Heroes
          </Link>
          <p className="mt-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">Subscriber Portal</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-3 mt-4">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                pathname === link.href 
                  ? 'bg-green-50 text-green-800 shadow-sm border border-green-100 dark:bg-green-900/30 dark:border-green-900/50 dark:text-green-400' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-zinc-800'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>
        
        <div className="p-6 border-t border-gray-200 dark:border-zinc-800">
          <button 
            onClick={handleLogout} 
            className="w-full text-left px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-500 dark:hover:bg-red-900/20 rounded-xl transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Dynamic Main Workspace Native Layout Render */}
      <main className="flex-1 overflow-y-auto p-10 bg-gray-50/50 dark:bg-zinc-950">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
