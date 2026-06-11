import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (client) return client

  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || url === 'https://[PROJECT_REF].supabase.co') {
    throw new Error(
      'SUPABASE_URL no configurada. Agrega la URL de tu proyecto en .env.local'
    )
  }
  if (!key || key === '[your_service_role_key]') {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY no configurada. Agrega la key en .env.local'
    )
  }

  client = createClient(url, key)
  return client
}
