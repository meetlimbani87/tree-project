import { setCors, createTransporter } from './_mailer.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST')    return res.status(405).json({ error: 'Method not allowed' });

  const { smtpConfig } = req.body;
  if (!smtpConfig?.user || !smtpConfig?.pass)
    return res.status(400).json({ error: 'SMTP credentials required' });

  try {
    await createTransporter(smtpConfig).verify();
    return res.status(200).json({ success: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
