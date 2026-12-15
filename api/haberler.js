let metric = () => {}; try { const mod = await import('@vercel/functions'); metric = mod.metric; } catch (e) {}

export const SOURCES = [
  { url: 'https://www.aa.com.tr/tr/rss/default?cat=ekonomi', name: 'Anadolu Ajansı' },
  { url: 'https://www.ntv.com.tr/ekonomi.rss', name: 'NTV Ekonomi' },
  { url: 'https://www.trthaber.com/ekonomi_articles.rss', name: 'TRT Haber' },
  { url: 'https://www.ekonomim.com/rss', name: 'Ekonomim' },
  {
    url: 'https://news.google.com/rss/search?q=vergi+OR+SGK+OR+%22mali+m%C3%BC%C5%9Favir%22+OR+e-fatura+OR+beyanname+when:7d&hl=tr&gl=TR&ceid=TR:tr',
    name: 'Mali Gündem',
  },
  {
    url: 'https://news.google.com/rss/search?q=ekonomi+OR+enflasyon+OR+%22gelir+vergisi%22+OR+%22kurumlar+vergisi%22+OR+%22asgari+%C3%BCcret%22+when:2d&hl=tr&gl=TR&ceid=TR:tr',
    name: 'Mali Gündem',
  },
];

const BLACKLIST = [
  'futbol', 'süper lig', 'şampiyonlar ligi', 'galatasaray', 'fenerbahçe',
  'beşiktaş', 'trabzonspor', 'maç sonucu', 'magazin', 'astroloji', 'burç yorum',
  'cinayet', 'hava durumu', 'meteoroloji', 'fragman', 'survivor', 'ünlü oyuncu',
];

const CATEGORIES = {
  Vergi: [
    'vergi', 'kdv', 'ötv', 'mtv', 'gib', 'gelir idaresi', 'beyanname', 'stopaj',
    'harç', 'matrah', 'tevkifat', 'mükellef', 'vergi dairesi', 'kira beyan',
    'yapılandırma', 'torba yasa', 'tebliğ', 'değer artış',
  ],
  SGK: [
    'sgk', 'sosyal güvenlik', 'emekli', 'emeklilik', 'asgari ücret', 'prim',
    'bağ-kur', 'bağkur', 'kıdem tazminatı', 'ihbar tazminatı', 'işsizlik',
    'işçi', 'işveren', 'istihdam', 'bordro', 'işkur', 'çalışma bakanlığı',
    'kısa çalışma', 'rapor parası',
  ],
  Muhasebe: [
    'muhasebe', 'mali müşavir', 'smmm', 'türmob', 'e-fatura', 'efatura',
    'e-arşiv', 'e-defter', 'edefter', 'e-irsaliye', 'e-smm', 'fatura',
    'bilanço', 'defter beyan', 'mersis', 'ticaret sicil', 'şirket kuruluş',
    'limited şirket', 'anonim şirket', 'şahıs şirketi', 'kobi', 'kosgeb',
    'teşvik', 'hibe', 'e-dönüşüm', 'enflasyon düzeltmesi', 'utts',
  ],
  Piyasa: [
    'dolar', 'euro', 'sterlin', 'döviz', 'kur ', 'kuru ', 'kurlar', 'borsa',
    'bist', 'hisse', 'altın', 'gram altın', 'ons ', 'faiz', 'merkez bankası',
    'tcmb', 'ppk', 'politika faizi', 'tahvil', 'mevduat', 'kripto', 'bitcoin',
    'brent', 'petrol', 'piyasa',
  ],
  Ekonomi: [
    'ekonomi', 'enflasyon', 'tüfe', 'üfe', 'tüik', 'büyüme', 'gsyh', 'ihracat',
    'ithalat', 'dış ticaret', 'cari açık', 'cari denge', 'bütçe', 'hazine',
    'maliye', 'kredi', 'bankacılık', 'bddk', 'konut satış', 'kira artış',
    'ticaret bakanlığı', 'sanayi', 'üretim', 'yatırım', 'finans', 'maaş',
  ],
};

