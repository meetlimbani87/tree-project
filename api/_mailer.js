import nodemailer from 'nodemailer';
import crypto from 'crypto';

// ── CORS headers — allow the Vercel frontend to call its own API ────────────
export function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// ── Nodemailer transporter ──────────────────────────────────────────────────
export function createTransporter(cfg) {
  return nodemailer.createTransport({
    host:   cfg.host   || 'smtp.gmail.com',
    port:   parseInt(cfg.port) || 587,
    secure: cfg.secure === true || parseInt(cfg.port) === 465,
    auth:   { user: cfg.user, pass: cfg.pass },
  });
}

export const fromAddr = (cfg) =>
  `"${cfg.fromName || 'Tree Design'}" <${cfg.user}>`;

// ── Email wrapper shell ─────────────────────────────────────────────────────
export const shell = (content) => `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#060606;font-family:'Courier New',monospace;">
  <div style="max-width:600px;margin:0 auto;padding:48px 32px;background:#0a0a0a;color:#fff;">
    <p style="color:#10b981;font-size:10px;letter-spacing:6px;text-transform:uppercase;margin:0 0 32px 0;">
      Tree Design Studio
    </p>
    ${content}
    <hr style="border:none;border-top:1px solid #1a1a1a;margin:40px 0 20px 0;" />
    <p style="color:#333;font-size:11px;margin:0;">
      Tree Design Studio &nbsp;·&nbsp; Automated notification — do not reply.
    </p>
  </div>
</body>
</html>`;

// ── Table row helper ────────────────────────────────────────────────────────
export const row = (label, value, accent = false) =>
  `<tr>
    <td style="padding:10px 0;color:#555;font-size:10px;text-transform:uppercase;letter-spacing:3px;width:130px;vertical-align:top">${label}</td>
    <td style="padding:10px 0;color:${accent ? '#10b981' : '#fff'};font-weight:bold;font-size:14px;">${value || '—'}</td>
  </tr>`;

// ── Status badge colours ────────────────────────────────────────────────────
export const STATUS_COLORS = {
  Pending:   { bg: '#78350f', text: '#fbbf24' },
  'In Review':{ bg: '#1e3a5f', text: '#60a5fa' },
  Approved:  { bg: '#064e3b', text: '#34d399' },
  Rejected:  { bg: '#7f1d1d', text: '#f87171' },
  Completed: { bg: '#1a1a1a', text: '#a3a3a3' },
};

// ── Stateless OTP token (no DB / in-memory storage needed) ─────────────────
// Token = base64url(JSON({otp, expiry})) + "." + HMAC
// The OTP itself is the secret — no server state required.
const SECRET = process.env.OTP_SECRET || 'tree-design-otp-secret-2024';

export function createOtpToken(otp) {
  const payload  = Buffer.from(JSON.stringify({ otp, expiry: Date.now() + 10 * 60 * 1000 })).toString('base64url');
  const sig      = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function verifyOtpToken(token, submittedOtp) {
  try {
    const [payload, sig] = token.split('.');
    const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
    if (sig !== expected)         return { ok: false, error: 'Invalid token' };

    const { otp, expiry } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (Date.now() > expiry)      return { ok: false, error: 'OTP expired — request a new one' };
    if (String(otp) !== String(submittedOtp).trim()) return { ok: false, error: 'Incorrect OTP' };

    return { ok: true };
  } catch {
    return { ok: false, error: 'Invalid or malformed token' };
  }
}
