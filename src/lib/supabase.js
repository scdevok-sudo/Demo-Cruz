import { createClient } from '@supabase/supabase-js'
import { IS_DEMO } from './demo'
import { createDemoClient } from './demo/client'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!IS_DEMO && (!supabaseUrl || !supabaseAnonKey)) {
  console.warn(
    'Faltan VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY en .env.local — la app no podrá leer/escribir en Supabase.',
  )
}

// VITE_DEMO_MODE=true → cliente simulado en memoria, sin ninguna llamada de red.
export const supabase = IS_DEMO ? createDemoClient() : createClient(supabaseUrl ?? '', supabaseAnonKey ?? '')
