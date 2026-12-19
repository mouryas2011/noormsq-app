# NOORMSQ — Google Play Store & Owner Handover Checklist

**App Name:** Noormsq (`Noormsq (Deeni Tracker, Library & Rewards)`)
**Package Name / Application ID:** `com.noormsq.app`
**Version Name / Code:** `1.0.0` (`1`)
**App Owner:** Mohammad Sajid Qureshi
**Mobile:** `9131585326` | **Email:** `bhopalisq@gmail.com`

---

## 14-Item Play Store Handover Checklist

| # | Requirement | Status / Location |
|---|---|---|
| 1 | **Signed AAB File (`.aab`)** | Generated automatically by `.github/workflows/build-android.yml` (Artifact: `noormsq-release-aab`). |
| 2 | **Signed APK File (`.apk`)** | Generated automatically by `.github/workflows/build-android.yml` with the exact same signing key (Artifact: `noormsq-release-apk`). |
| 3 | **Release Keystore & Passwords** | Store in GitHub Secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Keep offline backup + `.pem` upload certificate! |
| 4 | **Complete Source Code** | Full unencrypted React + TypeScript + Vite + Capacitor Android project in this repository. |
| 5 | **Package Name & Symbols** | `com.noormsq.app` • Version `1.0.0` (`versionCode 1`) • R8 `mapping.txt` generated when minify is enabled in release builds. |
| 6 | **Admin Panel & Backend Transfer** | Built-in password-protected Admin Panel (default password: `NoormsqAdmin@2026` — change inside *Rules & Backup* immediately!). Optional free-tier Firebase config hook in `src/services/firebase.ts` ready for `bhopalisq@gmail.com`. |
| 7 | **Ad Account & `app-ads.txt`** | Dynamic Ad Unit IDs configurable in Admin Panel (*Ads & Support*). Template file at `public/app-ads.txt`. |
| 8 | **Store Graphics (Exact Sizes)** | All 6 PNG assets in `play-store-assets/`: Icon (`512x512`), Feature Graphic (`1024x500`), 4 Phone Screenshots (`1080x1920`). |
| 9 | **Store Listing Copy** | See exact copy below (Title ≤ 30 chars, Short ≤ 80 chars, Full ≤ 4000 chars). |
| 10 | **Privacy Policy URL** | `docs/PRIVACY_POLICY.html` — host on GitHub Pages for a free live HTTPS URL. |
| 11 | **Account Deletion URL** | `docs/ACCOUNT_DELETION.html` + in-app *Profile & History → Request Deletion*. |
| 12 | **Data Safety Form Sheet** | See table below. |
| 13 | **Manifest Permission Check** | `android/app/src/main/AndroidManifest.xml` requests **ONLY** `INTERNET` and `POST_NOTIFICATIONS`. Zero Contacts, Call Logs, Camera, SMS, or Location. |
| 14 | **Demo Login for Reviewers** | Login ID: `demo@noormsq.app` • Password: `Noormsq@123` • OTP Bypass: `123456`. |

---

## Store Listing Copy

- **App Title (7/30 chars):** `Noormsq`
- **Short Description (76/80 chars):** `Daily Namaz tracker, Islamic books, Bayanaat, Tafseer & points in one app.`
- **Full Description:**
  Noormsq is a clean, fast, distraction-free Islamic daily companion designed with soothing day and night themes so you can track prayers, read authentic books, and listen to Bayanaat and Tafseer comfortably on any Android phone.

  Key Features:
  - Daily Namaz Tracker covering Farz & Wajib (Fajr, Zuhr, Asr, Maghrib, Isha, Witr), Khas / Waqt (Tahajjud, Ishraq, Chasht, Awwabeen), and Nafil / Special prayers with one-tap checkmarks, daily reset, and historical logs.
  - Tri-Lingual Prayer Details: Tap any prayer to read Fayde (benefits), Nuksan/Tanbeeh (warnings), and a Quranic verse with reference and translations in Urdu, English, and Hindi.
  - Digital Books Library: Organized shelves for Quran Shareef, Hadees Shareef, Fazail-e-Amaal, Fazail-e-Sadaqat, Bahishti Zewar, and Manzil supporting PDF and JPEG reading with zoom and pagination.
  - Audio, Video & Bayanaat Center: Built-in player with play, pause, seek bar, speed control, and buffering status.
  - Activity Points & 20,000-Point Reward Wallet: Track daily consistency toward the 5,000-point milestone and 20,000-point (₹5) voluntary reward workflow with anti-abuse duration and daily caps.
  - Optional Voluntary Support: All app features and content remain 100% free with zero obligation or compulsion.
  - Safe-Mode Permissions: Requests only Notification permission for daily Namaz reminders. No access to Contacts, Call Logs, Camera, SMS, or Location.

---

## Play Console Data Safety Sheet

| Data Type | Collected | Shared | Encrypted in Transit | Purpose |
|---|---|---|---|---|
| Name, Age, Gender | Yes | No | Yes (HTTPS) | Account profile & personalization |
| Mobile Number / Login ID | Yes | No | Yes (HTTPS) | Authentication, OTP verification & payouts |
| App Activity (Namaz, Reading, Media, Points) | Yes | No | Yes (HTTPS) | Core app tracking & reward verification |
| UPI ID / Mobile (optional at 20,000 pts) | Optional | No | Yes (HTTPS) | Processing voluntary ₹5 reward payout |
| Contacts / Call Logs / Camera / SMS / Location | **No** | **No** | N/A | Not requested |

---

## Generating a Permanent Release Keystore (One-Time, Owner Controlled)

Run this once locally or in a secure environment and save the `.jks` file and passwords safely:

```bash
keytool -genkey -v -keystore noormsq-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias noormsq
```

Then export base64 for GitHub Actions secret `ANDROID_KEYSTORE_BASE64`:
```bash
base64 -w 0 noormsq-release.jks
```
