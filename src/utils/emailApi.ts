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

// ─── Allowed email domains ─────────────────────────────────────────────────
const ALLOWED_DOMAINS = [
  'gmail.com', 'googlemail.com',
  'yahoo.com', 'yahoo.co.in', 'yahoo.co.uk', 'yahoo.com.au', 'ymail.com',
  'outlook.com', 'hotmail.com', 'hotmail.co.uk', 'live.com', 'msn.com',
];

export function isAllowedEmailDomain(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase();
  return !!domain && ALLOWED_DOMAINS.includes(domain);
}

export function getAllowedDomainsText(): string {
  return 'Gmail, Yahoo, or Outlook/Hotmail';
}

// ─── localStorage helpers ──────────────────────────────────────────────────
export function getSmtpConfig(): SmtpConfig | null {
  try { return JSON.parse(localStorage.getItem('tree_design_smtp') || 'null'); }
  catch { return null; }
}

export function saveSmtpConfig(cfg: SmtpConfig): void {
  localStorage.setItem('tree_design_smtp', JSON.stringify(cfg));
}

const VERIFIED_KEY = 'tree_design_verified_emails';

export function getVerifiedEmails(): string[] {
  try { return JSON.parse(localStorage.getItem(VERIFIED_KEY) || '[]'); }
  catch { return []; }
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

// ─── API calls ─────────────────────────────────────────────────────────────
export async function testSmtp(smtpConfig: SmtpConfig) {
  try {
    const res = await fetch(`${API}/test-smtp`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smtpConfig }),
    });
    return await res.json();
  } catch { return { success: false, error: 'Server unreachable' }; }
}

export async function sendInquiry(
  smtpConfig: SmtpConfig,
  adminParams: AdminEmailParams,
  customerParams?: CustomerEmailParams,
) {
  try {
    const res = await fetch(`${API}/send-inquiry`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smtpConfig, adminParams, customerParams }),
    });
    const data = await res.json();
    return { success: true, results: data.results ?? { admin: false, customer: false } };
  } catch { return { success: false, results: { admin: false, customer: false }, error: 'Server unreachable' }; }
}

export async function verifyEmail(smtpConfig: SmtpConfig, email: string, name?: string) {
  try {
    const res = await fetch(`${API}/verify-email`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smtpConfig, email, name }),
    });
    return await res.json();
  } catch { return { success: false, error: 'Server unreachable' }; }
}

export async function sendStatusUpdate(smtpConfig: SmtpConfig, params: StatusUpdateParams) {
  try {
    const res = await fetch(`${API}/send-status-update`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smtpConfig, params }),
    });
    return await res.json();
  } catch { return { success: false, error: 'Server unreachable' }; }
}

export async function sendDateUpdate(smtpConfig: SmtpConfig, params: DateUpdateParams) {
  try {
    const res = await fetch(`${API}/send-date-update`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smtpConfig, params }),
    });
    return await res.json();
  } catch { return { success: false, error: 'Server unreachable' }; }
}

export async function sendPasswordResetOTP(smtpConfig: SmtpConfig) {
  try {
    const res = await fetch(`${API}/send-password-reset`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ smtpConfig }),
    });
    return await res.json();
  } catch { return { success: false, error: 'Server unreachable' }; }
}

export async function verifyResetToken(token: string, otp: string) {
  try {
    const res = await fetch(`${API}/verify-reset-token`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, otp }),
    });
    return await res.json();
  } catch { return { success: false, error: 'Server unreachable' }; }
}
