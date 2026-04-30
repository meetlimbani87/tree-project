import { setCors, verifyOtpToken } from './_mailer.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST')    return res.status(405).json({ error: 'Method not allowed' });

  const { token, otp } = req.body;
  if (!token || !otp)
    return res.status(400).json({ error: 'Token and OTP are required' });

  const result = verifyOtpToken(token, otp);
  if (!result.ok)
    return res.status(400).json({ error: result.error });

  return res.status(200).json({ success: true });
}
