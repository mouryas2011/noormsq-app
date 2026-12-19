import React, { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  ActivityLog,
  AppSettings,
  AppState,
  BookItem,
  DailyEngagement,
  Gender,
  MediaItem,
  PrayerItem,
  QuizAttempt,
  QuizSet,
  RewardClaim,
  SponsoredSlot,
  UsefulLinkItem,
  UserProfile,
} from '../types';
import { getTodayKey } from '../constants/theme';
import { loadAppState, saveAppState } from '../services/storage';
import { DEMO_USER } from '../constants/seedData';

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

  // Auth
  loginWithCredentials: (loginId: string, password: string) => ActionResult;
  loginWithDemo: () => ActionResult;
  registerUser: (input: { name: string; loginId: string; mobile: string; password: string; age: number; gender: Gender }) => ActionResult;
  loginWithOtp: (mobile: string, otp: string) => ActionResult;
  resetPassword: (identifier: string, newPassword: string) => ActionResult;
  logout: () => void;

  // Profile
  updateProfile: (updates: { name: string; age: number; gender: Gender; avatarId: string; photoAssetKey?: string }) => ActionResult;
  requestAccountDeletion: (reason: string) => ActionResult;

  // Namaz, Reading, Media & Quiz engagement
  getEngagement: (dateKey: string, userId?: string) => DailyEngagement;
  togglePrayerTick: (prayerId: string, dateKey: string) => ActionResult;
  completeBookRead: (book: BookItem, pageNumber: number) => ActionResult;
  completeMediaEngagement: (item: MediaItem) => ActionResult;
  completeQuizAttempt: (quizSet: QuizSet, score: number) => { ok: boolean; awarded: number; message: string };

  // Rewards
  submitRewardClaim: (upiOrMobile: string) => ActionResult;

  // Admin CMS
  adminAddOrUpdatePrayer: (prayer: PrayerItem) => void;
  adminDeletePrayer: (prayerId: string) => void;
  adminAddOrUpdateBook: (book: BookItem) => void;
  adminDeleteBook: (bookId: string) => void;
  adminAddOrUpdateMedia: (item: MediaItem) => void;
  adminDeleteMedia: (itemId: string) => void;
  adminAddOrUpdateQuizSet: (set: QuizSet) => void;
  adminDeleteQuizSet: (setId: string) => void;
  adminUpdateSponsoredSlot: (slot: SponsoredSlot) => void;
  adminAddOrUpdateLink: (link: UsefulLinkItem) => void;
  adminDeleteLink: (linkId: string) => void;
  adminUpdateSettings: (partial: Partial<AppSettings>) => void;
  adminProcessClaim: (claimId: string, status: 'Paid' | 'Rejected', transactionRef?: string, adminNote?: string) => ActionResult;
  adminClearTestData: () => void;
  adminImportBackup: (jsonText: string) => ActionResult;
  adminExportBackup: () => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [toast, setToast] = useState<string | null>(null);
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

  // Guard against accidental rapid double-tap duplicate awards (D-12 fix)
  const acquireLock = useCallback((key: string, cooldownMs = 1500): boolean => {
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
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'day' ? 'night' : 'day',
    }));
  }, []);

  const completeOnboarding = useCallback((notificationsGranted: boolean) => {
    setState((prev) => ({
      ...prev,
      onboardingDone: true,
      settings: {
        ...prev.settings,
        notificationsEnabled: notificationsGranted,
      },
    }));
  }, []);

  const loginWithCredentials = useCallback((loginId: string, password: string): ActionResult => {
    const cleanId = loginId.trim().toLowerCase();
    const match = state.users.find(
      (u) => (u.loginId.toLowerCase() === cleanId || u.mobile === loginId.trim()) && u.password === password
    );
    if (!match) {
      return { ok: false, message: 'Invalid Login ID / Mobile or Password.' };
    }
    setState((prev) => ({ ...prev, currentUserId: match.id }));
    showToast(`Welcome back, ${match.name}!`);
    return { ok: true, message: 'Login successful.' };
  }, [state.users, showToast]);

  const loginWithDemo = useCallback((): ActionResult => {
    setState((prev) => {
      const existing = prev.users.find((u) => u.id === DEMO_USER.id || u.loginId === DEMO_USER.loginId);
      if (!existing) {
        return {
          ...prev,
          users: [DEMO_USER, ...prev.users],
          currentUserId: DEMO_USER.id,
        };
      }
      return { ...prev, currentUserId: existing.id };
    });
    showToast('Signed in with Demo account.');
    return { ok: true, message: 'Demo login successful.' };
  }, [showToast]);

  const registerUser = useCallback(
    (input: { name: string; loginId: string; mobile: string; password: string; age: number; gender: Gender }): ActionResult => {
      const cleanId = input.loginId.trim().toLowerCase();
      const cleanMobile = input.mobile.replace(/\D/g, '');
      if (!input.name.trim() || !cleanId || cleanMobile.length < 10 || input.password.length < 6) {
        return { ok: false, message: 'Please enter valid name, Login ID, 10-digit mobile, and 6+ char password.' };
      }
      const duplicate = state.users.find((u) => u.loginId.toLowerCase() === cleanId || u.mobile === cleanMobile);
      if (duplicate) {
        return { ok: false, message: 'An account with this Login ID or mobile already exists.' };
      }
      const newUser: UserProfile = {
        id: makeId('usr'),
        loginId: cleanId,
        password: input.password,
        mobile: cleanMobile,
        name: input.name.trim(),
        age: Math.max(10, Math.min(120, Number(input.age) || 22)),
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
            title: 'Account Created',
            detail: 'Welcome to Noormsq — all features are 100% free.',
            pointsDelta: 0,
            dateKey: getTodayKey(),
            timestamp: new Date().toISOString(),
          },
          ...prev.activityLogs,
        ],
      }));
      showToast('Account created & logged in!');
      return { ok: true, message: 'Account created.' };
    },
    [state.users, showToast]
  );

  const loginWithOtp = useCallback((mobile: string, otp: string): ActionResult => {
    const cleanMobile = mobile.replace(/\D/g, '');
    if (cleanMobile.length < 10) {
      return { ok: false, message: 'Enter a valid 10-digit mobile number.' };
    }
    if (otp.trim() !== state.settings.demoOtpCode) {
      return { ok: false, message: 'Invalid verification code.' };
    }
    setState((prev) => {
      const existing = prev.users.find((u) => u.mobile === cleanMobile);
      if (existing) {
        return { ...prev, currentUserId: existing.id };
      }
      const newUser: UserProfile = {
        id: makeId('usr'),
        loginId: `${cleanMobile}@noormsq.user`,
        password: makeId('pwd'),
        mobile: cleanMobile,
        name: `Noormsq User ${cleanMobile.slice(-4)}`,
        age: 24,
        gender: 'Male',
        avatarId: 'gold',
        points: 0,
        totalPointsEarned: 0,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
      };
    });
    showToast('Mobile verified! Welcome to Noormsq.');
    return { ok: true, message: 'OTP verified.' };
  }, [state.settings.demoOtpCode, showToast]);

  const resetPassword = useCallback((identifier: string, newPassword: string): ActionResult => {
    const clean = identifier.trim().toLowerCase();
    if (newPassword.length < 6) {
      return { ok: false, message: 'New password must be at least 6 characters.' };
    }
    const target = state.users.find((u) => u.loginId.toLowerCase() === clean || u.mobile === identifier.trim());
    if (!target) {
      return { ok: false, message: 'No account found for that Login ID or mobile.' };
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === target.id ? { ...u, password: newPassword } : u)),
    }));
    showToast('Password updated successfully.');
    return { ok: true, message: 'Password reset complete. You can now sign in.' };
  }, [state.users, showToast]);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('Signed out safely.');
  }, [showToast]);

  const updateProfile = useCallback((updates: { name: string; age: number; gender: Gender; avatarId: string; photoAssetKey?: string }): ActionResult => {
    if (!state.currentUserId) return { ok: false, message: 'Not logged in.' };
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
    showToast('Profile updated.');
    return { ok: true, message: 'Profile saved.' };
  }, [state.currentUserId, showToast]);

  const requestAccountDeletion = useCallback((reason: string): ActionResult => {
    if (!currentUser) return { ok: false, message: 'Please log in first.' };
    const req = {
      id: makeId('del'),
      userId: currentUser.id,
      userName: currentUser.name,
      contact: currentUser.mobile || currentUser.loginId,
      reason: reason.trim() || 'User requested account deletion from app',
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
          detail: 'Logged for owner review per Play Store policy.',
          pointsDelta: 0,
          dateKey: getTodayKey(),
          timestamp: new Date().toISOString(),
        },
        ...prev.activityLogs.filter((l) => l.dedupeKey !== `del:${currentUser.id}:${getTodayKey()}`),
      ],
    }));
    showToast('Deletion request submitted.');
    return { ok: true, message: 'Your deletion request has been logged for owner processing.' };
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
    if (!acquireLock(`namaz:${prayerId}:${dateKey}`, 600)) {
      return { ok: false, message: 'Updating… please wait a moment.' };
    }
    const prayer = state.prayers.find((p) => p.id === prayerId);
    if (!prayer) return { ok: false, message: 'Prayer not found.' };

    const today = getTodayKey();
    const dedupeKey = `namaz:${currentUser.id}:${prayerId}:${dateKey}`;
    let resultMessage = '';

    setState((prev) => {
      const userObj = prev.users.find((u) => u.id === currentUser.id);
      if (!userObj) return prev;
      const userEng = {
        ...emptyEngagement(dateKey),
        ...(prev.engagementByUser[currentUser.id]?.[dateKey] || {}),
      };
      const alreadyTicked = Boolean(userEng.prayerTicks[prayerId]);
      const rules = prev.settings.pointRules;

      if (alreadyTicked) {
        const refund = dateKey === today ? Math.min(getPrayerPoints(prayer, prev.settings), userObj.points) : 0;
        const updatedEng: DailyEngagement = {
          ...userEng,
          namazCount: Math.max(0, userEng.namazCount - 1),
          pointsEarned: Math.max(0, userEng.pointsEarned - refund),
          prayerTicks: { ...userEng.prayerTicks, [prayerId]: false },
        };
        resultMessage = `${prayer.name} unmarked.`;
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === currentUser.id
              ? {
                  ...u,
                  points: Math.max(0, u.points - refund),
                  totalPointsEarned: Math.max(0, u.totalPointsEarned - refund),
                }
              : u
          ),
          engagementByUser: {
            ...prev.engagementByUser,
            [currentUser.id]: {
              ...(prev.engagementByUser[currentUser.id] || {}),
              [dateKey]: updatedEng,
            },
          },
          // Remove matching dedupeKey so re-ticking later stays clean & zero-duplicate!
          activityLogs: prev.activityLogs.filter((l) => l.dedupeKey !== dedupeKey),
        };
      }

      // Check idempotency against duplicate log entries (D-12 fix)
      const duplicateAlreadyAwarded = prev.activityLogs.some((l) => l.dedupeKey === dedupeKey && l.pointsDelta > 0);
      let awarded = 0;
      if (dateKey === today && !duplicateAlreadyAwarded) {
        const potential = getPrayerPoints(prayer, prev.settings);
        const withinNamazCap = userEng.namazCount < rules.dailyNamazCap;
        const remainingDailyPts = Math.max(0, rules.dailyTotalPointsCap - userEng.pointsEarned);
        if (withinNamazCap && remainingDailyPts > 0) {
          awarded = Math.min(potential, remainingDailyPts);
        }
      }

      const updatedEng: DailyEngagement = {
        ...userEng,
        namazCount: userEng.namazCount + 1,
        pointsEarned: userEng.pointsEarned + awarded,
        prayerTicks: { ...userEng.prayerTicks, [prayerId]: true },
      };

      const newLog: ActivityLog = {
        id: makeId('log'),
        userId: currentUser.id,
        dedupeKey,
        type: 'namaz',
        title: `${prayer.name} Prayer Marked`,
        detail: `${prayer.category === 'farz_wajib' ? 'Farz & Wajib' : prayer.category === 'khas_waqt' ? 'Khas / Waqt' : 'Nafil & Special'} • ${dateKey}`,
        pointsDelta: awarded,
        dateKey,
        timestamp: new Date().toISOString(),
      };

      resultMessage = awarded > 0 ? `${prayer.name} marked! +${awarded} pts` : `${prayer.name} marked for ${dateKey}.`;
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? { ...u, points: u.points + awarded, totalPointsEarned: u.totalPointsEarned + awarded }
            : u
        ),
        engagementByUser: {
          ...prev.engagementByUser,
          [currentUser.id]: {
            ...(prev.engagementByUser[currentUser.id] || {}),
            [dateKey]: updatedEng,
          },
        },
        activityLogs: [newLog, ...prev.activityLogs.filter((l) => l.dedupeKey !== dedupeKey)].slice(0, 300),
      };
    });

    if (resultMessage) showToast(resultMessage);
    return { ok: true, message: resultMessage || 'Updated.' };
  }, [currentUser, state.prayers, acquireLock, getPrayerPoints, showToast]);

  const completeBookRead = useCallback((book: BookItem, pageNumber: number): ActionResult => {
    if (!currentUser) return { ok: false, message: 'Sign in required.' };
    const today = getTodayKey();
    const readKey = `${book.id}:${pageNumber}`;
    const dedupeKey = `reading:${currentUser.id}:${readKey}:${today}`;
    if (!acquireLock(dedupeKey, 1500)) {
      return { ok: false, message: 'Already processing…' };
    }

    let res: ActionResult = { ok: false, message: 'Already awarded today.' };
    setState((prev) => {
      const userObj = prev.users.find((u) => u.id === currentUser.id);
      if (!userObj) return prev;
      const userEng = {
        ...emptyEngagement(today),
        ...(prev.engagementByUser[currentUser.id]?.[today] || {}),
      };
      if (userEng.completedReads.includes(readKey) || prev.activityLogs.some((l) => l.dedupeKey === dedupeKey)) {
        res = { ok: false, message: 'Points for this page were already awarded today.' };
        return prev;
      }
      const rules = prev.settings.pointRules;
      if (userEng.readingCount >= rules.dailyReadingCap) {
        res = { ok: false, message: `Daily reading points cap (${rules.dailyReadingCap}) reached.` };
        return prev;
      }
      const remaining = Math.max(0, rules.dailyTotalPointsCap - userEng.pointsEarned);
      const awarded = Math.min(rules.readingPerRukuOrHadees, remaining);
      if (awarded <= 0) {
        res = { ok: false, message: `Daily total points cap (${rules.dailyTotalPointsCap}) reached.` };
        return prev;
      }

      const updatedEng: DailyEngagement = {
        ...userEng,
        readingCount: userEng.readingCount + 1,
        pointsEarned: userEng.pointsEarned + awarded,
        completedReads: [...userEng.completedReads, readKey],
      };

      const newLog: ActivityLog = {
        id: makeId('log'),
        userId: currentUser.id,
        dedupeKey,
        type: 'reading',
        title: `Read ${book.title} (Page ${pageNumber})`,
        detail: `${book.shelf} • ${rules.readingMinSeconds}s verified`,
        pointsDelta: awarded,
        dateKey: today,
        timestamp: new Date().toISOString(),
      };

      res = { ok: true, message: `+${awarded} points awarded.` };
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? { ...u, points: u.points + awarded, totalPointsEarned: u.totalPointsEarned + awarded }
            : u
        ),
        engagementByUser: {
          ...prev.engagementByUser,
          [currentUser.id]: {
            ...(prev.engagementByUser[currentUser.id] || {}),
            [today]: updatedEng,
          },
        },
        activityLogs: [newLog, ...prev.activityLogs].slice(0, 300),
      };
    });
    showToast(res.message);
    return res;
  }, [currentUser, acquireLock, showToast]);

  const completeMediaEngagement = useCallback((item: MediaItem): ActionResult => {
    if (!currentUser) return { ok: false, message: 'Sign in required.' };
    const today = getTodayKey();
    const dedupeKey = `media:${currentUser.id}:${item.id}:${today}`;
    if (!acquireLock(dedupeKey, 1500)) {
      return { ok: false, message: 'Already processing…' };
    }

    let res: ActionResult = { ok: false, message: 'Already awarded today.' };
    setState((prev) => {
      const userEng = {
        ...emptyEngagement(today),
        ...(prev.engagementByUser[currentUser.id]?.[today] || {}),
      };
      if (userEng.completedMedia.includes(item.id) || prev.activityLogs.some((l) => l.dedupeKey === dedupeKey)) {
        res = { ok: false, message: 'Points already awarded for this item today.' };
        return prev;
      }
      const rules = prev.settings.pointRules;
      if (userEng.mediaCount >= rules.dailyMediaCap) {
        res = { ok: false, message: `Daily media points cap (${rules.dailyMediaCap}) reached.` };
        return prev;
      }
      const basePts = item.kind === 'audio' ? rules.audioBayanListen : rules.videoWatch;
      const remaining = Math.max(0, rules.dailyTotalPointsCap - userEng.pointsEarned);
      const awarded = Math.min(basePts, remaining);
      if (awarded <= 0) {
        res = { ok: false, message: `Daily total points cap (${rules.dailyTotalPointsCap}) reached.` };
        return prev;
      }

      const updatedEng: DailyEngagement = {
        ...userEng,
        mediaCount: userEng.mediaCount + 1,
        pointsEarned: userEng.pointsEarned + awarded,
        completedMedia: [...userEng.completedMedia, item.id],
      };

      const newLog: ActivityLog = {
        id: makeId('log'),
        userId: currentUser.id,
        dedupeKey,
        type: 'media',
        title: `${item.kind === 'audio' ? 'Listened' : 'Watched'}: ${item.title}`,
        detail: `${rules.mediaMinSeconds}s verified`,
        pointsDelta: awarded,
        dateKey: today,
        timestamp: new Date().toISOString(),
      };

      res = { ok: true, message: `+${awarded} points awarded.` };
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? { ...u, points: u.points + awarded, totalPointsEarned: u.totalPointsEarned + awarded }
            : u
        ),
        engagementByUser: {
          ...prev.engagementByUser,
          [currentUser.id]: {
            ...(prev.engagementByUser[currentUser.id] || {}),
            [today]: updatedEng,
          },
        },
        activityLogs: [newLog, ...prev.activityLogs].slice(0, 300),
      };
    });
    showToast(res.message);
    return res;
  }, [currentUser, acquireLock, showToast]);

  const completeQuizAttempt = useCallback((quizSet: QuizSet, score: number): { ok: boolean; awarded: number; message: string } => {
    if (!currentUser) return { ok: false, awarded: 0, message: 'Sign in required.' };
    const today = getTodayKey();
    const dedupeKey = `quiz:${currentUser.id}:${quizSet.id}:${today}`;
    let out = { ok: true, awarded: 0, message: 'Quiz completed!' };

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
      const userEng = {
        ...emptyEngagement(today),
        ...(prev.engagementByUser[currentUser.id]?.[today] || {}),
      };
      const alreadyRewarded =
        userEng.completedQuizzes.includes(quizSet.id) || prev.activityLogs.some((l) => l.dedupeKey === dedupeKey);
      const rules = prev.settings.pointRules;
      const remaining = Math.max(0, rules.dailyTotalPointsCap - userEng.pointsEarned);
      const awarded = alreadyRewarded ? 0 : Math.min(rules.quizComplete50, remaining);

      const newLog: ActivityLog = {
        id: makeId('log'),
        userId: currentUser.id,
        dedupeKey,
        type: 'quiz',
        title: `Completed Quiz: ${quizSet.category} (${score}/${quizSet.questions.length})`,
        detail: awarded > 0 ? '50-Question Practice Quiz verified' : 'Practice attempt recorded',
        pointsDelta: awarded,
        dateKey: today,
        timestamp: new Date().toISOString(),
      };

      out = {
        ok: true,
        awarded,
        message: awarded > 0 ? `Congratulations! +${awarded} points earned.` : 'Practice attempt saved!',
      };

      return {
        ...prev,
        quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 100),
        users:
          awarded > 0
            ? prev.users.map((u) =>
                u.id === currentUser.id
                  ? { ...u, points: u.points + awarded, totalPointsEarned: u.totalPointsEarned + awarded }
                  : u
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
        activityLogs: [newLog, ...prev.activityLogs.filter((l) => l.dedupeKey !== dedupeKey)].slice(0, 300),
      };
    });

    showToast(out.message);
    return out;
  }, [currentUser, showToast]);

  const submitRewardClaim = useCallback((upiOrMobile: string): ActionResult => {
    if (!currentUser) return { ok: false, message: 'Please log in first.' };
    if (!acquireLock(`claim:${currentUser.id}`, 2000)) {
      return { ok: false, message: 'Claim already submitted…' };
    }
    const clean = upiOrMobile.trim();
    const threshold = state.settings.pointRules.payoutThreshold;
    const amount = state.settings.pointRules.payoutAmountInr;
    if (currentUser.points < threshold) {
      return { ok: false, message: `You need ${threshold.toLocaleString()} points to redeem ₹${amount}.` };
    }
    if (clean.length < 5) {
      return { ok: false, message: 'Please enter a valid UPI ID or 10-digit Mobile Number.' };
    }

    const claim: RewardClaim = {
      id: makeId('clm'),
      userId: currentUser.id,
      userName: currentUser.name,
      userMobile: currentUser.mobile,
      upiOrMobile: clean,
      pointsDeducted: threshold,
      amountInr: amount,
      status: 'Pending',
      requestedAt: new Date().toISOString(),
    };

    const log: ActivityLog = {
      id: makeId('log'),
      userId: currentUser.id,
      dedupeKey: `claim:${claim.id}`,
      type: 'reward_claim',
      title: `Claimed ₹${amount} Reward (Pending)`,
      detail: `UPI/Mobile: ${clean} • ${threshold.toLocaleString()} pts deducted`,
      pointsDelta: -threshold,
      dateKey: getTodayKey(),
      timestamp: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, points: Math.max(0, u.points - threshold) } : u)),
      claims: [claim, ...prev.claims],
      activityLogs: [log, ...prev.activityLogs].slice(0, 300),
    }));
    showToast(`₹${amount} reward claim submitted (Pending verification).`);
    return { ok: true, message: 'Claim submitted! Track status in History & Wallet.' };
  }, [currentUser, state.settings.pointRules, acquireLock, showToast]);

  // Admin CMS mutations
  const adminAddOrUpdatePrayer = useCallback((prayer: PrayerItem) => {
    setState((prev) => {
      const exists = prev.prayers.some((p) => p.id === prayer.id);
      return {
        ...prev,
        prayers: exists ? prev.prayers.map((p) => (p.id === prayer.id ? prayer : p)) : [...prev.prayers, prayer],
      };
    });
    showToast('Tracker entry saved.');
  }, [showToast]);

  const adminDeletePrayer = useCallback((prayerId: string) => {
    setState((prev) => ({ ...prev, prayers: prev.prayers.filter((p) => p.id !== prayerId) }));
    showToast('Tracker entry deleted.');
  }, [showToast]);

  const adminAddOrUpdateBook = useCallback((book: BookItem) => {
    setState((prev) => {
      const exists = prev.books.some((b) => b.id === book.id);
      return {
        ...prev,
        books: exists ? prev.books.map((b) => (b.id === book.id ? book : b)) : [book, ...prev.books],
      };
    });
    showToast('Book saved to library.');
  }, [showToast]);

  const adminDeleteBook = useCallback((bookId: string) => {
    setState((prev) => ({ ...prev, books: prev.books.filter((b) => b.id !== bookId) }));
    showToast('Book removed.');
  }, [showToast]);

  const adminAddOrUpdateMedia = useCallback((item: MediaItem) => {
    setState((prev) => {
      const exists = prev.media.some((m) => m.id === item.id);
      return {
        ...prev,
        media: exists ? prev.media.map((m) => (m.id === item.id ? item : m)) : [item, ...prev.media],
      };
    });
    showToast('Media item saved.');
  }, [showToast]);

  const adminDeleteMedia = useCallback((itemId: string) => {
    setState((prev) => ({ ...prev, media: prev.media.filter((m) => m.id !== itemId) }));
    showToast('Media item removed.');
  }, [showToast]);

  const adminAddOrUpdateQuizSet = useCallback((set: QuizSet) => {
    setState((prev) => {
      const exists = prev.quizSets.some((q) => q.id === set.id);
      return {
        ...prev,
        quizSets: exists ? prev.quizSets.map((q) => (q.id === set.id ? set : q)) : [set, ...prev.quizSets],
      };
    });
    showToast('Quiz set saved.');
  }, [showToast]);

  const adminDeleteQuizSet = useCallback((setId: string) => {
    setState((prev) => ({ ...prev, quizSets: prev.quizSets.filter((q) => q.id !== setId) }));
    showToast('Quiz set deleted.');
  }, [showToast]);

  const adminUpdateSponsoredSlot = useCallback((slot: SponsoredSlot) => {
    setState((prev) => ({
      ...prev,
      sponsoredSlots: prev.sponsoredSlots.map((s) => (s.slotNumber === slot.slotNumber ? slot : s)),
    }));
    showToast(`Sponsored Slot ${slot.slotNumber} updated.`);
  }, [showToast]);

  const adminAddOrUpdateLink = useCallback((link: UsefulLinkItem) => {
    setState((prev) => {
      const exists = prev.usefulLinks.some((l) => l.id === link.id);
      return {
        ...prev,
        usefulLinks: exists ? prev.usefulLinks.map((l) => (l.id === link.id ? link : l)) : [link, ...prev.usefulLinks],
      };
    });
    showToast('Portal link saved.');
  }, [showToast]);

  const adminDeleteLink = useCallback((linkId: string) => {
    setState((prev) => ({ ...prev, usefulLinks: prev.usefulLinks.filter((l) => l.id !== linkId) }));
    showToast('Portal link removed.');
  }, [showToast]);

  const adminUpdateSettings = useCallback((partial: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
        ticker: partial.ticker ? { ...prev.settings.ticker, ...partial.ticker } : prev.settings.ticker,
        ads: partial.ads ? { ...prev.settings.ads, ...partial.ads } : prev.settings.ads,
        support: partial.support ? { ...prev.settings.support, ...partial.support } : prev.settings.support,
        pointRules: partial.pointRules ? { ...prev.settings.pointRules, ...partial.pointRules } : prev.settings.pointRules,
      },
    }));
    showToast('Settings updated.');
  }, [showToast]);

  const adminProcessClaim = useCallback(
    (claimId: string, status: 'Paid' | 'Rejected', transactionRef?: string, adminNote?: string): ActionResult => {
      const claim = state.claims.find((c) => c.id === claimId);
      if (!claim) return { ok: false, message: 'Claim not found.' };
      if (status === 'Paid' && !transactionRef?.trim()) {
        return { ok: false, message: 'Enter UPI Transaction Reference before marking Paid.' };
      }

      const log: ActivityLog = {
        id: makeId('log'),
        userId: claim.userId,
        dedupeKey: `claim_done:${claimId}`,
        type: 'reward_paid',
        title: status === 'Paid' ? `₹${claim.amountInr} Reward Paid` : `₹${claim.amountInr} Claim Rejected (Refunded)`,
        detail:
          status === 'Paid'
            ? `UPI Txn Ref: ${transactionRef?.trim()}`
            : `Refunded ${claim.pointsDeducted.toLocaleString()} pts${adminNote ? ` • ${adminNote}` : ''}`,
        pointsDelta: status === 'Rejected' ? claim.pointsDeducted : 0,
        dateKey: getTodayKey(),
        timestamp: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        claims: prev.claims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                status,
                processedAt: new Date().toISOString(),
                transactionRef: transactionRef?.trim() || c.transactionRef,
                adminNote: adminNote?.trim() || c.adminNote,
              }
            : c
        ),
        users:
          status === 'Rejected'
            ? prev.users.map((u) => (u.id === claim.userId ? { ...u, points: u.points + claim.pointsDeducted } : u))
            : prev.users,
        activityLogs: [log, ...prev.activityLogs.filter((l) => l.dedupeKey !== log.dedupeKey)].slice(0, 300),
      }));
      showToast(status === 'Paid' ? 'Marked Paid with UPI reference.' : 'Claim rejected & points refunded.');
      return { ok: true, message: `Claim marked ${status}.` };
    },
    [state.claims, showToast]
  );

  const adminClearTestData = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activityLogs: [],
      quizAttempts: [],
      claims: [],
      deletionRequests: [],
      engagementByUser: {},
      users: prev.users.map((u) => ({ ...u, points: 0, totalPointsEarned: 0 })),
    }));
    showToast('All test logs, attempts & points cleared.');
  }, [showToast]);

  const adminExportBackup = useCallback((): string => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const adminImportBackup = useCallback((jsonText: string): ActionResult => {
    try {
      const parsed = JSON.parse(jsonText) as AppState;
      if (!parsed.prayers || !parsed.books || !parsed.media || !parsed.settings) {
        return { ok: false, message: 'Invalid backup structure.' };
      }
      setState(parsed);
      showToast('CMS backup restored successfully.');
      return { ok: true, message: 'Backup imported.' };
    } catch {
      return { ok: false, message: 'Invalid JSON backup file.' };
    }
  }, [showToast]);

  const value: AppContextValue = {
    state,
    currentUser,
    toast,
    showToast,
    toggleTheme,
    completeOnboarding,
    loginWithCredentials,
    loginWithDemo,
    registerUser,
    loginWithOtp,
    resetPassword,
    logout,
    updateProfile,
    requestAccountDeletion,
    getEngagement,
    togglePrayerTick,
    completeBookRead,
    completeMediaEngagement,
    completeQuizAttempt,
    submitRewardClaim,
    adminAddOrUpdatePrayer,
    adminDeletePrayer,
    adminAddOrUpdateBook,
    adminDeleteBook,
    adminAddOrUpdateMedia,
    adminDeleteMedia,
    adminAddOrUpdateQuizSet,
    adminDeleteQuizSet,
    adminUpdateSponsoredSlot,
    adminAddOrUpdateLink,
    adminDeleteLink,
    adminUpdateSettings,
    adminProcessClaim,
    adminClearTestData,
    adminImportBackup,
    adminExportBackup,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
