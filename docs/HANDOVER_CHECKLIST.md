# NOORMSQ v3.0.0 — Safe-Mode Developer Brief (v7.4) Implementation Summary

**App Name:** Noormsq (`Noormsq — Safe Learning, Media & External Portals`)
**Package Name:** `com.noormsq.app` | **Version:** `3.2.0` (`versionCode 6`)
**Owner:** Mohammad Sajid Qureshi (`+91 9131585326`, `bhopalisq@gmail.com`)
**Mode:** Safe Learning, Media & External Portal Mode (Zero Cash Rewards, Zero ID/OTP Storage, Live Copyright Guard)

## High-Risk Items Removed
- Removed `20,000 pts = ₹5` and `5,000 pts = ₹5` cash rewards, UPI claims, wallet payouts & claim approval screens.
- Replaced with non-monetary **Learning Progress** (`src/screens/ProgressTracker.tsx`).
- Removed Mobile OTP capture and zero government ID / Aadhaar / PAN / Ration / Samagra storage.
- Removed all old test/dummy data (`Amaan Siddiqui`, `demo@noormsq.app`, `9876543210`, `1,750 pts`, `Fajr Marked` seed logs, default PIN hint `7860`).
- Legacy localStorage keys (`noormsq_app_state_v1`, `noormsq_app_state_v2`) are auto-purged on launch.

## Mandatory Safety Systems Implemented
1. **Live Copyright Block-Alert + Auto-Clear + Draft/Preview (`src/services/copyrightGuard.ts`):** Checks risky keywords, MIME type, size limit, and SHA-256 duplicate content hash on every PDF/JPEG/MP3/MP4 upload. Blocks publish on risk; auto-clears when a clean replacement file is picked; holds uploads in Draft/Preview until Admin verifies rights.
2. **Pre-Open External Link Notice Popup (`src/components/ExternalLinkModal.tsx`):** Intercepts all All-India Portal links, social/website links, Privacy Policy, and Data Deletion URLs with the exact Hindi notice + Cancel / Continue to Official Site buttons.
3. **Editable Legal Disclaimer (`CMS → AdMob, Ticker & Legal`):** Admin can edit and toggle the disclaimer, Non-Affiliation Note, and Link Notice anytime.
4. **Takedown & Copyright Block Logs (`CMS → Users & Takedown`):** Instant Hide/Block/Remove with logged reason and timestamp.

## CMS Fixes (CMS-01 to CMS-06)
- **CMS-01 (5-Slot Business Ads):** Sticky safe-area header, unclipped tabs, `Sponsored / Ad` badge, live copyright check, Hide/Takedown, and Live Card Preview after Save.
- **CMS-02 (Quiz CMS):** Easy Form builder + JSON import, neutral placeholders, Edit/Preview/Hide/Publish, and `correctIndex`/50-Q validation.
- **CMS-03 (All-India Portals):** Default 10-portal All-India Directory + full CRUD (Edit, Enable/Disable, HTTPS-only check, wrapped URLs).
- **CMS-04 (Books & PDF Upload):** Sticky header, Edit/Replace/Takedown, source/license checkbox, live copyright block + auto-clear.
- **CMS-05 (Audio & Video Upload):** Sticky header, auto-detected real media duration, Play/Edit/Replace/Takedown, live copyright block + auto-clear.
- **CMS-06 (Users & Progress — No Claims):** Zero ₹5 claims, clean zero-test-data state, official owner contact & moderation logs.

## App Fixes (D-01 to D-20)
- **D-01/D-02:** Real streaming/uploaded MP3/MP4 player with Play/Pause/Seek, zero duplicates, accurate counts.
- **D-03/D-08/D-15:** Unclipped horizontal scrollable tabs & non-wrapping chips everywhere.
- **D-04/D-05:** Complete **Surah Al-Fatihah (all 7 Ayaat)** + **Arabic Matn on Hadees 2** + on-demand PDF/JPEG reader.
- **D-06/D-09/D-10/D-11/D-12:** Uniform CMS-configurable timer, zero cash/payout wallet, clean zero starting progress, duplicate-log lock.
- **D-07:** Complete `Muakkadah` / `Ghair Muakkadah` wording.
- **D-13/D-14:** Real owner contact (`bhopalisq@gmail.com`, `+91 9131585326`), editable disclaimer, no fake QR slot, no PIN hint.
- **D-16/D-17/D-18:** Direct upload with live copyright block, zero Ad/Ticker overlap + copyable live AdMob IDs, solid non-overlay Android status bar + safe Back Button handling.
- **D-19/D-20:** All-India Portal directory with pre-open popup + **strict Quiz anti-cheat** (must answer ALL 50 questions before finishing/card unlocks).

## Admin Credentials & Two-Factor Authentication (2FA)
- **Hashed Admin Login:** Requires **Admin User ID** + **Admin Password** verified against a salted SHA-256 hash (`adminPasswordHash`). Zero plaintext passwords are stored in source code or APKs.
- **Standard RFC 6238 TOTP (`src/services/totp.ts`):** Works 100% offline with Google Authenticator, Microsoft Authenticator, Authy, or FreeOTP (zero SMS server cost).
- **Offline QR Setup (`src/components/Admin2FASettings.tsx`):** Inside *Admin CMS → Security, 2FA & Cache*, generate a 160-bit Base32 secret, scan the locally rendered QR code, and confirm with a live 6-digit code to activate.
- **One-Time Recovery Codes:** Generates 8 random backup codes (`XXXX-XXXX`), stored strictly as SHA-256 hashes and consumed once upon use.
- **Brute-Force Lockout:** 5 consecutive failed password or 2FA attempts lock Admin login for 60 seconds.

## Heavy Data & Play Store Compliance
- APK stays lightweight (~4 MB); heavy media streams via cloud HTTPS URLs (`preload="metadata"`).
- `100 MB` auto-cache limit + manual **Clear Cache / कैश साफ करें** button.
- Only `INTERNET` and `POST_NOTIFICATIONS` permissions in `AndroidManifest.xml`.
- Privacy Policy & Data Deletion URLs open with Pre-Open Notice Popup.
