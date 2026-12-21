import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const ASSETS_DIR = path.join(ROOT, 'play-store-assets');
const OUT_HTML = path.join(ROOT, 'docs', 'NOORMSQ_FINAL_HANDOVER_REPORT.html');
const OUT_PDF = path.join(ROOT, 'NOORMSQ_FINAL_HANDOVER_REPORT.pdf');

function imgToDataUri(fileName) {
  const fullPath = path.join(ASSETS_DIR, fileName);
  const buf = fs.readFileSync(fullPath);
  return `data:image/png;base64,${buf.toString('base64')}`;
}

const iconUri = imgToDataUri('app-icon-512x512.png');
const featureUri = imgToDataUri('feature-graphic-1024x500.png');
const shot1Uri = imgToDataUri('screenshot-1-home.png');
const shot2Uri = imgToDataUri('screenshot-2-namaz.png');
const shot3Uri = imgToDataUri('screenshot-3-library.png');
const shot4Uri = imgToDataUri('screenshot-4-points.png');

const html = `<!doctype html>
<html lang="hi">
<head>
  <meta charset="UTF-8" />
  <title>Noormsq — Complete Handover &amp; Full Ownership Report (v3.3.0)</title>
  <style>
    @page {
      size: A4;
      margin: 12mm 12mm 14mm 12mm;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: 'Segoe UI', 'Nirmala UI', 'Noto Sans Devanagari', Arial, sans-serif;
      background: #ffffff;
      color: #1C2822;
      font-size: 9.2pt;
      line-height: 1.45;
    }
    .cover {
      background: linear-gradient(135deg, #163D2D 0%, #0F2C20 100%);
      color: #F7FAF8;
      padding: 20px 22px;
      border-radius: 12px;
      border-bottom: 5px solid #C89B3C;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
    }
    .cover h1 {
      margin: 0 0 4px 0;
      font-size: 18.5pt;
      letter-spacing: 0.02em;
      color: #FFFFFF;
    }
    .cover .sub {
      color: #E3C372;
      font-size: 9.8pt;
      font-weight: 600;
      margin: 0 0 10px 0;
    }
    .cover-icon {
      width: 82px;
      height: 82px;
      border-radius: 14px;
      border: 2.5px solid #C89B3C;
      flex-shrink: 0;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-bottom: 14px;
    }
    .meta-box {
      background: #F7FAF8;
      border: 1px solid #D5E2DA;
      border-top: 3px solid #2B664C;
      border-radius: 8px;
      padding: 8px 10px;
    }
    .meta-box .lbl {
      font-size: 7.4pt;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #53665C;
      font-weight: 700;
    }
    .meta-box .val {
      font-size: 9.1pt;
      font-weight: 700;
      color: #163D2D;
      margin-top: 2px;
      word-break: break-word;
    }
    h2 {
      font-size: 11.8pt;
      color: #163D2D;
      margin: 14px 0 6px 0;
      padding: 5px 10px;
      background: #E5EFE9;
      border-left: 4px solid #C89B3C;
      border-radius: 4px;
      page-break-after: avoid;
    }
    h3 {
      font-size: 9.8pt;
      color: #2B664C;
      margin: 10px 0 4px 0;
      page-break-after: avoid;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 6px 0 10px 0;
      font-size: 8.1pt;
      page-break-inside: auto;
    }
    tr { page-break-inside: avoid; }
    th {
      background: #163D2D;
      color: #FFFFFF;
      text-align: left;
      padding: 6px 7px;
      font-weight: 700;
      border: 1px solid #163D2D;
    }
    td {
      padding: 5.5px 7px;
      border: 1px solid #D5E2DA;
      vertical-align: top;
      word-break: break-word;
    }
    tbody tr:nth-child(even) td { background: #F7FAF8; }
    .badge {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 10px;
      font-size: 7.2pt;
      font-weight: 700;
      white-space: nowrap;
    }
    .b-ok { background: #E4F4EB; color: #1B6B42; border: 1px solid #9CD3B4; }
    .b-owner { background: #FFF3DC; color: #9A6400; border: 1px solid #E5C175; }
    .b-note { background: #E8F0FA; color: #1F4E8C; border: 1px solid #B0CBEB; }
    .callout {
      background: #F9F2E2;
      border: 1px solid #C89B3C;
      border-left: 4px solid #C89B3C;
      border-radius: 8px;
      padding: 8px 11px;
      margin: 8px 0;
      font-size: 8.3pt;
      page-break-inside: avoid;
    }
    .callout-danger {
      background: #FCECEC;
      border: 1px solid #D88A8A;
      border-left: 4px solid #B33A3A;
      border-radius: 8px;
      padding: 8px 11px;
      margin: 8px 0;
      font-size: 8.3pt;
      page-break-inside: avoid;
    }
    code, .mono {
      font-family: Consolas, 'Courier New', monospace;
      font-size: 7.6pt;
      background: #EFF5F1;
      padding: 1px 4px;
      border-radius: 3px;
      color: #163D2D;
    }
    pre {
      background: #121A16;
      color: #ECF3EF;
      padding: 9px 11px;
      border-radius: 8px;
      border-left: 4px solid #C89B3C;
      font-family: Consolas, 'Courier New', monospace;
      font-size: 7.6pt;
      line-height: 1.45;
      overflow-x: hidden;
      white-space: pre-wrap;
      word-break: break-all;
      page-break-inside: avoid;
    }
    a { color: #1B5E3F; text-decoration: none; font-weight: 600; }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      page-break-inside: avoid;
    }
    .card {
      border: 1px solid #D5E2DA;
      border-radius: 8px;
      padding: 9px 11px;
      background: #FFFFFF;
    }
    .shots-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin: 8px 0;
      page-break-inside: avoid;
    }
    .shot-item {
      border: 1px solid #D5E2DA;
      border-radius: 8px;
      padding: 4px;
      text-align: center;
      background: #F7FAF8;
    }
    .shot-item img {
      width: 100%;
      border-radius: 5px;
      display: block;
    }
    .shot-item span {
      display: block;
      font-size: 6.9pt;
      font-weight: 700;
      color: #163D2D;
      margin-top: 3px;
    }
    .feature-img {
      width: 100%;
      border-radius: 8px;
      border: 1.5px solid #C89B3C;
      display: block;
      margin: 6px 0;
    }
    .sign-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-top: 10px;
      page-break-inside: avoid;
    }
    .sign-box {
      border: 1.5px solid #163D2D;
      border-radius: 8px;
      padding: 12px 14px;
      background: #F7FAF8;
    }
    .sign-line {
      border-bottom: 1px solid #53665C;
      height: 26px;
      margin-bottom: 4px;
    }
    .page-break { page-break-before: always; }
    .footer-note {
      text-align: center;
      font-size: 7.4pt;
      color: #53665C;
      margin-top: 12px;
      padding-top: 6px;
      border-top: 1px solid #D5E2DA;
    }
    ul { margin: 4px 0 6px 0; padding-left: 18px; }
    li { margin-bottom: 2px; }
  </style>
</head>
<body>

  <!-- COVER -->
  <div class="cover">
    <div>
      <h1>NOORMSQ — COMPLETE HANDOVER &amp; FULL OWNERSHIP REPORT</h1>
      <p class="sub">100% Verified Build Links, Source Code, Admin 2FA Security, Legal Docs, Play Store Assets &amp; Setup Guide</p>
      <div style="font-size: 8.3pt; color: #D7E5DC;">
        <strong>Package ID:</strong> com.noormsq.app &nbsp;|&nbsp;
        <strong>Latest Release:</strong> v3.3.0 (versionCode 7) &nbsp;|&nbsp;
        <strong>Mode:</strong> Safe Learning, Media &amp; External Portal Mode
      </div>
    </div>
    <img class="cover-icon" src="${iconUri}" alt="Noormsq App Icon" />
  </div>

  <div class="meta-grid">
    <div class="meta-box">
      <div class="lbl">App Owner</div>
      <div class="val">Mohammad Sajid Qureshi</div>
    </div>
    <div class="meta-box">
      <div class="lbl">Mobile / WhatsApp</div>
      <div class="val">+91 9131585326</div>
    </div>
    <div class="meta-box">
      <div class="lbl">Official Email</div>
      <div class="val">bhopalisq@gmail.com</div>
    </div>
    <div class="meta-box">
      <div class="lbl">Report Date</div>
      <div class="val">21 December 2026</div>
    </div>
  </div>

  <!-- SECTION 1: DIRECT DOWNLOAD LINKS -->
  <h2>1. लाइव GitHub Repository, Direct APK / AAB Links &amp; SHA-256 Checksums</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 24%;">Asset / Resource</th>
        <th style="width: 52%;">Direct Verified URL</th>
        <th style="width: 24%;">Size / Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>GitHub Repository</strong></td>
        <td><a href="https://github.com/mouryas2011/noormsq-app">https://github.com/mouryas2011/noormsq-app</a></td>
        <td><span class="badge b-ok">Live (main)</span></td>
      </tr>
      <tr>
        <td><strong>Latest Release (v3.3.0)</strong></td>
        <td><a href="https://github.com/mouryas2011/noormsq-app/releases/tag/v3.3.0">https://github.com/mouryas2011/noormsq-app/releases/tag/v3.3.0</a></td>
        <td><span class="badge b-ok">Latest</span></td>
      </tr>
      <tr>
        <td><strong>Signed APK (Testing/Share)</strong></td>
        <td><a href="https://github.com/mouryas2011/noormsq-app/releases/download/v3.3.0/noormsq-release.apk">https://github.com/mouryas2011/noormsq-app/releases/download/v3.3.0/noormsq-release.apk</a><br/><span class="mono">SHA-256: 3fdb6c46d944811faaffc0e4b59979bd06891750e44bd5cc21fa84f7d6aaf41c</span></td>
        <td><strong>3.99 MB</strong><br/>(4,187,055 bytes)</td>
      </tr>
      <tr>
        <td><strong>Signed AAB (Play Store)</strong></td>
        <td><a href="https://github.com/mouryas2011/noormsq-app/releases/download/v3.3.0/noormsq-release.aab">https://github.com/mouryas2011/noormsq-app/releases/download/v3.3.0/noormsq-release.aab</a><br/><span class="mono">SHA-256: 7e0113a32e5d0ae4fd26339dfcd69c1d3ce661235b001a83634cc30403ad0c16</span></td>
        <td><strong>3.84 MB</strong><br/>(4,024,689 bytes)</td>
      </tr>
      <tr>
        <td><strong>GitHub Actions CI Log</strong></td>
        <td><a href="https://github.com/mouryas2011/noormsq-app/actions/runs/50736877301">https://github.com/mouryas2011/noormsq-app/actions/runs/50736877301</a></td>
        <td><span class="badge b-ok">Green (3m 07s)</span></td>
      </tr>
      <tr>
        <td><strong>GitHub Pages Policy URLs</strong><br/><span style="font-size:7pt;color:#53665C;">(Enable Pages in Repo Settings)</span></td>
        <td>
          Privacy Policy: <code>docs/PRIVACY_POLICY.html</code><br/>
          Terms &amp; Rules: <code>docs/TERMS_AND_RULES.html</code><br/>
          Data Deletion: <code>docs/ACCOUNT_DELETION.html</code><br/>
          AdMob Ads.txt: <code>public/app-ads.txt</code>
        </td>
        <td><span class="badge b-owner">Enable Pages</span></td>
      </tr>
    </tbody>
  </table>

  <h3>Release Version History (All Verified GitHub Tags)</h3>
  <table>
    <thead>
      <tr><th>Tag</th><th>Date (UTC)</th><th>Key Highlights</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>v3.3.0</strong></td><td>21 Dec 2026</td><td>Secure Admin Forgot / Reset Password flow (User ID + Email/Mobile + optional 2FA check, hidden hints)</td></tr>
      <tr><td><strong>v3.2.0</strong></td><td>21 Dec 2026</td><td>Configured Admin User ID (<code>Bhopalisq</code>) + salted SHA-256 password hash (zero plaintext in repo/APK)</td></tr>
      <tr><td><strong>v3.1.0</strong></td><td>21 Dec 2026</td><td>RFC 6238 TOTP Two-Factor Authentication (2FA), offline QR setup, 8 SHA-256 recovery codes, 60s lockout</td></tr>
      <tr><td><strong>v3.0.0</strong></td><td>21 Dec 2026</td><td>Safe-Mode Brief v7.4: removed cash payouts/dummy data, live copyright block, link notice modal, CMS-01..06, D-01..20</td></tr>
      <tr><td><strong>v2.1.0</strong></td><td>19 Dec 2026</td><td>Threshold update (superseded by Safe-Mode v3.0.0 non-monetary progress)</td></tr>
      <tr><td><strong>v2.0.0</strong></td><td>19 Dec 2026</td><td>250-Q Quiz Center (5×50), 5-Slot Business Ads, TV Ticker, Portal Directory, Direct Uploads, Auto-Cache</td></tr>
      <tr><td><strong>v1.0.0</strong></td><td>19 Dec 2026</td><td>Initial Noormsq app build with 9 modules, Admin CMS &amp; GitHub Actions Android CI</td></tr>
    </tbody>
  </table>

  <!-- SECTION 2: 12-POINT HANDOVER CHECKLIST -->
  <h2>2. 12-पॉइंट हैंडओवर एवं मालिकाना हक चेकलिस्ट (Full Audit Status)</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 5%;">क्र.</th>
        <th style="width: 22%;">आइटम / हिस्सा</th>
        <th style="width: 57%;">उपलब्ध विवरण / Exact Status</th>
        <th style="width: 16%;">स्थिति</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>01</strong></td>
        <td><strong>पूरा सोर्स कोड (App + CMS)</strong></td>
        <td>Unencrypted full React + TypeScript + Vite + Capacitor Android project &amp; Admin CMS hosted at <code>github.com/mouryas2011/noormsq-app</code>. Zero vendor lock-in.</td>
        <td><span class="badge b-ok">✓ Ready</span></td>
      </tr>
      <tr>
        <td><strong>02</strong></td>
        <td><strong>बिल्ड व सेटअप गाइड</strong></td>
        <td><code>README.md</code>, <code>docs/HANDOVER_CHECKLIST.md</code>, and <code>.github/workflows/build-android.yml</code> document exact SDK, Gradle 9.8.2, Java 21, Node 24 &amp; build commands.</td>
        <td><span class="badge b-ok">✓ Ready</span></td>
      </tr>
      <tr>
        <td><strong>03</strong></td>
        <td><strong>Release Keystore (.jks)</strong></td>
        <td>CI builds currently use a temporary signing key for immediate testing. Owner must generate a permanent <code>.jks</code> keystore and store 4 GitHub Secrets before Play Store launch (commands in Section 6).</td>
        <td><span class="badge b-owner">Owner Action</span></td>
      </tr>
      <tr>
        <td><strong>04</strong></td>
        <td><strong>Signed AAB व APK</strong></td>
        <td>Both <code>noormsq-release.apk</code> (3.99 MB) &amp; <code>noormsq-release.aab</code> (3.84 MB) compiled, signed, and uploaded to GitHub Release <code>v3.3.0</code>.</td>
        <td><span class="badge b-ok">✓ Ready</span></td>
      </tr>
      <tr>
        <td><strong>05</strong></td>
        <td><strong>CMS व Admin एक्सेस</strong></td>
        <td>In-app Super-Admin CMS (shield icon): <strong>User ID <code>Bhopalisq</code></strong>, salted SHA-256 password hash, TOTP 2FA, 8 one-time recovery codes, Forgot/Reset Password &amp; 5-attempt 60s lockout.</td>
        <td><span class="badge b-ok">✓ Ready</span></td>
      </tr>
      <tr>
        <td><strong>06</strong></td>
        <td><strong>डेटाबेस मालिकाना हक</strong></td>
        <td>Currently runs 100% offline-first (<code>localStorage</code> + <code>IndexedDB</code> + JSON Export/Restore). Optional Firebase/Supabase hook ready at <code>src/services/firebase.ts</code> for owner account (<code>bhopalisq@gmail.com</code>).</td>
        <td><span class="badge b-owner">Owner Action</span></td>
      </tr>
      <tr>
        <td><strong>07</strong></td>
        <td><strong>क्लाउड स्टोरेज बकेट (80 GB + 150 GB)</strong></td>
        <td>APK stays lightweight (3.99 MB); heavy MP4/MP3/PDF stream from HTTPS URLs with <code>preload="metadata"</code> &amp; 100 MB auto-cache limit. Owner connects Cloudflare R2 / S3 / Firebase Storage bucket with CORS.</td>
        <td><span class="badge b-owner">Owner Action</span></td>
      </tr>
      <tr>
        <td><strong>08</strong></td>
        <td><strong>Google Play Console</strong></td>
        <td>Package <code>com.noormsq.app</code>, 6 exact-size PNG graphics, Data Safety Sheet, neutral listing copy &amp; verified <code>AndroidManifest.xml</code> (only <code>INTERNET</code> + <code>POST_NOTIFICATIONS</code>) ready for upload under owner's Play Console.</td>
        <td><span class="badge b-owner">Owner Action</span></td>
      </tr>
      <tr>
        <td><strong>09</strong></td>
        <td><strong>AdMob व विज्ञापन IDs</strong></td>
        <td>Zero test AdMob IDs hardcoded. <code>public/app-ads.txt</code> template ready. Owner adds live Publisher, Banner, Interstitial &amp; Rewarded IDs directly in <em>Admin CMS → AdMob, Ticker &amp; Legal</em>.</td>
        <td><span class="badge b-owner">Owner Action</span></td>
      </tr>
      <tr>
        <td><strong>10</strong></td>
        <td><strong>टेस्ट डेटा रीसेट व रिवॉर्ड नियम</strong></td>
        <td>All dummy users (<code>Amaan</code>, <code>demo@noormsq.app</code>, <code>9876543210</code>), fake points &amp; PIN hint (<code>7860</code>) completely purged. Per <strong>Brief v7.4</strong>, cash/UPI payouts (<code>20,000 pts = ₹5</code>) were removed and replaced with safe non-monetary <em>Learning Progress</em>.</td>
        <td><span class="badge b-note">Safe Mode</span></td>
      </tr>
      <tr>
        <td><strong>11</strong></td>
        <td><strong>लीगल व पॉलिसी फ़ाइलें</strong></td>
        <td><code>docs/PRIVACY_POLICY.html</code>, <code>docs/TERMS_AND_RULES.html</code> (no-lottery + disclaimer), <code>docs/ACCOUNT_DELETION.html</code> &amp; in-app editable Disclaimer + Pre-Open Hindi Link Notice Modal all included.</td>
        <td><span class="badge b-ok">✓ Ready</span></td>
      </tr>
      <tr>
        <td><strong>12</strong></td>
        <td><strong>भविष्य के अपडेट की शर्तें</strong></td>
        <td>Business scope/rate between owner and developer (no technical lock-in — any developer can maintain/update SDKs directly from this GitHub repository).</td>
        <td><span class="badge b-note">Owner / Dev</span></td>
      </tr>
    </tbody>
  </table>

  <div class="callout">
    <strong>Note on Item 10 (Brief v7.4 vs Handover Checklist):</strong> In the latest Safe-Mode Brief (v7.4), cash rewards/UPI claims (<code>20,000 pts = ₹5</code>) were removed to achieve Play Store &amp; cyber-safety zero risk. The current <code>v3.3.0</code> build runs in Safe Non-Monetary Learning Progress mode. Confirm explicitly before final sign-off whether to keep Safe Mode (recommended for Google Play approval).
  </div>

  <!-- PAGE 2 -->
  <div class="page-break"></div>

  <!-- SECTION 3: ADMIN SECURITY & 2FA -->
  <h2>3. Owner Admin CMS Login, Security &amp; Two-Factor Authentication (2FA)</h2>
  <div class="two-col">
    <div class="card">
      <h3 style="margin-top:0;">Admin Login Credentials &amp; Hardening</h3>
      <ul>
        <li><strong>Admin User ID:</strong> <code>Bhopalisq</code> <em>(case-insensitive match)</em></li>
        <li><strong>Admin Password:</strong> Stored strictly as a <strong>salted SHA-256 hash</strong> (<code>adminPasswordHash</code>) — <strong>zero plaintext password</strong> is included inside source code, GitHub repo, APK, or this PDF. <em>(Plaintext password is held exclusively by the owner.)</em></li>
        <li><strong>Owner Mobile / Email:</strong> <code>+91 9131585326</code> &nbsp;|&nbsp; <code>bhopalisq@gmail.com</code></li>
        <li><strong>Brute-Force Protection:</strong> 5 consecutive failed password, 2FA, or reset attempts lock Admin access for <strong>60 seconds</strong>.</li>
        <li><strong>Hidden Hints (D-14):</strong> Login &amp; Reset screens display zero hints of User ID, Email, Mobile, or Password.</li>
      </ul>
    </div>
    <div class="card">
      <h3 style="margin-top:0;">RFC 6238 TOTP 2FA &amp; Reset Password Flow</h3>
      <ul>
        <li><strong>Offline 2FA (Zero SMS Cost):</strong> Works with <strong>Google Authenticator</strong>, <strong>Microsoft Authenticator</strong>, <strong>Authy</strong>, or <strong>FreeOTP</strong> (6 digits, 30s period, ±1 drift tolerance).</li>
        <li><strong>How to Enable:</strong> <em>Admin CMS → Security, 2FA &amp; Cache → Enable Admin 2FA</em> → scan locally generated QR code → enter live 6-digit code → save <strong>8 one-time recovery codes</strong> (stored as SHA-256 hashes only).</li>
        <li><strong>Forgot / Reset Admin Password:</strong> Tap <em>Forgot / Reset Admin Password?</em> on login screen → verify Admin User ID + Email or 10-digit Mobile (+ 6-digit 2FA / recovery code if 2FA ON) → set new 8+ char password (auto-hashed).</li>
      </ul>
    </div>
  </div>

  <!-- SECTION 4: TECH STACK & ARCHITECTURE -->
  <h2>4. Technical Stack, Build Specifications &amp; Safe-Mode Permissions</h2>
  <table>
    <thead>
      <tr><th>Component</th><th>Exact Version / Value</th><th>Notes</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Frontend</strong></td><td>React <code>19.3.1</code> • TypeScript <code>7.1.2</code> • Vite <code>8.4.4</code> • <code>lucide-react 1.94.0</code> • <code>qrcode 1.5.4</code></td><td>Lazy-loaded code splitting per screen (fast on low-RAM phones)</td></tr>
      <tr><td><strong>Mobile Wrapper</strong></td><td>Capacitor <code>9.2.0</code> (<code>@capacitor/app</code>, <code>local-notifications</code>, <code>splash-screen</code>, <code>status-bar</code>)</td><td>Solid non-overlay Deep Emerald status bar + hardware Back handler</td></tr>
      <tr><td><strong>Android / Gradle</strong></td><td>AGP <code>9.4.1</code> • Gradle <code>9.8.2</code> • Java <code>21 (Temurin)</code> • Node <code>24</code></td><td><code>minSdk 26</code> • <code>compileSdk 37</code> • <code>targetSdk 37</code></td></tr>
      <tr><td><strong>Application ID</strong></td><td><code>com.noormsq.app</code> &nbsp;|&nbsp; Version <code>3.3.0</code> (<code>versionCode 7</code>)</td><td>Matches Play Console requirement</td></tr>
      <tr><td><strong>AndroidManifest Permissions</strong></td><td><code>android.permission.INTERNET</code> &nbsp;+&nbsp; <code>android.permission.POST_NOTIFICATIONS</code></td><td><strong>ONLY 2 permissions!</strong> Zero Contacts, Call Logs, Camera, SMS, or Location</td></tr>
      <tr><td><strong>Local Storage &amp; Cache</strong></td><td><code>localStorage</code> (<code>noormsq_app_state_v3_safe</code>) + <code>IndexedDB</code> (<code>noormsq_media_cache_v1</code>)</td><td>100 MB auto-cache pruning + manual <em>Clear Cache</em> button; legacy v1/v2 keys auto-purged</td></tr>
    </tbody>
  </table>

  <h3>Standard Project Build Commands (Zero Lock-In)</h3>
  <pre>npm ci                                  # Install exact locked dependencies (Node 24+)
npm run build                           # Strict TypeScript check + Vite production build (dist/)
npx cap sync android                    # Sync dist/ web bundle &amp; Capacitor plugins to android/
cd android &amp;&amp; ./gradlew assembleRelease bundleRelease   # Generate signed APK &amp; AAB (Java 21)</pre>

  <!-- SECTION 5: IMPLEMENTED MODULES & LIVE VERIFICATION DEMO -->
  <h2>5. Final Verification Demo Checks (All 5 Checks Passed in v3.3.0)</h2>
  <table>
    <thead>
      <tr><th style="width: 26%;">Demo Check</th><th style="width: 58%;">Verified Behavior in Noormsq v3.3.0</th><th style="width: 16%;">Status</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>CMS Upload &amp; Copyright Alert</strong></td>
        <td><code>src/services/copyrightGuard.ts</code> checks risky keywords, MIME type, file size safety &amp; SHA-256 duplicate content hash immediately on file pick. Shows red block alert &amp; disables Publish; auto-clears when clean file selected; holds uploads in Draft/Preview until license checkbox is ticked.</td>
        <td><span class="badge b-ok">✓ Passed</span></td>
      </tr>
      <tr>
        <td><strong>All-India Portal &amp; Disclaimer</strong></td>
        <td>10 default official HTTPS portals (e-Shram, PAN, myAadhaar, Ration Card, DigiLocker, Voter ID, NSP, Passport, EPFO, Samagra). Clicking any external/policy/deletion/social link opens the Hindi Pre-Open Notice Modal (<em>Cancel</em> / <em>Continue to Official Site</em>). Editable disclaimer in CMS.</td>
        <td><span class="badge b-ok">✓ Passed</span></td>
      </tr>
      <tr>
        <td><strong>Quiz Anti-Cheat &amp; Duplicate Guard</strong></td>
        <td>5 full 50-question sets (<strong>250 real unique questions</strong>: ITI, School, PSC, GK, Mock Test). Jumping to Q50 with 0/50 answered is blocked — all 50 answers required before celebration confetti, chime &amp; PNG Appreciation Card unlock. <code>dedupeKey</code> + rapid-tap cooldown block duplicate logs.</td>
        <td><span class="badge b-ok">✓ Passed</span></td>
      </tr>
      <tr>
        <td><strong>Media Streaming &amp; Auto-Cache</strong></td>
        <td>Real MP3/MP4 streaming + IndexedDB direct device uploads + auto-detected duration + Play/Pause/Seek/Speed + Web Audio preview fallback. Releases RAM immediately on exit/switch. 100 MB auto-cache limit + manual <em>Clear Cache / कैश साफ करें</em> button.</td>
        <td><span class="badge b-ok">✓ Passed</span></td>
      </tr>
      <tr>
        <td><strong>Clean Build Check</strong></td>
        <td>Fresh GitHub Actions checkout builds cleanly with 0 TypeScript errors and outputs installable APK + AAB (Run <code>#50736877301</code>, 3m 07s).</td>
        <td><span class="badge b-ok">✓ Passed</span></td>
      </tr>
    </tbody>
  </table>

  <h3>Mandatory Legal &amp; Pre-Open Link Notice Texts (Exact In-App Copy)</h3>
  <div class="callout">
    <strong>Pre-Open External Link Notice (Hindi):</strong><br/>
    "आप बाहरी आधिकारिक वेबसाइट पर जा रहे हैं; यह ऐप किसी सरकारी विभाग से संबद्ध नहीं है और कोई ID, OTP या दस्तावेज़ सेव नहीं करता।"<br/><br/>
    <strong>Compliance Disclaimer (English):</strong><br/>
    "Notice &amp; Compliance Disclaimer: All features, practice quizzes (ITI, School, PSC, GK, Mock Tests), reading/media resources, 5-slot sponsored business pages/ticker, and external All-India portal links in Noormsq are provided strictly for lawful, voluntary, non-monetary educational and personal utility in compliance with Google Play policies, cyber safety laws, and copyright rules. Noormsq does not collect government IDs, OTPs, or documents, and offers no cash rewards or payouts. External portals operate independently under their own rules."
  </div>

  <!-- PAGE 3 -->
  <div class="page-break"></div>

  <!-- SECTION 6: OWNER PRODUCTION SETUP GUIDE -->
  <h2>6. Owner Production Setup Steps (Play Store, Keystore, Cloud Storage &amp; AdMob)</h2>

  <h3>A. Permanent Release Keystore (.jks) — One-Time Generation (NEVER Lose This File!)</h3>
  <pre>keytool -genkey -v -keystore noormsq-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias noormsq
# Export upload certificate (.pem) for Google Play App Signing:
keytool -export -rfc -keystore noormsq-release.jks -alias noormsq -file noormsq-upload-cert.pem
# Base64 encode for GitHub Actions Secret (ANDROID_KEYSTORE_BASE64):
base64 -w 0 noormsq-release.jks</pre>
  <p style="font-size:8pt;margin:4px 0 8px 0;">
    Add these <strong>4 GitHub Repository Secrets</strong> under <em>Settings → Secrets and variables → Actions</em>:
    <code>ANDROID_KEYSTORE_BASE64</code>, <code>ANDROID_KEYSTORE_PASSWORD</code>, <code>ANDROID_KEY_ALIAS</code>, <code>ANDROID_KEY_PASSWORD</code> — then push a new tag (e.g. <code>v3.4.0</code>) to automatically build your permanent Play Store signed <code>.aab</code> &amp; <code>.apk</code>.
  </p>

  <h3>B. Cloud Storage (80 GB Video + 150 GB Audio) &amp; Backend Transfer (Zero Recurring Renewal)</h3>
  <ul>
    <li><strong>Storage Bucket:</strong> Create a Cloudflare R2 / AWS S3 / Firebase Storage bucket under <code>bhopalisq@gmail.com</code>, enable HTTPS public read + CORS for range requests (chunk streaming), and paste HTTPS URLs into <em>Admin CMS → Books / Audio &amp; Video / 5-Slot Ads</em>.</li>
    <li><strong>Database Sync (Optional):</strong> Paste your free-tier Firebase config into <code>src/services/firebase.ts</code> (or GitHub environment variables) when multi-device cloud sync is needed.</li>
    <li><strong>AdMob &amp; GitHub Pages:</strong> Update <code>public/app-ads.txt</code> with your real <code>pub-XXXXXXXXXXXXXXXX</code> ID. Enable <em>Settings → Pages</em> on GitHub to host <code>docs/PRIVACY_POLICY.html</code>, <code>docs/TERMS_AND_RULES.html</code>, and <code>docs/ACCOUNT_DELETION.html</code> on free HTTPS URLs.</li>
    <li><strong>Recommended Security Action:</strong> Rotate the Admin password inside <em>Security, 2FA &amp; Cache</em> after first login, turn ON <strong>Admin 2FA (Google Authenticator)</strong>, and keep offline copies of your 8 recovery codes + <code>noormsq-release.jks</code>.</li>
  </ul>

  <!-- SECTION 7: PLAY STORE GRAPHICS & DATA SAFETY INVENTORY -->
  <h2>7. Play Store Graphics Pack (All 6 Exact-Size PNG Assets Included in Repo)</h2>
  <p style="font-size:8pt;margin:2px 0 6px 0;">Folder: <code>play-store-assets/</code> — Neutral multi-utility branding matching Deep Emerald (<code>#163D2D</code>) &amp; Muted Gold (<code>#C89B3C</code>).</p>

  <img class="feature-img" src="${featureUri}" alt="Feature Graphic 1024x500" />
  <div style="text-align:center;font-size:7.3pt;color:#53665C;margin-bottom:8px;">
    <strong>Feature Graphic:</strong> <code>feature-graphic-1024x500.png</code> (1024 × 500 px PNG • 46.6 KB) &nbsp;|&nbsp;
    <strong>App Icon:</strong> <code>app-icon-512x512.png</code> (512 × 512 px 32-bit PNG • 25.1 KB)
  </div>

  <div class="shots-grid">
    <div class="shot-item"><img src="${shot1Uri}" alt="Screenshot 1" /><span>screenshot-1-home.png<br/>1080×1920 (130 KB)</span></div>
    <div class="shot-item"><img src="${shot2Uri}" alt="Screenshot 2" /><span>screenshot-2-namaz.png<br/>1080×1920 (129 KB)</span></div>
    <div class="shot-item"><img src="${shot3Uri}" alt="Screenshot 3" /><span>screenshot-3-library.png<br/>1080×1920 (135 KB)</span></div>
    <div class="shot-item"><img src="${shot4Uri}" alt="Screenshot 4" /><span>screenshot-4-points.png<br/>1080×1920 (133 KB)</span></div>
  </div>

  <h3>Play Console Data Safety Sheet</h3>
  <table>
    <thead>
      <tr><th>Data Type</th><th>Collected?</th><th>Shared?</th><th>Encrypted (HTTPS)?</th><th>Purpose</th></tr>
    </thead>
    <tbody>
      <tr><td>Name, Age, Gender (Optional Profile)</td><td>Local / Optional</td><td>No</td><td>Yes</td><td>User profile &amp; Quiz Appreciation Card</td></tr>
      <tr><td>Reading / Media / Quiz / Tracker Logs</td><td>Local Only</td><td>No</td><td>Yes</td><td>Non-monetary study progress tracking</td></tr>
      <tr><td>Aadhaar, PAN, Govt IDs, OTPs</td><td><strong>No</strong></td><td><strong>No</strong></td><td>N/A</td><td>Never collected or stored</td></tr>
      <tr><td>Contacts, Call Logs, Camera, SMS, Location</td><td><strong>No</strong></td><td><strong>No</strong></td><td>N/A</td><td>Permissions NOT requested</td></tr>
      <tr><td>UPI / Bank / Cash Payout Details</td><td><strong>No</strong></td><td><strong>No</strong></td><td>N/A</td><td>Removed in Safe Mode (v3.0+)</td></tr>
    </tbody>
  </table>

  <h3>Play Store Listing Copy (Ready to Paste)</h3>
  <div class="card" style="font-size:8pt;background:#F7FAF8;">
    <strong>Title (7/30 chars):</strong> Noormsq<br/>
    <strong>Short Description (74/80 chars):</strong> 50-question practice quizzes, All-India portal links, library &amp; media.<br/>
    <strong>Full Description:</strong> Noormsq is a clean, fast, multi-utility Android learning app featuring 50-question practice quizzes (ITI, School, PSC, GK &amp; Mock Tests) with shareable appreciation cards, an All-India official portal shortcut directory with pre-open safety notices, 5-slot sponsored business cards &amp; scrolling ticker (Contact: Mohammad Sajid Qureshi, +91 9131585326), on-demand PDF/JPEG library &amp; audio/video streaming with 100 MB auto-cache cleanup, daily habit tracking, and non-monetary progress tracking. No government IDs, OTPs, or cash/lottery schemes. Requests only Notification and Internet permissions.
  </div>

  <!-- SECTION 8: FINAL SIGN-OFF -->
  <h2>8. Final Owner &amp; Developer Handover Sign-Off</h2>
  <div class="sign-grid">
    <div class="sign-box">
      <strong>ऐप मालिक (App Owner Verification)</strong><br/>
      <span style="font-size:8pt;color:#53665C;">Mohammad Sajid Qureshi • +91 9131585326 • bhopalisq@gmail.com</span>
      <p style="font-size:7.6pt;margin:6px 0 10px 0;">
        Verified receipt of GitHub repository access, signed v3.3.0 APK &amp; AAB links, Admin CMS credentials &amp; 2FA controls, legal policy files, and 6 Play Store graphic assets.
      </p>
      <div class="sign-line"></div>
      <div style="font-size:7.6pt;color:#53665C;">हस्ताक्षर (Signature) &amp; तारीख (Date)</div>
    </div>
    <div class="sign-box">
      <strong>डेवलपर (Developer Confirmation)</strong><br/>
      <span style="font-size:8pt;color:#53665C;">Noormsq v3.3.0 (com.noormsq.app) • Clean Build Verified</span>
      <p style="font-size:7.6pt;margin:6px 0 10px 0;">
        Confirmed complete unencrypted source delivery, live copyright block guard, pre-open external link notice modal, quiz anti-cheat, hashed Admin login + TOTP 2FA + Reset Password, and zero-plaintext password policy.
      </p>
      <div class="sign-line"></div>
      <div style="font-size:7.6pt;color:#53665C;">नाम, हस्ताक्षर (Name &amp; Signature) &amp; तारीख (Date)</div>
    </div>
  </div>

  <div class="footer-note">
    NOORMSQ — Complete Handover &amp; Full Ownership Report (v3.3.0) • Owner: Mohammad Sajid Qureshi (+91 9131585326 | bhopalisq@gmail.com) • Package: com.noormsq.app
  </div>

</body>
</html>`;

fs.writeFileSync(OUT_HTML, html, 'utf8');
console.log('Wrote HTML report:', OUT_HTML);

const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browserBin = chromeCandidates.find((p) => fs.existsSync(p));
if (!browserBin) {
  throw new Error('Neither Chrome nor Edge found for PDF export.');
}

const fileUrl = 'file:///' + OUT_HTML.replace(/\\/g, '/');
execFileSync(browserBin, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--no-pdf-header-footer',
  `--print-to-pdf=${OUT_PDF}`,
  fileUrl,
]);

const stats = fs.statSync(OUT_PDF);
console.log(`Generated PDF successfully: ${OUT_PDF} (${(stats.size / 1024).toFixed(1)} KB)`);
