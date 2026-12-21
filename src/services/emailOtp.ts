/**
 * Real Email OTP Service (Zero-Recurring-Cost Free-Tier via EmailJS HTTPS REST API)
 *
 * Sends cryptographically random 6-digit OTPs directly to the user's/owner's real email inbox.
 * - OTPs are stored strictly in memory as salted SHA-256 hashes (never plaintext, never shown in UI/toast).
 * - Strict 5-minute expiry, 60-second resend cooldown, and 5-attempt max verification lock.
 * - Blocks unverified direct password reset if EmailJS is not configured yet!
 */

import { EmailOtpConfig } from '../types';

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_VERIFY_ATTEMPTS = 5;

interface PendingOtpEntry {
  email: string;
  purpose: 'admin_reset' | 'user_reset' | 'test';
  hash: string;
  expiresAt: number;
  lastSentAt: number;
  attemptsLeft: number;
}

const otpStore = new Map<string, PendingOtpEntry>();

function storeKey(purpose: PendingOtpEntry['purpose'], email: string): string {
  return `${purpose}:${email.trim().toLowerCase()}`;
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(`noormsq-email-otp:${input}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSixDigitOtp(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(arr[0] % 1000000).padStart(6, '0');
}

export function isEmailOtpConfigured(cfg?: EmailOtpConfig): boolean {
  return Boolean(cfg && cfg.enabled && cfg.serviceId.trim() && cfg.templateId.trim() && cfg.publicKey.trim());
}

export function getResendCooldownLeft(purpose: PendingOtpEntry['purpose'], email: string): number {
  const entry = otpStore.get(storeKey(purpose, email));
  if (!entry) return 0;
  return Math.max(0, Math.ceil((entry.lastSentAt + RESEND_COOLDOWN_MS - Date.now()) / 1000));
}

export async function sendEmailOtp(params: {
  cfg: EmailOtpConfig;
  toEmail: string;
  recipientName: string;
  purpose: PendingOtpEntry['purpose'];
}): Promise<{ ok: boolean; message: string }> {
  const { cfg, toEmail, recipientName, purpose } = params;
  const cleanEmail = toEmail.trim().toLowerCase();

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, message: 'Enter a valid email address.' };
  }

  if (!isEmailOtpConfigured(cfg)) {
    return {
      ok: false,
      message:
        'Real Email OTP is not configured yet. Admin must connect free EmailJS keys (Service ID, Template ID, Public Key) inside Admin CMS → Security, 2FA & Cache → Real Email OTP.',
    };
  }

  const cooldown = getResendCooldownLeft(purpose, cleanEmail);
  if (cooldown > 0) {
    return { ok: false, message: `Please wait ${cooldown}s before requesting another OTP.` };
  }

  const otp = generateSixDigitOtp();
  const hash = await sha256Hex(`${purpose}:${cleanEmail}:${otp}`);

  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: cfg.serviceId.trim(),
        template_id: cfg.templateId.trim(),
        user_id: cfg.publicKey.trim(),
        template_params: {
          to_email: cleanEmail,
          email: cleanEmail,
          to_name: recipientName || 'Noormsq User',
          passcode: otp,
          otp_code: otp,
          app_name: 'Noormsq',
          purpose:
            purpose === 'admin_reset'
              ? 'Admin Password Reset'
              : purpose === 'user_reset'
              ? 'Account Password Reset'
              : 'Email OTP Test Verification',
          expiry_minutes: '5',
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return {
        ok: false,
        message: `Email delivery failed (HTTP ${res.status}). Check EmailJS Service/Template/Public Key${errText ? `: ${errText.slice(0, 80)}` : '.'}`,
      };
    }

    otpStore.set(storeKey(purpose, cleanEmail), {
      email: cleanEmail,
      purpose,
      hash,
      expiresAt: Date.now() + OTP_TTL_MS,
      lastSentAt: Date.now(),
      attemptsLeft: MAX_VERIFY_ATTEMPTS,
    });

    return {
      ok: true,
      message: `6-digit OTP sent to ${cleanEmail}. Check inbox & spam folder (valid for 5 minutes).`,
    };
  } catch {
    return {
      ok: false,
      message: 'Could not reach EmailJS server. Check internet connection and try again.',
    };
  }
}

export async function verifyEmailOtp(params: {
  toEmail: string;
  code: string;
  purpose: PendingOtpEntry['purpose'];
}): Promise<{ ok: boolean; message: string }> {
  const cleanEmail = params.toEmail.trim().toLowerCase();
  const cleanCode = params.code.replace(/\s+/g, '');
  const key = storeKey(params.purpose, cleanEmail);
  const entry = otpStore.get(key);

  if (!entry) {
    return { ok: false, message: 'No active OTP found. Tap "Send OTP to Email" first.' };
  }
  if (Date.now() > entry.expiresAt) {
    otpStore.delete(key);
    return { ok: false, message: 'OTP expired (5 minutes limit). Request a new OTP.' };
  }
  if (entry.attemptsLeft <= 0) {
    otpStore.delete(key);
    return { ok: false, message: 'Too many wrong OTP attempts. Request a new OTP.' };
  }
  if (!/^\d{6}$/.test(cleanCode)) {
    return { ok: false, message: 'Enter the exact 6-digit OTP from your email.' };
  }

  const candidateHash = await sha256Hex(`${params.purpose}:${cleanEmail}:${cleanCode}`);
  if (candidateHash !== entry.hash) {
    entry.attemptsLeft -= 1;
    if (entry.attemptsLeft <= 0) {
      otpStore.delete(key);
      return { ok: false, message: 'Too many wrong attempts. OTP invalidated — request a new one.' };
    }
    return { ok: false, message: `Incorrect Email OTP (${entry.attemptsLeft} attempts left).` };
  }

  // Consume OTP immediately so it can NEVER be reused!
  otpStore.delete(key);
  return { ok: true, message: 'Email OTP verified successfully.' };
}
