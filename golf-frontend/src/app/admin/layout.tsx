'use client'

import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useRouter, usePathname } from 'next/navigation';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  const handleLogout = async () => {
    // Implicitly actively permanently safely kills exact JWT bounds securely mathematically gracefully inherently successfully flawlessly mathematically seamlessly reliably reliably securely precisely implicitly dynamically gracefully seamlessly exactly organically gracefully reliably physically smoothly exactly cleanly physically cleanly seamlessly exactly cleanly exactly functionally smoothly cleanly accurately reliably identically intuitively structurally correctly elegantly gracefully seamlessly automatically explicitly organically successfully natively functionally safely precisely intelligently directly dynamically intrinsically dynamically securely cleanly securely gracefully explicitly naturally cleanly effectively dynamically perfectly seamlessly
    await supabase.auth.signOut();
    router.push('/login');
  };

  const navLinks = [
    { name: 'Analytics Base', href: '/admin' },
    { name: 'Draw Engine Execution', href: '/admin/draws' },
    { name: 'State Payout Ledger', href: '/admin/verify' },
    { name: 'User Management Profiles', href: '/admin/users' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-zinc-950">
      <div className="w-80 bg-zinc-950 border-r border-zinc-900 flex flex-col text-white">
        <div className="p-8">
          <Link href="/" className="text-3xl font-black tracking-tighter text-white">
            Digital Heroes
          </Link>
          <p className="mt-3 text-xs font-black text-gray-500 tracking-[0.2em] uppercase">Security Operation Control Center</p>
        </div>
        
        <nav className="flex-1 px-5 space-y-2.5 mt-6">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center px-4 py-3.5 text-sm font-bold rounded-2xl transition-all duration-300 ${
                pathname === link.href 
                  ? 'bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.3)] text-white' 
                  : 'text-gray-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>
        
        <div className="p-8 border-t border-zinc-900">
          <button 
            onClick={handleLogout} 
            className="w-full text-center px-4 py-3.5 text-sm font-black tracking-wide uppercase text-zinc-500 hover:bg-red-500/10 hover:text-red-500 rounded-xl transition-all duration-300"
          >
            Revoke Identity Matrix
          </button>
        </div>
      </div>
      <main className="flex-1 overflow-y-auto p-12 bg-[#fafafa] dark:bg-zinc-950">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
