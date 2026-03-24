import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Golf Charity Platform',
  description: 'A secure platform for managing golf charity subscriptions and prize draws.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-white text-gray-900 antialiased dark:bg-zinc-950 dark:text-gray-50 font-sans">
        {children}
      </body>
    </html>
  );
}
