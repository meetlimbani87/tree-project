import { setCors, createTransporter, fromAddr, shell } from './_mailer.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST')    return res.status(405).json({ error: 'Method not allowed' });

  const { smtpConfig: cfg, email, name } = req.body;
  if (!cfg?.user || !cfg?.pass) return res.status(400).json({ error: 'SMTP not configured' });
  if (!email)                   return res.status(400).json({ error: 'Email required' });

  try {
    await createTransporter(cfg).sendMail({
      from: fromAddr(cfg), to: email,
      subject: 'Email Verified — Tree Design Studio',
      html: shell(`
        <h2 style="font-size:26px;font-weight:900;text-transform:uppercase;letter-spacing:-1px;margin:0 0 14px 0;">
          Email Verified.
        </h2>
        <p style="color:#aaa;margin:0 0 28px 0;">
          Hello <strong style="color:#fff;">${name || email}</strong> —
          your address has been confirmed with Tree Design Studio.
        </p>
        <p style="color:#555;font-size:12px;">
          You can now submit inquiries and receive order updates.
        </p>
      `),
    });
    return res.status(200).json({ success: true });
  } catch (e) {
    return res.status(500).json({ error: 'Email not deliverable: ' + e.message });
  }
}
