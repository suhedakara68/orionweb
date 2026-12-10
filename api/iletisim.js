let metric = () => {};
try {
  const mod = await import('@vercel/functions');
  metric = mod.metric;
} catch (e) {}

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function notifyLead(lead) {
  const deliveries = [];
  const toEmail = process.env.CONTACT_TO_EMAIL || 'info@oriondenetim.com.tr';

  // 1. E-posta bildirimi (Resend API varsa öncelikli, yoksa FormSubmit ile doğrudan e-posta)
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'Orion Web <onboarding@resend.dev>';
    const html = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,Inter,sans-serif;max-width:560px;padding:24px;border:1px solid #e5e0d5;border-radius:16px;">
        <h2 style="margin:0 0 12px;color:#0A0A0A;">Yeni Ön Görüşme Talebi — Orion Denetim Mali Müşavirlik</h2>
        <p style="margin:6px 0;"><strong>Ad Soyad:</strong> ${escHtml(lead.ad)}</p>
        <p style="margin:6px 0;"><strong>Telefon:</strong> ${escHtml(lead.tel)}</p>
        <p style="margin:6px 0;"><strong>E-posta:</strong> ${escHtml(lead.mail || '-')}</p>
        <p style="margin:6px 0;"><strong>Hizmet:</strong> ${escHtml(lead.hizmet || '-')}</p>
        <p style="margin:12px 0 6px;"><strong>Mesaj:</strong></p>
        <p style="margin:0;padding:12px;background:#f8f6f0;border-radius:10px;">${escHtml(lead.mesaj || '-')}</p>
        <p style="margin:16px 0 0;font-size:12px;color:#666;">Sayfa: ${escHtml(lead.sayfa || '/')}</p>
      </div>`;
    deliveries.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: lead.mail || undefined,
          subject: `[Orion Web] Yeni İletişim Talebi: ${lead.ad}`,
          html,
        }),
        signal: AbortSignal.timeout(6000),
      })
    );
  } else {
    deliveries.push(
      fetch(`https://formsubmit.co/ajax/${encodeURIComponent(toEmail)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: 'https://orion-malimusavirlik.vercel.app',
          Referer: 'https://orion-malimusavirlik.vercel.app/',
        },
        body: JSON.stringify({
          'Ad Soyad': lead.ad,
          Telefon: lead.tel,
          'E-posta': lead.mail || '-',
          Hizmet: lead.hizmet || '-',
          Mesaj: lead.mesaj || '-',
          Sayfa: lead.sayfa || '/',
          _subject: `[Orion Web] Yeni Ön Görüşme Talebi: ${lead.ad}`,
          _replyto: lead.mail || undefined,
          _template: 'table',
          _captcha: 'false',
        }),
        signal: AbortSignal.timeout(8000),
      })
    );
  }

  // 2. Anlık Telegram bildirimi (opsiyonel env ile)
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChat = process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChat) {
    const text = `📩 Yeni İletişim Talebi (Orion Web)\n👤 ${lead.ad}\n📞 ${lead.tel}\n✉️ ${lead.mail || '-'}\n💼 ${lead.hizmet || '-'}\n💬 ${lead.mesaj || '-'}`;
    deliveries.push(
      fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: tgChat, text }),
        signal: AbortSignal.timeout(5000),
      })
    );
  }

  // 3. Genel Webhook (Make / Zapier / Discord / Slack)
  const webhookUrl = process.env.WEBHOOK_URL;
  if (webhookUrl) {
    deliveries.push(
      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'orion_lead', ...lead, timestamp: new Date().toISOString() }),
        signal: AbortSignal.timeout(5000),
      })
    );
  }

  if (deliveries.length) {
    await Promise.allSettled(deliveries);
  }
}

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const body = await request.json().catch(() => ({}));
    if (body?.web) return Response.json({ ok: true });
    const isEn = body?.lang === 'en';
    const ad = String(body?.ad || '').trim();
    const tel = String(body?.telefon || '').trim();
    const mail = String(body?.eposta || '').trim();
    const digits = tel.replace(/\D/g, '');
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);

    if (ad.length < 2 || (digits.length < 10 && !emailOk)) {
      metric('lead.submitted', 1, { outcome: 'validation_error' });
      return Response.json(
        {
          message: isEn
            ? 'Please enter your name and a valid phone number or email address.'
            : 'Lütfen adınızı ve geçerli bir telefon ya da e-posta girin.',
        },
        { status: 400 }
      );
    }

    if (!body?.kvkk) {
      metric('lead.submitted', 1, { outcome: 'kvkk_missing' });
      return Response.json(
        {
          message: isEn
            ? 'Please confirm the data processing consent checkbox (KVKK).'
            : 'Lütfen KVKK aydınlatma metnini onaylayın.',
        },
        { status: 400 }
      );
    }

    const lead = {
      ad,
      tel,
      mail,
      hizmet: String(body?.hizmet || '').trim(),
      mesaj: String(body?.mesaj || '').trim(),
      sayfa: String(body?.sayfa || '/').trim(),
    };

    console.info('[ORION LEAD]', JSON.stringify(lead));
    await notifyLead(lead);
    metric('lead.submitted', 1, { outcome: 'success' });

    return Response.json({
      ok: true,
      mesaj: isEn
        ? `Thank you, ${ad}! Your request has been received; we will get back to you within 1 business day.`
        : `Teşekkürler ${ad}! Talebiniz bize ulaştı, en geç 1 iş günü içinde dönüş yapacağız.`,
    });
  } catch (err) {
    console.error('iletisim error:', err);
    metric('lead.submitted', 1, { outcome: 'error' });
    return Response.json({ message: 'Bir hata oluştu.' }, { status: 500 });
  } finally {
    metric('lead.duration_ms', performance.now() - startedAt);
  }
}
