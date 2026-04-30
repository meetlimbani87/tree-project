import { setCors, createTransporter, fromAddr, shell, row } from './_mailer.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST')    return res.status(405).json({ error: 'Method not allowed' });

  const { smtpConfig: cfg, adminParams: p, customerParams: cp } = req.body;
  if (!cfg?.user || !cfg?.pass)
    return res.status(400).json({ error: 'SMTP not configured' });

  const t       = createTransporter(cfg);
  const from    = fromAddr(cfg);
  const results = { admin: false, customer: false };

  // ── Admin notification ──────────────────────────────────────────────────
  try {
    const serviceRow = p.service_name ? row('Service', p.service_name, true) : '';
    await t.sendMail({
      from, to: cfg.adminEmail || cfg.user,
      subject: `New Inquiry ${p.quote_id} — ${p.client_name}`,
      html: shell(`
        <h2 style="font-size:26px;font-weight:900;text-transform:uppercase;letter-spacing:-1px;margin:0 0 4px 0;">
          New Inquiry
        </h2>
        <p style="color:#10b981;font-size:12px;font-weight:bold;margin:0 0 28px 0;letter-spacing:4px;">
          ${p.quote_id}
        </p>
        <hr style="border:none;border-top:1px solid #1a1a1a;margin:0 0 20px 0;" />
        <table style="width:100%;border-collapse:collapse;">
          ${serviceRow}
          ${row('Client',      p.client_name)}
          ${row('Email',       p.client_email)}
          ${row('Phone',       p.client_phone)}
          ${row('Company',     p.company_name)}
          ${row('Product',     p.product_type)}
          ${row('Quantity',    p.quantity)}
          ${row('Turnaround',  p.turnaround)}
          ${row('Submitted',   p.date)}
        </table>
        ${p.description && p.description !== 'N/A' ? `
          <hr style="border:none;border-top:1px solid #1a1a1a;margin:20px 0;" />
          <p style="color:#555;font-size:10px;text-transform:uppercase;letter-spacing:3px;margin:0 0 10px 0;">
            Description
          </p>
          <p style="color:#aaa;font-size:14px;line-height:1.6;margin:0;">${p.description}</p>
        ` : ''}
      `),
    });
    results.admin = true;
  } catch (e) {
    console.error('[send-inquiry] admin:', e.message);
  }

  // ── Customer confirmation ───────────────────────────────────────────────
  if (cp?.to_email) {
    try {
      const svcLine = cp.service_name
        ? `<p style="color:#aaa;margin:0 0 8px 0;">Service: <strong style="color:#fff;">${cp.service_name}</strong></p>`
        : '';
      await t.sendMail({
        from, to: cp.to_email,
        subject: `Inquiry Confirmed — ${cp.quote_id}`,
        html: shell(`
          <h2 style="font-size:26px;font-weight:900;text-transform:uppercase;letter-spacing:-1px;margin:0 0 16px 0;">
            Inquiry Confirmed.
          </h2>
          <p style="color:#aaa;margin:0 0 28px 0;">
            Hello <strong style="color:#fff;">${cp.client_name}</strong> — your inquiry has been received.
          </p>
          <div style="background:#10b98112;border:1px solid #10b98130;border-radius:14px;padding:22px;text-align:center;margin:0 0 28px 0;">
            <p style="color:#10b981;font-size:10px;letter-spacing:4px;text-transform:uppercase;margin:0 0 8px 0;">Reference ID</p>
            <p style="font-size:22px;font-weight:900;color:#fff;margin:0;letter-spacing:2px;">${cp.quote_id}</p>
          </div>
          ${svcLine}
          <p style="color:#aaa;margin:0 0 6px 0;">Product: <strong style="color:#fff;">${cp.product_type}</strong></p>
          <p style="color:#aaa;margin:0 0 28px 0;">Quantity: <strong style="color:#fff;">${cp.quantity}</strong></p>
          <p style="color:#555;font-size:12px;">Our team will contact you within 24 hours.</p>
        `),
      });
      results.customer = true;
    } catch (e) {
      console.error('[send-inquiry] customer:', e.message);
    }
  }

  return res.status(200).json({ success: true, results });
}
