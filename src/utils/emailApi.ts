// All calls go to the Express/Nodemailer backend via Vite's /api proxy.

const API = '/api';

export interface SmtpConfig {
  host: string;
  port: string;
  user: string;
  pass: string;
  fromName: string;
  adminEmail: string;
}

export interface AdminEmailParams {
  quote_id: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  company_name: string;
  product_type: string;
  quantity: string;
  turnaround: string;
  description: string;
  date: string;
}

export interface CustomerEmailParams {
  to_email: string;
  client_name: string;
  product_type: string;
  quantity: string;
  quote_id: string;
}

/** Load saved SMTP config from localStorage */
export function getSmtpConfig(): SmtpConfig | null {
  try {
    return JSON.parse(localStorage.getItem('tree_design_smtp') || 'null');
  } catch {
    return null;
  }
}

/** Save SMTP config to localStorage */
export function saveSmtpConfig(cfg: SmtpConfig): void {
  localStorage.setItem('tree_design_smtp', JSON.stringify(cfg));
}

/** Test SMTP credentials */
export async function testSmtp(smtpConfig: SmtpConfig): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${API}/test-smtp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smtpConfig }),
    });
    return await res.json();
  } catch {
    return { success: false, error: 'Server unreachable — is the email server running?' };
  }
}

/** Send inquiry emails (admin notification + optional customer confirmation) */
export async function sendInquiry(
  smtpConfig: SmtpConfig,
  adminParams: AdminEmailParams,
  customerParams?: CustomerEmailParams
): Promise<{ success: boolean; results: { admin: boolean; customer: boolean }; error?: string }> {
  try {
    const res = await fetch(`${API}/send-inquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smtpConfig, adminParams, customerParams }),
    });
    const data = await res.json();
    return { success: true, results: data.results ?? { admin: false, customer: false } };
  } catch {
    return { success: false, results: { admin: false, customer: false }, error: 'Server unreachable' };
  }
}

/** Send a verification email to an address — marks it as deliverable if successful */
export async function verifyEmail(
  smtpConfig: SmtpConfig,
  email: string,
  name?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${API}/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smtpConfig, email, name }),
    });
    return await res.json();
  } catch {
    return { success: false, error: 'Server unreachable' };
  }
}

/** Request a password-reset OTP — returns a token to pair with the OTP */
export async function sendPasswordResetOTP(
  smtpConfig: SmtpConfig
): Promise<{ success: boolean; token?: string; error?: string }> {
  try {
    const res = await fetch(`${API}/send-password-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smtpConfig }),
    });
    return await res.json();
  } catch {
    return { success: false, error: 'Server unreachable' };
  }
}

/** Verify the OTP against the token issued above */
export async function verifyResetToken(
  token: string,
  otp: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${API}/verify-reset-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, otp }),
    });
    return await res.json();
  } catch {
    return { success: false, error: 'Server unreachable' };
  }
}

// ─── Verified-email localStorage helpers ─────────────────────────────────────

const VERIFIED_KEY = 'tree_design_verified_emails';

export function getVerifiedEmails(): string[] {
  try {
    return JSON.parse(localStorage.getItem(VERIFIED_KEY) || '[]');
  } catch {
    return [];
  }
}

export function addVerifiedEmail(email: string): void {
  const list = getVerifiedEmails();
  const lower = email.toLowerCase();
  if (!list.includes(lower)) {
    list.push(lower);
    localStorage.setItem(VERIFIED_KEY, JSON.stringify(list));
  }
}

export function isEmailVerified(email: string): boolean {
  return getVerifiedEmails().includes(email.toLowerCase());
}
