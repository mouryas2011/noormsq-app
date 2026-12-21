/**
 * Optional Zero-Recurring-Cost Cloud Backend Adapter (Firebase / Supabase Free Tier)
 *
 * Register the backend project directly under the owner's email:
 *   bhopalisq@gmail.com
 *
 * By default, Noormsq runs 100% locally / offline-first so there is zero hang
 * and zero recurring server dependency. Once the owner pastes their Firebase
 * project config below (or connects via environment variables), sync helpers
 * can push/pull CMS content, user profiles, disclaimers, and moderation logs.
 */

export const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export function isCloudBackendConfigured(): boolean {
  return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
}

export const CLOUD_COLLECTIONS = {
  users: 'users',
  prayers: 'cms_prayers',
  books: 'cms_books',
  media: 'cms_media',
  claims: 'reward_claims',
  logs: 'activity_logs',
  settings: 'app_settings',
  deletions: 'account_deletion_requests',
} as const;
