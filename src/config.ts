/**
 * Central application configuration for Supabase and app constants.
 */
const env = import.meta.env;

export const SUPABASE_ENV = {
  url: env.VITE_SUPABASE_URL ?? '',
  publishableKey:
    env.VITE_SUPABASE_PUBLISHABLE_KEY ?? env.VITE_SUPABASE_ANON_KEY ?? '',
} as const;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_ENV.url && SUPABASE_ENV.publishableKey);
}

export const SUPABASE_MEDIA_BUCKET = 'hawaleina-media';

export const INTERNAL_EMAIL_DOMAIN = 'hawaleina.app';

export const IMAGE_UPLOAD_CONFIG = {
  maxWidth: 1080,
  compressQuality: 0.7,
  maxBytes: 5 * 1024 * 1024, // 5 MB
} as const;

export const FEED_PAGE_SIZE = 20;

export const RECENT_FEIN_SEARCHES_KEY = 'hawaleina_recent_fein_searches';
