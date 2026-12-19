# NOORMSQ v2.0.0 — Complete Android Improvement, Architecture & Handover Summary

**App Name:** Noormsq (`Noormsq — Quizzes, Library, Portals & Utility`)
**Package Name:** `com.noormsq.app` | **Version:** `2.0.0` (`versionCode 2`)
**App Owner:** Mohammad Sajid Qureshi (`+91 9131585326`, `bhopalisq@gmail.com`)

---

## Defect Fixes Implemented (D-01 to D-18)

| ID | Status | Implementation |
|---|---|---|
| D-01 | Fixed | `MediaCenter.tsx` supports real streaming/uploaded MP3 & MP4 + playable Web Audio preview fallback, buffering indicator, Play/Pause/Seek/Speed & live countdown timer (`Listen 15s` → `Claim`). |
| D-02 | Fixed | Strict ID deduplication in `MediaCenter.tsx`; counts match Home Dashboard exactly; Admin CMS CRUD + direct upload. |
| D-03 | Fixed | Horizontal scrollable tabs with `flex: 0 0 auto; white-space: nowrap;` — zero clipped labels. |
| D-04 | Fixed | `BooksLibrary.tsx` shows exact actual page counts, supports real on-demand PDF & page-by-page JPEG reading via IndexedDB direct uploads + HTTPS cloud URLs. |
| D-05 | Fixed | Full unclipped library shelf tabs across all screen sizes. |
| D-06 | Fixed | Uniform reading & listening timer driven by `state.settings.pointRules.readingMinSeconds` / `mediaMinSeconds` (default `15s`). |
| D-07 | Fixed | Complete accurate wording (e.g., Zuhr: `4 Sunnat Muakkadah + 4 Farz + 2 Sunnat Muakkadah (+ 2 Nafl)`). |
| D-08 | Fixed | Unclipped tracker sub-tabs (`Farz & Wajib`, `Khas / Waqt`, `Nafil & Special`). |
| D-09 | Fixed | Points badges dynamically synced to Admin rules. |
| D-10 | Updated | Configured **`20,000 points = ₹5`** across app, wallet, hero progress bar, rules, defaults, Play Store screenshots, and docs (with **`5,000` milestone marker**). |
| D-11 | Fixed | Displayed rules dynamically read from `state.settings.pointRules` (default `15s` timer, `1,000 pts/day` cap, `20,000 pts = ₹5`). |
| D-12 | Fixed | Added `dedupeKey` idempotency guard & rapid-tap cooldown lock in `AppContext.tsx` + Admin **"Clear Test Data / Logs"** tool. |
| D-13 | Fixed | Support screen accepts owner's real QR image upload (IndexedDB or URL) + exact mandatory compliance disclaimer text. |
| D-14 | Fixed | Removed all visible password/PIN hints from Admin login screen; secure password change inside *Rules, Cache & PIN*. |
| D-15 | Fixed | All Admin CMS tabs & badges use `white-space: nowrap; flex-shrink: 0;` — zero wrapping or clipping. |
| D-16 | Fixed | Direct device upload (`<input type="file">`) in Admin CMS for PDF, multiple JPEG pages, MP3 audio, MP4 video, Ad Slot posters/brochures/promos, and Support QR image — stored cleanly in IndexedDB (`src/services/mediaCache.ts`). |
| D-17 | Fixed | Dedicated stacked bottom dock reserves full space for **TV Ticker Strip** + **Fixed AdMob Banner** so zero text/buttons overlap. Admin CMS controls Live Banner, Interstitial & Rewarded Unit IDs. |
| D-18 | Fixed | `@capacitor/app` hardware Back Button listener in `App.tsx` closes open modals first, pops screen history stack, and uses double-tap-to-exit from Home root. |

---

## Heavy Data (80 GB Video + 150 GB Audio) & Auto-Cache Architecture
- **APK stays ultra-light (~4 MB):** Heavy media streams from external cloud/server HTTPS URLs using `preload="metadata"` chunk buffering.
- **Immediate RAM release:** Unmounting or switching player pauses, clears `src`, calls `load()`, and revokes temporary ObjectURLs.
- **Page-by-Page on-demand loading:** Only the active JPEG page is loaded into memory.
- **Auto-Cache limit & Manual Clear Cache:** `src/services/mediaCache.ts` auto-prunes oldest temporary cache entries exceeding `maxCacheMb` (default `100 MB`) and exposes a one-tap **Clear Cache / कैश साफ करें** button in Profile & Admin CMS.
- **Isolated 5-slot ad records:** Each Business Ad Slot (1–5) updates independently.

---

## New Features Added
1. **5-Slot Business Advertisement Pages (`SponsoredAds.tsx`)** — Independent profile pages with `Sponsored / Ad` badge, poster, PDF brochure, audio/video promo, address, contact person, Call/WhatsApp, Facebook/Instagram/YouTube/Website links, and validity.
2. **TV News-Style Ticker Strip (`BottomBannerAd.tsx`)** — Smooth scrolling marquee stacked cleanly above the AdMob banner (Admin editable + ON/OFF toggle).
3. **50-Question Practice Quizzes (`QuizCenter.tsx` + `src/constants/quizData.ts`)** — 5 real unique 50-question sets (`ITI`, `School`, `PSC`, `GK`, `Mock Test` = **250 questions**!), optional Rewarded Video Ad for hint, Interstitial Ad on submit, flower/confetti animation + Web Audio chime + shareable/downloadable **Noormsq Appreciation / Practice Participation Card** PNG with user's photo/name and owner contact (zero govt/board/degree/job guarantee text!).
4. **Useful Government & Public Website Portal Links (`UsefulLinks.tsx`)** — Direct official URLs (e-Shram, PAN, Aadhaar, Ration Card, Samagra ID, DigiLocker, Voter Portal) opening externally. Zero IDs or OTPs collected inside Noormsq.
5. **Exact Compliance Disclaimer & Public Overview (`OptionalSupport.tsx`)** — Verbatim wording from v9 blueprint.

---

## Play Store Neutral Public Overview
- **App Title:** `Noormsq`
- **Short Description:** `50-question practice quizzes, official portal links, books, media & utility.`
- **Full Description:** Clean multi-utility learning and personal productivity app featuring 50-question practice quizzes (ITI, School, PSC, GK, Mock Test) with appreciation cards, direct shortcuts to public official portals (e-Shram, PAN, Aadhaar, Ration Card, Samagra ID), 5-slot sponsored business pages & ticker (Contact: Mohammad Sajid Qureshi, +91 9131585326), on-demand PDF/JPEG library & media player, daily tracker, and 20,000-point (₹5) reward wallet. No government IDs or OTPs are collected inside the app; only Notification permission (`POST_NOTIFICATIONS`) and Internet access are requested.

## Handover Items (Required Before Final Play Store Release)
- Complete source code (this repository)
- Permanent owner Release Keystore (`.jks`) + passwords stored in GitHub Secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`)
- `noormsq-release.aab` & `noormsq-release.apk` (built automatically by GitHub Actions on every push/tag)
- Optional: enable `minifyEnabled true` in `android/app/build.gradle` with Capacitor keep rules to generate R8 `mapping.txt`
- Live HTTPS URLs for `docs/PRIVACY_POLICY.html` & `docs/ACCOUNT_DELETION.html` (ready for GitHub Pages)
