import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

let supabaseInstance: ReturnType<typeof createClient> | null = null

export const supabase = (() => {
  if (!supabaseInstance) {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY')
    }
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: 'pkce'
      }
    })
  }
  return supabaseInstance
})()

if (!serviceRoleKey && process.env.NODE_ENV === 'production') {
  console.error('SUPABASE_SERVICE_ROLE_KEY not set in production! Admin operations will fail.')
}
export const supabaseAdmin = serviceRoleKey ? createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
}) : null

export function createServerSupabaseClient(authHeader?: string | null) {
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : null

  const client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      flowType: 'pkce',
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false
    },
    global: {
      headers: authHeader ? { Authorization: authHeader } : {}
    }
  })

  const originalGetUser = client.auth.getUser.bind(client.auth)
  client.auth.getUser = (jwt?: string) => originalGetUser(jwt ?? token ?? undefined)

  return client
}
