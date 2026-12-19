import { AppState } from '../types';
import { createInitialState } from '../constants/seedData';

const STORAGE_KEY = 'noormsq_app_state_v1';

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      settings: {
        ...base.settings,
        ...(parsed.settings || {}),
        ads: {
          ...base.settings.ads,
          ...(parsed.settings?.ads || {}),
        },
        support: {
          ...base.settings.support,
          ...(parsed.settings?.support || {}),
        },
        pointRules: {
          ...base.settings.pointRules,
          ...(parsed.settings?.pointRules || {}),
        },
      },
      users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : base.users,
      prayers: Array.isArray(parsed.prayers) && parsed.prayers.length > 0 ? parsed.prayers : base.prayers,
      books: Array.isArray(parsed.books) && parsed.books.length > 0 ? parsed.books : base.books,
      media: Array.isArray(parsed.media) && parsed.media.length > 0 ? parsed.media : base.media,
      engagementByUser: parsed.engagementByUser || base.engagementByUser,
      activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : base.activityLogs,
      claims: Array.isArray(parsed.claims) ? parsed.claims : base.claims,
      deletionRequests: Array.isArray(parsed.deletionRequests) ? parsed.deletionRequests : [],
    };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Handle storage quota safely on low-end devices without hanging
  }
}

export function resetAppState(): AppState {
  const fresh = createInitialState();
  saveAppState(fresh);
  return fresh;
}
