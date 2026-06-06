import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL

  if (!url || url === 'YOUR_SUPABASE_URL' || url.includes('mock')) {
    return {
      auth: {
        async getUser() {
          const mockSession = cookieStore.get('sb-mock-session')
          if (mockSession?.value) {
            try {
              const user = JSON.parse(mockSession.value)
              return { data: { user }, error: null }
            } catch (e) {
              return { data: { user: null }, error: null }
            }
          }
          return { data: { user: null }, error: null }
        },
        async signInWithPassword({ email }: { email: string }) {
          cookieStore.set('sb-mock-session', JSON.stringify({ email, id: 'mock-uid-123' }), { path: '/' })
          return { data: { user: { email, id: 'mock-uid-123' } }, error: null }
        },
        async signUp({ email }: { email: string }) {
          cookieStore.set('sb-mock-session', JSON.stringify({ email, id: 'mock-uid-123' }), { path: '/' })
          return { data: { user: { email, id: 'mock-uid-123' } }, error: null }
        },
        async signOut() {
          cookieStore.delete('sb-mock-session')
          return { error: null }
        }
      }
    } as any
  }

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          } catch (error) {
            // The `set` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}

