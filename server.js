// ─── ADD THIS ENDPOINT to your existing server.js ────────────────────────────
// Place it alongside the other app.post(...) blocks.
//
// POST /api/send-user-otp
// Sends a 6-digit OTP to any given email address (used for customer password reset).
// Returns { success: true, token } — the token must be passed back with the OTP
// to /api/verify-reset-token (same endpoint the admin uses).
//
// ─── Full replacement server.js below ────────────────────────────────────────

import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import crypto from 'crypto';

const app = express();
app.use(express.json());
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173', 'http://127.0.0.1:5173'] }));

const resetTokens = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of resetTokens) if (now > v.expiry) resetTokens.delete(k);
}, 15 * 60 * 1000);

function createTransporter(cfg) {
  return nodemailer.createTransport({
    host: cfg.host || 'smtp.gmail.com',
    port: parseInt(cfg.port) || 587,
    secure: cfg.secure === true || parseInt(cfg.port) === 465,
    auth: { user: cfg.user, pass: cfg.pass },
  });
}

const fromAddr = (cfg) => `"${cfg.fromName || 'Tree Design'}" <${cfg.user}>`;

const shell = (content) => `
  <div style="font-family:'Courier New',monospace;background:#0a0a0a;color:#fff;padding:0;margin:0;">
    <div style="max-width:600px;margin:0 auto;padding:48px 32px;">
      <p style="color:#10b981;font-size:10px;letter-spacing:6px;text-transform:uppercase;margin:0 0 32px 0;">Tree Design Studio</p>
      ${content}
      <hr style="border:none;border-top:1px solid #1a1a1a;margin:40px 0 24px 0;" />
      <p style="color:#333;font-size:11px;">Tree Design Studio &nbsp;·&nbsp; Automated notification.</p>
    </div>
  </div>`;

const pill = (label, value, highlight = false) => `
  <tr>
    <td style="padding:10px 0;color:#555;font-size:10px;text-transform:uppercase;letter-spacing:3px;width:120px;vertical-align:top">${label}</td>
    <td style="padding:10px 0;color:${highlight ? '#10b981' : '#fff'};font-weight:bold;font-size:14px;">${value || '—'}</td>
  </tr>`;

const statusBadgeColors = {
  'Pending':   { bg: '#78350f', text: '#fbbf24' },
  'In Review': { bg: '#1e3a5f', text: '#60a5fa' },
  'Approved':  { bg: '#064e3b', text: '#34d399' },
  'Rejected':  { bg: '#7f1d1d', text: '#f87171' },
  'Completed': { bg: '#1a1a1a', text: '#a3a3a3' },
};

