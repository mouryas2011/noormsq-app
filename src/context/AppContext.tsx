import React, { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  ActivityLog,
  AppSettings,
  AppState,
  BookItem,
  ContentStatus,
  DailyEngagement,
  ExternalLinkRequest,
  Gender,
  MediaItem,
  PrayerItem,
  QuizAttempt,
  QuizSet,
  SponsoredSlot,
  TakedownLog,
  UsefulLinkItem,
  UserProfile,
} from '../types';
import { getTodayKey } from '../constants/theme';
import { loadAppState, saveAppState } from '../services/storage';
import { ExternalLinkModal } from '../components/ExternalLinkModal';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function emptyEngagement(dateKey: string): DailyEngagement {
  return {
    dateKey,
    namazCount: 0,
    readingCount: 0,
    mediaCount: 0,
    pointsEarned: 0,
    prayerTicks: {},
    completedReads: [],
    completedMedia: [],
    completedQuizzes: [],
  };
}

interface ActionResult {
  ok: boolean;
  message: string;
}

interface AppContextValue {
  state: AppState;
  currentUser: UserProfile | null;
  toast: string | null;
  showToast: (msg: string) => void;
  toggleTheme: () => void;
  completeOnboarding: (notificationsGranted: boolean) => void;

  // Global Pre-Open External Link Notice Popup (Brief v7.4 Section 2!)
  openExternalLink: (req: ExternalLinkRequest) => void;

  // Auth (Safe local profile — zero govt ID/OTP collection!)
  loginWithCredentials: (loginId: string, password: string) => ActionResult;
  registerUser: (input: { name: string; loginId: string; password: string; age: number; gender: Gender }) => ActionResult;
  continueAsLocalLearner: () => void;
  resetPassword: (identifier: string, newPassword: string) => ActionResult;
  logout: () => void;

  // Profile
  updateProfile: (updates: { name: string; age: number; gender: Gender; avatarId: string; photoAssetKey?: string }) => ActionResult;
  requestAccountDeletion: (reason: string) => ActionResult;

  // Non-Monetary Learning / Reading Progress
  getEngagement: (dateKey: string, userId?: string) => DailyEngagement;
  togglePrayerTick: (prayerId: string, dateKey: string) => ActionResult;
  completeBookRead: (book: BookItem, pageNumber: number) => ActionResult;
  completeMediaEngagement: (item: MediaItem) => ActionResult;
  completeQuizAttempt: (quizSet: QuizSet, score: number) => { ok: boolean; awarded: number; message: string };

