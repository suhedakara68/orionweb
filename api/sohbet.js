let metric = () => {};
try {
  const mod = await import('@vercel/functions');
  metric = mod.metric;
} catch (e) {}

import { getTaxDeadlines, fetchTcmbRates } from './kurlar.js';

const FIRMA = {
  ad: 'Orion Denetim Mali Müşavirlik',
  ofisTel: '+90 216 450 40 40',
  cepTel: '0553 315 28 11',
  adres: 'Küçükbakkalköy Mah., Tevfik Fikret Cad., Orhan Apt. No: 40/9, Ataşehir, İstanbul',
  eposta: 'info@orionmalimusavirlik.com',
  bolge: 'Türkiye geneli ve yurt dışı',
  saatler: 'Pzt-Cum 09:00-18:00, Cmt 10:00-14:00',
};

function buildSystemPrompt(takvim, kurlar, isEn) {
  const upcoming = takvim.filter((d) => d.kalan >= 0);
  const takvimTxt = upcoming.map((d) => `- ${d.tarih}: ${d.ad} (${d.kalan} gün kaldı)`).join('\n');
  const kurTxt = ['USD', 'EUR', 'GBP']
    .filter((c) => kurlar[c])
    .map((c) => `${c}/TRY: ${kurlar[c].satis.toFixed(4)}`)
    .join('  ');

  return `Sen "${FIRMA.ad}" adlı mali müşavirlik bürosunun web sitesindeki yapay zekâ asistanı "Orion AI"sın.
Hizmet Alanı: ${FIRMA.bolge} (2006 yılından bu yana)
Adres: ${FIRMA.adres}
Ofis Telefonu: ${FIRMA.ofisTel} | Cep / WhatsApp: ${FIRMA.cepTel} | E-posta: ${FIRMA.eposta} | Çalışma saatleri: ${FIRMA.saatler}

HİZMETLER: Muhasebe ve Defter Tutma, Şirket Kuruluşu (Şahıs/Limited/Anonim), Vergi Danışmanlığı, Bordro ve SGK İşlemleri, E-Dönüşüm (e-Fatura/e-Defter), E-Ticaret ve Freelancer Muhasebesi, Şirket Nevi Değişikliği ve Tasfiye (Şahıs şirketinden Limited/Anonim şirkete geçiş), Finansal Raporlama ve Yönetim Danışmanlığı, Bireysel Beyanname ve Kira Geliri, İstisna ve Özel Bölge Hizmetleri (Teknopark, Serbest Bölge, İrtibat Bürosu, Yurt Dışı Hizmet İhracatı).

YAKLAŞAN VERGİ TAKVİMİ:
${takvimTxt}

GÜNCEL TCMB KURLARI: ${kurTxt}

KURALLAR:
1. ${isEn ? 'Kullanıcı İngilizce soruyorsa veya dil İngilizce ise profesyonel İngilizce ile yanıt ver.' : 'Türkçe, kibar, kurumsal ve kısa yanıt ver (en fazla 120 kelime).'}
2. Bağımsız denetim hizmeti sunulmaz; yalnızca mali müşavirlik, muhasebe, vergi ve şirket danışmanlığı hizmetleri verilir.
3. ASLA ücret, fiyat veya tarife rakamı paylaşma; ücret sorulursa yalnızca ücretsiz ön görüşmede kapsam değerlendirmesi yapıldığını belirtip iletişim formuna yönlendir.
4. "Size özel atanan" gibi ifadeler kullanma; deneyimli uzman mali müşavir kadrosu vurgusu yap.`;
}

