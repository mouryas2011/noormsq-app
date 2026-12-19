export const APP_INFO = {
  name: 'Noormsq',
  fullTitle: 'Noormsq — Quizzes, Library, Portals & Utility',
  packageName: 'com.noormsq.app',
  versionName: '2.0.0',
  versionCode: 2,
  ownerName: 'Mohammad Sajid Qureshi',
  ownerMobile: '9131585326',
  ownerEmail: 'bhopalisq@gmail.com',
  defaultTickerText:
    'अपने बिज़नेस, स्कूल, कोचिंग, दुकान, हॉस्टल, टिफिन या सोशल मीडिया का विज्ञापन Noormsq ऐप पर लगवाने के लिए संपर्क करें: Mohammad Sajid Qureshi (9131585326)',
  disclosureText:
    'Optional Support: If this app benefits you and you wish to support its upkeep voluntarily, you are welcome to contribute. All features and content remain free with no obligation or compulsion.',
  complianceDisclaimer:
    'Notice & Compliance Disclaimer: All features, practice quizzes (ITI, School, PSC, GK, Mock Tests), reading/media resources, 5-slot sponsored business pages/ticker, external portal links, and optional support in Noormsq are provided strictly for lawful, voluntary, and informational/personal utility in compliance with Google Play policies, social media guidelines, cyber safety laws, and educational/institutional rules. Noormsq does not collect government IDs or OTPs; external portals operate independently under their own rules.',
} as const;

export const COLORS = {
  deepEmerald: '#163D2D',
  softMistWhite: '#F7FAF8',
  charcoalSlate: '#1C2822',
  forestGreen: '#2B664C',
  mutedGold: '#C89B3C',
  nightMode: '#121A16',
} as const;

export const AVATAR_OPTIONS = [
  { id: 'crescent', label: 'Crescent', bg: '#163D2D', fg: '#C89B3C', symbol: '☾' },
  { id: 'emerald', label: 'Emerald', bg: '#2B664C', fg: '#F7FAF8', symbol: '✦' },
  { id: 'gold', label: 'Star', bg: '#C89B3C', fg: '#163D2D', symbol: '★' },
  { id: 'slate', label: 'Book', bg: '#243C32', fg: '#E6D3A3', symbol: '◈' },
  { id: 'oasis', label: 'Focus', bg: '#1E523B', fg: '#F7FAF8', symbol: '✿' },
  { id: 'dawn', label: 'Scholar', bg: '#3E5F4E', fg: '#F4D58D', symbol: '☼' },
] as const;

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateReadable(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}