function decodeEntities(str = '') {
  const s = str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
  return s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function classifyNews(title, desc) {
  const tTitle = title.toLocaleLowerCase('tr-TR');
  const tFull = `${title} ${desc}`.toLocaleLowerCase('tr-TR');
  for (const bad of BLACKLIST) {
    if (tFull.includes(bad)) return '';
  }
  for (const [cat, words] of Object.entries(CATEGORIES)) {
    if (words.some((w) => tTitle.includes(w))) return cat;
  }
  for (const [cat, words] of Object.entries(CATEGORIES)) {
    if (words.some((w) => tFull.includes(w))) return cat;
  }
  return '';
}

function timeAgo(tsSec) {
  if (!tsSec) return '';
  const diff = Math.floor(Date.now() / 1000) - tsSec;
  if (diff < 60) return 'şimdi';
  if (diff < 3600) return `${Math.floor(diff / 60)} dk önce`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} sa önce`;
  return new Date(tsSec * 1000).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
}

function parseRss(xml, defaultSource) {
  const items = [];
  const blocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const block of blocks.slice(0, 25)) {
    const rawTitle = (block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
    let title = decodeEntities(rawTitle);
    if (!title) continue;

    let source = defaultSource;
    if (defaultSource === 'Mali Gündem') {
      const m = title.match(/^(.+?)\s+-\s+([^-]{2,35})$/);
      if (m) {
        title = m[1].trim();
        source = m[2].trim();
      }
    }

    const linkRaw =
      (block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] ||
      (block.match(/<guid[^>]*>(https?:\/\/[\s\S]*?)<\/guid>/i) || [])[1] ||
      '';
    const link = decodeEntities(linkRaw);
    if (!link.startsWith('http')) continue;

    const descRaw = (block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) || [])[1] || '';
    let ozet = decodeEntities(descRaw).split(' ').slice(0, 22).join(' ');
    if (ozet.length > 25 && ozet.toLocaleLowerCase('tr-TR').startsWith(title.slice(0, 22).toLocaleLowerCase('tr-TR'))) {
      ozet = '';
    } else if (ozet) {
      ozet += '…';
    }

    const etiket = classifyNews(title, ozet);
    if (!etiket) continue;

    const pubRaw =
      (block.match(/<(?:pubDate|dc:date|published)[^>]*>([\s\S]*?)<\/(?:pubDate|dc:date|published)>/i) || [])[1] || '';
    const parsedMs = Date.parse(decodeEntities(pubRaw));
    const zaman = Number.isFinite(parsedMs) ? Math.floor(parsedMs / 1000) : Math.floor(Date.now() / 1000);

    let gorsel =
      (block.match(/<enclosure[^>]+url=["']([^"']+\.(?:jpe?g|png|webp)[^"']*)["']/i) || [])[1] ||
      (block.match(/<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["']/i) || [])[1] ||
      (block.match(/<img[^>]+src=["']([^"']+)["']/i) || [])[1] ||
      '';
    if (gorsel.includes('googleusercontent.com')) gorsel = '';
    if (!gorsel) gorsel = pickCoverImage(etiket, title, items.length);

    items.push({
      baslik: title,
      link,
      zaman,
      kaynak: source,
      gorsel,
      ozet,
      etiket,
      once: timeAgo(zaman),
    });
  }
  return items;
}

const COVER_POOL = {
  Vergi: [
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80',
  ],
  SGK: [
    'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80',
  ],
  Muhasebe: [
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
  ],
  Ekonomi: [
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=900&q=80',
  ],
  Piyasa: [
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=900&q=80',
  ],
};

function pickCoverImage(etiket, title, idx = 0) {
  const pool = COVER_POOL[etiket] || COVER_POOL.Ekonomi;
  let hash = idx;
  for (let i = 0; i < title.length; i += 1) hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
  return pool[hash % pool.length];
}


export const FALLBACK_NEWS = [
  {
    baslik: 'Katma Değer Vergisi Genel Uygulama Tebliğinde Güncelleme',
    link: 'https://www.gib.gov.tr/',
    zaman: Math.floor(Date.now() / 1000) - 3600 * 3,
    kaynak: 'Gelir İdaresi Başkanlığı',
    gorsel: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
    ozet: 'KDV iade süreçleri, tevkifat uygulamaları ve beyan esaslarına yönelik güncel mevzuat düzenlemeleri yayımlandı.',
    etiket: 'Vergi',
    once: 'Güncel',
  },
  {
    baslik: 'SGK Prim Teşvikleri ve İstihdam Desteklerinde Yeni Dönem Esasları',
    link: 'https://www.sgk.gov.tr/',
    zaman: Math.floor(Date.now() / 1000) - 3600 * 6,
    kaynak: 'SGK Mevzuat',
    gorsel: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=900&q=80',
    ozet: 'İşverenlerin yararlanabileceği 5 puanlık prim indirimi ve genç-kadın istihdamı teşvik şartları güncellendi.',
    etiket: 'SGK',
    once: 'Güncel',
  },
  {
    baslik: 'e-Defter Berat Yükleme ve e-Fatura Geçiş Takvimi Hatırlatması',
    link: 'https://ebelge.gib.gov.tr/',
    zaman: Math.floor(Date.now() / 1000) - 3600 * 10,
    kaynak: 'GİB e-Belge',
    gorsel: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
    ozet: 'Elektronik defter ve belge uygulamalarına geçiş hadleri ile aylık berat yükleme sürelerine ilişkin usul ve esaslar.',
    etiket: 'Muhasebe',
    once: 'Güncel',
  },
  {
    baslik: 'Teknopark ve Yurt Dışı Hizmet İhracatı Kazanç İstisnası Uygulamaları',
    link: 'https://www.gib.gov.tr/',
    zaman: Math.floor(Date.now() / 1000) - 3600 * 14,
    kaynak: 'Resmî Mevzuat',
    gorsel: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
    ozet: 'Yazılım, tasarım ve Ar-Ge faaliyetlerinden elde edilen yurt dışı kazançlarda uygulanan vergi indirimi koşulları.',
    etiket: 'Vergi',
    once: 'Güncel',
  },
  {
    baslik: 'TCMB Döviz Kurları ve Finansal Piyasa Değerlendirmesi',
    link: 'https://www.tcmb.gov.tr/',
    zaman: Math.floor(Date.now() / 1000) - 3600 * 18,
    kaynak: 'TCMB Verileri',
    gorsel: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80',
    ozet: 'Merkez Bankası günlük gösterge niteliğindeki döviz kurları ve şirket bilançolarında kur değerleme esasları.',
    etiket: 'Piyasa',
    once: 'Güncel',
  },
  {
    baslik: 'Enflasyon Düzeltmesi ve Geçici Vergi Dönemi Bilanço Esasları',
    link: 'https://www.turmob.org.tr/',
    zaman: Math.floor(Date.now() / 1000) - 3600 * 24,
    kaynak: 'Mali Mevzuat',
    gorsel: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=900&q=80',
    ozet: 'Parasal olmayan kıymetlerin düzeltilmesi ve mali tablolara etkilerinin vergisel planlama açısından incelenmesi.',
    etiket: 'Ekonomi',
    once: 'Güncel',
  },
];

export async function fetchFilteredNews(limit = 30) {
  const results = await Promise.allSettled(
    SOURCES.map(async (s) => {
      const res = await fetch(s.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; OrionMaliBot/1.0)' },
        signal: AbortSignal.timeout(6500),
      });
      if (!res.ok) return [];
      const xml = await res.text();
      return parseRss(xml, s.name);
    })
  );
  const merged = [];
  for (const r of results) {
    if (r.status === 'fulfilled') merged.push(...r.value);
  }
  merged.sort((a, b) => b.zaman - a.zaman);
  const seen = new Set();
  const deduped = [];
  for (const item of merged) {
    const key = item.baslik.toLocaleLowerCase('tr-TR');
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
    if (deduped.length >= limit) break;
  }
  if (deduped.length < Math.min(limit, 12)) {
    for (const fb of FALLBACK_NEWS) {
      const key = fb.baslik.toLocaleLowerCase('tr-TR');
      if (seen.has(key)) continue;
      seen.add(key);
      deduped.push(fb);
      if (deduped.length >= limit) break;
    }
  }
  return deduped;
}

export async function GET(request) {
  const startedAt = performance.now();
  try {
    const url = new URL(request.url);
    const limit = Math.min(48, Math.max(1, Number(url.searchParams.get('adet')) || 24));
    const deduped = await fetchFilteredNews(limit);

    metric('news.fetched', deduped.length, { outcome: 'success' });
    return Response.json(deduped, {
      headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1800' },
    });
  } catch (err) {
    console.error('haberler error:', err);
    metric('news.fetched', 0, { outcome: 'error' });
    return Response.json([], { status: 200 });
  } finally {
    metric('news.duration_ms', performance.now() - startedAt);
  }
}
