export type ScreenId =
  | 'splash'
  | 'auth'
  | 'home'
  | 'profile'
  | 'namaz'
  | 'books'
  | 'media'
  | 'quiz'
  | 'links'
  | 'ads'
  | 'progress'
  | 'support'
  | 'admin';

export type ThemeMode = 'day' | 'night';

export type Gender = 'Male' | 'Female';

export type ContentStatus = 'draft' | 'published' | 'hidden';

export type PrayerCategory = 'farz_wajib' | 'khas_waqt' | 'nafil_special';

export interface PrayerItem {
  id: string;
  name: string;
  urduName: string;
  category: PrayerCategory;
  rakats: string;
  timeWindow: string;
  fayde: {
    en: string;
    hi: string;
    ur: string;
  };
  nuksan: {
    en: string;
    hi: string;
    ur: string;
  };
  verseRef: string;
  verseArabic: string;
  verseTranslation: {
    ur: string;
    en: string;
    hi: string;
  };
  points: number;
}

export type BookShelf =
  | 'Quran Shareef'
  | 'Hadees Shareef'
  | 'Fazail-e-Amaal'
  | 'Fazail-e-Sadaqat'
  | 'Bahishti Zewar'
  | 'Manzil';

export type BookFormat = 'PDF' | 'JPEG' | 'BOTH';

export interface BookPageSample {
  pageNumber: number;
  title: string;
  arabic?: string;
  urdu?: string;
  hindi?: string;
  english: string;
  imageUrl?: string;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  shelf: BookShelf;
  format: BookFormat;
  description: string;
  totalPages: number;
  pdfUrl?: string;
  pdfAssetKey?: string;
  jpegPages?: string[];
  jpegAssetKeys?: string[];
  samplePages: BookPageSample[];
  pointsPerRead: number;
  status?: ContentStatus;
  sourceVerified?: boolean;
  contentHash?: string;
  isNew?: boolean;
}

export type MediaTab = 'quran_videos' | 'bayanaat' | 'tafseer';

export type MediaKind = 'audio' | 'video';

export interface MediaItem {
  id: string;
  title: string;
  speaker: string;
  tab: MediaTab;
  kind: MediaKind;
  durationSec: number;
  durationLabel: string;
  description: string;
  streamUrl?: string;
  mediaAssetKey?: string;
  thumbnailLabel: string;
  pointsPerComplete: number;
  status?: ContentStatus;
  sourceVerified?: boolean;
  contentHash?: string;
}

export type QuizCategory = 'ITI' | 'School' | 'PSC' | 'GK' | 'Mock Test';

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint?: string;
}

export interface QuizSet {
  id: string;
  title: string;
  category: QuizCategory;
  description: string;
  questions: QuizQuestion[];
  pointsOnComplete: number;
  status?: ContentStatus;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  setId: string;
  setTitle: string;
  category: QuizCategory;
  score: number;
  total: number;
  completedAt: string;
}

export interface SponsoredSlot {
  slotNumber: 1 | 2 | 3 | 4 | 5;
  active: boolean;
  businessName: string;
  categoryLabel: string;
  description: string;
  address: string;
  contactPerson: string;
  phoneOrWhatsapp: string;
  validityLabel: string;
  posterUrl?: string;
  posterAssetKey?: string;
  brochurePdfUrl?: string;
  brochureAssetKey?: string;
  mediaPromoUrl?: string;
  mediaPromoKind?: 'audio' | 'video';
  mediaPromoAssetKey?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  websiteUrl?: string;
  contentHash?: string;
  status?: ContentStatus;
}

export interface UsefulLinkItem {
  id: string;
  title: string;
  category: string;
  description: string;
  url: string;
  badge?: string;
  enabled?: boolean;
}

export interface TickerConfig {
  enabled: boolean;
  text: string;
  speedSec: number;
}

export interface DisclaimerConfig {
  enabled: boolean;
  text: string;
  nonAffiliationText: string;
  linkNoticeHindi: string;
}

