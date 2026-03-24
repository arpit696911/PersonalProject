import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center animate-in fade-in duration-700 bg-white dark:bg-zinc-950">
      <div className="max-w-3xl space-y-8">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl mb-4 text-gray-900 dark:text-white">
          Play Golf. <span className="text-green-600">Give Back.</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed dark:text-gray-400">
          Join the exclusive Golf Charity Subscription Platform. Record your scores, qualify for massive monthly prize draws, and seamlessly allocate portions of your subscription to the charities you care about.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
          <Link 
            href="/signup" 
            className="w-full sm:w-auto px-8 py-4 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 hover:shadow-xl transition-all hover:scale-105"
          >
            Start Your Journey
          </Link>
          <Link 
            href="/login" 
            className="w-full sm:w-auto px-8 py-4 bg-white text-gray-900 border border-gray-200 font-bold rounded-xl shadow-sm hover:bg-gray-50 transition-all dark:bg-zinc-900 dark:border-zinc-800 dark:text-white dark:hover:bg-zinc-800"
          >
            Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
