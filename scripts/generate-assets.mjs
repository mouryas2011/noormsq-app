import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('play-store-assets');
fs.mkdirSync(OUT_DIR, { recursive: true });

// 1. App Icon (512 x 512 px, 32-bit PNG)
const iconSvg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" fill="#163D2D"/>
  <rect x="26" y="26" width="460" height="460" rx="52" fill="none" stroke="#C89B3C" stroke-width="10"/>
  <rect x="44" y="44" width="424" height="424" rx="40" fill="none" stroke="#C89B3C" stroke-width="3" stroke-opacity="0.7"/>
  <!-- Crescent -->
  <path d="M276 112 C230 116 196 154 196 202 C196 254 238 296 290 296 C318 296 344 284 362 264 C338 300 296 324 248 324 C178 324 122 268 122 198 C122 135 169 83 230 74 C252 71 267 88 276 112 Z" fill="#C89B3C" transform="translate(22, 4) scale(0.92)"/>
  <polygon points="318,136 327,160 352,162 332,178 339,202 318,188 297,202 304,178 284,162 309,160" fill="#F7FAF8"/>
  <!-- Open Book -->
  <path d="M126 308 C172 296 216 308 256 336 C296 308 340 296 386 308 L386 388 C340 376 296 388 256 416 C216 388 172 376 126 388 Z" fill="#F7FAF8" stroke="#C89B3C" stroke-width="7" stroke-linejoin="round"/>
  <line x1="256" y1="336" x2="256" y2="416" stroke="#C89B3C" stroke-width="7"/>
  <path d="M150 336 C182 330 212 338 236 354" stroke="#163D2D" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M150 360 C182 354 212 362 236 378" stroke="#163D2D" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M362 336 C330 330 300 338 276 354" stroke="#163D2D" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M362 360 C330 354 300 362 276 378" stroke="#163D2D" stroke-width="5" stroke-linecap="round" fill="none"/>
  <text x="256" y="458" font-family="Segoe UI, Arial, sans-serif" font-size="48" font-weight="800" fill="#F7FAF8" text-anchor="middle" letter-spacing="4">NOORMSQ</text>
</svg>`;

// 2. Feature Graphic Banner (1024 x 500 px)
const featureSvg = `
<svg width="1024" height="500" viewBox="0 0 1024 500" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#163D2D"/>
      <stop offset="100%" stop-color="#0F2C20"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#bg)"/>
  <rect x="22" y="22" width="980" height="456" rx="22" fill="none" stroke="#C89B3C" stroke-width="4" stroke-opacity="0.75"/>
  <!-- Left Emblem -->
  <g transform="translate(86, 108)">
    <rect width="260" height="284" rx="34" fill="#1C4B37" stroke="#C89B3C" stroke-width="5"/>
    <path d="M138 64 C112 67 92 89 92 118 C92 149 117 173 147 173 C164 173 179 166 190 154 C176 175 151 189 123 189 C82 189 48 155 48 114 C48 77 76 47 112 41 C124 39 133 50 138 64 Z" fill="#C89B3C" transform="translate(14, -4)"/>
    <polygon points="168,72 173,86 188,87 176,97 180,111 168,103 156,111 160,97 148,87 163,86" fill="#F7FAF8"/>
    <path d="M52 192 C82 184 108 192 130 210 C152 192 178 184 208 192 L208 242 C178 234 152 242 130 260 C108 242 82 234 52 242 Z" fill="#F7FAF8" stroke="#C89B3C" stroke-width="5" stroke-linejoin="round"/>
    <line x1="130" y1="210" x2="130" y2="260" stroke="#C89B3C" stroke-width="5"/>
  </g>
  <!-- Right Copy -->
  <text x="410" y="182" font-family="Segoe UI, Arial, sans-serif" font-size="88" font-weight="800" fill="#F7FAF8">Noormsq</text>
  <text x="410" y="238" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="600" fill="#E3C372">Quizzes  •  Portal Links  •  Library  •  Ads</text>
  <text x="410" y="284" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#D5E4DA">Fast, Clean Multi-Utility Learning Companion</text>
  <!-- Feature Pills -->
  <g transform="translate(410, 326)">
    <rect width="174" height="46" rx="23" fill="#2B664C" stroke="#C89B3C" stroke-width="2"/>
    <text x="87" y="30" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#F7FAF8" text-anchor="middle">50-Q Quizzes</text>
  </g>
  <g transform="translate(598, 326)">
    <rect width="184" height="46" rx="23" fill="#2B664C" stroke="#C89B3C" stroke-width="2"/>
    <text x="92" y="30" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#F7FAF8" text-anchor="middle">Portal Links</text>
  </g>
  <g transform="translate(796, 326)">
    <rect width="174" height="46" rx="23" fill="#2B664C" stroke="#C89B3C" stroke-width="2"/>
    <text x="87" y="30" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#F7FAF8" text-anchor="middle">5-Slot Ads</text>
  </g>
