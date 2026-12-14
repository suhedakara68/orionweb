let metric = () => {}; try { const mod = await import('@vercel/functions'); metric = mod.metric; } catch (e) {}

const WANT = {
  USD: 'ABD Doları',
  EUR: 'Euro',
  GBP: 'İngiliz Sterlini',
  CHF: 'İsviçre Frangı',
  JPY: 'Japon Yeni',
  SAR: 'Suudi Riyali',
  CNY: 'Çin Yuanı',
  RUB: 'Rus Rublesi',
};

const FIXED_HOLIDAYS = new Set(['01-01', '04-23', '05-01', '05-19', '07-15', '08-30', '10-29']);
const MONTHS_TR = ['', 'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const MONTHS_SHORT = ['', 'Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

function nextWorkday(d) {
  const cur = new Date(d.getTime());
  while (true) {
    const dow = cur.getDay();
    const md = `${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
    if (dow !== 0 && dow !== 6 && !FIXED_HOLIDAYS.has(md)) break;
    cur.setDate(cur.getDate() + 1);
  }
  return cur;
}

export function getTaxDeadlines(limit = 6) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const list = [];

  const add = (y, m, day, ad, aciklama) => {
    const raw = day === 'son' ? new Date(y, m, 0) : new Date(y, m - 1, day);
    const d = nextWorkday(raw);
    const diff = Math.round((d - today) / 86400000);
    if (diff >= 0) {
      list.push({
        ad,
        aciklama,
        gun: String(d.getDate()).padStart(2, '0'),
        ayKisa: MONTHS_SHORT[d.getMonth() + 1],
        iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
        tarih: `${d.getDate()} ${MONTHS_TR[d.getMonth() + 1]}`,
        kalan: diff,
        doldu: false,
      });
    }
  };

  for (let i = 0; i < 6; i++) {
    const ref = new Date(today.getFullYear(), today.getMonth() + i, 1);
    const y = ref.getFullYear();
    const m = ref.getMonth() + 1;
    const prevM = new Date(y, m - 2, 1).getMonth() + 1;
    const pm = MONTHS_TR[prevM];

    add(y, m, 26, 'Muhtasar ve Prim Hizmet', `${pm} dönemi muhtasar ve prim hizmet beyannamesi ile damga vergisi beyanı ve ödemesi.`);
    add(y, m, 28, 'KDV Beyannamesi', `${pm} dönemi katma değer vergisi beyannamesi ve ödemesi.`);
    add(y, m, 'son', 'SGK Prim Ödemesi', `${pm} ayına ait SGK primlerinin son ödeme günü.`);

    if (m === 1) add(y, 1, 31, 'MTV 1. Taksit', 'Motorlu taşıtlar vergisi birinci taksit ödemesi.');
    if (m === 3) add(y, 3, 31, 'Yıllık Gelir Vergisi', `${y - 1} yılı gelir vergisi beyannamesi ve 1. taksit ödemesi.`);
    if (m === 4) add(y, 4, 30, 'Kurumlar Vergisi', `${y - 1} yılı kurumlar vergisi beyannamesi ve ödemesi.`);
    if (m === 5) {
      add(y, 5, 17, 'Geçici Vergi (1. Dönem)', 'Ocak-Mart dönemi geçici vergi beyannamesi ve ödemesi.');
      add(y, 5, 31, 'Emlak Vergisi 1. Taksit', 'Emlak vergisi birinci taksit ödemesi.');
    }
    if (m === 7) {
      add(y, 7, 31, 'Gelir Vergisi 2. Taksit', 'Yıllık gelir vergisi ikinci taksit ödemesi.');
      add(y, 7, 31, 'MTV 2. Taksit', 'Motorlu taşıtlar vergisi ikinci taksit ödemesi.');
    }
    if (m === 8) add(y, 8, 17, 'Geçici Vergi (2. Dönem)', 'Nisan-Haziran dönemi geçici vergi beyannamesi ve ödemesi.');
    if (m === 11) {
      add(y, 11, 17, 'Geçici Vergi (3. Dönem)', 'Temmuz-Eylül dönemi geçici vergi beyannamesi ve ödemesi.');
      add(y, 11, 30, 'Emlak Vergisi 2. Taksit', 'Emlak vergisi ikinci taksit ödemesi.');
    }
  }

  add(2026, 12, 29, 'Tecil ve Taksitlendirme', 'Vergi ve SGK borçları tecil ve taksitlendirme son günü.');

  list.sort((a, b) => a.kalan - b.kalan);
  return list.slice(0, limit);
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export async function fetchTcmbRates() {
  const res = await fetch('https://www.tcmb.gov.tr/kurlar/today.xml', {
    signal: AbortSignal.timeout(5500),
  });
  if (!res.ok) return { tarih: '', kurlar: {} };
  const xml = await res.text();
  const tarih = (xml.match(/Date=["']([^"']+)["']/) || [])[1] || '';
  const kurlar = {};
  const blocks = xml.match(/<Currency\b[\s\S]*?<\/Currency>/gi) || [];
  for (const b of blocks) {
    const code = (b.match(/CurrencyCode=["']([A-Z]+)["']/) || [])[1];
    if (!code || !WANT[code]) continue;
    const unit = Math.max(1, Number((b.match(/<Unit>(\d+)<\/Unit>/) || [])[1] || 1));
    const alis = Number((b.match(/<ForexBuying>([\d.]+)<\/ForexBuying>/) || [])[1] || 0) / unit;
    const satis = Number((b.match(/<ForexSelling>([\d.]+)<\/ForexSelling>/) || [])[1] || 0) / unit;
    if (satis > 0) {
      kurlar[code] = { ad: WANT[code], alis, satis };
    }
  }
  return { tarih, kurlar };
}

export function buildSeritHtml(tarih, kurlar, takvim) {
  let items = '';
  for (const [code, r] of Object.entries(kurlar)) {
    const val = r.satis.toLocaleString('tr-TR', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
    items += `<span class="orion-kur orion-kur--sabit"><b>${esc(code)}/TRY</b><span class="orion-kur__deger">${esc(val)}</span><span class="orion-kur__fark">• TCMB</span></span>`;
  }
  for (const d of takvim) {
    if (d.kalan < 0) continue;
    const kalanTxt = d.kalan === 0 ? 'BUGÜN' : `${d.kalan} gün`;
    items += `<a href="/mali-gundem/" class="orion-kur orion-kur--takvim"><b>${esc(d.ad)}</b><span class="orion-kur__deger">${esc(d.tarih)}</span><span class="orion-kur__fark">${esc(kalanTxt)}</span></a>`;
  }
  if (!items) return '';
  const etiketTxt = tarih ? `TCMB ${esc(tarih)}` : 'VERGİ TAKVİMİ';
  return `<div class="orion-serit" role="region" aria-label="Güncel döviz kurları ve vergi takvimi"><a href="/mali-gundem/" class="orion-serit__etiket"><i class="orion-nabiz"></i>${etiketTxt}</a><div class="orion-serit__akis"><div class="orion-serit__ic">${items}<span class="orion-serit__kopya" aria-hidden="true">${items}</span></div></div></div>`;
}

export async function GET() {
  const startedAt = performance.now();
  try {
    const { tarih, kurlar } = await fetchTcmbRates().catch(() => ({ tarih: '', kurlar: {} }));
    const takvim = getTaxDeadlines(3);
    const seritHtml = buildSeritHtml(tarih, kurlar, takvim);

    metric('rates.fetched', Object.keys(kurlar).length, { outcome: 'success' });
    return Response.json(
      { tarih, kurlar, takvim, seritHtml },
      { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' } }
    );
  } catch (err) {
    console.error('kurlar error:', err);
    metric('rates.fetched', 0, { outcome: 'error' });
    const takvim = getTaxDeadlines(3);
    return Response.json({ tarih: '', kurlar: {}, takvim, seritHtml: buildSeritHtml('', {}, takvim) });
  } finally {
    metric('rates.duration_ms', performance.now() - startedAt);
  }
}
