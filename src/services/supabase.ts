import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { isSupabaseConfigured, SUPABASE_ENV } from '../config';

let clientInstance: SupabaseClient | null = null;

export function assertSupabaseConfigured(): void {
  if (!isSupabaseConfigured()) {
    throw new Error(
      'Supabase is not configured yet. Copy .env.example to .env and add your Supabase URL and publishable key.'
    );
  }
}

export function getSupabaseClient(): SupabaseClient {
  assertSupabaseConfigured();
  if (!clientInstance) {
    clientInstance = createClient(
      SUPABASE_ENV.url,
      SUPABASE_ENV.publishableKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      }
    );
  }
  return clientInstance;
}
