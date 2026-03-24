import { createBrowserClient } from '@supabase/ssr'

/**
 * Instantiates exactly the Supabase client safely in active browser components.
 * Uses precisely defined NEXT_PUBLIC environment variables globally natively accessible on client.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
