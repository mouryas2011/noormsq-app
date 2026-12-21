import { AppState } from '../types';
import { createInitialState } from '../constants/seedData';

const STORAGE_KEY = 'noormsq_app_state_v3_safe';
const LEGACY_KEYS = ['noormsq_app_state_v1', 'noormsq_app_state_v2'];
const PREV_DEFAULT_ADMIN_HASH = '7dbfdb4936da3999799ebaa939ed0d272f0217c27ae66b18ce918d8651a2ac39';

export function loadAppState(): AppState {
  try {
    // Purge old test/demo/cash-reward keys automatically (Brief v7.4 D-10/D-11/D-12)
    for (const k of LEGACY_KEYS) {
      window.localStorage.removeItem(k);
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = createInitialState();

    // Extra safety: never retain legacy test user if somehow restored from old JSON backup
    const cleanUsers = Array.isArray(parsed.users)
      ? parsed.users.filter((u) => u.loginId !== 'demo@noormsq.app' && u.mobile !== '9876543210')
      : [];

    const activeUserId =
      parsed.currentUserId && cleanUsers.some((u) => u.id === parsed.currentUserId)
        ? parsed.currentUserId
        : null;

    return {
      ...base,
      ...parsed,
      version: '3.5.1',
      currentUserId: activeUserId,
      users: cleanUsers,
      prayers: Array.isArray(parsed.prayers) && parsed.prayers.length > 0 ? parsed.prayers : base.prayers,
      books: Array.isArray(parsed.books) && parsed.books.length > 0 ? parsed.books : base.books,
      media: Array.isArray(parsed.media) && parsed.media.length > 0 ? parsed.media : base.media,
      quizSets: Array.isArray(parsed.quizSets) && parsed.quizSets.length > 0 ? parsed.quizSets : base.quizSets,
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      sponsoredSlots:
        Array.isArray(parsed.sponsoredSlots) && parsed.sponsoredSlots.length === 5
          ? parsed.sponsoredSlots
          : base.sponsoredSlots,
      usefulLinks:
        Array.isArray(parsed.usefulLinks) && parsed.usefulLinks.length > 0 ? parsed.usefulLinks : base.usefulLinks,
      engagementByUser: parsed.engagementByUser || {},
      activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
      takedownLogs: Array.isArray(parsed.takedownLogs)
        ? parsed.takedownLogs.filter((item, idx, arr) => {
            const firstIdx = arr.findIndex(
              (o) =>
                o.itemType === item.itemType &&
                o.itemTitle === item.itemTitle &&
                o.action === item.action &&
                Math.abs(new Date(o.timestamp).getTime() - new Date(item.timestamp).getTime()) < 5000
            );
            return firstIdx === idx;
          })
        : [],
      deletionRequests: Array.isArray(parsed.deletionRequests) ? parsed.deletionRequests : [],
      settings: {
        ...base.settings,
        ...(parsed.settings || {}),
        // Ensure plaintext legacy field is replaced by hashed owner credentials
        adminUserId: parsed.settings?.adminUserId || base.settings.adminUserId,
        adminPasswordHash:
          !parsed.settings?.adminPasswordHash || parsed.settings.adminPasswordHash === PREV_DEFAULT_ADMIN_HASH
            ? base.settings.adminPasswordHash
            : parsed.settings.adminPasswordHash,
        admin2FA: {
          ...base.settings.admin2FA,
          ...(parsed.settings?.admin2FA || {}),
        },
        emailOtp: {
          ...base.settings.emailOtp,
          ...(parsed.settings?.emailOtp || {}),
        },
        disclaimer: {
          ...base.settings.disclaimer,
          ...(parsed.settings?.disclaimer || {}),
        },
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
        },
      },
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
