import { setCors, createTransporter, fromAddr, shell, createOtpToken } from './_mailer.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST')    return res.status(405).json({ error: 'Method not allowed' });

  const { smtpConfig: cfg } = req.body;
  if (!cfg?.user || !cfg?.pass)  return res.status(400).json({ error: 'SMTP not configured' });
  if (!cfg?.adminEmail)          return res.status(400).json({ error: 'Admin / recipient email not set' });

  // Generate a 6-digit OTP and encode it into a self-verifying token
  const otp   = Math.floor(100000 + Math.random() * 900000).toString();
  const token = createOtpToken(otp);

  try {
    await createTransporter(cfg).sendMail({
      from: `"Tree Design Security" <${cfg.user}>`,
      to:   cfg.adminEmail,
      subject: 'Password Reset OTP — Tree Design',
      html: shell(`
        <h2 style="font-size:26px;font-weight:900;text-transform:uppercase;letter-spacing:-1px;margin:0 0 14px 0;">
          Password Reset
        </h2>
        <p style="color:#aaa;margin:0 0 28px 0;">
          Your one-time passcode — valid for <strong style="color:#fff;">10 minutes</strong>.
        </p>
        <div style="background:#10b98112;border:1px solid #10b98130;border-radius:14px;padding:28px;text-align:center;margin:0 0 28px 0;">
          <span style="font-size:44px;font-weight:900;color:#10b981;letter-spacing:14px;">${otp}</span>
        </div>
        <p style="color:#555;font-size:12px;">
          If you did not request this, please review your account security immediately.
        </p>
      `),
    });
    // Return the token to the client so it can be paired with the OTP during verification
    return res.status(200).json({ success: true, token });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to send reset email: ' + e.message });
  }
}
