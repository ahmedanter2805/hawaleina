/**
 * Central application configuration.
 * Supports both VITE_FIREBASE_* and EXPO_PUBLIC_FIREBASE_* environment variables.
 */
const env = import.meta.env;

export const FIREBASE_ENV = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain:
    env.VITE_FIREBASE_AUTH_DOMAIN ?? env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId:
    env.VITE_FIREBASE_PROJECT_ID ?? env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket:
    env.VITE_FIREBASE_STORAGE_BUCKET ??
    env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ??
    '',
  messagingSenderId:
    env.VITE_FIREBASE_MESSAGING_SENDER_ID ??
    env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ??
    '',
  appId: env.VITE_FIREBASE_APP_ID ?? env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
} as const;

export function isFirebaseConfigured(): boolean {
  return Boolean(
    FIREBASE_ENV.apiKey &&
      FIREBASE_ENV.authDomain &&
      FIREBASE_ENV.projectId &&
      FIREBASE_ENV.storageBucket &&
      FIREBASE_ENV.appId
  );
}

export const INTERNAL_EMAIL_DOMAIN = 'hawaleina.app';

export const IMAGE_UPLOAD_CONFIG = {
  maxWidth: 1080,
  compressQuality: 0.7,
  maxBytes: 5 * 1024 * 1024, // 5 MB
} as const;

export const FEED_PAGE_SIZE = 20;

export const RECENT_FEIN_SEARCHES_KEY = 'hawaleina_recent_fein_searches';
