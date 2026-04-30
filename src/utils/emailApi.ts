// ── Base URL ────────────────────────────────────────────────────────────────
// Always use the current origin so the call works on any Vercel preview/prod URL
// and on localhost with `vercel dev`.
const API =
  typeof window !== 'undefined'
    ? `${window.location.origin}/api`
    : '/api';

// ── Shared fetch helper ─────────────────────────────────────────────────────
// Returns { ...parsed json } or { success: false, error: string }
async function post(path: string, body: unknown): Promise<any> {
  try {
    const res = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    // Guard against non-JSON responses (e.g. Vercel 404 HTML if function missing)
    const text = await res.text();
    let data: any;
    try {
      data = JSON.parse(text);
    } catch {
      // The function returned HTML — most likely vite-plugin-singlefile is still
      // bundling the app OR the api/ folder wasn't deployed correctly.
      return {
        success: false,
        error: `API returned non-JSON (${res.status}). Check: 1) vite-plugin-singlefile removed from vite.config.ts  2) api/ folder is in your repo root  3) Vercel re-deployed after adding api/ folder.`,
      };
    }

    if (!res.ok) {
      return { success: false, error: data?.error || `HTTP ${res.status}` };
    }
    return data;
  } catch (e: any) {
    // Network-level failure (no internet, wrong URL, CORS preflight blocked, etc.)
    return { success: false, error: `Network error: ${e?.message || 'unknown'}` };
  }
}

// ── Types ───────────────────────────────────────────────────────────────────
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
  service_name?: string;
}

export interface CustomerEmailParams {
  to_email: string;
  client_name: string;
  product_type: string;
  quantity: string;
  quote_id: string;
  service_name?: string;
}

export interface StatusUpdateParams {
  to_email: string;
  client_name: string;
  quote_id: string;
  product_type: string;
  old_status: string;
  new_status: string;
}

export interface DateUpdateParams {
  to_email: string;
  client_name: string;
  quote_id: string;
  product_type: string;
  due_date: string;
}

// ── API calls ───────────────────────────────────────────────────────────────
export const testSmtp = (smtpConfig: SmtpConfig) =>
  post('/test-smtp', { smtpConfig });

export const sendInquiry = (
  smtpConfig: SmtpConfig,
  adminParams: AdminEmailParams,
  customerParams?: CustomerEmailParams,
) => post('/send-inquiry', { smtpConfig, adminParams, customerParams });

export const verifyEmail = (smtpConfig: SmtpConfig, email: string, name?: string) =>
  post('/verify-email', { smtpConfig, email, name });

export const sendStatusUpdate = (smtpConfig: SmtpConfig, params: StatusUpdateParams) =>
  post('/send-status-update', { smtpConfig, params });

export const sendDateUpdate = (smtpConfig: SmtpConfig, params: DateUpdateParams) =>
  post('/send-date-update', { smtpConfig, params });

export const sendPasswordResetOTP = (smtpConfig: SmtpConfig) =>
  post('/send-password-reset', { smtpConfig });

export const verifyResetToken = (token: string, otp: string) =>
  post('/verify-reset-token', { token, otp });

// ── Allowed email domains ───────────────────────────────────────────────────
const ALLOWED = [
  'gmail.com','googlemail.com',
  'yahoo.com','yahoo.co.in','yahoo.co.uk','yahoo.com.au','ymail.com',
  'outlook.com','hotmail.com','hotmail.co.uk','live.com','msn.com',
];
export const isAllowedEmailDomain  = (email: string) => ALLOWED.includes(email.split('@')[1]?.toLowerCase() || '');
export const getAllowedDomainsText  = () => 'Gmail, Yahoo, or Outlook/Hotmail';

// ── SMTP config localStorage helpers ───────────────────────────────────────
export function getSmtpConfig(): SmtpConfig | null {
  try { return JSON.parse(localStorage.getItem('tree_design_smtp') || 'null'); }
  catch { return null; }
}
export function saveSmtpConfig(cfg: SmtpConfig): void {
  localStorage.setItem('tree_design_smtp', JSON.stringify(cfg));
}

// ── Verified email localStorage helpers ────────────────────────────────────
const VERIFIED_KEY = 'tree_design_verified_emails';
export function getVerifiedEmails(): string[] {
  try { return JSON.parse(localStorage.getItem(VERIFIED_KEY) || '[]'); }
  catch { return []; }
}
export function addVerifiedEmail(email: string): void {
  const list = getVerifiedEmails();
  const lower = email.toLowerCase();
  if (!list.includes(lower)) localStorage.setItem(VERIFIED_KEY, JSON.stringify([...list, lower]));
}
export function isEmailVerified(email: string): boolean {
  return getVerifiedEmails().includes(email.toLowerCase());
}