export interface UserProfile {
  id: string;
  loginId: string;
  password: string;
  mobile: string;
  name: string;
  age: number;
  gender: Gender;
  avatarId: string;
  photoUrl?: string;
  photoAssetKey?: string;
  points: number;
  totalPointsEarned: number;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  dedupeKey?: string;
  type: 'namaz' | 'reading' | 'media' | 'quiz' | 'system';
  title: string;
  detail: string;
  pointsDelta: number;
  dateKey: string;
  timestamp: string;
}

export interface TakedownLog {
  id: string;
  itemType: 'book' | 'media' | 'quiz' | 'ad_slot' | 'link' | 'upload_blocked';
  itemTitle: string;
  reason: string;
  action: 'hidden' | 'removed' | 'blocked';
  timestamp: string;
}

export interface ProgressRules {
  namazFarzWajib: number;
  namazKhasWaqt: number;
  namazNafil: number;
  readingPerRukuOrHadees: number;
  audioBayanListen: number;
  videoWatch: number;
  quizComplete50: number;
  readingMinSeconds: number;
  mediaMinSeconds: number;
  dailyNamazCap: number;
  dailyReadingCap: number;
  dailyMediaCap: number;
  dailyTotalPointsCap: number;
}

export interface AdConfig {
  publisherId: string;
  bannerEnabled: boolean;
  bannerUnitIdGlobal: string;
  interstitialUnitId: string;
  rewardedUnitId: string;
  bannerUnitIdHome: string;
  bannerUnitIdNamaz: string;
  bannerUnitIdLibrary: string;
  bannerUnitIdMedia: string;
  bannerUnitIdQuiz: string;
  bannerUnitIdLinks: string;
  bannerUnitIdAds: string;
  bannerUnitIdProgress: string;
  bannerUnitIdProfile: string;
  bannerUnitIdSupport: string;
  bannerUnitIdSplashAuth: string;
}

export interface SupportConfig {
  linkLabel: string;
  supportUrl: string;
  qrImageUrl: string;
  qrAssetKey?: string;
  contactNote: string;
}

export interface ExternalLinkRequest {
  url: string;
  label: string;
  kind?: 'portal' | 'policy' | 'deletion' | 'external' | 'social';
}

export interface Admin2FAConfig {
  enabled: boolean;
  secret: string;
  recoveryCodeHashes: string[];
  enabledAt?: string;
}

export interface EmailOtpConfig {
  enabled: boolean;
  serviceId: string;
  templateId: string;
  publicKey: string;
}

export interface AppSettings {
  adminUserId: string;
  adminPasswordHash: string;
  admin2FA: Admin2FAConfig;
  emailOtp: EmailOtpConfig;
  notificationsEnabled: boolean;
  maxCacheMb: number;
  disclaimer: DisclaimerConfig;
  ticker: TickerConfig;
  ads: AdConfig;
  support: SupportConfig;
  pointRules: ProgressRules;
}

export interface DailyEngagement {
  dateKey: string;
  namazCount: number;
  readingCount: number;
  mediaCount: number;
  pointsEarned: number;
  prayerTicks: Record<string, boolean>;
  completedReads: string[];
  completedMedia: string[];
  completedQuizzes: string[];
}

export interface AppState {
  version: string;
  theme: ThemeMode;
  onboardingDone: boolean;
  currentUserId: string | null;
  users: UserProfile[];
  prayers: PrayerItem[];
  books: BookItem[];
  media: MediaItem[];
  quizSets: QuizSet[];
  quizAttempts: QuizAttempt[];
  sponsoredSlots: SponsoredSlot[];
  usefulLinks: UsefulLinkItem[];
  engagementByUser: Record<string, Record<string, DailyEngagement>>;
  activityLogs: ActivityLog[];
  takedownLogs: TakedownLog[];
  deletionRequests: { id: string; userId: string; userName: string; contact: string; reason: string; requestedAt: string }[];
  settings: AppSettings;
}
