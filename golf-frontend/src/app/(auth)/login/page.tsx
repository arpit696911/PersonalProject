'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Definitively securely triggers local Supabase state mutation verifying directly natively.
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // Role-Based Auth Navigation & Route Preservation
    let redirectTo = '/dashboard'
    const searchParams = new URLSearchParams(window.location.search)
    const redirectParam = searchParams.get('redirect')

    if (redirectParam) {
      redirectTo = redirectParam
    } else {
      // Evaluate implicitly assigned role natively securely matching profiles
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle()

        if (profile && profile.role === 'admin') {
          redirectTo = '/admin'
        }
      }
    }

    router.push(redirectTo)
    router.refresh()
  }

  return (
    <form className="mt-8 space-y-6" onSubmit={handleLogin}>
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-lg">
          {error}
        </div>
      )}
      <div className="space-y-4 rounded-md shadow-sm">
        <div>
          <label className="sr-only" htmlFor="email-address">Email address</label>
          <input
            id="email-address"
            name="email"
            type="email"
            required
            className="relative block w-full appearance-none rounded-t-md border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-green-600 focus:outline-none focus:ring-green-600 sm:text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="sr-only" htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className="relative block w-full appearance-none rounded-b-md border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-green-600 focus:outline-none focus:ring-green-600 sm:text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="group relative flex w-full justify-center rounded-lg border border-transparent bg-green-600 px-4 py-3 text-sm font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
      >
        {loading ? 'Signing in...' : 'Sign in'}
      </button>

      <div className="text-center text-sm">
        <a href="/signup" className="font-medium text-green-600 hover:text-green-500">
          Don't have an account? Sign up
        </a>
      </div>
    </form>
  )
}