</svg>`;

function screenshotSvg({ heading, subheading, headerBar, cards, footer }) {
  const cardMarkup = cards
    .map(
      (c, i) => `
    <g transform="translate(72, ${470 + i * 282})">
      <rect width="936" height="248" rx="28" fill="#FFFFFF" stroke="#D5E2DA" stroke-width="3"/>
      <rect x="0" y="0" width="14" height="248" rx="7" fill="${i === 0 ? '#C89B3C' : '#2B664C'}"/>
      <text x="52" y="84" font-family="Segoe UI, Arial, sans-serif" font-size="40" font-weight="800" fill="#1C2822">${c.title}</text>
      <text x="52" y="138" font-family="Segoe UI, Arial, sans-serif" font-size="29" fill="#53665C">${c.desc}</text>
      <rect x="52" y="172" width="${Math.max(200, c.tag.length * 19 + 44)}" height="48" rx="24" fill="#E5EFE9" stroke="#2B664C" stroke-width="2"/>
      <text x="${52 + Math.max(200, c.tag.length * 19 + 44) / 2}" y="205" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="700" fill="#163D2D" text-anchor="middle">${c.tag}</text>
    </g>`
    )
    .join('');

  return `
<svg width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
  <rect width="1080" height="1920" fill="#163D2D"/>
  <!-- Top Headline -->
  <text x="540" y="148" font-family="Segoe UI, Arial, sans-serif" font-size="58" font-weight="800" fill="#F7FAF8" text-anchor="middle">${heading}</text>
  <text x="540" y="210" font-family="Segoe UI, Arial, sans-serif" font-size="31" fill="#E3C372" text-anchor="middle">${subheading}</text>
  <!-- Phone Frame -->
  <rect x="44" y="268" width="992" height="1596" rx="46" fill="#F7FAF8" stroke="#C89B3C" stroke-width="6"/>
  <!-- App Header Bar -->
  <rect x="44" y="268" width="992" height="128" rx="46" fill="#2B664C"/>
  <rect x="44" y="346" width="992" height="50" fill="#2B664C"/>
  <line x1="44" y1="396" x2="1036" y2="396" stroke="#C89B3C" stroke-width="5"/>
  <text x="92" y="348" font-family="Segoe UI, Arial, sans-serif" font-size="40" font-weight="800" fill="#F7FAF8">${headerBar}</text>
  ${cardMarkup}
  <!-- Bottom Banner -->
  <rect x="64" y="1648" width="952" height="176" rx="28" fill="#E5EFE9" stroke="#C89B3C" stroke-width="3"/>
  <text x="540" y="1750" font-family="Segoe UI, Arial, sans-serif" font-size="32" font-weight="700" fill="#163D2D" text-anchor="middle">${footer}</text>