  // Admin CMS + Copyright Block & Takedown Logging
  adminAddOrUpdatePrayer: (prayer: PrayerItem) => void;
  adminDeletePrayer: (prayerId: string) => void;
  adminAddOrUpdateBook: (book: BookItem) => void;
  adminSetBookStatus: (bookId: string, status: ContentStatus, reason?: string) => void;
  adminDeleteBook: (bookId: string, reason?: string) => void;
  adminAddOrUpdateMedia: (item: MediaItem) => void;
  adminSetMediaStatus: (itemId: string, status: ContentStatus, reason?: string) => void;
  adminDeleteMedia: (itemId: string, reason?: string) => void;
  adminAddOrUpdateQuizSet: (set: QuizSet) => void;
  adminSetQuizStatus: (setId: string, status: ContentStatus, reason?: string) => void;
  adminDeleteQuizSet: (setId: string, reason?: string) => void;
  adminUpdateSponsoredSlot: (slot: SponsoredSlot) => void;
  adminSetSlotStatus: (slotNumber: 1 | 2 | 3 | 4 | 5, active: boolean, reason?: string) => void;
  adminAddOrUpdateLink: (link: UsefulLinkItem) => void;
  adminDeleteLink: (linkId: string, reason?: string) => void;
  adminUpdateSettings: (partial: Partial<AppSettings>) => void;
  adminLogBlockedUpload: (itemTitle: string, reason: string) => void;
  adminClearAllProgressData: () => void;
  adminImportBackup: (jsonText: string) => ActionResult;
  adminExportBackup: () => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [toast, setToast] = useState<string | null>(null);
  const [pendingLink, setPendingLink] = useState<ExternalLinkRequest | null>(null);
  const recentActionLockRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const acquireLock = useCallback((key: string, cooldownMs = 1200): boolean => {
    const now = Date.now();
    const last = recentActionLockRef.current.get(key) || 0;
    if (now - last < cooldownMs) return false;
    recentActionLockRef.current.set(key, now);
    return true;
  }, []);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId) || null;
  }, [state.currentUserId, state.users]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'day' ? 'night' : 'day' }));
  }, []);

  const completeOnboarding = useCallback((notificationsGranted: boolean) => {
    setState((prev) => ({
      ...prev,
      onboardingDone: true,
      settings: { ...prev.settings, notificationsEnabled: notificationsGranted },
    }));
  }, []);

  // Mandatory Pre-Open Link Notice Modal before ANY external URL opens!
  const openExternalLink = useCallback((req: ExternalLinkRequest) => {
    if (!req.url || (!req.url.startsWith('https://') && !req.url.startsWith('http://') && !req.url.startsWith('mailto:') && !req.url.startsWith('tel:'))) {
      showToast('Invalid or unsafe link URL blocked.');
      return;
    }
    if (req.url.startsWith('tel:') || req.url.startsWith('mailto:')) {
      window.open(req.url, '_blank', 'noopener,noreferrer');
      return;
    }
    setPendingLink(req);
  }, [showToast]);

  const confirmExternalLink = useCallback(() => {
    if (pendingLink) {
      window.open(pendingLink.url, '_blank', 'noopener,noreferrer');
    }
    setPendingLink(null);
  }, [pendingLink]);

  const loginWithCredentials = useCallback((loginId: string, password: string): ActionResult => {
    const cleanId = loginId.trim().toLowerCase();
    const match = state.users.find((u) => u.loginId.toLowerCase() === cleanId && u.password === password);
    if (!match) return { ok: false, message: 'Invalid Login ID or Password.' };
    setState((prev) => ({ ...prev, currentUserId: match.id }));
    showToast(`Welcome back, ${match.name}!`);
    return { ok: true, message: 'Login successful.' };
  }, [state.users, showToast]);

  const registerUser = useCallback(
    (input: { name: string; loginId: string; password: string; age: number; gender: Gender }): ActionResult => {
      const cleanId = input.loginId.trim().toLowerCase();
      if (!input.name.trim() || !cleanId || input.password.length < 6) {
        return { ok: false, message: 'Enter name, Login ID, and a 6+ character password.' };
      }
      if (state.users.some((u) => u.loginId.toLowerCase() === cleanId)) {
        return { ok: false, message: 'An account with this Login ID already exists.' };
      }
      const newUser: UserProfile = {
        id: makeId('usr'),
        loginId: cleanId,
        password: input.password,
        mobile: '',
        name: input.name.trim(),
        age: Math.max(10, Math.min(120, Number(input.age) || 20)),
        gender: input.gender,
        avatarId: 'emerald',
        points: 0,
        totalPointsEarned: 0,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
        activityLogs: [
          {
            id: makeId('log'),
            userId: newUser.id,
            dedupeKey: `signup:${newUser.id}`,
            type: 'system',
            title: 'Profile Created',
            detail: 'Clean safe-mode learning profile initialized.',
            pointsDelta: 0,
            dateKey: getTodayKey(),
            timestamp: new Date().toISOString(),
          },
          ...prev.activityLogs,
        ],
      }));
      showToast('Profile created & signed in!');
      return { ok: true, message: 'Profile created.' };
    },
    [state.users, showToast]
  );

  // Fresh zero-balance local learner profile (no test name/email/phone/points!)
  const continueAsLocalLearner = useCallback(() => {
    setState((prev) => {
      const existing = prev.users.find((u) => u.id === 'local-learner');
      if (existing) return { ...prev, currentUserId: existing.id };
      const fresh: UserProfile = {
        id: 'local-learner',
        loginId: 'local@device',
        password: makeId('local'),
        mobile: '',
        name: 'Learner',
        age: 20,
        gender: 'Male',
        avatarId: 'emerald',
        points: 0,
        totalPointsEarned: 0,
        createdAt: new Date().toISOString(),
      };
      return { ...prev, users: [fresh, ...prev.users], currentUserId: fresh.id };
    });
    showToast('Welcome! Safe-mode profile ready.');
  }, [showToast]);

  const resetPassword = useCallback((identifier: string, newPassword: string): ActionResult => {
    const clean = identifier.trim().toLowerCase();
    if (newPassword.length < 6) return { ok: false, message: 'New password must be at least 6 characters.' };
    const target = state.users.find((u) => u.loginId.toLowerCase() === clean);
    if (!target) return { ok: false, message: 'No profile found for that Login ID.' };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === target.id ? { ...u, password: newPassword } : u)),
    }));
    showToast('Password updated.');
    return { ok: true, message: 'Password reset complete.' };
  }, [state.users, showToast]);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('Signed out.');
  }, [showToast]);

  const updateProfile = useCallback((updates: { name: string; age: number; gender: Gender; avatarId: string; photoAssetKey?: string }): ActionResult => {
    if (!state.currentUserId) return { ok: false, message: 'Not signed in.' };
    if (!updates.name.trim()) return { ok: false, message: 'Name cannot be empty.' };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === prev.currentUserId
          ? {
              ...u,
              name: updates.name.trim(),
              age: Math.max(10, Math.min(120, Number(updates.age) || u.age)),
              gender: updates.gender,
              avatarId: updates.avatarId,
              photoAssetKey: updates.photoAssetKey !== undefined ? updates.photoAssetKey : u.photoAssetKey,
            }
          : u
      ),
    }));
    showToast('Profile saved.');
    return { ok: true, message: 'Profile saved.' };
  }, [state.currentUserId, showToast]);

  const requestAccountDeletion = useCallback((reason: string): ActionResult => {
    if (!currentUser) return { ok: false, message: 'Please sign in first.' };
    const req = {
      id: makeId('del'),
      userId: currentUser.id,
      userName: currentUser.name,
      contact: currentUser.loginId,
      reason: reason.trim() || 'User requested profile deletion',
      requestedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      deletionRequests: [req, ...prev.deletionRequests],
      activityLogs: [
        {
          id: makeId('log'),
          userId: currentUser.id,
          dedupeKey: `del:${currentUser.id}:${getTodayKey()}`,
          type: 'system',
          title: 'Account Deletion Requested',
          detail: 'Logged for owner processing.',
          pointsDelta: 0,
          dateKey: getTodayKey(),
          timestamp: new Date().toISOString(),
        },
        ...prev.activityLogs.filter((l) => l.dedupeKey !== `del:${currentUser.id}:${getTodayKey()}`),
      ],
    }));
    showToast('Deletion request logged.');
    return { ok: true, message: 'Deletion request submitted.' };
  }, [currentUser, showToast]);

  const getEngagement = useCallback(
    (dateKey: string, userId?: string): DailyEngagement => {
      const uid = userId || state.currentUserId;
      if (!uid) return emptyEngagement(dateKey);
      const found = state.engagementByUser[uid]?.[dateKey];
      if (!found) return emptyEngagement(dateKey);
      return {
        ...emptyEngagement(dateKey),
        ...found,
        completedQuizzes: Array.isArray(found.completedQuizzes) ? found.completedQuizzes : [],
      };
    },
    [state.currentUserId, state.engagementByUser]
  );

  const getPrayerPoints = useCallback((prayer: PrayerItem, settings: AppSettings): number => {
    if (prayer.category === 'farz_wajib') return settings.pointRules.namazFarzWajib;
    if (prayer.category === 'khas_waqt') return settings.pointRules.namazKhasWaqt;
    return settings.pointRules.namazNafil;
  }, []);

  const togglePrayerTick = useCallback((prayerId: string, dateKey: string): ActionResult => {
    if (!currentUser) return { ok: false, message: 'Please sign in first.' };
    if (!acquireLock(`namaz:${prayerId}:${dateKey}`, 600)) return { ok: false, message: 'Updating…' };
    const prayer = state.prayers.find((p) => p.id === prayerId);
    if (!prayer) return { ok: false, message: 'Entry not found.' };

    const today = getTodayKey();
    const dedupeKey = `namaz:${currentUser.id}:${prayerId}:${dateKey}`;
    let msg = '';

    setState((prev) => {
      const userObj = prev.users.find((u) => u.id === currentUser.id);
      if (!userObj) return prev;
      const userEng = { ...emptyEngagement(dateKey), ...(prev.engagementByUser[currentUser.id]?.[dateKey] || {}) };
      const alreadyTicked = Boolean(userEng.prayerTicks[prayerId]);
      const rules = prev.settings.pointRules;

      if (alreadyTicked) {
        const refund = dateKey === today ? Math.min(getPrayerPoints(prayer, prev.settings), userObj.points) : 0;
        msg = `${prayer.name} unmarked.`;
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === currentUser.id
              ? { ...u, points: Math.max(0, u.points - refund), totalPointsEarned: Math.max(0, u.totalPointsEarned - refund) }
              : u
          ),
          engagementByUser: {
            ...prev.engagementByUser,
            [currentUser.id]: {
              ...(prev.engagementByUser[currentUser.id] || {}),
              [dateKey]: {
                ...userEng,
                namazCount: Math.max(0, userEng.namazCount - 1),
                pointsEarned: Math.max(0, userEng.pointsEarned - refund),
                prayerTicks: { ...userEng.prayerTicks, [prayerId]: false },
              },
            },
          },
          activityLogs: prev.activityLogs.filter((l) => l.dedupeKey !== dedupeKey),
        };
      }

      const duplicate = prev.activityLogs.some((l) => l.dedupeKey === dedupeKey && l.pointsDelta > 0);
      let awarded = 0;
      if (dateKey === today && !duplicate && userEng.namazCount < rules.dailyNamazCap) {
        awarded = Math.min(getPrayerPoints(prayer, prev.settings), Math.max(0, rules.dailyTotalPointsCap - userEng.pointsEarned));
      }
      msg = awarded > 0 ? `${prayer.name} marked! +${awarded} progress` : `${prayer.name} marked.`;

      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, points: u.points + awarded, totalPointsEarned: u.totalPointsEarned + awarded } : u
        ),
        engagementByUser: {
          ...prev.engagementByUser,
          [currentUser.id]: {
            ...(prev.engagementByUser[currentUser.id] || {}),
            [dateKey]: {
              ...userEng,
              namazCount: userEng.namazCount + 1,
              pointsEarned: userEng.pointsEarned + awarded,
              prayerTicks: { ...userEng.prayerTicks, [prayerId]: true },
            },
          },
        },
        activityLogs: [
          {
            id: makeId('log'),
            userId: currentUser.id,
            dedupeKey,
            type: 'namaz' as const,
            title: `${prayer.name} Marked`,
            detail: `Daily Tracker • ${dateKey}`,
            pointsDelta: awarded,
            dateKey,
            timestamp: new Date().toISOString(),
          },
          ...prev.activityLogs.filter((l) => l.dedupeKey !== dedupeKey),
        ].slice(0, 300),
      };
    });
    if (msg) showToast(msg);
    return { ok: true, message: msg };
  }, [currentUser, state.prayers, acquireLock, getPrayerPoints, showToast]);

  const completeBookRead = useCallback((book: BookItem, pageNumber: number): ActionResult => {
    if (!currentUser) return { ok: false, message: 'Sign in required.' };
    const today = getTodayKey();
    const readKey = `${book.id}:${pageNumber}`;
    const dedupeKey = `reading:${currentUser.id}:${readKey}:${today}`;
    if (!acquireLock(dedupeKey, 1500)) return { ok: false, message: 'Already processing…' };

    let res: ActionResult = { ok: false, message: 'Already recorded today.' };
    setState((prev) => {
      const userEng = { ...emptyEngagement(today), ...(prev.engagementByUser[currentUser.id]?.[today] || {}) };
      if (userEng.completedReads.includes(readKey) || prev.activityLogs.some((l) => l.dedupeKey === dedupeKey)) {
        res = { ok: false, message: 'Already recorded for this page today.' };
        return prev;
      }
      const rules = prev.settings.pointRules;
      if (userEng.readingCount >= rules.dailyReadingCap) {
        res = { ok: false, message: `Daily reading limit (${rules.dailyReadingCap}) reached.` };
        return prev;
      }
      const awarded = Math.min(rules.readingPerRukuOrHadees, Math.max(0, rules.dailyTotalPointsCap - userEng.pointsEarned));
      res = { ok: true, message: `Reading progress saved (+${awarded}).` };
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, points: u.points + awarded, totalPointsEarned: u.totalPointsEarned + awarded } : u
        ),
        engagementByUser: {
          ...prev.engagementByUser,
          [currentUser.id]: {
            ...(prev.engagementByUser[currentUser.id] || {}),
            [today]: {
              ...userEng,
              readingCount: userEng.readingCount + 1,
              pointsEarned: userEng.pointsEarned + awarded,
              completedReads: [...userEng.completedReads, readKey],
            },
          },
        },
        activityLogs: [
          {
            id: makeId('log'),
            userId: currentUser.id,
            dedupeKey,
            type: 'reading' as const,
            title: `Read ${book.title} (Page ${pageNumber})`,
            detail: `${book.shelf} • ${rules.readingMinSeconds}s verified`,
            pointsDelta: awarded,
            dateKey: today,
            timestamp: new Date().toISOString(),
          },
          ...prev.activityLogs,
        ].slice(0, 300),
      };
    });
    showToast(res.message);
    return res;
  }, [currentUser, acquireLock, showToast]);

  const completeMediaEngagement = useCallback((item: MediaItem): ActionResult => {
    if (!currentUser) return { ok: false, message: 'Sign in required.' };
    const today = getTodayKey();
    const dedupeKey = `media:${currentUser.id}:${item.id}:${today}`;
    if (!acquireLock(dedupeKey, 1500)) return { ok: false, message: 'Already processing…' };

    let res: ActionResult = { ok: false, message: 'Already recorded today.' };
    setState((prev) => {
      const userEng = { ...emptyEngagement(today), ...(prev.engagementByUser[currentUser.id]?.[today] || {}) };
      if (userEng.completedMedia.includes(item.id) || prev.activityLogs.some((l) => l.dedupeKey === dedupeKey)) {
        res = { ok: false, message: 'Already recorded for this item today.' };
        return prev;
      }
      const rules = prev.settings.pointRules;
      if (userEng.mediaCount >= rules.dailyMediaCap) {
        res = { ok: false, message: `Daily media limit (${rules.dailyMediaCap}) reached.` };
        return prev;
      }
      const basePts = item.kind === 'audio' ? rules.audioBayanListen : rules.videoWatch;
      const awarded = Math.min(basePts, Math.max(0, rules.dailyTotalPointsCap - userEng.pointsEarned));
      res = { ok: true, message: `Progress saved (+${awarded}).` };
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, points: u.points + awarded, totalPointsEarned: u.totalPointsEarned + awarded } : u
        ),
        engagementByUser: {
          ...prev.engagementByUser,
          [currentUser.id]: {
            ...(prev.engagementByUser[currentUser.id] || {}),
            [today]: {
              ...userEng,
              mediaCount: userEng.mediaCount + 1,
              pointsEarned: userEng.pointsEarned + awarded,
              completedMedia: [...userEng.completedMedia, item.id],
            },
          },
        },
        activityLogs: [
          {
            id: makeId('log'),
            userId: currentUser.id,
            dedupeKey,
            type: 'media' as const,
            title: `${item.kind === 'audio' ? 'Listened' : 'Watched'}: ${item.title}`,
            detail: `${rules.mediaMinSeconds}s verified`,
            pointsDelta: awarded,
            dateKey: today,
            timestamp: new Date().toISOString(),
          },
          ...prev.activityLogs,
        ].slice(0, 300),
      };
    });
    showToast(res.message);
    return res;
  }, [currentUser, acquireLock, showToast]);

  const completeQuizAttempt = useCallback((quizSet: QuizSet, score: number): { ok: boolean; awarded: number; message: string } => {
    if (!currentUser) return { ok: false, awarded: 0, message: 'Sign in required.' };
    const today = getTodayKey();
    const dedupeKey = `quiz:${currentUser.id}:${quizSet.id}:${today}`;
    let out = { ok: true, awarded: 0, message: 'Practice quiz completed!' };

    setState((prev) => {
      const attempt: QuizAttempt = {
        id: makeId('qa'),
        userId: currentUser.id,
        setId: quizSet.id,
        setTitle: quizSet.title,
        category: quizSet.category,
        score,
        total: quizSet.questions.length,
        completedAt: new Date().toISOString(),
      };
      const userEng = { ...emptyEngagement(today), ...(prev.engagementByUser[currentUser.id]?.[today] || {}) };
      const alreadyRewarded =
        userEng.completedQuizzes.includes(quizSet.id) || prev.activityLogs.some((l) => l.dedupeKey === dedupeKey);
      const rules = prev.settings.pointRules;
      const awarded = alreadyRewarded ? 0 : Math.min(rules.quizComplete50, Math.max(0, rules.dailyTotalPointsCap - userEng.pointsEarned));

      out = {
        ok: true,
        awarded,
        message: awarded > 0 ? `Completed! +${awarded} learning progress.` : 'Practice attempt recorded!',
      };

      return {
        ...prev,
        quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 100),
        users:
          awarded > 0
            ? prev.users.map((u) =>
                u.id === currentUser.id ? { ...u, points: u.points + awarded, totalPointsEarned: u.totalPointsEarned + awarded } : u
              )
            : prev.users,
        engagementByUser: {
          ...prev.engagementByUser,
          [currentUser.id]: {
            ...(prev.engagementByUser[currentUser.id] || {}),
            [today]: {
              ...userEng,
              pointsEarned: userEng.pointsEarned + awarded,
              completedQuizzes: alreadyRewarded ? userEng.completedQuizzes : [...userEng.completedQuizzes, quizSet.id],
            },
          },
        },
        activityLogs: [
          {
            id: makeId('log'),
            userId: currentUser.id,
            dedupeKey,
            type: 'quiz' as const,
            title: `Quiz Completed: ${quizSet.category} (${score}/${quizSet.questions.length})`,
            detail: 'All questions answered & verified',
            pointsDelta: awarded,
            dateKey: today,
            timestamp: new Date().toISOString(),
          },
          ...prev.activityLogs.filter((l) => l.dedupeKey !== dedupeKey),
        ].slice(0, 300),
      };
    });

    showToast(out.message);
    return out;
  }, [currentUser, showToast]);

  // CMS-06: Strict deduplication + 5s idempotency window so 1 Hide action NEVER creates 5 entries!
  const appendTakedown = (
    prev: AppState,
    itemType: TakedownLog['itemType'],
    itemTitle: string,
    action: TakedownLog['action'],
    reason: string
  ): TakedownLog[] => {
    const nowMs = Date.now();
    const isDup = prev.takedownLogs.some(
      (t) =>
        t.itemType === itemType &&
        t.itemTitle === itemTitle &&
        t.action === action &&
        nowMs - new Date(t.timestamp).getTime() < 5000
    );
    if (isDup) return prev.takedownLogs;
    return [
      { id: makeId('td'), itemType, itemTitle, reason: reason || 'Admin moderation action', action, timestamp: new Date(nowMs).toISOString() },
      ...prev.takedownLogs,
    ].slice(0, 200);
  };

  const adminAddOrUpdatePrayer = useCallback((prayer: PrayerItem) => {
    setState((prev) => ({
      ...prev,
      prayers: prev.prayers.some((p) => p.id === prayer.id)
        ? prev.prayers.map((p) => (p.id === prayer.id ? prayer : p))
        : [...prev.prayers, prayer],
    }));
    showToast('Tracker entry saved.');
  }, [showToast]);

  const adminDeletePrayer = useCallback((prayerId: string) => {
    setState((prev) => ({ ...prev, prayers: prev.prayers.filter((p) => p.id !== prayerId) }));
    showToast('Tracker entry deleted.');
  }, [showToast]);

  const adminAddOrUpdateBook = useCallback((book: BookItem) => {
    setState((prev) => ({
      ...prev,
      books: prev.books.some((b) => b.id === book.id)
        ? prev.books.map((b) => (b.id === book.id ? book : b))
        : [book, ...prev.books],
    }));
    showToast(book.status === 'draft' ? 'Book saved as Draft / Preview.' : 'Book published.');
  }, [showToast]);

  const adminSetBookStatus = useCallback((bookId: string, status: ContentStatus, reason = '') => {
    setState((prev) => {
      const target = prev.books.find((b) => b.id === bookId);
      return {
        ...prev,
        books: prev.books.map((b) => (b.id === bookId ? { ...b, status } : b)),
        takedownLogs:
          status === 'hidden' && target
            ? appendTakedown(prev, 'book', target.title, 'hidden', reason)
            : prev.takedownLogs,
      };
    });
    showToast(`Book marked ${status}.`);
  }, [showToast]);

  const adminDeleteBook = useCallback((bookId: string, reason = 'Removed by owner') => {
    setState((prev) => {
      const target = prev.books.find((b) => b.id === bookId);
      return {
        ...prev,
        books: prev.books.filter((b) => b.id !== bookId),
        takedownLogs: target ? appendTakedown(prev, 'book', target.title, 'removed', reason) : prev.takedownLogs,
      };
    });
    showToast('Book removed & logged.');
  }, [showToast]);

  const adminAddOrUpdateMedia = useCallback((item: MediaItem) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.some((m) => m.id === item.id)
        ? prev.media.map((m) => (m.id === item.id ? item : m))
        : [item, ...prev.media],
    }));
    showToast(item.status === 'draft' ? 'Media saved as Draft / Preview.' : 'Media published.');
  }, [showToast]);

  const adminSetMediaStatus = useCallback((itemId: string, status: ContentStatus, reason = '') => {
    setState((prev) => {
      const target = prev.media.find((m) => m.id === itemId);
      return {
        ...prev,
        media: prev.media.map((m) => (m.id === itemId ? { ...m, status } : m)),
        takedownLogs:
          status === 'hidden' && target
            ? appendTakedown(prev, 'media', target.title, 'hidden', reason)
            : prev.takedownLogs,
      };
    });
    showToast(`Media marked ${status}.`);
  }, [showToast]);

  const adminDeleteMedia = useCallback((itemId: string, reason = 'Removed by owner') => {
    setState((prev) => {
      const target = prev.media.find((m) => m.id === itemId);
      return {
        ...prev,
        media: prev.media.filter((m) => m.id !== itemId),
        takedownLogs: target ? appendTakedown(prev, 'media', target.title, 'removed', reason) : prev.takedownLogs,
      };
    });
    showToast('Media removed & logged.');
  }, [showToast]);

  const adminAddOrUpdateQuizSet = useCallback((set: QuizSet) => {
    setState((prev) => ({
      ...prev,
      quizSets: prev.quizSets.some((q) => q.id === set.id)
        ? prev.quizSets.map((q) => (q.id === set.id ? set : q))
        : [set, ...prev.quizSets],
    }));
    showToast(set.status === 'draft' ? 'Quiz saved as Draft.' : 'Quiz published.');
  }, [showToast]);

  const adminSetQuizStatus = useCallback((setId: string, status: ContentStatus, reason = '') => {
    setState((prev) => {
      const target = prev.quizSets.find((q) => q.id === setId);
      return {
        ...prev,
        quizSets: prev.quizSets.map((q) => (q.id === setId ? { ...q, status } : q)),
        takedownLogs:
          status === 'hidden' && target
            ? appendTakedown(prev, 'quiz', target.title, 'hidden', reason)
            : prev.takedownLogs,
      };
    });
    showToast(`Quiz marked ${status}.`);
  }, [showToast]);

  const adminDeleteQuizSet = useCallback((setId: string, reason = 'Removed by owner') => {
    setState((prev) => {
      const target = prev.quizSets.find((q) => q.id === setId);
      return {
        ...prev,
        quizSets: prev.quizSets.filter((q) => q.id !== setId),
        takedownLogs: target ? appendTakedown(prev, 'quiz', target.title, 'removed', reason) : prev.takedownLogs,
      };
    });
    showToast('Quiz deleted & logged.');
  }, [showToast]);

  const adminUpdateSponsoredSlot = useCallback((slot: SponsoredSlot) => {
    setState((prev) => ({
      ...prev,
      sponsoredSlots: prev.sponsoredSlots.map((s) => (s.slotNumber === slot.slotNumber ? slot : s)),
    }));
    showToast(`Sponsored Slot ${slot.slotNumber} saved.`);
  }, [showToast]);

  const adminSetSlotStatus = useCallback((slotNumber: 1 | 2 | 3 | 4 | 5, active: boolean, reason = '') => {
    setState((prev) => {
      const target = prev.sponsoredSlots.find((s) => s.slotNumber === slotNumber);
      return {
        ...prev,
        sponsoredSlots: prev.sponsoredSlots.map((s) =>
          s.slotNumber === slotNumber ? { ...s, active, status: active ? 'published' : 'hidden' } : s
        ),
        takedownLogs:
          !active && target
            ? appendTakedown(prev, 'ad_slot', `Slot ${slotNumber}: ${target.businessName}`, 'hidden', reason)
            : prev.takedownLogs,
      };
    });
    showToast(active ? `Slot ${slotNumber} enabled.` : `Slot ${slotNumber} hidden & logged.`);
  }, [showToast]);

  const adminAddOrUpdateLink = useCallback((link: UsefulLinkItem) => {
    setState((prev) => ({
      ...prev,
      usefulLinks: prev.usefulLinks.some((l) => l.id === link.id)
        ? prev.usefulLinks.map((l) => (l.id === link.id ? link : l))
        : [link, ...prev.usefulLinks],
    }));
    showToast('Portal link saved.');
  }, [showToast]);

  const adminDeleteLink = useCallback((linkId: string, reason = 'Removed by owner') => {
    setState((prev) => {
      const target = prev.usefulLinks.find((l) => l.id === linkId);
      return {
        ...prev,
        usefulLinks: prev.usefulLinks.filter((l) => l.id !== linkId),
        takedownLogs: target ? appendTakedown(prev, 'link', target.title, 'removed', reason) : prev.takedownLogs,
      };
    });
    showToast('Portal link removed & logged.');
  }, [showToast]);

  const adminLogBlockedUpload = useCallback((itemTitle: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      takedownLogs: appendTakedown(prev, 'upload_blocked', itemTitle, 'blocked', reason),
    }));
  }, []);

  const adminUpdateSettings = useCallback((partial: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
        admin2FA: partial.admin2FA ? { ...prev.settings.admin2FA, ...partial.admin2FA } : prev.settings.admin2FA,
        emailOtp: partial.emailOtp ? { ...prev.settings.emailOtp, ...partial.emailOtp } : prev.settings.emailOtp,
        disclaimer: partial.disclaimer ? { ...prev.settings.disclaimer, ...partial.disclaimer } : prev.settings.disclaimer,
        ticker: partial.ticker ? { ...prev.settings.ticker, ...partial.ticker } : prev.settings.ticker,
        ads: partial.ads ? { ...prev.settings.ads, ...partial.ads } : prev.settings.ads,
        support: partial.support ? { ...prev.settings.support, ...partial.support } : prev.settings.support,
        pointRules: partial.pointRules ? { ...prev.settings.pointRules, ...partial.pointRules } : prev.settings.pointRules,
      },
    }));
    showToast('Settings saved.');
  }, [showToast]);

  const adminClearAllProgressData = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activityLogs: [],
      quizAttempts: [],
      engagementByUser: {},
      deletionRequests: [],
      users: prev.users.map((u) => ({ ...u, points: 0, totalPointsEarned: 0 })),
    }));
    showToast('All test/progress logs & counters cleared.');
  }, [showToast]);

  const adminExportBackup = useCallback((): string => JSON.stringify(state, null, 2), [state]);

  const adminImportBackup = useCallback((jsonText: string): ActionResult => {
    try {
      const parsed = JSON.parse(jsonText) as AppState;
      if (!parsed.prayers || !parsed.books || !parsed.media || !parsed.settings) {
        return { ok: false, message: 'Invalid backup JSON.' };
      }
      setState(parsed);
      showToast('CMS backup restored.');
      return { ok: true, message: 'Backup restored.' };
    } catch {
      return { ok: false, message: 'Invalid JSON syntax.' };
    }
  }, [showToast]);

  const value: AppContextValue = {
    state,
    currentUser,
    toast,
    showToast,
    toggleTheme,
    completeOnboarding,
    openExternalLink,
    loginWithCredentials,
    registerUser,
    continueAsLocalLearner,
    resetPassword,
    logout,
    updateProfile,
    requestAccountDeletion,
    getEngagement,
    togglePrayerTick,
    completeBookRead,
    completeMediaEngagement,
    completeQuizAttempt,
    adminAddOrUpdatePrayer,
    adminDeletePrayer,
    adminAddOrUpdateBook,
    adminSetBookStatus,
    adminDeleteBook,
    adminAddOrUpdateMedia,
    adminSetMediaStatus,
    adminDeleteMedia,
    adminAddOrUpdateQuizSet,
    adminSetQuizStatus,
    adminDeleteQuizSet,
    adminUpdateSponsoredSlot,
    adminSetSlotStatus,
    adminAddOrUpdateLink,
    adminDeleteLink,
    adminUpdateSettings,
    adminLogBlockedUpload,
    adminClearAllProgressData,
    adminImportBackup,
    adminExportBackup,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      <ExternalLinkModal
        request={pendingLink}
        customNoticeHindi={state.settings.disclaimer.linkNoticeHindi}
        onCancel={() => setPendingLink(null)}
        onConfirm={confirmExternalLink}
      />
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
