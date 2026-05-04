import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '').trim();

// Evitar que el build o la app fallen si las variables no están bien configuradas
const isConfigured = 
  supabaseUrl.startsWith('https://') && 
  supabaseAnonKey.length > 0 && 
  !supabaseUrl.includes('your_supabase_url');

export const supabase = createClient(
  isConfigured ? supabaseUrl : 'https://placeholder.supabase.co', 
  isConfigured ? supabaseAnonKey : 'placeholder'
);