</svg>`;
}

async function generate() {
  await sharp(Buffer.from(iconSvg))
    .resize(512, 512)
    .png({ compressionLevel: 9 })
    .toFile(path.join(OUT_DIR, 'app-icon-512x512.png'));

  await sharp(Buffer.from(featureSvg))
    .resize(1024, 500)
    .flatten({ background: '#163D2D' })
    .png({ compressionLevel: 9 })
    .toFile(path.join(OUT_DIR, 'feature-graphic-1024x500.png'));

  const shots = [
    {
      file: 'screenshot-1-home.png',
      heading: 'Multi-Utility Dashboard',
      subheading: 'Quizzes, Portals, Business Ads &amp; Library in one app',
      headerBar: 'Noormsq  |  Home Dashboard',
      cards: [
        { title: '50-Question Quizzes', desc: 'ITI, School, PSC, GK &amp; Mock Tests + Card', tag: '250 Real Questions' },
        { title: 'Useful Portal Links', desc: 'e-Shram, PAN, Aadhaar, Ration &amp; Samagra ID', tag: 'Direct Official URLs' },
        { title: '5-Slot Business Ads', desc: 'School, Shop, Hostel, Tiffin &amp; Social Promo', tag: 'TV Ticker + Slots' },
        { title: 'Points &amp; ₹5 Wallet', desc: '20,000 points = ₹5 milestone reward tracker', tag: '100% Free App' },
      ],
      footer: 'Noormsq  •  Zero-Hang &amp; Auto-Cache Clear',
    },
    {
      file: 'screenshot-2-namaz.png',
      heading: '50-Q Practice Quizzes',
      subheading: 'Celebration animation &amp; shareable participation card',
      headerBar: 'Noormsq  |  Quiz Center',
      cards: [
        { title: 'ITI Electrician &amp; Fitter', desc: '50 technical &amp; safety practice questions', tag: 'A / B / C / D' },
        { title: 'School Science &amp; Maths', desc: '50 core student practice questions', tag: 'Instant Hint' },
        { title: 'PSC &amp; State Exams', desc: '50 polity, history &amp; geography questions', tag: 'Full Practice Set' },
        { title: 'GK &amp; Reasoning Mock', desc: 'Confetti + chime + fancy photo card', tag: 'Save &amp; Share PNG' },
      ],
      footer: 'Practice Appreciation Only  •  No Job Guarantee',
    },
    {
      file: 'screenshot-3-library.png',
      heading: 'Books, PDF &amp; Media',
      subheading: 'On-demand streaming &amp; page-by-page low-RAM reader',
      headerBar: 'Noormsq  |  Library &amp; Media',
      cards: [
        { title: 'Direct PDF &amp; JPEG Reader', desc: 'Smooth zoom, pagination &amp; fast load', tag: 'Page-by-Page RAM' },
        { title: 'Audio &amp; Video Streaming', desc: 'Chunk buffering with play, pause &amp; seek', tag: 'Memory Auto-Release' },
        { title: 'Clear Cache Control', desc: 'Auto-prunes temp files on low storage', tag: 'Low-RAM Safe' },
        { title: 'Direct Device Uploads', desc: 'Owner Admin CMS uploads PDF, MP3, MP4', tag: 'Zero Dev Dependency' },
      ],
      footer: 'Noormsq  •  Lightweight APK + Cloud Ready',
    },
    {
      file: 'screenshot-4-points.png',
      heading: 'Portals, Ads &amp; Safety',
      subheading: 'Transparent rules &amp; zero unnecessary permissions',
      headerBar: 'Noormsq  |  Portals &amp; Rules',
      cards: [
        { title: 'Official Portal Shortcuts', desc: 'Opens official sites externally — zero OTP', tag: 'No IDs Collected' },
        { title: '5-Slot Business Pages', desc: 'Poster, PDF brochure, video &amp; WhatsApp', tag: 'Sponsored / Ad' },
        { title: '20,000 Points = ₹5 Wallet', desc: 'Uniform timer &amp; duplicate-proof logs', tag: 'Verified Claims' },
        { title: 'Safe-Mode Permissions', desc: 'Only Notification &amp; Internet requested', tag: 'Play Policy Safe' },
      ],
      footer: 'Contact: Mohammad Sajid Qureshi • 9131585326',
    },
  ];

  for (const s of shots) {
    await sharp(Buffer.from(screenshotSvg(s)))
      .resize(1080, 1920)
      .png({ compressionLevel: 9 })
      .toFile(path.join(OUT_DIR, s.file));
  }

  console.log('Generated all 6 Play Store graphics in play-store-assets/');
}

generate().catch((err) => {
  console.error(err);
  process.exit(1);
});
