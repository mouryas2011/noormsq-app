# Noormsq — Deeni Tracker, Library & Rewards

Production-ready Android mobile app (`com.noormsq.app`, v1.0.0) built strictly per the **NOORMSQ Master App Specification, Monetization & Play Store Handover Blueprint**.

## Owner
- **Name:** Mohammad Sajid Qureshi
- **Mobile:** `9131585326`
- **Email:** `bhopalisq@gmail.com`

## Included Modules (1 to 9 + Admin CMS)
1. **Splash & Onboarding** — Brand emblem + single `POST_NOTIFICATIONS` permission prompt only.
2. **Authentication** — Login ID + Password, Register, Mobile OTP verification, Forgot/Reset Password + Play Reviewer Demo Login (`demo@noormsq.app` / `Noormsq@123`, OTP `123456`).
3. **Home Dashboard** — Clean 2-column grid of 6 direct navigation cards + Day/Night theme toggle + fixed bottom running banner ad strip.
4. **Profile & History** — Editable profile (Emblem/Photo, Name, Age, Gender), tabbed Activity History, and Play Store mandatory Account Deletion request flow.
5. **Namaz Tracker & Details** — Farz & Wajib, Khas / Waqt, and Nafil & Special prayers (15 total) with daily auto-reset, historical log, and tri-lingual Fayde, Nuksan/Tanbeeh, and Quranic Verse (Urdu, English & Hindi).
6. **Digital Books Library** — 6 shelves (Quran Shareef, Hadees Shareef, Fazail-e-Amaal, Fazail-e-Sadaqat, Bahishti Zewar, Manzil) supporting PDF, JPEG, or Both with zoom, scroll, pagination & anti-abuse reading timer.
7. **Audio, Video & Bayanaat Center** — Quran Videos, Bayanaat (A/V), and Quran Tafseer with play/pause, seek bar, buffering state, playback speed & engagement timer.
8. **Points & 20,000-Point (₹5) Wallet** — Live points counter, 5,000-point milestone marker, daily caps, earning rules, and 4-step UPI payout claim workflow.
9. **Optional Support** — Exact mandatory English disclosure + admin-configurable link/QR placeholder (zero hardcoded bank/IFSC/QR/GST numbers).
10. **Owner Self-Service Admin Panel** — Protected with hashed Admin User ID + Password (SHA-256, zero plaintext stored) + optional offline RFC 6238 TOTP Two-Factor Authentication (2FA).

## Automated Android APK & AAB Builds (GitHub Actions)
Push to `main` (or tag `v1.0.0`) to automatically build **both** `noormsq-release.apk` and `noormsq-release.aab` via [.github/workflows/build-android.yml](.github/workflows/build-android.yml).

### Permanent Play Store Signing Secrets (Optional but Required for Play Store)
Add these Repository Secrets under **Settings → Secrets and variables → Actions**:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

If those secrets are not yet configured, CI generates a temporary signing keystore automatically so you immediately get an installable `noormsq-release.apk` for testing and sharing.

## Local Development
```bash
npm install
npm run dev       # Preview locally in browser
npm run build     # Typecheck + build optimized production bundle
npx cap sync android
```

## Handover Docs & Play Store Assets
- [docs/HANDOVER_CHECKLIST.md](docs/HANDOVER_CHECKLIST.md) — Complete 14-item Play Store handover checklist, store listing copy, Data Safety sheet & demo login.
- [docs/PRIVACY_POLICY.html](docs/PRIVACY_POLICY.html) — Ready for GitHub Pages HTTPS hosting.
- [docs/ACCOUNT_DELETION.html](docs/ACCOUNT_DELETION.html) — Ready for GitHub Pages HTTPS hosting.
- [public/app-ads.txt](public/app-ads.txt) — Ready for owner's AdMob publisher ID.
- `play-store-assets/` — All 6 exact-size PNG Play Store graphics (`512x512` Icon, `1024x500` Feature Graphic, 4 × `1080x1920` Screenshots).
