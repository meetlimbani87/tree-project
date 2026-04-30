import { setCors, createTransporter, fromAddr, shell } from './_mailer.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST')    return res.status(405).json({ error: 'Method not allowed' });

  const { smtpConfig: cfg, params: p } = req.body;
  if (!cfg?.user || !cfg?.pass) return res.status(400).json({ error: 'SMTP not configured' });
  if (!p?.to_email)             return res.status(400).json({ error: 'Client email required' });

  const formatted = new Date(p.due_date).toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  try {
    await createTransporter(cfg).sendMail({
      from: fromAddr(cfg), to: p.to_email,
      subject: `Order ${p.quote_id} — Delivery Date Confirmed`,
      html: shell(`
        <h2 style="font-size:26px;font-weight:900;text-transform:uppercase;letter-spacing:-1px;margin:0 0 14px 0;">
          Date Confirmed.
        </h2>
        <p style="color:#aaa;margin:0 0 28px 0;">
          Hello <strong style="color:#fff;">${p.client_name}</strong> —
          a delivery date has been set for your order.
        </p>
        <div style="background:#10b98112;border:1px solid #10b98130;border-radius:14px;padding:28px;text-align:center;margin:0 0 28px 0;">
          <p style="color:#10b981;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 10px 0;">
            Estimated Delivery
          </p>
          <p style="font-size:28px;font-weight:900;color:#fff;margin:0;">${formatted}</p>
        </div>
        <p style="color:#aaa;margin:0 0 6px 0;">Order: <strong style="color:#fff;">${p.quote_id}</strong></p>
        <p style="color:#aaa;margin:0;">Product: <strong style="color:#fff;">${p.product_type}</strong></p>
      `),
    });
    return res.status(200).json({ success: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
