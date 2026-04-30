import { setCors, createTransporter, fromAddr, shell, STATUS_COLORS } from './_mailer.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST')    return res.status(405).json({ error: 'Method not allowed' });

  const { smtpConfig: cfg, params: p } = req.body;
  if (!cfg?.user || !cfg?.pass) return res.status(400).json({ error: 'SMTP not configured' });
  if (!p?.to_email)             return res.status(400).json({ error: 'Client email required' });

  const colors = STATUS_COLORS[p.new_status] || { bg: '#1a1a1a', text: '#fff' };

  try {
    await createTransporter(cfg).sendMail({
      from: fromAddr(cfg), to: p.to_email,
      subject: `Order ${p.quote_id} — Status Updated to ${p.new_status}`,
      html: shell(`
        <h2 style="font-size:26px;font-weight:900;text-transform:uppercase;letter-spacing:-1px;margin:0 0 14px 0;">
          Status Update.
        </h2>
        <p style="color:#aaa;margin:0 0 28px 0;">
          Hello <strong style="color:#fff;">${p.client_name}</strong> —
          your order status has been updated.
        </p>
        <div style="background:#10b98110;border:1px solid #10b98130;border-radius:14px;padding:22px;margin:0 0 28px 0;">
          <p style="color:#555;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 4px 0;">Order</p>
          <p style="font-size:18px;font-weight:900;color:#fff;margin:0 0 20px 0;letter-spacing:2px;">${p.quote_id}</p>
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
            <div style="background:#1a1a1a;padding:8px 18px;border-radius:999px;font-size:11px;font-weight:900;color:#555;text-transform:uppercase;letter-spacing:2px;">
              ${p.old_status}
            </div>
            <span style="color:#555;font-size:18px;">→</span>
            <div style="background:${colors.bg};padding:8px 18px;border-radius:999px;font-size:11px;font-weight:900;color:${colors.text};text-transform:uppercase;letter-spacing:2px;">
              ${p.new_status}
            </div>
          </div>
        </div>
        <p style="color:#aaa;margin:0 0 8px 0;">Product: <strong style="color:#fff;">${p.product_type}</strong></p>
        <p style="color:#555;font-size:12px;margin-top:20px;">
          Questions? Reply to this email or contact us on WhatsApp.
        </p>
      `),
    });
    return res.status(200).json({ success: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
