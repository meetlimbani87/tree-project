import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import crypto from 'crypto';

const app = express();
app.use(express.json());
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173', 'http://127.0.0.1:5173'] }));

// In-memory OTP store: token → { otp, expiry }
const resetTokens = new Map();

// Purge expired tokens every 15 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, val] of resetTokens) {
    if (now > val.expiry) resetTokens.delete(key);
  }
}, 15 * 60 * 1000);

/** Build a nodemailer transporter from the saved SMTP config */
function createTransporter(cfg) {
  return nodemailer.createTransport({
    host: cfg.host || 'smtp.gmail.com',
    port: parseInt(cfg.port) || 587,
    secure: cfg.secure === true || parseInt(cfg.port) === 465,
    auth: { user: cfg.user, pass: cfg.pass },
  });
}

// ─── POST /api/test-smtp ──────────────────────────────────────────────────────
// Verify SMTP credentials before saving them
app.post('/api/test-smtp', async (req, res) => {
  const { smtpConfig } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass) {
    return res.status(400).json({ error: 'SMTP credentials required' });
  }
  try {
    const transporter = createTransporter(smtpConfig);
    await transporter.verify();
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─── POST /api/send-inquiry ───────────────────────────────────────────────────
// Send admin notification + optional customer confirmation
app.post('/api/send-inquiry', async (req, res) => {
  const { smtpConfig, adminParams, customerParams } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass) {
    return res.status(400).json({ error: 'SMTP not configured' });
  }

  const transporter = createTransporter(smtpConfig);
  const from = `"${smtpConfig.fromName || 'Tree Design'}" <${smtpConfig.user}>`;
  const results = { admin: false, customer: false };

  // Admin email
  try {
    await transporter.sendMail({
      from,
      to: smtpConfig.adminEmail || smtpConfig.user,
      subject: `New Inquiry ${adminParams.quote_id} — ${adminParams.client_name}`,
      html: buildAdminEmailHtml(adminParams),
    });
    results.admin = true;
  } catch (e) {
    console.error('[send-inquiry] Admin email failed:', e.message);
  }

  // Customer confirmation email
  if (customerParams?.to_email) {
    try {
      await transporter.sendMail({
        from,
        to: customerParams.to_email,
        subject: `Inquiry Confirmed — ${customerParams.quote_id}`,
        html: buildCustomerEmailHtml(customerParams),
      });
      results.customer = true;
    } catch (e) {
      console.error('[send-inquiry] Customer email failed:', e.message);
    }
  }

  res.json({ success: true, results });
});

// ─── POST /api/verify-email ───────────────────────────────────────────────────
// Send a verification email to confirm the address is real & deliverable
app.post('/api/verify-email', async (req, res) => {
  const { smtpConfig, email, name } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass) {
    return res.status(400).json({ error: 'SMTP not configured' });
  }
  if (!email) return res.status(400).json({ error: 'Email required' });

  const transporter = createTransporter(smtpConfig);
  try {
    await transporter.sendMail({
      from: `"${smtpConfig.fromName || 'Tree Design'}" <${smtpConfig.user}>`,
      to: email,
      subject: 'Email Verified — Tree Design Studio',
      html: `
        <div style="font-family: 'Courier New', monospace; background: #0a0a0a; color: #fff; padding: 48px; border-radius: 24px; max-width: 500px; margin: 0 auto; border: 1px solid #1a1a1a;">
          <p style="color: #10b981; font-size: 10px; letter-spacing: 6px; text-transform: uppercase; margin: 0 0 24px 0;">Tree Design Studio</p>
          <h2 style="font-size: 28px; font-weight: 900; text-transform: uppercase; letter-spacing: -1px; margin: 0 0 16px 0;">Email Verified.</h2>
          <p style="color: #aaa; margin: 0 0 32px 0;">Hello <strong style="color: #fff;">${name || email}</strong> — your email address has been confirmed with Tree Design Studio.</p>
          <p style="color: #555; font-size: 12px;">You're now set to submit inquiries and receive order updates.</p>
        </div>`,
    });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Email not deliverable: ' + e.message });
  }
});

