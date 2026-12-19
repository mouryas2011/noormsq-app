export type ScreenId =
  | 'splash'
  | 'auth'
  | 'home'
  | 'profile'
  | 'namaz'
  | 'books'
  | 'media'
  | 'wallet'
  | 'support'
  | 'admin';

export type ThemeMode = 'day' | 'night';

export type Gender = 'Male' | 'Female';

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
  jpegPages?: string[];
  samplePages: BookPageSample[];
  pointsPerRead: number;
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
  thumbnailLabel: string;
  pointsPerComplete: number;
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
  points: number;
  totalPointsEarned: number;
  createdAt: string;
  isDemo?: boolean;
}

export interface ActivityLog {
  id: string;
  userId: string;
  type: 'namaz' | 'reading' | 'media' | 'reward_claim' | 'reward_paid' | 'system';
  title: string;
  detail: string;
  pointsDelta: number;
  dateKey: string;
  timestamp: string;
}

export type PayoutStatus = 'Pending' | 'Paid' | 'Rejected';

export interface RewardClaim {
  id: string;
  userId: string;
  userName: string;
  userMobile: string;
  upiOrMobile: string;
  pointsDeducted: number;
  amountInr: number;
  status: PayoutStatus;
  requestedAt: string;
  processedAt?: string;
  transactionRef?: string;
  adminNote?: string;
}

export interface PointRules {
  namazFarzWajib: number;
  namazKhasWaqt: number;
  namazNafil: number;
  readingPerRukuOrHadees: number;
  audioBayanListen: number;
  videoWatch: number;
  readingMinSeconds: number;
  mediaMinSeconds: number;
  dailyNamazCap: number;
  dailyReadingCap: number;
  dailyMediaCap: number;
  dailyTotalPointsCap: number;
  payoutThreshold: number;
  milestoneMarker: number;
  payoutAmountInr: number;
}

export interface AdConfig {
  publisherId: string;
  bannerEnabled: boolean;
  bannerUnitIdHome: string;
  bannerUnitIdNamaz: string;
  bannerUnitIdLibrary: string;
  bannerUnitIdMedia: string;
  bannerUnitIdWallet: string;
  bannerUnitIdProfile: string;
  bannerUnitIdSupport: string;
  bannerUnitIdSplashAuth: string;
}

export interface SupportConfig {
  linkLabel: string;
  supportUrl: string;
  qrImageUrl: string;
  contactNote: string;
}

export interface AppSettings {
  adminPassword: string;
  demoLoginEnabled: boolean;
  demoOtpCode: string;
  notificationsEnabled: boolean;
  ads: AdConfig;
  support: SupportConfig;
  pointRules: PointRules;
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
  engagementByUser: Record<string, Record<string, DailyEngagement>>;
  activityLogs: ActivityLog[];
  claims: RewardClaim[];
  deletionRequests: { id: string; userId: string; userName: string; contact: string; reason: string; requestedAt: string }[];
  settings: AppSettings;
}