// ─── POST /api/test-smtp ───────────────────────────────────────────────────
app.post('/api/test-smtp', async (req, res) => {
  const { smtpConfig } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass)
    return res.status(400).json({ error: 'SMTP credentials required' });
  try { await createTransporter(smtpConfig).verify(); res.json({ success: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── POST /api/send-inquiry ────────────────────────────────────────────────
app.post('/api/send-inquiry', async (req, res) => {
  const { smtpConfig, adminParams: p, customerParams: cp } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass) return res.status(400).json({ error: 'SMTP not configured' });

  const t = createTransporter(smtpConfig);
  const results = { admin: false, customer: false };
  const serviceRow = p.service_name ? pill('Service', p.service_name, true) : '';

  try {
    await t.sendMail({
      from: fromAddr(smtpConfig), to: smtpConfig.adminEmail || smtpConfig.user,
      subject: `New Inquiry ${p.quote_id} — ${p.client_name}`,
      html: shell(`
        <h2 style="font-size:28px;font-weight:900;text-transform:uppercase;letter-spacing:-1px;margin:0 0 4px 0;">New Inquiry</h2>
        <p style="color:#10b981;font-size:12px;font-weight:bold;margin:0 0 32px 0;letter-spacing:4px;">${p.quote_id}</p>
        <hr style="border:none;border-top:1px solid #1a1a1a;margin:0 0 24px 0;" />
        <table style="width:100%;border-collapse:collapse;">
          ${serviceRow}${pill('Client',p.client_name)}${pill('Email',p.client_email)}${pill('Phone',p.client_phone)}
          ${pill('Company',p.company_name)}${pill('Product',p.product_type)}${pill('Quantity',p.quantity)}
          ${pill('Turnaround',p.turnaround)}${pill('Date',p.date)}
        </table>
        ${p.description && p.description !== 'N/A' ? `<hr style="border:none;border-top:1px solid #1a1a1a;margin:24px 0;" /><p style="color:#555;font-size:10px;text-transform:uppercase;letter-spacing:3px;margin:0 0 12px 0;">Description</p><p style="color:#aaa;font-size:14px;line-height:1.6;margin:0;">${p.description}</p>` : ''}
      `),
    });
    results.admin = true;
  } catch (e) { console.error('[send-inquiry] Admin:', e.message); }

  if (cp?.to_email) {
    const svcLine = cp.service_name ? `<p style="color:#aaa;margin:0 0 8px 0;">Service: <strong style="color:#fff;">${cp.service_name}</strong></p>` : '';
    try {
      await t.sendMail({
        from: fromAddr(smtpConfig), to: cp.to_email, subject: `Inquiry Confirmed — ${cp.quote_id}`,
        html: shell(`
          <h2 style="font-size:28px;font-weight:900;text-transform:uppercase;margin:0 0 16px 0;">Inquiry Confirmed.</h2>
          <p style="color:#aaa;margin:0 0 32px 0;">Hello <strong style="color:#fff;">${cp.client_name}</strong> — your inquiry has been received.</p>
          <div style="background:#10b98115;border:1px solid #10b98130;border-radius:16px;padding:24px;text-align:center;margin:0 0 32px 0;">
            <p style="color:#10b981;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 8px 0;">Reference ID</p>
            <p style="font-size:24px;font-weight:900;color:#fff;margin:0;letter-spacing:2px;">${cp.quote_id}</p>
          </div>
          ${svcLine}
          <p style="color:#aaa;margin:0 0 8px 0;">Product: <strong style="color:#fff;">${cp.product_type}</strong></p>
          <p style="color:#aaa;margin:0 0 32px 0;">Quantity: <strong style="color:#fff;">${cp.quantity}</strong></p>
          <p style="color:#555;font-size:12px;">Our team will contact you within 24 hours.</p>
        `),
      });
      results.customer = true;
    } catch (e) { console.error('[send-inquiry] Customer:', e.message); }
  }
  res.json({ success: true, results });
});

// ─── POST /api/send-status-update ─────────────────────────────────────────
app.post('/api/send-status-update', async (req, res) => {
  const { smtpConfig, params: p } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass) return res.status(400).json({ error: 'SMTP not configured' });
  if (!p?.to_email) return res.status(400).json({ error: 'Client email required' });
  const colors = statusBadgeColors[p.new_status] || { bg: '#1a1a1a', text: '#fff' };
  try {
    await createTransporter(smtpConfig).sendMail({
      from: fromAddr(smtpConfig), to: p.to_email,
      subject: `Order ${p.quote_id} — Status Updated to ${p.new_status}`,
      html: shell(`
        <h2 style="font-size:28px;font-weight:900;text-transform:uppercase;margin:0 0 16px 0;">Status Update.</h2>
        <p style="color:#aaa;margin:0 0 32px 0;">Hello <strong style="color:#fff;">${p.client_name}</strong> — your order status has changed.</p>
        <div style="background:#10b98110;border:1px solid #10b98130;border-radius:16px;padding:24px;margin:0 0 32px 0;">
          <p style="color:#555;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 4px 0;">Order</p>
          <p style="font-size:18px;font-weight:900;color:#fff;margin:0 0 24px 0;letter-spacing:2px;">${p.quote_id}</p>
          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
            <div style="background:#1a1a1a;padding:10px 20px;border-radius:999px;font-size:12px;font-weight:900;color:#555;text-transform:uppercase;">${p.old_status}</div>
            <span style="color:#555;font-size:20px;">→</span>
            <div style="background:${colors.bg};padding:10px 20px;border-radius:999px;font-size:12px;font-weight:900;color:${colors.text};text-transform:uppercase;">${p.new_status}</div>
          </div>
        </div>
        <p style="color:#aaa;margin:0 0 8px 0;">Product: <strong style="color:#fff;">${p.product_type}</strong></p>
      `),
    });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── POST /api/send-date-update ────────────────────────────────────────────
app.post('/api/send-date-update', async (req, res) => {
  const { smtpConfig, params: p } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass) return res.status(400).json({ error: 'SMTP not configured' });
  if (!p?.to_email) return res.status(400).json({ error: 'Client email required' });
  try {
    await createTransporter(smtpConfig).sendMail({
      from: fromAddr(smtpConfig), to: p.to_email,
      subject: `Order ${p.quote_id} — Delivery Date Set`,
      html: shell(`
        <h2 style="font-size:28px;font-weight:900;text-transform:uppercase;margin:0 0 16px 0;">Date Confirmed.</h2>
        <p style="color:#aaa;margin:0 0 32px 0;">Hello <strong style="color:#fff;">${p.client_name}</strong> — a delivery date has been confirmed for your order.</p>
        <div style="background:#10b98115;border:1px solid #10b98130;border-radius:16px;padding:32px;text-align:center;margin:0 0 32px 0;">
          <p style="color:#10b981;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 12px 0;">Estimated Delivery</p>
          <p style="font-size:32px;font-weight:900;color:#fff;margin:0;">${new Date(p.due_date).toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p>
        </div>
        <p style="color:#aaa;margin:0 0 8px 0;">Order: <strong style="color:#fff;">${p.quote_id}</strong></p>
        <p style="color:#aaa;">Product: <strong style="color:#fff;">${p.product_type}</strong></p>
      `),
    });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── POST /api/verify-email ────────────────────────────────────────────────
app.post('/api/verify-email', async (req, res) => {
  const { smtpConfig, email, name } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass) return res.status(400).json({ error: 'SMTP not configured' });
  if (!email) return res.status(400).json({ error: 'Email required' });
  try {
    await createTransporter(smtpConfig).sendMail({
      from: fromAddr(smtpConfig), to: email,
      subject: 'Email Verified — Tree Design Studio',
      html: shell(`
        <h2 style="font-size:28px;font-weight:900;text-transform:uppercase;margin:0 0 16px 0;">Email Verified.</h2>
        <p style="color:#aaa;margin:0 0 32px 0;">Hello <strong style="color:#fff;">${name || email}</strong> — your address has been confirmed.</p>
        <p style="color:#555;font-size:12px;">You're now set to submit inquiries and receive order updates.</p>
      `),
    });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: 'Not deliverable: ' + e.message }); }
});

// ─── POST /api/send-password-reset  (ADMIN — sends to adminEmail) ──────────
app.post('/api/send-password-reset', async (req, res) => {
  const { smtpConfig } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass) return res.status(400).json({ error: 'SMTP not configured' });
  if (!smtpConfig?.adminEmail) return res.status(400).json({ error: 'Admin email not set' });
  const otp   = Math.floor(100000 + Math.random() * 900000).toString();
  const token = crypto.randomBytes(20).toString('hex');
  resetTokens.set(token, { otp, expiry: Date.now() + 10 * 60 * 1000 });
  try {
    await createTransporter(smtpConfig).sendMail({
      from: `"Tree Design Security" <${smtpConfig.user}>`, to: smtpConfig.adminEmail,
      subject: 'Password Reset OTP — Tree Design Admin',
      html: shell(`
        <h2 style="font-size:28px;font-weight:900;text-transform:uppercase;margin:0 0 16px 0;">Admin Password Reset</h2>
        <p style="color:#aaa;margin:0 0 32px 0;">Your one-time passcode — valid for <strong style="color:#fff;">10 minutes</strong>.</p>
        <div style="background:#10b98115;border:1px solid #10b98130;border-radius:16px;padding:32px;text-align:center;margin:0 0 32px 0;">
          <span style="font-size:48px;font-weight:900;color:#10b981;letter-spacing:16px;">${otp}</span>
        </div>
        <p style="color:#555;font-size:12px;">If you didn't request this, review your account security immediately.</p>
      `),
    });
    res.json({ success: true, token });
  } catch (e) { res.status(500).json({ error: 'Failed to send OTP: ' + e.message }); }
});

// ─── POST /api/send-user-otp  (CUSTOMER — sends to their own email) ────────
app.post('/api/send-user-otp', async (req, res) => {
  const { smtpConfig, targetEmail, userName } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass) return res.status(400).json({ error: 'SMTP not configured' });
  if (!targetEmail) return res.status(400).json({ error: 'Target email required' });

  const otp   = Math.floor(100000 + Math.random() * 900000).toString();
  const token = crypto.randomBytes(20).toString('hex');
  resetTokens.set(token, { otp, expiry: Date.now() + 10 * 60 * 1000 });

  try {
    await createTransporter(smtpConfig).sendMail({
      from: `"Tree Design Security" <${smtpConfig.user}>`, to: targetEmail,
      subject: 'Password Reset OTP — Tree Design',
      html: shell(`
        <h2 style="font-size:28px;font-weight:900;text-transform:uppercase;margin:0 0 16px 0;">Password Reset</h2>
        <p style="color:#aaa;margin:0 0 32px 0;">Hello <strong style="color:#fff;">${userName || targetEmail}</strong> — your one-time passcode is below. Valid for <strong style="color:#fff;">10 minutes</strong>.</p>
        <div style="background:#10b98115;border:1px solid #10b98130;border-radius:16px;padding:32px;text-align:center;margin:0 0 32px 0;">
          <span style="font-size:48px;font-weight:900;color:#10b981;letter-spacing:16px;">${otp}</span>
        </div>
        <p style="color:#555;font-size:12px;">If you didn't request this, your account may be at risk. Please change your password.</p>
      `),
    });
    res.json({ success: true, token });
  } catch (e) { res.status(500).json({ error: 'Failed to send OTP: ' + e.message }); }
});

// ─── POST /api/verify-reset-token  (shared by admin + users) ──────────────
app.post('/api/verify-reset-token', (req, res) => {
  const { token, otp } = req.body;
  if (!token || !otp) return res.status(400).json({ error: 'Token and OTP required' });
  const stored = resetTokens.get(token);
  if (!stored) return res.status(400).json({ error: 'Invalid or expired token' });
  if (Date.now() > stored.expiry) { resetTokens.delete(token); return res.status(400).json({ error: 'OTP expired — request a new one' }); }
  if (stored.otp !== String(otp).trim()) return res.status(400).json({ error: 'Incorrect OTP' });
  resetTokens.delete(token);
  res.json({ success: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`\n🌳 Tree Design Email Server  →  http://localhost:${PORT}\n`));