// ─── POST /api/send-password-reset ───────────────────────────────────────────
// Generate & send a 6-digit OTP to the admin email
app.post('/api/send-password-reset', async (req, res) => {
  const { smtpConfig } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass) {
    return res.status(400).json({ error: 'SMTP not configured' });
  }
  if (!smtpConfig?.adminEmail) {
    return res.status(400).json({ error: 'Admin email not set in SMTP config' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const token = crypto.randomBytes(20).toString('hex');
  resetTokens.set(token, { otp, expiry: Date.now() + 10 * 60 * 1000 }); // 10 min

  const transporter = createTransporter(smtpConfig);
  try {
    await transporter.sendMail({
      from: `"Tree Design Security" <${smtpConfig.user}>`,
      to: smtpConfig.adminEmail,
      subject: 'Password Reset OTP — Tree Design Admin',
      html: `
        <div style="font-family: 'Courier New', monospace; background: #0a0a0a; color: #fff; padding: 48px; border-radius: 24px; max-width: 500px; margin: 0 auto; border: 1px solid #1a1a1a;">
          <p style="color: #10b981; font-size: 10px; letter-spacing: 6px; text-transform: uppercase; margin: 0 0 24px 0;">Security Alert</p>
          <h2 style="font-size: 28px; font-weight: 900; text-transform: uppercase; letter-spacing: -1px; margin: 0 0 16px 0;">Password Reset</h2>
          <p style="color: #aaa; margin: 0 0 32px 0;">Your one-time passcode — valid for <strong style="color: #fff;">10 minutes</strong>.</p>
          <div style="background: #10b98115; border: 1px solid #10b98130; border-radius: 16px; padding: 32px; text-align: center; margin: 0 0 32px 0;">
            <span style="font-size: 48px; font-weight: 900; color: #10b981; letter-spacing: 16px;">${otp}</span>
          </div>
          <p style="color: #555; font-size: 12px;">If you didn't request this, please review your account security immediately.</p>
        </div>`,
    });
    // Return the token so the client can pair it with the OTP they receive
    res.json({ success: true, token });
  } catch (e) {
    res.status(500).json({ error: 'Failed to send reset email: ' + e.message });
  }
});

// ─── POST /api/verify-reset-token ────────────────────────────────────────────
// Validate the OTP + token pair before allowing a password change
app.post('/api/verify-reset-token', (req, res) => {
  const { token, otp } = req.body;
  if (!token || !otp) return res.status(400).json({ error: 'Token and OTP required' });

  const stored = resetTokens.get(token);
  if (!stored) return res.status(400).json({ error: 'Invalid or expired token' });
  if (Date.now() > stored.expiry) {
    resetTokens.delete(token);
    return res.status(400).json({ error: 'OTP expired — request a new one' });
  }
  if (stored.otp !== String(otp).trim()) {
    return res.status(400).json({ error: 'Incorrect OTP' });
  }

  resetTokens.delete(token); // One-time use
  res.json({ success: true });
});

// ─── HTML Email Templates ─────────────────────────────────────────────────────
function buildAdminEmailHtml(p) {
  const rows = [
    ['Client', p.client_name],
    ['Email', p.client_email],
    ['Phone', p.client_phone],
    ['Company', p.company_name],
    ['Product', p.product_type],
    ['Quantity', p.quantity],
    ['Turnaround', p.turnaround],
    ['Date', p.date],
  ];
  return `
    <div style="font-family: 'Courier New', monospace; background: #0a0a0a; color: #fff; padding: 48px; border-radius: 24px; max-width: 600px; margin: 0 auto; border: 1px solid #1a1a1a;">
      <p style="color: #10b981; font-size: 10px; letter-spacing: 6px; text-transform: uppercase; margin: 0 0 8px 0;">Tree Design Studio</p>
      <h2 style="font-size: 28px; font-weight: 900; text-transform: uppercase; letter-spacing: -1px; margin: 0 0 4px 0;">New Inquiry</h2>
      <p style="color: #10b981; font-size: 12px; font-weight: bold; margin: 0 0 32px 0; letter-spacing: 4px;">Unit: ${p.quote_id}</p>
      <hr style="border: none; border-top: 1px solid #1a1a1a; margin: 0 0 24px 0;">
      <table style="width: 100%; border-collapse: collapse;">
        ${rows.map(([k, v]) => `
          <tr>
            <td style="padding: 10px 0; color: #555; font-size: 10px; text-transform: uppercase; letter-spacing: 3px; width: 110px; vertical-align: top;">${k}</td>
            <td style="padding: 10px 0; color: #fff; font-weight: bold; font-size: 14px;">${v || '—'}</td>
          </tr>`).join('')}
      </table>
      ${p.description && p.description !== 'N/A' ? `
        <hr style="border: none; border-top: 1px solid #1a1a1a; margin: 24px 0;">
        <p style="color: #555; font-size: 10px; text-transform: uppercase; letter-spacing: 3px; margin: 0 0 12px 0;">Description</p>
        <p style="color: #aaa; font-size: 14px; line-height: 1.6; margin: 0;">${p.description}</p>` : ''}
    </div>`;
}

function buildCustomerEmailHtml(p) {
  return `
    <div style="font-family: 'Courier New', monospace; background: #0a0a0a; color: #fff; padding: 48px; border-radius: 24px; max-width: 500px; margin: 0 auto; border: 1px solid #1a1a1a;">
      <p style="color: #10b981; font-size: 10px; letter-spacing: 6px; text-transform: uppercase; margin: 0 0 24px 0;">Tree Design Studio</p>
      <h2 style="font-size: 28px; font-weight: 900; text-transform: uppercase; letter-spacing: -1px; margin: 0 0 16px 0;">Inquiry Confirmed.</h2>
      <p style="color: #aaa; margin: 0 0 32px 0;">Hello <strong style="color: #fff;">${p.client_name}</strong> — your inquiry has been received and logged.</p>
      <div style="background: #10b98115; border: 1px solid #10b98130; border-radius: 16px; padding: 24px; text-align: center; margin: 0 0 32px 0;">
        <p style="color: #10b981; font-size: 10px; letter-spacing: 4px; text-transform: uppercase; margin: 0 0 8px 0;">Reference ID</p>
        <p style="font-size: 24px; font-weight: 900; color: #fff; margin: 0; letter-spacing: 2px;">${p.quote_id}</p>
      </div>
      <p style="color: #aaa; margin: 0 0 8px 0;">Product: <strong style="color: #fff;">${p.product_type}</strong></p>
      <p style="color: #aaa; margin: 0 0 32px 0;">Quantity: <strong style="color: #fff;">${p.quantity}</strong></p>
      <p style="color: #555; font-size: 12px;">Our team will contact you within 24 hours to discuss your project details.</p>
    </div>`;
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🌳 Tree Design Email Server running at http://localhost:${PORT}`);
  console.log(`   Endpoints: /api/send-inquiry  /api/verify-email  /api/test-smtp`);
  console.log(`              /api/send-password-reset  /api/verify-reset-token\n`);
});
