export const APP_INFO = {
  name: 'Noormsq',
  fullTitle: 'Noormsq — Safe Learning, Media & External Portals',
  packageName: 'com.noormsq.app',
  versionName: '3.5.1',
  versionCode: 10,
  ownerName: 'Mohammad Sajid Qureshi',
  ownerMobile: '9131585326',
  ownerEmail: 'bhopalisq@gmail.com',
  privacyPolicyUrl: 'https://mouryas2011.github.io/noormsq-app/PRIVACY_POLICY.html',
  accountDeletionUrl: 'https://mouryas2011.github.io/noormsq-app/ACCOUNT_DELETION.html',
  defaultTickerText:
    'अपने बिज़नेस, स्कूल, कोचिंग, दुकान, हॉस्टल, टिफिन या सोशल मीडिया का विज्ञापन Noormsq ऐप पर लगवाने के लिए संपर्क करें: Mohammad Sajid Qureshi (+91 9131585326)',
  disclosureText:
    'Optional Support: If this app helps you and you wish to contact the owner voluntarily, you may reach bhopalisq@gmail.com. All features and content remain 100% free with zero obligation or compulsion.',
  nonAffiliationNote:
    'Non-Affiliation Notice: Noormsq is NOT affiliated with, endorsed by, or connected to any government department, ministry, board, or agency. All portal links open directly on external official websites.',
  nonMonetaryNote:
    'Non-Monetary Progress Only: Noormsq contains ZERO cash rewards, UPI payouts, lotteries, betting, or money-earning schemes. Progress indicators track personal reading, media, and quiz practice only.',
  linkNoticeHindi:
    'आप बाहरी आधिकारिक वेबसाइट पर जा रहे हैं; यह ऐप किसी सरकारी विभाग से संबद्ध नहीं है और कोई ID, OTP या दस्तावेज़ सेव नहीं करता।',
  complianceDisclaimer:
    'Notice & Compliance Disclaimer: All features, practice quizzes (ITI, School, PSC, GK, Mock Tests), reading/media resources, 5-slot sponsored business pages/ticker, and external All-India portal links in Noormsq are provided strictly for lawful, voluntary, non-monetary educational and personal utility in compliance with Google Play policies, cyber safety laws, and copyright rules. Noormsq does not collect government IDs, OTPs, or documents, and offers no cash rewards or payouts. External portals operate independently under their own rules.',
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
  { id: 'emerald', label: 'Emerald', bg: '#2B664C', fg: '#F7FAF8', symbol: '✦' },
  { id: 'gold', label: 'Star', bg: '#C89B3C', fg: '#163D2D', symbol: '★' },
  { id: 'slate', label: 'Book', bg: '#243C32', fg: '#E6D3A3', symbol: '◈' },
  { id: 'oasis', label: 'Leaf', bg: '#1E523B', fg: '#F7FAF8', symbol: '✿' },
  { id: 'dawn', label: 'Scholar', bg: '#3E5F4E', fg: '#F4D58D', symbol: '☼' },
  { id: 'crescent', label: 'Calm', bg: '#163D2D', fg: '#C89B3C', symbol: '☾' },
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
