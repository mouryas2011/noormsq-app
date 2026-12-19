import { AppState } from '../types';
import { createInitialState } from '../constants/seedData';

const STORAGE_KEY = 'noormsq_app_state_v2';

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
        ticker: {
          ...base.settings.ticker,
          ...(parsed.settings?.ticker || {}),
        },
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
          // Migrate previous 5,000-point threshold to 20,000 points = ₹5
          payoutThreshold:
            !parsed.settings?.pointRules?.payoutThreshold || parsed.settings.pointRules.payoutThreshold === 5000
              ? 20000
              : parsed.settings.pointRules.payoutThreshold,
          milestoneMarker:
            !parsed.settings?.pointRules?.milestoneMarker || parsed.settings.pointRules.milestoneMarker === 2500
              ? 5000
              : parsed.settings.pointRules.milestoneMarker,
        },
      },
      users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : base.users,
      prayers: Array.isArray(parsed.prayers) && parsed.prayers.length > 0 ? parsed.prayers : base.prayers,
      books: Array.isArray(parsed.books) && parsed.books.length > 0 ? parsed.books : base.books,
      media: Array.isArray(parsed.media) && parsed.media.length > 0 ? parsed.media : base.media,
      quizSets: Array.isArray(parsed.quizSets) && parsed.quizSets.length > 0 ? parsed.quizSets : base.quizSets,
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      sponsoredSlots:
        Array.isArray(parsed.sponsoredSlots) && parsed.sponsoredSlots.length === 5
          ? parsed.sponsoredSlots
          : base.sponsoredSlots,
      usefulLinks: Array.isArray(parsed.usefulLinks) && parsed.usefulLinks.length > 0 ? parsed.usefulLinks : base.usefulLinks,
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
    // Low-storage safety: avoid crashing or hanging
  }
}

export function resetAppState(): AppState {
  const fresh = createInitialState();
  saveAppState(fresh);
  return fresh;
}