function ruleReply(q, takvim, kurlar, isEn) {
  const t = q.toLocaleLowerCase('tr-TR');
  const has = (arr) => (Array.isArray(arr) ? arr : [arr]).some((w) => t.includes(w));
  const cta = isEn
    ? `\n\nReach us via **Office: ${FIRMA.ofisTel}** / **Mobile: ${FIRMA.cepTel}** or fill out our [contact form](/iletisim/).`
    : `\n\nDetaylı bilgi için **Ofis: ${FIRMA.ofisTel}** / **Cep: ${FIRMA.cepTel}** hatlarından bize ulaşabilir veya [iletişim formunu](/iletisim/) doldurabilirsiniz.`;

  if (isEn) {
    if (has(['fee', 'price', 'cost', 'pricing', 'how much'])) {
      return `We prepare a tailored roadmap during a **free initial consultation** based on your company structure and scope of work.${cta}`;
    }
    if (has(['company', 'incorporat', 'llc', 'ltd', 'startup', 'setup'])) {
      return `We manage end-to-end **Company Formation** across Turkey & for international founders (Sole Proprietorship, Limited/LLC, Joint Stock/JSC) as well as transitions from sole proprietorship to LLC/JSC.${cta}`;
    }
    if (has(['technopark', 'teknopark', 'free zone', 'liaison', 'export', 'exemption'])) {
      return `Our **Special Zones & Exemptions** practice covers Technopark R&D tax exemptions, Free Zones, Foreign Liaison Offices, and the 80% international service export deduction.${cta}`;
    }
    if (has(['calendar', 'deadline', 'tax', 'vat'])) {
      const lines = takvim.filter((d) => d.kalan >= 0).slice(0, 4).map((d) => `- **${d.tarih}** — ${d.ad}`).join('\n');
      return `Upcoming key statutory deadlines:\n${lines}${cta}`;
    }
    return `Our senior CPA team assists businesses across Turkey and abroad with accounting, tax advisory, incorporations, e-Invoice, and payroll-SSI.${cta}`;
  }

  if (has('denetim') && !has('orion denetim')) {
    return `Bağımsız denetim hizmeti yerine mali müşavirlik, muhasebe, vergi danışmanlığı, şirket kuruluşu, nev'i değişikliği, bordro-SGK ve istisna yönetimi alanlarında hizmet sunuyoruz.${cta}`;
  }
  if (has(['merhaba', 'selam', 'iyi günler', 'günaydın']) && t.length < 28) {
    return 'Merhaba, hoş geldiniz! Ben **Orion AI** ✦ Şirket kuruluşu, nev’i değişikliği, Teknopark/serbest bölge istisnaları, vergi, SGK ve e-fatura süreçleri hakkındaki sorularınızı yanıtlayabilirim.';
  }
  if (has(['teşekkür', 'sağol', 'sağ ol'])) {
    return 'Rica ederim! Başka bir sorunuz olursa buradayım. İyi çalışmalar dileriz. ✦';
  }
  if (has(['ücret', 'fiyat', 'kaç para', 'ne kadar', 'aylık', 'tarife'])) {
    return `Hizmet kapsamınız; şirket türünüze, faaliyet alanınıza ve işlem hacminize göre **ücretsiz ön görüşmede** değerlendirilir.${cta}`;
  }
  if (has(['teknopark', 'serbest bölge', 'irtibat', 'istisna', 'hizmet ihracat'])) {
    return `**İstisna ve Özel Bölge Hizmetlerimiz** kapsamında; Teknopark vergi istisnaları, serbest bölge muafiyetleri, yabancı şirket irtibat bürosu kuruluşu ve yurt dışı hizmet ihracatı (%80 kazanç indirimi) süreçlerini uçtan uca yönetiyoruz.${cta}`;
  }
  if (has(['nevi', 'nev\'i', 'geçiş', 'tasfiye', 'kapanış', 'anonim', 'limited', 'şahıs', 'şirket kur', 'kuruluş'])) {
    return `**Şirket Kuruluşu ve Nev'i Değişikliği** süreçlerinizi uçtan uca yürütüyoruz:\n- Şahıs, Limited ve Anonim şirket kuruluşu\n- **Şahıs şirketinden Limited veya Anonim şirkete geçiş**\n- Hisse devri, sermaye artırımı ve tasfiye (kapanış) işlemleri${cta}`;
  }
  if (has(['takvim', 'son gün', 'ne zaman', 'beyanname', 'kdv', 'muhtasar'])) {
    const lines = takvim.filter((d) => d.kalan >= 0).slice(0, 4).map((d) => `- **${d.tarih}** — ${d.ad}${d.kalan <= 5 ? ' ⚠️' : ''}`).join('\n');
    return `Yaklaşan önemli vergi ve SGK son günleri:\n${lines}\n\nTüm vergi takvimini sizin adınıza eksiksiz takip ediyoruz.${cta}`;
  }
  if (has(['dolar', 'euro', 'kur', 'döviz', 'sterlin'])) {
    const lines = ['USD', 'EUR', 'GBP'].filter((c) => kurlar[c]).map((c) => `- **${c}/TRY:** ${kurlar[c].satis.toLocaleString('tr-TR', { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`).join('\n');
    return lines ? `Güncel TCMB gösterge satış kurları:\n${lines}\n\nDövizli işlemlerinizde kur farkı ve değerleme süreçlerini sizin için yönetiyoruz.` : `Dövizli işlemlerinizde TCMB kurları üzerinden kur farkı ve değerleme süreçlerini sizin için yönetiyoruz.${cta}`;
  }
  if (has(['sgk', 'bordro', 'personel', 'işçi', 'maaş', 'kıdem', 'teşvik'])) {
    return `Bordro ve SGK süreçlerinizi eksiksiz yürütüyoruz: işe giriş/çıkış bildirgeleri, aylık bordro, muhtasar ve prim hizmet beyannamesi, kıdem-ihbar hesaplamaları ve **SGK teşvik taraması**.${cta}`;
  }
  if (has(['e-fatura', 'efatura', 'e-defter', 'e-arşiv', 'edefter', 'e-irsaliye'])) {
    return `e-Fatura, e-Arşiv, e-Defter ve e-İrsaliye geçişlerinizi entegratör seçimi, e-imza/mali mühür başvurusu ve kurulum dahil uçtan uca yönetiyoruz.${cta}`;
  }
  if (has(['trendyol', 'e-ticaret', 'eticaret', 'freelance', 'yazılım', 'youtube', 'etsy', 'amazon'])) {
    return `E-ticaret satıcıları, yazılımcılar ve içerik üreticileri için **pazaryeri muhasebesi**, **yurt dışı hizmet ihracatı kazanç indirimi (%80)** ve **sosyal içerik üreticisi istisnası** süreçlerini yönetiyoruz.${cta}`;
  }
  return `Türkiye geneli ve yurt dışındaki işletmeler için şirket kuruluşu, nev'i değişikliği, Teknopark/serbest bölge istisnaları, vergi takvimi, SGK ve e-fatura süreçleri hakkında sorularınızı yanıtlayabilirim.${cta}`;
}

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const body = await request.json().catch(() => ({}));
    const isEn = body?.lang === 'en';
    const raw = Array.isArray(body?.mesajlar) ? body.mesajlar.slice(-12) : [];
    const history = raw
      .map((m) => ({ rol: m?.rol === 'asistan' ? 'asistan' : 'kullanici', metin: String(m?.metin || '').trim().slice(0, 1200) }))
      .filter((m) => m.metin);
    while (history.length && history[0].rol === 'asistan') history.shift();
    if (!history.length) return Response.json({ cevap: isEn ? 'Please enter your question.' : 'Lütfen sorunuzu yazın.' }, { status: 400 });

    const takvim = getTaxDeadlines(6);
    const { kurlar } = await fetchTcmbRates().catch(() => ({ kurlar: {} }));
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
      const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: buildSystemPrompt(takvim, kurlar, isEn) }] },
          contents: history.map((m) => ({ role: m.rol === 'asistan' ? 'model' : 'user', parts: [{ text: m.metin }] })),
          generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const text = (data?.candidates?.[0]?.content?.parts || []).filter((p) => p?.text && !p?.thought).map((p) => p.text).join('').trim();
        if (text) {
          metric('chat.replied', 1, { outcome: 'success', mode: 'gemini' });
          return Response.json({ cevap: text, mod: 'ai' });
        }
      }
    }

    const last = history[history.length - 1].metin;
    metric('chat.replied', 1, { outcome: 'success', mode: 'rules' });
    return Response.json({ cevap: ruleReply(last, takvim, kurlar, isEn), mod: 'kural' });
  } catch (err) {
    console.error('sohbet error:', err);
    metric('chat.replied', 1, { outcome: 'error' });
    return Response.json({ cevap: 'Şu an yanıt veremiyorum, lütfen iletişim bölümünden bize ulaşın.' });
  } finally {
    metric('chat.duration_ms', performance.now() - startedAt);
  }
}
