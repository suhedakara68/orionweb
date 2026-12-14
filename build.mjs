import fs from 'node:fs';
import path from 'node:path';
import { fetchFilteredNews } from './api/haberler.js';
import { fetchTcmbRates, getTaxDeadlines, buildSeritHtml } from './api/kurlar.js';

const PROD = 'https://orion-malimusavirlik.vercel.app';
const FIRMA = {
  ad: 'Orion Denetim Mali Müşavirlik',
  kisa: 'Orion Denetim Mali Müşavirlik',
  slogan: 'Rakamlarınız güvende, işiniz büyümede.',
  ofisTel: '+90 216 450 40 40',
  ofisTelHref: 'tel:+902164504040',
  cepTel: '0553 315 28 11',
  cepTelHref: 'tel:+905533152811',
  whatsappNum: '905533152811',
  whatsappHref: 'https://api.whatsapp.com/send/?phone=905533152811&type=phone_number&app_absent=0',
  telefon: '0553 315 28 11',
  telHref: 'tel:+905533152811',
  adres: 'Küçükbakkalköy Mah., Tevfik Fikret Cad., Orhan Apt. No: 40/9, Ataşehir, İstanbul',
  eposta: 'info@oriondenetim.com.tr',
  konum: 'Türkiye Geneli ve Yurt Dışı',
  sehir: 'Orion Denetim',
  bolge: 'Türkiye geneli ve yurt dışı',
  saatler: 'Pzt-Cum 09:00-18:00, Cmt 10:00-14:00',
  instagram: '@orionmalimusavirlik',
  instagramUrl: 'https://www.instagram.com/orionmalimusavirlik/',
  kurulus: 2006,
};
const YIL = new Date().getFullYear();
const TECRUBE = Math.max(10, YIL - FIRMA.kurulus);

const ICONS = {
  defter: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M8 7h8M8 11h6"/>',
  bina: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 10h.01M15 10h.01"/>',
  kalkan: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  insan: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 3.1a4 4 0 0 1 0 7.8M22 21v-1a6 6 0 0 0-4-5.6"/>',
  dijital: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 9l2 2-2 2M12 13h4"/>',
  sepet: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6"/>',
  yildiz: '<path d="m12 2 3 6.5 7 .9-5.1 4.8 1.3 7L12 17.8 5.8 21.2l1.3-7L2 9.4l7-.9L12 2Z"/>',
  anahtar: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  grafik: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/><path d="M16 7h4v4"/>',
  ev: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z"/>',
  telefon: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>',
  whatsapp: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/>',
  instagram: '<rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.05" fill="currentColor" stroke="none"/>',
};
const icon = (n) => `<svg class="orion-ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.yildiz}</svg>`;

const SERVICES = [
  {
    slug: 'muhasebe-hizmetleri', foto: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80', ad: 'Muhasebe ve Defter Tutma', ikon: 'defter',
    kisa: 'Bilanço, işletme ve serbest meslek defterleriniz eksiksiz, zamanında ve mevzuata tam uyumlu tutulur.',
    giris: 'Muhasebe, bir işletmenin hafızasıdır. Orion olarak defterlerinizi yalnızca kayıt altına almıyor; her ay size işinizin gerçek fotoğrafını sunuyoruz. Şahıs şirketinden anonim şirkete kadar tüm işletme türlerinde, dijital altyapımız ve deneyimli kadromuzla muhasebenizi güvenle yönetiyoruz.',
    maddeler: ['Bilanço esasına göre çift taraflı kayıt', 'İşletme hesabı ve serbest meslek kazanç defteri', 'Aylık mizan, gelir tablosu ve bilanço raporları', 'Banka, kasa, cari hesap mutabakatları', 'Sabit kıymet ve amortisman takibi', 'Stok ve maliyet muhasebesi'],
    sss: [
      ['Hizmet kapsamı ve süreçler nasıl belirlenir?', 'İşletme türü (şahıs, limited, anonim), defter tipi, işlem hacmi ve sektörel gereksinimlerinize göre kapsam belirlenir ve yazılı sözleşme ile güvence altına alınır.'],
      ['Evraklarımı nasıl iletmeliyim?', 'Evraklarınızı dijital olarak (e-posta, WhatsApp, bulut klasörü) veya fiziki olarak iletebilirsiniz. E-fatura kullanan işletmelerde faturalarınız sistemden otomatik alınır.'],
    ],
  },
  {
    slug: 'sirket-kurulusu', foto: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=80', ad: 'Şirket Kuruluşu', ikon: 'bina',
    kisa: 'Şahıs, limited ve anonim şirket kuruluşunu tek günde, tüm resmi işlemleriyle birlikte tamamlıyoruz.',
    giris: 'Doğru şirket türünü seçmek, ilk günden itibaren ödeyeceğiniz vergiyi doğrudan etkiler. Şahıs şirketi mi, limited mi, anonim mi? Faaliyetinize, ortaklık yapınıza ve büyüme hedeflerinize göre en avantajlı yapıyı birlikte belirliyor, kuruluşun tüm adımlarını sizin yerinize yönetiyoruz.',
    maddeler: ['Şirket türü ve vergi avantajı analizi', 'MERSİS kaydı, ana sözleşme ve ticaret sicil işlemleri', 'Vergi dairesi açılış ve yoklama süreci', 'Genç girişimci istisnası ve teşvik başvuruları', 'Banka hesabı, e-imza ve e-tebligat kurulumu', 'Yabancı ortaklı şirket kuruluşu'],
    sss: [
      ['Şahıs şirketi mi, limited şirket mi kurmalıyım?', 'Yıllık kazancınız ve büyüme planınız belirleyicidir. Düşük ve orta kazançta şahıs şirketi maliyet avantajı sağlarken, kazanç arttıkça kurumlar vergisi oranı nedeniyle limited şirket daha avantajlı hâle gelir.'],
      ['Şirket kuruluşu ne kadar sürer?', 'Şahıs şirketleri genellikle 1-2 iş gününde, limited ve anonim şirketler ise 2-5 iş gününde kurulur.'],
      ['Genç girişimci istisnasından kimler yararlanabilir?', '29 yaşını doldurmamış ve ilk kez gelir vergisi mükellefiyeti tesis ettiren kişiler, 3 yıl boyunca gelir vergisi istisnasından ve 1 yıl Bağ-Kur prim desteğinden yararlanabilir.'],
    ],
  },
  {
    slug: 'vergi-danismanligi', foto: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=1200&q=80', ad: 'Vergi Danışmanlığı', ikon: 'kalkan',
    kisa: 'Vergi yükünüzü yasal sınırlar içinde optimize ediyor, beyannamelerinizi hatasız ve zamanında veriyoruz.',
    giris: 'Vergi mevzuatı neredeyse her ay değişiyor. Orion olarak değişiklikleri sizin yerinize takip ediyor, yasal istisna ve indirimlerden en üst düzeyde yararlanmanızı sağlıyoruz. Amacımız; cezasız, sürprizsiz ve planlı bir vergi yönetimi.',
    maddeler: ['KDV, muhtasar ve prim hizmet beyannameleri', 'Geçici vergi, gelir ve kurumlar vergisi beyannameleri', 'KDV iadesi süreç yönetimi', 'Yasal vergi planlaması ve teşvik analizi', 'Vergi dairesi yazışmaları ve izahat süreçleri', 'Uzlaşma ve pişmanlık başvuruları'],
    sss: [
      ['KDV beyannamesi ne zaman verilir?', 'Aylık KDV beyannamesi, ilgili dönemi izleyen ayın 28. günü akşamına kadar verilir ve aynı gün ödenir.'],
      ['Vergi borcumu yapılandırabilir miyim?', 'Vergi dairesine taksitlendirme başvurusu yapılabilir; ayrıca yürürlüğe giren yapılandırma kanunlarından yararlanılabilir.'],
    ],
  },
  {
    slug: 'bordro-sgk-hizmetleri', foto: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80', ad: 'Bordro ve SGK İşlemleri', ikon: 'insan',
    kisa: 'Personel giriş-çıkışından aylık bordroya, SGK teşviklerinden kıdem hesabına kadar tüm İK süreçleri.',
    giris: 'Personel süreçlerindeki küçük bir hata, büyük idari para cezalarına yol açabilir. Bordro ve SGK işlemlerinizi uzman ekibimizle eksiksiz yönetiyor, yararlanabileceğiniz tüm SGK teşviklerini düzenli olarak tarıyoruz.',
    maddeler: ['Aylık ücret bordrosu ve puantaj', 'SGK işe giriş / işten çıkış bildirgeleri', 'Muhtasar ve prim hizmet beyannamesi', 'SGK teşvik analizi ve uygulaması', 'Kıdem ve ihbar tazminatı hesaplamaları', 'İşyeri tescil ve SGK yazışmaları'],
    sss: [['Hangi SGK teşviklerinden yararlanabilirim?', '5510 sayılı Kanun 5 puanlık indirim, genç/kadın istihdamı teşvikleri, engelli istihdamı ve İŞKUR destekleri gibi birçok seçenek personel yapınıza göre analiz edilir.']],
  },
  {
    slug: 'e-donusum-e-fatura-e-defter', foto: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80', ad: 'E-Dönüşüm (e-Fatura, e-Defter)', ikon: 'dijital',
    kisa: 'e-Fatura, e-Arşiv, e-Defter ve e-İrsaliye geçişinizi sorunsuz yönetiyor, sistemlerinizi entegre ediyoruz.',
    giris: 'Dijital vergi dünyasına geçiş artık bir zorunluluk. Ciro sınırını aşan veya sektörü gereği zorunlu tutulan işletmelerin e-dönüşüm süreçlerini planlıyor, doğru entegratör seçiminden personel eğitimine kadar uçtan uca yönetiyoruz.',
    maddeler: ['e-Fatura ve e-Arşiv geçişi', 'e-Defter oluşturma ve berat yükleme', 'e-İrsaliye ve e-SMM kurulumu', 'Muhasebe ve ön muhasebe entegrasyonu', 'Zorunluluk takibi ve süre yönetimi', 'Personel ve kullanıcı eğitimi'],
    sss: [['E-faturaya geçmek zorunda mıyım?', 'Belirli ciro sınırlarını aşan mükellefler, belirli sektörler ve e-ticaret yapanlar için e-fatura zorunludur. Durumunuzu birlikte kontrol ediyoruz.']],
  },
  {
    slug: 'e-ticaret-ve-freelancer-muhasebesi', foto: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80', ad: 'E-Ticaret ve Freelancer Muhasebesi', ikon: 'sepet',
    kisa: 'Trendyol, Amazon, Etsy satıcıları, yazılımcılar ve içerik üreticileri için özel muhasebe çözümleri.',
    giris: 'Pazaryeri satıcıları, yurt dışına hizmet veren yazılımcılar, YouTuber ve içerik üreticileri için vergi kuralları farklıdır. Hizmet ihracatı istisnası, e-ihracat avantajları ve sosyal içerik üreticisi istisnası gibi fırsatları sizin için değerlendiriyoruz.',
    maddeler: ['Pazaryeri (Trendyol, Hepsiburada, Amazon) muhasebesi', 'Mikro ihracat ve e-ihracat süreçleri', 'Yurt dışı hizmet ihracatı kazanç indirimi', 'Sosyal içerik üreticisi ve uygulama geliştirici istisnası', 'Döviz bazlı gelir ve kur farkı yönetimi', 'Yurt dışı platform gelirlerinin kayda alınması'],
    sss: [['Yurt dışına yazılım hizmeti veriyorum, vergi avantajım var mı?', 'Evet. Yurt dışındaki müşterilere sunulan ve Türkiye dışında yararlanılan yazılım/tasarım hizmetlerinde şartlar sağlanırsa önemli kazanç indirimi avantajları bulunur.']],
  },
  {
    slug: 'sirket-degisiklik-ve-tasfiye-islemleri', foto: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80', ad: 'Şirket Nevi Değişikliği ve Tasfiye (Kapanış)', ikon: 'anahtar',
    kisa: "Şahıs şirketinden limited veya anonim şirkete geçiş, nev'i değişikliği, hisse devri ve tasfiye (kapanış) işlemleri.",
    giris: 'İşletmeniz büyüdükçe şirket yapınız da değişmeli. Şahıs şirketinden limited şirkete veya anonim şirkete geçiş, ortaklık değişiklikleri, sermaye artırımı ve tasfiye süreçlerini uçtan uca yönetiyoruz.',
    maddeler: ['Şahıs şirketinden limited şirkete geçiş', 'Şahıs şirketinden anonim şirkete geçiş', 'Limited şirketten anonim şirkete dönüşüm', 'Hisse devri ve ortaklık değişiklikleri', 'Sermaye artırımı ve azaltımı', 'Adres, unvan ve faaliyet konusu değişiklikleri', 'Tasfiye ve şirket kapanış işlemleri'],
    sss: [['Şirket kapatma ne kadar sürer?', 'Şahıs şirketleri birkaç gün içinde kapatılabilir. Limited ve anonim şirketlerde ise tasfiye süreci ilan süreleri nedeniyle birkaç ay sürer.']],
  },
  {
    slug: 'finansal-raporlama-ve-yonetim-danismanligi', foto: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80', ad: 'Finansal Raporlama ve Yönetim Danışmanlığı', ikon: 'grafik',
    kisa: 'Bütçe, nakit akışı ve kârlılık raporlarıyla doğru kararları veriye dayanarak alın.',
    giris: 'Muhasebe verileriniz, doğru okunduğunda en değerli yönetim aracınızdır. Aylık yönetim raporları, bütçe-gerçekleşme karşılaştırmaları ve nakit akış projeksiyonları ile işletmenizi bir adım önden yönetmenizi sağlıyoruz.',
    maddeler: ['Aylık yönetim raporları ve gösterge panelleri', 'Bütçe hazırlama ve bütçe-gerçekleşme analizi', 'Nakit akış projeksiyonu', 'Ürün / hizmet bazlı kârlılık analizi', 'Yatırım fizibilite raporlaması', 'Vergi planlaması ve maliyet optimizasyonu'],
    sss: [['Küçük işletmeler için de yönetim raporlaması gerekli mi?', 'Kesinlikle. Küçük işletmelerde nakit akışını erken görmek hayati önemdedir.']],
  },
  {
    slug: 'bireysel-beyanname-kira-geliri', foto: 'https://images.unsplash.com/photo-1586486855514-8c633cc6fd38?auto=format&fit=crop&w=1200&q=80', ad: 'Bireysel Beyanname ve Kira Geliri', ikon: 'ev',
    kisa: 'Kira geliri, menkul sermaye iradı ve yıllık gelir vergisi beyannamelerinizi sizin için hazırlıyoruz.',
    giris: 'Kira geliri, hisse senedi kazançları, değer artış kazançları… Bireysel yükümlülüklerinizi zamanında yerine getirmeniz için beyannamelerinizi hazırlıyor, yasal indirimleri eksiksiz uyguluyoruz.',
    maddeler: ['Konut ve işyeri kira geliri beyannamesi', 'Götürü ve gerçek gider yöntemi karşılaştırması', 'Değer artış kazancı (gayrimenkul satışı) beyanı', 'Menkul ve gayrimenkul sermaye iratları', 'Hazır beyan sistemi desteği', 'Vergi borcu ve ödeme planı danışmanlığı'],
    sss: [['Kira geliri beyannamesi ne zaman verilir?', 'Yıllık gelir vergisi beyannamesi her yıl Mart ayı sonuna kadar verilir; Mart ve Temmuz aylarında iki eşit taksitte ödenir.']],
  },
  {
    slug: 'istisna-ve-ozel-bolge-hizmetleri', foto: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80', ad: 'İstisna ve Özel Bölge Hizmetleri', ikon: 'kalkan',
    kisa: 'Teknopark, serbest bölge, irtibat bürosu ve yurt dışı hizmet ihracatı alanlarında uzman mali müşavirlik.',
    giris: 'Teknoloji Geliştirme Bölgeleri (Teknopark), serbest bölgeler, yabancı şirket irtibat büroları ve yurt dışı hizmet ihracatı yapan işletmeler özel vergi rejimlerine tabidir. Bu alanlardaki istisna ve muafiyetlerden tam olarak yararlanmanız için mevzuata hâkim ekibimizle yanınızdayız.',
    maddeler: ['Teknopark şirketleri vergi istisna ve teşvik yönetimi', 'Serbest bölge gelir ve kurumlar vergisi istisnası', 'Yabancı şirket irtibat bürosu kuruluşu ve yönetimi', 'Yurt dışı hizmet ihracatı kazanç indirimi', 'KDV tam istisna ve iade süreçleri', 'Uluslararası çifte vergilendirmeyi önleme anlaşmaları'],
    sss: [['Teknopark şirketlerinin vergi avantajları nelerdir?', 'Teknoloji Geliştirme Bölgelerinde faaliyet gösteren şirketler; yazılım, Ar-Ge ve tasarım faaliyetlerinden elde ettikleri kazançlar üzerinden gelir ve kurumlar vergisi istisnasından yararlanabilir.']],
  },
];

const GLOBAL_FAQ = [
  ['Mali müşavir ne iş yapar?', 'Mali müşavir; işletmelerin muhasebe kayıtlarını tutar, vergi beyannamelerini hazırlayıp verir, bordro ve SGK işlemlerini yürütür, şirket kuruluşu ve değişiklik işlemlerini gerçekleştirir ve işletmelere vergi ile finans konularında danışmanlık sağlar.'],
  ['Beyannamelerim zamanında verilecek mi?', 'Evet. Orion Denetim Mali Müşavirlik olarak tüm beyanname takvimlerini yakından takip ediyor, beyannamelerinizi yasal süreler içinde hatasız hazırlayıp veriyoruz. Yaklaşan son günleri tarafınıza da önceden bildiriyoruz.'],
  ['Türkiye dışından da hizmet alabiliyor muyuz?', 'Evet. Dijital altyapımız sayesinde Türkiye geneli ve yurt dışından müşterilerimize tamamen online olarak hizmet veriyoruz. Evraklarınızı dijital ortamda güvenle iletebilirsiniz.'],
];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const [{ tarih, kurlar }, initialNews] = await Promise.all([
  fetchTcmbRates().catch(() => ({ tarih: '', kurlar: {} })),
  fetchFilteredNews(30).catch(() => []),
]);
const takvim10 = getTaxDeadlines(10);
const seritHtml = buildSeritHtml(tarih, kurlar, takvim10.filter(d => !d.doldu && d.kalan >= 0).slice(0, 4));

function renderServices(adet = 10, haric = '') {
  let out = '<div class="orion-hizmetler alignwide">';
  let i = 0;
  for (const s of SERVICES) {
    if (s.slug === haric || i >= adet) continue;
    out += `<a class="orion-hizmet orion-reveal orion-isik" style="--i:${i}" href="/hizmetler/${s.slug}/"><span class="orion-hizmet__no">${String(i + 1).padStart(2, '0')}</span>${icon(s.ikon)}<h3>${esc(s.ad)}</h3><p>${esc(s.kisa)}</p><span class="orion-hizmet__ok">Detaylı incele <b aria-hidden="true">→</b></span></a>`;
    i++;
  }
  return out + '</div>';
}

function renderNews(adet = 7, duzen = 'manset') {
  const tabs = ['Tümü', 'Vergi', 'SGK', 'Muhasebe', 'Ekonomi', 'Piyasa']
    .map((f, i) => `<button type="button" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-filtre="${i === 0 ? '*' : f}">${f}</button>`)
    .join('');
  const cards = initialNews
    .map((n, i) => {
      const img = n.gorsel
        ? `<img src="${esc(n.gorsel)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
        : `<span class="orion-haber__yer" aria-hidden="true">${esc((n.kaynak || '•').charAt(0))}</span>`;
      return `<article class="orion-haber orion-reveal${i >= adet ? ' is-gizli' : ''}" style="--i:${i}" data-etiket="${esc(n.etiket)}"><a href="${esc(n.link)}" target="_blank" rel="noopener nofollow"><figure>${img}<span class="orion-haber__etiket">${esc(n.etiket)}</span></figure><div class="orion-haber__govde"><h3>${esc(n.baslik)}</h3><p>${esc(n.ozet)}</p><footer><span>${esc(n.kaynak)}</span><time>${esc(n.once)}</time></footer></div></a></article>`;
    })
    .join('');
  return `<div class="orion-haberler orion-haberler--${duzen}" data-adet="${adet}"><div class="orion-haberler__filtre" role="tablist" aria-label="Mali gündem kategorileri">${tabs}</div><div class="orion-haberler__izgara">${cards}</div><p class="orion-haber-bos orion-haber-bos--filtre" hidden>Bu kategoride şu an güncel başlık bulunmuyor.</p></div>`;
}

function renderCalendar(adet = 6) {
  const aktifListe = takvim10.filter((d) => !d.doldu && d.kalan >= 0).slice(0, adet);
  const rows = aktifListe
    .map((d, i) => {
      const isUrgent = d.kalan <= 5;
      const ogeClass = isUrgent ? ' orion-takvim__oge--acil' : '';
      const kalanTxt = d.kalan === 0 ? 'Bugün Son Gün' : `${d.kalan} gün kaldı`;
      return `<article class="orion-takvim__oge${ogeClass} orion-reveal" style="--i:${i}"><time datetime="${d.iso}"><b>${d.gun}</b><span>${esc(d.ayKisa)}</span></time><div class="orion-takvim__detay"><div class="orion-takvim__baslik-satir"><h3>${esc(d.ad)}</h3><span class="orion-takvim__kalan${d.kalan === 0 ? ' orion-takvim__kalan--bugun' : ''}"><i></i>${esc(kalanTxt)}</span></div><p>${esc(d.aciklama)}</p><button type="button" class="orion-takvim-hatirlat orion-takvim-hatirlat--yan" data-ics-iso="${d.iso}" data-ics-ad="${esc(d.ad)}" data-ics-aciklama="${esc(d.aciklama)}" title="Telefon veya bilgisayar takvimine 1 gün önce bildirimli ekle"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="12" y1="14" x2="12" y2="18"/><line x1="10" y1="16" x2="14" y2="16"/></svg><span>Hatırlatıcı Ekle</span></button></div></article>`;
    })
    .join('');
  return `<div class="orion-takvim" data-adet="${adet}"><div class="orion-takvim__liste">${rows}</div><p class="orion-not">Hafta sonu ve sabit resmî tatillere denk gelen günler otomatik kaydırılır. Dini bayramlar ve süre uzatımları için GİB duyurularını sizin yerinize takip ediyoruz.</p></div>`;
}


const EKIP_SLAYTLAR = [
  { src: '/assets/img/ekip/02.jpg', w: 683, h: 956, sinif: 'orion-slayt--yonetim', ust: 'Kurucu & Yönetim Kadrosu', baslik: 'Arslan UZUN', alt: 'Arslan UZUN — Orion Denetim Mali Müşavirlik' },
  { src: '/assets/img/ekip/10.jpg', w: 683, h: 956, sinif: 'orion-slayt--yonetim', ust: 'Kurucu & Yönetim Kadrosu', baslik: 'Yasemin UZUN', alt: 'Yasemin UZUN — Orion Denetim Mali Müşavirlik' },
  { src: '/assets/img/ekip/08.jpg', w: 697, h: 976, sinif: 'orion-slayt--yonetim', ust: 'Yönetim Kadrosu', baslik: 'Serdar ÇELEBİ', alt: 'Serdar ÇELEBİ — Orion Denetim Mali Müşavirlik' },
  { src: '/assets/img/ekip/04.jpg', w: 640, h: 896, sinif: '', ust: 'Uzman Mali Kadromuz', baslik: 'Ümran ÇELEBİ', alt: 'Ümran ÇELEBİ — Orion Denetim Mali Müşavirlik' },
  { src: '/assets/img/ekip/06.jpg', w: 610, h: 854, sinif: '', ust: 'Uzman Mali Kadromuz', baslik: 'Ayla UZUN ÇELİK', alt: 'Ayla UZUN ÇELİK — Orion Denetim Mali Müşavirlik' },
  { src: '/assets/img/ekip/03.jpg', w: 610, h: 854, sinif: '', ust: 'Uzman Mali Kadromuz', baslik: 'Aslı YILMAZ', alt: 'Aslı YILMAZ — Orion Denetim Mali Müşavirlik' },
  { src: '/assets/img/ekip/07.jpg', w: 683, h: 956, sinif: '', ust: 'Uzman Mali Kadromuz', baslik: 'Özgür YILMAZ', alt: 'Özgür YILMAZ — Orion Denetim Mali Müşavirlik' },
  { src: '/assets/img/ekip/05.jpg', w: 600, h: 840, sinif: '', ust: 'Uzman Mali Kadromuz', baslik: 'Şuheda KARA', alt: 'Şuheda KARA — Orion Denetim Mali Müşavirlik' },
  { src: '/assets/img/ekip/13.jpg', w: 948, h: 659, sinif: 'orion-slayt--genis', ust: 'Ataşehir Merkez Ofis', baslik: 'Stratejik Mali Danışmanlık & Yönetim', alt: 'Orion Denetim Mali Müşavirlik — Ataşehir Merkez Ofis Yönetim Masası' },
  { src: '/assets/img/ekip/12.jpg', w: 948, h: 659, sinif: 'orion-slayt--genis', ust: 'Ataşehir Merkez Ofis', baslik: 'Dijital Muhasebe & Mevzuat Uyumu', alt: 'Orion Denetim Mali Müşavirlik — Dijital Muhasebe ve Mevzuat Takibi' },
];

const ekipSlaytHtml = EKIP_SLAYTLAR.map((k, idx) => {
  const sira = String(idx + 1).padStart(2, '0');
  return `<figure class="orion-slayt${k.sinif ? ' ' + k.sinif : ''}" data-lb-idx="${idx + 1}" tabindex="0" role="button" aria-label="${esc(k.alt)} — Büyütmek için tıklayın">
    <div class="orion-slayt__medya">
      <img src="${k.src}" width="${k.w}" height="${k.h}" alt="${esc(k.alt)}" loading="eager" decoding="async">
      <span class="orion-slayt__buyut" aria-hidden="true">⤢</span>
    </div>
    <figcaption class="orion-slayt__bilgi">
      <small><span class="orion-slayt__sira">${sira}</span>${esc(k.ust)}</small>
      <b>${esc(k.baslik)}</b>
    </figcaption>
  </figure>`;
}).join('');

const ekipNoktalarHtml = EKIP_SLAYTLAR.map((_, idx) =>
  `<button type="button" class="orion-slider__nokta${idx === 0 ? ' is-aktif' : ''}" data-slayt-hedef="${idx}" aria-label="${idx + 1}. görsele git"></button>`
).join('');

function renderEkipVitrin({ id = 'ekibimiz', altBaslikGoster = true } = {}) {
  const baslikSol = altBaslikGoster
    ? `<div>
          <p class="orion-ust-baslik">Yönetim &amp; Uzman Kadromuz</p>
          <h2>Güveninizin Arkasındaki <em class="orion-altin-metin">Güçlü Kadromuz.</em></h2>
          <p class="orion-ekip-vitrin__aciklama">Yirmi yılı aşkın mesleki birikim, samimi iletişim ve sıfır hata disipliniyle yanınızda olan ekibimiz.</p>
        </div>`
    : `<div>
          <p class="orion-ust-baslik">Yönetim, Ekip &amp; Ofisimiz</p>
          <h3 class="orion-ekip-vitrin__altbaslik">Ataşehir merkez ofisimiz ve uzman mali müşavir kadromuz</h3>
        </div>`;

  return `<div class="orion-ekip-vitrin${altBaslikGoster ? '' : ' orion-ekip-vitrin--gomulu'} orion-reveal" id="${id}" aria-label="Yönetim ve Uzman Kadromuz">
      <div class="alignwide orion-ekip-vitrin__ust">
        ${baslikSol}
        <div class="orion-slider__kontroller">
          <span class="orion-slider__sayac" id="orion-ekip-sayac" aria-live="polite"><b>01</b> / ${String(EKIP_SLAYTLAR.length).padStart(2, '0')}</span>
          <div class="orion-slider__oklar">
            <button type="button" class="orion-slider__ok" id="orion-ekip-geri" aria-label="Önceki fotoğraf">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <button type="button" class="orion-slider__ok" id="orion-ekip-ileri" aria-label="Sonraki fotoğraf">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>
        </div>
      </div>

      <div class="orion-slider" id="orion-ekip-slider">
        <div class="orion-slider__ray" id="orion-ekip-ray" tabindex="0" role="region" aria-label="Kaydırmalı ekip ve ofis fotoğrafları">
          ${ekipSlaytHtml}
        </div>
        <div class="alignwide orion-slider__alt">
          <div class="orion-slider__cubuk" aria-hidden="true"><span id="orion-ekip-ilerleme"></span></div>
          <div class="orion-slider__noktalar" role="tablist" aria-label="Fotoğraf seçimi">${ekipNoktalarHtml}</div>
          <span class="orion-slider__ipucu">Kaydırarak inceleyin · Büyütmek için fotoğrafa tıklayın</span>
        </div>
      </div>
    </div>`;
}

const ekipLightboxHtml = `<div class="orion-lb" id="orion-ekip-lb" role="dialog" aria-modal="true" aria-label="Fotoğraf Önizleme" hidden>
  <div class="orion-lb__perde" data-lb-kapat></div>
  <button type="button" class="orion-lb__kapat" data-lb-kapat aria-label="Kapat">×</button>
  <button type="button" class="orion-lb__ok orion-lb__ok--sol" id="orion-lb-geri" aria-label="Önceki fotoğraf">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
  </button>
  <figure class="orion-lb__icerik">
    <img id="orion-lb-img" src="" alt="">
    <figcaption class="orion-lb__altyazi">
      <div>
        <small id="orion-lb-ust"></small>
        <strong id="orion-lb-baslik"></strong>
      </div>
      <span id="orion-lb-sayac"></span>
    </figcaption>
  </figure>
  <button type="button" class="orion-lb__ok orion-lb__ok--sag" id="orion-lb-ileri" aria-label="Sonraki fotoğraf">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
  </button>
</div>`;

const galeriSection = `<section id="hakkimizda" class="orion-bolum orion-anasayfa-hakkimizda">
  <div class="alignwide orion-bolum-ust orion-hakkimizda-ust">
    <div class="orion-hakkimizda-ust__sol">
      <p class="orion-ust-baslik orion-reveal">Biz Kimiz? · Hakkımızda</p>
      <h2 class="orion-reveal">Rakamların Ötesinde, <em class="orion-altin-metin">Güvene Dayalı Bir Ortaklık.</em></h2>
      <p class="orion-hakkimizda-ust__ozet orion-reveal"><strong>2006 yılından bu yana</strong>, işletmelerin yalnızca muhasebe kayıtlarını tutan bir büro değil; her adımda yanlarında olan, samimi, ulaşılabilir ve sarsılmaz bir yol arkadaşı olduk. Açık ve şeffaf iletişim anlayışımızla Türkiye'nin dört bir yanındaki ve yurt dışındaki mükelleflerimize aynı titizlik ve yakınlıkla hizmet veriyoruz.</p>
    </div>
    <div class="orion-hakkimizda-ust__sag orion-reveal">
      <a href="/hakkimizda/" class="wp-block-button__link">Hakkımızda Sayfası →</a>
    </div>
  </div>
  <div class="alignwide orion-degerler-izgara orion-degerler-izgara--anasayfa orion-reveal">
    <div class="orion-deger-kart">
      <span class="orion-deger-kart__no">01</span>
      <h3>Şeffaf &amp; Dürüst İletişim</h3>
      <p>Mevzuatın karmaşasında kaybolmanıza izin vermeyiz; her durumu anlaşılır, açık ve dürüstçe aktarırız.</p>
    </div>
    <div class="orion-deger-kart">
      <span class="orion-deger-kart__no">02</span>
      <h3>2006'dan Beri Sarsılmaz Güven</h3>
      <p>Yirmi yılı aşkın deneyimle vergi risklerinizi minimize eder, mevzuata tam uyum güvencesi sunarız.</p>
    </div>
    <div class="orion-deger-kart">
      <span class="orion-deger-kart__no">03</span>
      <h3>Türkiye Geneli &amp; Yurt Dışı</h3>
      <p>Teknopark, serbest bölge ve yurt dışı hizmet ihracatı dahil ulusal ve uluslararası vizyon.</p>
    </div>
  </div>
  ${renderEkipVitrin({ id: 'anasayfa-ekibimiz', altBaslikGoster: false })}
  ${ekipLightboxHtml}
</section>`;

const ctaSection = `<div class="orion-bolum orion-bolum--dar orion-cta-bolum"><div class="alignwide orion-cta orion-cta--minimal orion-reveal"><p class="has-text-align-center orion-ust-baslik">İlk Görüşme Ücretsiz</p><h2 class="has-text-align-center">İşletmenizin mali süreçlerini <em class="orion-altin-metin">güvenle yönetin.</em></h2><p class="has-text-align-center">15 dakikalık bir ön görüşmede mevcut durumunuzu değerlendirelim, yasal vergi avantajlarınızı ve kurumsal çözüm önerilerimizi paylaşalım.</p><div class="wp-block-buttons is-center"><div class="wp-block-button"><a class="wp-block-button__link" href="${FIRMA.ofisTelHref}">Ofis: ${esc(FIRMA.ofisTel)}</a></div><div class="wp-block-button is-style-orion-cerceve"><a class="wp-block-button__link" href="${FIRMA.cepTelHref}">Cep: ${esc(FIRMA.cepTel)}</a></div><div class="wp-block-button is-style-orion-cerceve"><a class="wp-block-button__link" href="/iletisim/">Online Teklif Alın →</a></div></div></div></div>`;

function renderBantTakvim() {
  const aktifler = takvim10.filter((d) => !d.doldu && d.kalan >= 0);
  const liste = (aktifler.length >= 4 ? aktifler : takvim10).slice(0, 4);
  const items = liste.map((d, i) => {
    const isExpired = d.doldu || d.kalan < 0;
    const isUrgent = !isExpired && d.kalan <= 5;
    const durumCls = isExpired ? 'orion-takvim-kart--doldu' : (isUrgent ? 'orion-takvim-kart--acil' : '');
    const durumEtiket = isExpired ? 'Süresi Doldu' : (d.kalan === 0 ? 'Bugün Son Gün' : `${d.kalan} gün kaldı`);
    return `<article class="orion-takvim-kart ${durumCls} orion-reveal" style="--i:${i}">
      <div class="orion-takvim-kart__ust">
        <div class="orion-takvim-kart__tarih">
          <b>${d.gun}</b>
          <span>${esc(d.ayKisa)}</span>
        </div>
        <span class="orion-takvim-kart__rozet"><i></i>${esc(durumEtiket)}</span>
      </div>
      <div class="orion-takvim-kart__govde">
        <h4 class="${isExpired ? 'orion-cizili' : ''}">${esc(d.ad)}</h4>
        <p>${esc(d.tarih)} · Resmi Son Gün</p>
        <button type="button" class="orion-takvim-hatirlat" data-ics-iso="${d.iso}" data-ics-ad="${esc(d.ad)}" data-ics-aciklama="${esc(d.aciklama)}" title="Telefon veya bilgisayar takvimine 1 gün önce bildirimli ekle">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="12" y1="14" x2="12" y2="18"/><line x1="10" y1="16" x2="14" y2="16"/></svg>
          <span>Hatırlatıcı Ekle</span>
        </button>
      </div>
    </article>`;
  }).join('');

  return `<section class="orion-takvim-modern-bolum alignwide" aria-label="Güncel Vergi ve SGK Takvimi">
    <div class="orion-takvim-modern">
      <div class="orion-takvim-modern__ust">
        <div class="orion-takvim-modern__baslik">
          <span class="orion-takvim-modern__etiket"><i class="orion-nabiz"></i> RESMÎ VERGİ &amp; SGK TAKVİMİ</span>
          <h3>Yaklaşan Yasal Beyan ve Ödeme Günleri</h3>
        </div>
        <a href="/mali-gundem/" class="orion-takvim-modern__link">Tüm Takvimi İncele <span aria-hidden="true">→</span></a>
      </div>
      <div class="orion-takvim-modern__izgara">${items}</div>
    </div>
  </section>`;
}

const rakamlarSection = renderBantTakvim();

const nedenSection = `<div class="orion-bolum orion-bolum--acik"><div class="wp-block-columns alignwide orion-neden"><div class="wp-block-column orion-neden__sol" style="flex-basis:38%"><p class="orion-ust-baslik orion-reveal">Kurumsal İlkelerimiz</p><h2 class="orion-reveal">Mali Süreçlerinizde <em class="orion-altin-metin">Stratejik Güven ve Disiplin.</em></h2><p class="orion-reveal">Orion Denetim Mali Müşavirlik, karmaşık vergi ve ticaret mevzuatında işletmenize net, güvenilir ve yasal çözümler üretir. Klasik muhasebe anlayışını; üst düzey profesyonellik, dijital altyapı ve mevzuata tam uyum güvencesiyle ileriye taşıyoruz.</p><div class="wp-block-buttons orion-reveal" style="margin-top:1.8rem;"><div class="wp-block-button is-style-orion-cerceve"><a class="wp-block-button__link" href="/hakkimizda/">Biz Kimiz? Bizi Yakından Tanıyın →</a></div></div></div><div class="wp-block-column" style="flex-basis:60%"><div class="orion-ozellikler orion-ozellikler--minimal"><div class="orion-ozellik orion-reveal" style="--i:0"><span class="orion-ozellik__no">01</span><h3>Uzman Müşavir Desteği</h3><p>Çağrı merkezi değil; doğrudan yetkili mali müşavirinizle birebir profesyonel iletişim.</p></div><div class="orion-ozellik orion-reveal" style="--i:1"><span class="orion-ozellik__no">02</span><h3>Dijital ve Hızlı</h3><p>Evrak trafiği yok. Her şey online; raporlarınız her an cebinizde.</p></div><div class="orion-ozellik orion-reveal" style="--i:2"><span class="orion-ozellik__no">03</span><h3>Proaktif Mevzuat Takibi</h3><p>Değişiklikleri siz sormadan size bildiriyor, etkisini önceden hesaplıyoruz.</p></div><div class="orion-ozellik orion-reveal" style="--i:3"><span class="orion-ozellik__no">04</span><h3>Yasal Vergi Optimizasyonu</h3><p>İstisna, indirim ve teşviklerden en üst düzeyde, tamamen yasal biçimde yararlanın.</p></div><div class="orion-ozellik orion-reveal" style="--i:4"><span class="orion-ozellik__no">05</span><h3>Gizlilik ve Güvenlik</h3><p>Verileriniz KVKK uyumlu, şifreli altyapıda; meslek sırrı güvencesiyle korunur.</p></div><div class="orion-ozellik orion-reveal" style="--i:5"><span class="orion-ozellik__no">06</span><h3>Şeffaf ve Sözleşmeli Süreç</h3><p>Şeffaf, sözleşmeye dayalı ve zamanında teslimat esasına dayalı kurumsal hizmet.</p></div></div></div></div></div>`;

const formOpts = '<option value="">Hizmet seçin (isteğe bağlı)</option>' + SERVICES.map((s) => `<option>${esc(s.ad)}</option>`).join('');
const contactForm = `<form class="orion-form" novalidate><div class="orion-form__satir"><label><span>Ad Soyad *</span><input name="ad" required autocomplete="name"></label><label><span>Telefon *</span><input name="telefon" type="tel" required autocomplete="tel" inputmode="tel"></label></div><div class="orion-form__satir"><label><span>E-posta</span><input name="eposta" type="email" autocomplete="email"></label><label><span>Hizmet</span><select name="hizmet">${formOpts}</select></label></div><label><span>Mesajınız</span><textarea name="mesaj" rows="4" placeholder="Kısaca işletmenizden ve ihtiyacınızdan bahsedin…"></textarea></label><label class="orion-form__gizli" aria-hidden="true">Web<input name="web" tabindex="-1" autocomplete="off"></label><label class="orion-form__onay"><input type="checkbox" name="kvkk" value="1" required> <span>Kişisel verilerimin talebime dönüş yapılması amacıyla işlenmesini kabul ediyorum (KVKK).</span></label><button type="submit" class="orion-btn orion-btn--altin">Ücretsiz Ön Görüşme Talep Et <span aria-hidden="true">→</span></button><p class="orion-form__durum" role="status" aria-live="polite"></p></form>`;

const iletisimSection = `<div id="iletisim" class="orion-bolum orion-bolum--panel"><div class="wp-block-columns alignwide orion-iletisim"><div class="wp-block-column" style="flex-basis:45%"><p class="orion-ust-baslik orion-reveal">İletişim</p><h2 class="orion-reveal">Rakamlarınızı konuşalım, <em class="orion-altin-metin">geleceğinizi planlayalım.</em></h2><p class="orion-reveal">Formu doldurun, uzman mali müşavirimiz en geç 1 iş günü içinde sizi arasın. Acil durumlar için doğrudan telefon hattımızdan ulaşabilirsiniz.</p><div class="orion-bilgi"><dl>
  <div><dt>Ofis Telefonu</dt><dd><a href="${FIRMA.ofisTelHref}">${esc(FIRMA.ofisTel)}</a></dd></div>
  <div><dt>Cep Telefonu</dt><dd><a href="${FIRMA.cepTelHref}">${esc(FIRMA.cepTel)}</a></dd></div>
  <div><dt>Adres</dt><dd>${esc(FIRMA.adres)}</dd></div>
  <div><dt>E-posta</dt><dd><a href="mailto:${FIRMA.eposta}">${esc(FIRMA.eposta)}</a></dd></div>
  <div><dt>Instagram</dt><dd><a href="${FIRMA.instagramUrl}" target="_blank" rel="noopener noreferrer">${esc(FIRMA.instagram)} ↗</a></dd></div>
  <div><dt>Hizmet Alanı</dt><dd>${esc(FIRMA.bolge)}</dd></div>
  <div><dt>Çalışma Saatleri</dt><dd>${esc(FIRMA.saatler)}</dd></div>
</dl></div><div class="orion-harita-kart orion-reveal">
  <div class="orion-harita-kart__ust">
    <span class="orion-harita-kart__etiket">Küçükbakkalköy, Ataşehir · Ofis Konumu</span>
    <span class="orion-harita-kart__konum-badge">İstanbul</span>
  </div>
  <div class="orion-harita-kart__govde">
    <iframe title="Orion Denetim Mali Müşavirlik Ataşehir Ofis Haritası" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=K%C3%BC%C3%A7%C3%BCkbakkalk%C3%B6y%20Mah.,%20Tevfik%20Fikret%20Cad.,%20No:40,%20Ata%C5%9Fehir,%20%C4%B0stanbul&amp;t=&amp;z=16&amp;ie=UTF8&amp;iwloc=&amp;output=embed"></iframe>
  </div>
  <div class="orion-harita-kart__aksiyonlar">
    <a href="https://www.google.com/maps/dir/?api=1&amp;destination=K%C3%BC%C3%A7%C3%BCkbakkalk%C3%B6y+Mah.,+Tevfik+Fikret+Cad.,+Orhan+Apt.+No:+40/9,+Ata%C5%9Fehir,+%C4%B0stanbul" target="_blank" rel="noopener noreferrer" class="orion-harita-btn orion-harita-btn--ana">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
      <span>Google Maps Yol Tarifi</span>
    </a>
    <a href="https://maps.apple.com/?daddr=K%C3%BC%C3%A7%C3%BCkbakkalk%C3%B6y+Mah.,+Tevfik+Fikret+Cad.,+No:+40,+Ata%C5%9Fehir,+%C4%B0stanbul&amp;dirflg=d" target="_blank" rel="noopener noreferrer" class="orion-harita-btn">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
      <span>Apple Maps Yol Tarifi</span>
    </a>
  </div>
</div>
</div><div class="wp-block-column" style="flex-basis:55%"><div class="orion-form-kart orion-reveal"><h3>Ücretsiz ön görüşme talebi</h3>${contactForm}</div></div></div></div>`;


const referanslarSection = `<div class="orion-bolum">
  <div class="alignwide orion-bolum-ust">
    <div>
      <p class="orion-ust-baslik orion-reveal">Sektörel Referanslarımız &amp; Vakalar</p>
      <h2 class="orion-reveal">Farklı sektörlerde <em class="orion-altin-metin">kanıtlanmış çözüm deneyimi.</em></h2>
    </div>
    <p class="orion-bolum-ust__metin orion-reveal">Türkiye genelinde ve yurt dışında hizmet verdiğimiz işletmeler için kurduğumuz yasal, şeffaf ve sürdürülebilir mali yapılar.</p>
  </div>
  <div class="alignwide orion-referanslar">
    <article class="orion-ref-kart orion-reveal" style="--i:0">
      <span class="orion-ref-kart__etiket">Teknopark &amp; Yazılım</span>
      <h3>Yurt Dışı Hizmet İhracatı ve Ar-Ge Vergi Yapılanması</h3>
      <p>Teknoloji geliştirme bölgesinde faaliyet gösteren ve yurt dışına SaaS yazılım ihraç eden teknoloji şirketinin kurumlar vergisi, KDV istisnası ve SGK Ar-Ge destek süreçlerinin uçtan uca kurulması.</p>
      <footer><strong>Müşteri Profili:</strong> B2B Yazılım A.Ş. · <span>Teknopark</span></footer>
    </article>
    <article class="orion-ref-kart orion-reveal" style="--i:1">
      <span class="orion-ref-kart__etiket">Nev'i Değişikliği</span>
      <h3>Şahıs İşletmesinden Limited ve Anonim Şirkete Geçiş</h3>
      <p>Yüksek büyüme ivmesi yakalayan e-ticaret ve danışmanlık işletmelerinin vergisel yükünü optimize etmek üzere bilanço ve sermaye devriyle kesintisiz Limited ve Anonim şirkete dönüştürülmesi.</p>
      <footer><strong>Müşteri Profili:</strong> E-İhracat &amp; Ticaret · <span>Türkiye Geneli</span></footer>
    </article>
    <article class="orion-ref-kart orion-reveal" style="--i:2">
      <span class="orion-ref-kart__etiket">Özel Bölge &amp; Global</span>
      <h3>Serbest Bölge ve Yabancı İrtibat Bürosu Yönetimi</h3>
      <p>Yurt dışı merkezli ticaret ve mühendislik firmalarının Türkiye'deki irtibat bürosu kuruluş izinleri, yıllık faaliyet bildirimleri ile serbest bölge tam istisna defter ve bordro yönetimi.</p>
      <footer><strong>Müşteri Profili:</strong> Uluslararası Grup · <span>Yurt Dışı / TR</span></footer>
    </article>
  </div>
  <div class="alignwide orion-hesap-cagri orion-reveal">
    <div>
      <span class="orion-ust-baslik">İnteraktif Mali Araçlar</span>
      <h3>KDV, Şirket Türü ve Kira Gelirinizi Hemen Hesaplayın</h3>
      <p>Güncel oranlarla ön bilgi edinin; KDV dahil/hariç ayrıştırma ve vergisel yapı simülasyonunu anında görün.</p>
    </div>
    <div class="wp-block-buttons"><div class="wp-block-button"><a class="wp-block-button__link" href="/hesaplama-araclari/">Hesaplama Araçlarını Aç →</a></div></div>
  </div>
</div>`;

const sssSection = `<div id="anasayfa-sss" class="orion-bolum"><div class="orion-dar"><p class="has-text-align-center orion-ust-baslik orion-reveal">Sıkça Sorulan Sorular</p><h2 class="has-text-align-center orion-reveal">Aklınızdaki <em class="orion-altin-metin">soruların yanıtları</em></h2><div class="orion-sss">${GLOBAL_FAQ.map(([q, a]) => `<details class="wp-block-details orion-reveal"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div><div class="orion-mobil-tumu-kutu"><a href="/sikca-sorulan-sorular/" class="orion-mobil-tumu-btn"><span>Tüm Soruları Gör</span><span aria-hidden="true">→</span></a></div></div></div>`;

const sektorSatir = ['E-Ticaret', 'Yazılım & Bilişim', 'İnşaat', 'Sağlık & Klinikler', 'Restoran & Kafe', 'Lojistik', 'Gayrimenkul', 'Serbest Meslek', 'Tekstil', 'Danışmanlık', 'Turizm', 'Eğitim', 'Üretim', 'İthalat & İhracat', 'Teknopark & Ar-Ge', 'Serbest Bölge'].map((s) => `<span>${esc(s)}</span><i>·</i>`).join('');

const kurumSeritSection = `<div class="orion-kurum-serit" aria-label="Resmî Kurum ve Dijital Entegrasyonlar">
  <div class="alignwide orion-kurum-serit__ic">
    <span class="orion-kurum-serit__etiket">Resmî Mevzuat &amp; Dijital Entegrasyon</span>
    <ul class="orion-kurum-serit__liste">
      <li><b>TÜRMOB</b><small>Meslek Birliği</small></li>
      <li><b>İSMMMO</b><small>İstanbul Odası</small></li>
      <li><b>GİB</b><small>e-Fatura &amp; e-Defter</small></li>
      <li><b>SGK</b><small>Bordro &amp; Teşvik</small></li>
      <li><b>MERSİS</b><small>Şirket Kuruluşu</small></li>
      <li><b>KOSGEB</b><small>Destek &amp; Ar-Ge</small></li>
    </ul>
  </div>
</div>`;

const hizliSimulatorSection = `<section id="hizli-simulator" class="orion-bolum orion-bolum--dar orion-sim-bolum">
  <div class="alignwide orion-sim-kart orion-reveal" id="orion-home-sim">
    <div class="orion-sim-kart__ust">
      <div>
        <p class="orion-ust-baslik">İnteraktif Ön Analiz</p>
        <h2>Hızlı Vergi &amp; <em class="orion-altin-metin">Şirket Türü Simülatörü</em></h2>
        <p class="orion-sim-kart__ozet">Aylık tahmini net kârınızı kaydırın; <strong>Şahıs Şirketi</strong> ile <strong>Limited / A.Ş.</strong> arasındaki yıllık tahmini vergi farkını anında görün.</p>
      </div>
      <div class="orion-sim-ori" id="home-sim-ori">
        <div class="orion-sim-ori__avatar">
          <img id="home-sim-ori-img" src="/assets/img/ori-dusunen.png" width="66" height="69" alt="ORI Vergi Simülatörü Rehberi" decoding="async">
        </div>
        <div class="orion-sim-ori__metin">
          <b id="home-sim-ori-baslik">ORI · Analiz Hazır</b>
          <span id="home-sim-ori-not">Sürgüyü kaydırın, en avantajlı şirket yapısını birlikte görelim.</span>
        </div>
      </div>
    </div>

    <div class="orion-sim-kart__govde">
      <div class="orion-sim-kontrol">
        <div class="orion-sim-kontrol__bas">
          <label for="home-sim-kar">Aylık Tahmini Net Kârınız</label>
          <div class="orion-sim-kontrol__deger">
            <strong id="home-sim-aylik">150.000 ₺</strong>
            <small id="home-sim-yillik">Yıllık: 1.800.000 ₺</small>
          </div>
        </div>
        <input type="range" id="home-sim-kar" class="orion-sim-surgu" min="50000" max="1000000" step="10000" value="150000" aria-label="Aylık tahmini net kâr">
        <div class="orion-sim-olcek" aria-hidden="true">
          <span>50 bin ₺</span>
          <span>250 bin ₺</span>
          <span>500 bin ₺</span>
          <span>750 bin ₺</span>
          <span>1 milyon ₺</span>
        </div>
      </div>

      <div class="orion-sim-sonuclar">
        <div class="orion-sim-kutu" id="home-sim-kutu-sahis">
          <div class="orion-sim-kutu__ust">
            <span>Şahıs Şirketi</span>
            <small>Artan Oranlı (%15–%40)</small>
          </div>
          <b id="home-sim-sahis">-</b>
          <div class="orion-sim-bar"><i id="home-sim-bar-sahis"></i></div>
        </div>

        <div class="orion-sim-kutu" id="home-sim-kutu-ltd">
          <div class="orion-sim-kutu__ust">
            <span>Limited / A.Ş.</span>
            <small>Sabit %25 Kurumlar</small>
          </div>
          <b id="home-sim-ltd">-</b>
          <div class="orion-sim-bar"><i id="home-sim-bar-ltd"></i></div>
        </div>

        <div class="orion-sim-kutu orion-sim-kutu--fark">
          <div class="orion-sim-kutu__ust">
            <span>Ön Değerlendirme</span>
            <small>Yıllık Tahmini Avantaj</small>
          </div>
          <b id="home-sim-yorum">-</b>
          <div class="orion-sim-aksiyonlar">
            <a href="#iletisim" class="orion-sim-btn-ana">Ücretsiz Ön Görüşme →</a>
            <a href="/hesaplama-araclari/" class="orion-sim-btn-yan">KDV &amp; Kira Hesapla ↗</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`;

const nextTax = takvim10[0];
const homeMain = `
<div class="orion-hero orion-hero--minimal">
  <div class="orion-hero__isik orion-hero__isik--minimal" aria-hidden="true"></div>
  <div class="wp-block-columns alignwide are-vertically-aligned-center orion-hero__kolonlar">
    <div class="wp-block-column orion-hero__sol" style="flex-basis:42%">
      <p class="orion-ust-baslik orion-reveal">Mali Müşavirlik &amp; Stratejik Danışmanlık</p>
      <h1 class="orion-hero__baslik orion-reveal">Mali Müşavirlikte <em class="orion-altin-metin">Kurumsal Standart.</em></h1>
      <p class="orion-hero__metin orion-reveal has-orta-font-size">Muhasebe, şirket kuruluşu, vergi danışmanlığı, bordro-SGK ve e-dönüşüm süreçlerinizi tek çatı altında, tamamen dijital ve zamanında yönetiyoruz. Siz işinizi büyütün; rakamlarınız <strong>Orion</strong> güvencesinde.</p>
      <div class="wp-block-buttons orion-reveal">
        <div class="wp-block-button"><a class="wp-block-button__link" href="#iletisim">Ücretsiz Ön Görüşme →</a></div>
        <div class="wp-block-button is-style-orion-cerceve"><a class="wp-block-button__link" href="#hizmetler">Hizmetlerimiz</a></div>
      </div>
      <ul class="orion-guven orion-guven--minimal orion-reveal">
        <li>Mevzuata tam uyum</li>
        <li>Dijital süreç</li>
        <li>Aynı gün dönüş</li>
      </ul>
    </div>
    <div class="wp-block-column orion-hero__sag" style="flex-basis:58%">
      <div class="orion-hero-minimal orion-reveal">
        <div class="orion-hero-minimal__arka" aria-hidden="true">
          <div class="orion-hero-minimal__orion"><span>O</span><span>R</span><span>I</span><span>O</span><span>N</span></div>
        </div>
        <figure class="orion-hero-minimal__eser">
          <div class="orion-hero-minimal__gorsel" data-lb-idx="0" tabindex="0" role="button" aria-label="Orion Denetim Mali Müşavirlik Ekibi — Tam ekran görüntüle">
            <img src="/assets/img/ekip/01-ekip.jpg" width="1024" height="565" alt="Orion Denetim Mali Müşavirlik Ekibi" loading="eager" fetchpriority="high" decoding="async">
            <small class="orion-gizli" hidden>Orion Denetim Mali Müşavirlik</small>
            <strong class="orion-gizli" hidden>Ataşehir Merkez Ofis &amp; Uzman Kadromuz</strong>
          </div>
          <figcaption class="orion-hero-minimal__imza">
            <span>2006'dan Beri &nbsp;·&nbsp; Ataşehir, İstanbul</span>
            <a href="/hakkimizda/">Biz Kimiz →</a>
          </figcaption>
        </figure>
      </div>
    </div>
  </div>
</div>
${kurumSeritSection}
${rakamlarSection}
<div id="hizmetler" class="orion-bolum">
  <div class="alignwide orion-bolum-ust">
    <div><p class="orion-ust-baslik orion-reveal">Hizmetlerimiz</p><h2 class="orion-reveal">İşletmenizin tüm mali süreçleri,<br><em class="orion-altin-metin">tek bir güvenilir adreste.</em></h2></div>
    <p class="orion-bolum-ust__metin orion-reveal">Kuruluştan büyümeye, her aşamada yanınızdayız. Türkiye geneli ve yurt dışındaki işletmelere dijital ve kurumsal standartlarda kesintisiz hizmet veriyoruz.</p>
  </div>
  ${renderServices(10)}
  <div class="alignwide orion-mobil-tumu-kutu">
    <button type="button" class="orion-mobil-tumu-btn" id="orion-hizmet-tumu-btn" aria-expanded="false">
      <span>Tüm Hizmetleri Gör (10)</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
  </div>
</div>
${hizliSimulatorSection}
<div class="orion-kayan-bolum orion-kayan-bolum--minimal">
  <div class="orion-kayan" aria-label="Hizmet verdiğimiz sektörler"><div class="orion-kayan__ic">${sektorSatir}<span class="orion-serit__kopya" aria-hidden="true">${sektorSatir}</span></div></div>
</div>
${galeriSection}
${nedenSection}
<div id="gundem" class="orion-bolum orion-bolum--panel">
  <div class="alignwide orion-bolum-ust">
    <div><p class="orion-ust-baslik orion-reveal">Mali Gündem &amp; Mevzuat</p><h2 class="orion-reveal">Vergi, SGK ve ekonomide <em class="orion-altin-metin">bugün neler oluyor?</em></h2></div>
    <p class="orion-bolum-ust__metin orion-reveal">Vergi, SGK, muhasebe ve piyasalardaki son gelişmeler otomatik süzülerek güncellenir. Yaklaşan yasal son günleri ise sizin için hesaplıyoruz.</p>
  </div>
  <div class="wp-block-columns alignwide orion-gundem">
    <div class="wp-block-column" style="flex-basis:66%">${renderNews(7, 'manset')}</div>
    <div class="wp-block-column orion-gundem__yan" style="flex-basis:34%"><h3 class="orion-yan-baslik">◷ Vergi Takvimi</h3>${renderCalendar(5)}</div>
  </div>
</div>
<div class="orion-bolum orion-bolum--panel">
  <p class="has-text-align-center orion-ust-baslik orion-reveal">Nasıl Çalışırız?</p>
  <h2 class="has-text-align-center orion-reveal">Dört Adımda <em class="orion-altin-metin">Zahmetsiz Geçiş</em></h2>
  <ol class="orion-surec alignwide">
    <li class="orion-reveal" style="--i:0"><span class="orion-surec__no">01</span><h3>Tanışalım</h3><p>Ücretsiz ön görüşmede işletmenizi, sektörünüzü ve hedeflerinizi dinliyoruz.</p></li>
    <li class="orion-reveal" style="--i:1"><span class="orion-surec__no">02</span><h3>Analiz &amp; Teklif</h3><p>Mevcut durumunuzu inceliyor, vergi avantajlarını belirliyor ve şeffaf teklif sunuyoruz.</p></li>
    <li class="orion-reveal" style="--i:2"><span class="orion-surec__no">03</span><h3>Devir &amp; Kurulum</h3><p>Önceki müşavirden devir veya sıfırdan kurulum; e-imza, e-fatura dahil her şey hazır.</p></li>
    <li class="orion-reveal" style="--i:3"><span class="orion-surec__no">04</span><h3>Sürekli Destek</h3><p>Aylık raporlar, proaktif uyarılar ve uzman müşavir kadromuz ile kesintisiz hizmet.</p></li>
  </ol>
</div>
${referanslarSection}
${sssSection}
${ctaSection}
${iletisimSection}`;

const breadcrumbs = (items) =>
  `<nav class="orion-yol" aria-label="Sayfa yolu"><ol>${items
    .map(([label, href], i) => (i === items.length - 1 ? `<li aria-current="page">${esc(label)}</li>` : `<li><a href="${href}">${esc(label)}</a></li>`))
    .join('')}</ol></nav>`;

const submenuLinks = SERVICES.map((s) => `<a href="/hizmetler/${s.slug}/">${esc(s.ad)}</a>`).join('') + '<a href="/hesaplama-araclari/">Pratik Vergi Hesaplayıcıları ✦</a>';

function wrapHtml({ url, title, desc, main, extraSchema = [] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['AccountingService', 'FinancialService', 'ProfessionalService'],
        '@id': `${PROD}/#isletme`,
        name: FIRMA.ad,
        alternateName: ['Orion Mali Müşavirlik', 'Orion Denetim', 'Orion Müşavirlik'],
        slogan: FIRMA.slogan,
        url: `${PROD}/`,
        logo: `${PROD}/favicon.svg`,
        image: `${PROD}/assets/img/ekip/01-ekip.jpg`,
        telephone: FIRMA.ofisTel,
        email: FIRMA.eposta,
        sameAs: [FIRMA.instagramUrl],
        foundingDate: String(FIRMA.kurulus),
        priceRange: '₺₺',
        address: { '@type': 'PostalAddress', streetAddress: 'Küçükbakkalköy Mah., Tevfik Fikret Cad., Orhan Apt. No: 40/9', addressLocality: 'Ataşehir', addressRegion: 'İstanbul', postalCode: '34750', addressCountry: 'TR' },
        currenciesAccepted: 'TRY, USD, EUR',
        paymentAccepted: 'Nakit, Banka Havalesi, EFT',
        areaServed: [
          { '@type': 'Country', name: 'Turkey' },
          { '@type': 'AdministrativeArea', name: 'Türkiye Geneli' },
          { '@type': 'AdministrativeArea', name: 'Yurt Dışı (Online)' }
        ],
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '09:00',
            closes: '18:00'
          },
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Saturday'],
            opens: '10:00',
            closes: '14:00'
          }
        ],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Orion Mali Müşavirlik ve Danışmanlık Hizmetleri',
          itemListElement: SERVICES.map((s, idx) => ({
            '@type': 'Offer',
            position: idx + 1,
            itemOffered: {
              '@type': 'Service',
              name: s.ad,
              description: s.kisa,
              url: `${PROD}/hizmetler/${s.slug}/`,
              provider: { '@id': `${PROD}/#isletme` }
            }
          })),
        },
      },
      ...extraSchema,
    ],
  };

  return `<!DOCTYPE html>
<html lang="tr-TR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="theme-color" content="#060B14">
<link rel="canonical" href="${PROD}${url}">
<meta name="keywords" content="mali müşavir, orion denetim, muhasebe bürosu, şirket kuruluşu, vergi danışmanlığı, teknopark istisnası, serbest bölge muhasebesi, e-fatura geçişi, limited şirket kuruluşu, anonim şirket kuruluşu, şahıs şirketi, beyanname takvimi, türkiye geneli mali müşavir">
<meta name="author" content="Orion Denetim Mali Müşavirlik">
<meta name="geo.region" content="TR">
<meta name="geo.position" content="40.9858;29.1190">
<meta name="ICBM" content="40.9858, 29.1190">

<!-- Open Graph / Facebook / LinkedIn / WhatsApp -->
<meta property="og:locale" content="tr_TR">
<meta property="og:locale:alternate" content="en_US">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(FIRMA.ad)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${PROD}${url}">
<meta property="og:image" content="${PROD}/assets/img/ekip/01-ekip.jpg">
<meta property="og:image:width" content="1024">
<meta property="og:image:height" content="565">
<meta property="og:image:alt" content="Orion Denetim Mali Müşavirlik Ekibi">

<!-- Twitter Card -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${PROD}/assets/img/ekip/01-ekip.jpg">

<!-- Favicon, Manifest & PWA -->
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2.5.0">
<link rel="alternate icon" type="image/png" href="/assets/img/mm-logo.png">
<link rel="apple-touch-icon" href="/assets/img/mm-logo.png">
<link rel="manifest" href="/site.webmanifest">

<!-- Google & Search Engine Verification Hooks (Search Console) -->
<meta name="google-site-verification" content="google_verification_token_here">
<meta name="yandex-verification" content="yandex_verification_token_here">
<meta name="msvalidate.01" content="bing_verification_token_here">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap">
<link rel="stylesheet" href="/assets/css/main.css?v=3.2.0">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body>
<a class="orion-atla" href="#icerik">İçeriğe geç</a>
<div class="orion-tepe">
  ${seritHtml}
  <header class="orion-ust">
    <div class="alignwide orion-ust__ic">
      <div class="orion-logo" id="orion-logo-container">
        <a href="/" class="orion-logo__link orion-logo__link--amblem" aria-label="Orion Denetim Mali Müşavirlik">
          <img src="/assets/img/mm-logo.png" width="40" height="40" alt="Mali Müşavirlik Mᵐ Logosu" class="orion-logo__amblem" decoding="async">
        </a>
        <div class="orion-logo__metinler">
          <p class="orion-logo__ad"><a href="/">Orion Denetim</a></p>
          <span class="orion-logo__alt-etiket">Mali Müşavirlik</span>
        </div>
      </div>
      <nav class="orion-nav" id="orion-ana-nav" aria-label="Ana menü">
        <ul class="orion-nav__liste">
          <li><a href="/" data-tr="Ana Sayfa" data-en="Home">Ana Sayfa</a></li>
          <li class="orion-nav__oge-alt">
            <div class="orion-nav__satir">
              <a href="/hizmetler/" data-tr="Hizmetler" data-en="Services">Hizmetler <span class="orion-nav__ok-masaustu" aria-hidden="true">▾</span></a>
              <button type="button" class="orion-nav__alt-btn" aria-expanded="false" aria-label="Hizmetler alt menüsü"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></button>
            </div>
            <div class="orion-nav__alt"><div class="orion-nav__alt-ic">${submenuLinks}</div></div>
          </li>
          <li><a href="/hakkimizda/" data-tr="Hakkımızda" data-en="About Us">Hakkımızda</a></li>
          <li><a href="/mali-gundem/" data-tr="Mali Gündem" data-en="Tax News">Mali Gündem</a></li>
          <li><a href="/sikca-sorulan-sorular/" data-tr="SSS" data-en="FAQ">SSS</a></li>
          <li><a href="/iletisim/" data-tr="İletişim" data-en="Contact">İletişim</a></li>
        </ul>
        <div class="orion-nav__mobil-alt">
          <a href="/hesaplama-araclari/" class="orion-nav__mobil-arac">Pratik Vergi Hesaplayıcıları →</a>
          <div class="orion-nav__mobil-iletisim">
            <a href="/iletisim/" class="orion-nav__mobil-cta">Ücretsiz Ön Görüşme / Teklif</a>
            <div class="orion-nav__mobil-teller">
              <a href="${FIRMA.ofisTelHref}">${esc(FIRMA.ofisTel)}</a>
              <a href="${FIRMA.cepTelHref}">${esc(FIRMA.cepTel)}</a>
            </div>
          </div>
        </div>
      </nav>
      <div class="orion-ust__aksiyonlar">
        <div class="orion-dil-secici" role="group" aria-label="Dil seçimi">
          <button type="button" class="orion-dil-btn is-aktif" data-dil="tr" aria-pressed="true">TR</button>
          <span class="orion-dil-ayrac">/</span>
          <button type="button" class="orion-dil-btn" data-dil="en" aria-pressed="false">EN</button>
        </div>
        <button type="button" class="orion-tema-btn" id="orion-tema-toggle" aria-label="Gece/Gündüz Modu Değiştir" title="Gece / Gündüz Modu">
          <span class="orion-tema-ikon orion-tema-ikon--ay" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg></span>
          <span class="orion-tema-ikon orion-tema-ikon--gunes" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-14.93 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg></span>
        </button>
        <div class="wp-block-buttons orion-ust__cta"><div class="wp-block-button"><a class="wp-block-button__link" href="/iletisim/">Teklif Alın</a></div></div>
      </div>
      <button type="button" class="orion-mobil-btn" id="orion-mobil-toggle" aria-label="Menüyü aç" aria-controls="orion-ana-nav" aria-expanded="false">
        <svg class="orion-mobil-btn__ac" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        <svg class="orion-mobil-btn__kapat" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
  </header>
</div>
<main id="icerik">${main}</main>
<footer class="orion-alt">
  <div class="orion-alt__izgara alignwide">
    <div class="orion-alt__marka">
      <p class="orion-alt__ad"><img src="/assets/img/mm-logo.png" width="28" height="28" alt="" class="orion-alt__amblem" aria-hidden="true" loading="lazy" decoding="async"><span>${esc(FIRMA.ad)}</span></p>
      <p>${esc(FIRMA.slogan)} Türkiye geneli ve yurt dışı odaklı; Türkiye geneline online muhasebe, vergi ve şirket danışmanlığı.</p>
      <a class="orion-alt__sosyal" href="${FIRMA.instagramUrl}" target="_blank" rel="noopener noreferrer" aria-label="Instagram: @orionmalimusavirlik">${icon('instagram')}<span>${esc(FIRMA.instagram)}</span></a>
    </div>
    <nav aria-label="Hizmetler"><p class="orion-alt__baslik">Hizmetler</p><ul>${SERVICES.slice(0, 6).map((s) => `<li><a href="/hizmetler/${s.slug}/">${esc(s.ad)}</a></li>`).join('')}</ul></nav>
    <nav aria-label="Kurumsal"><p class="orion-alt__baslik">Kurumsal</p><ul><li><a href="/hakkimizda/">Hakkımızda</a></li><li><a href="/hesaplama-araclari/">Vergi Hesaplayıcı</a></li><li><a href="/mali-gundem/">Mali Gündem</a></li><li><a href="/sikca-sorulan-sorular/">SSS</a></li><li><a href="/kvkk-aydinlatma-metni/">KVKK</a></li><li><a href="/iletisim/">İletişim</a></li></ul></nav>
    <address class="orion-alt__iletisim">
      <p class="orion-alt__baslik">İletişim</p>
      <a href="${FIRMA.ofisTelHref}"><b>Ofis Tel:</b> ${esc(FIRMA.ofisTel)}</a>
      <a href="${FIRMA.cepTelHref}"><b>Cep Tel:</b> ${esc(FIRMA.cepTel)}</a>
      <a href="mailto:${FIRMA.eposta}">${esc(FIRMA.eposta)}</a>
      <a href="${FIRMA.instagramUrl}" target="_blank" rel="noopener noreferrer"><b>Instagram:</b> ${esc(FIRMA.instagram)}</a>
      <span>${esc(FIRMA.adres)}</span>
      <span>${esc(FIRMA.bolge)} · ${esc(FIRMA.saatler)}</span>
    </address>
  </div>
  <div class="orion-alt__dip alignwide">
    <span>© ${YIL} ${esc(FIRMA.ad)}. Tüm hakları saklıdır.</span>
    <span>Sitedeki bilgiler genel nitelikte olup danışmanlık yerine geçmez.</span>
  </div>
</footer>
<div class="orion-hizli" aria-label="Hızlı iletişim">
  <div class="orion-wa" data-acik="false">
    <button type="button" class="orion-hizli__btn orion-hizli__wa" aria-expanded="false" aria-controls="orion-wa-panel" aria-label="WhatsApp ile yazın" title="WhatsApp İletişim">${icon('whatsapp')}</button>
    <section id="orion-wa-panel" class="orion-wa__panel" role="dialog" aria-label="WhatsApp Görüşme Başlat" hidden>
      <header class="orion-wa__ust">
        <div class="orion-wa__avatar" aria-hidden="true">${icon('whatsapp')}</div>
        <div><b>Orion Denetim</b><small><i class="orion-nabiz"></i> WhatsApp Danışma Hattı</small></div>
        <button type="button" class="orion-wa__kapat" aria-label="Kapat">×</button>
      </header>
      <div class="orion-wa__mesajlar">
        <div class="orion-wa__balon">Merhaba,</div>
        <div class="orion-wa__balon">Biz <strong>Orion Denetim Mali Müşavirlik</strong>; 2006'dan bu yana Türkiye geneli ve yurt dışındaki işletmelere muhasebe, vergi danışmanlığı, şirket kuruluşu ve Teknopark/Serbest Bölge istisnalarında kurumsal destek sunuyoruz.</div>
        <div class="orion-wa__balon"><strong>Ne hakkında görüşmek istiyorsunuz? Size nasıl yardımcı olabiliriz?</strong></div>
      </div>
      <form class="orion-wa__form" data-num="${FIRMA.whatsappNum}">
        <div class="orion-wa__konular" role="radiogroup" aria-label="Görüşme konusu seçin">
          <button type="button" class="orion-wa__konu is-secili" data-konu="Şirket Kuruluşu">Şirket Kuruluşu</button>
          <button type="button" class="orion-wa__konu" data-konu="Muhasebe &amp; Defter Tutma">Muhasebe &amp; Defter Tutma</button>
          <button type="button" class="orion-wa__konu" data-konu="Vergi Danışmanlığı">Vergi Danışmanlığı</button>
          <button type="button" class="orion-wa__konu" data-konu="Teknopark / Serbest Bölge / İstisna">Teknopark / Serbest Bölge</button>
          <button type="button" class="orion-wa__konu" data-konu="Nev'i Değişikliği (Şahıs → Ltd/A.Ş.)">Nev'i Değişikliği</button>
          <button type="button" class="orion-wa__konu" data-konu="E-Ticaret &amp; Yurt Dışı Hizmet">E-Ticaret &amp; İhracat</button>
          <button type="button" class="orion-wa__konu" data-konu="Diğer Konular">Diğer</button>
        </div>
        <input type="text" name="wa_not" placeholder="Kısaca sorunuzu veya talebinizi yazabilirsiniz (isteğe bağlı)…" maxlength="300" aria-label="WhatsApp mesajınız">
        <a id="orion-wa-link" class="orion-wa__gonder" href="https://api.whatsapp.com/send/?phone=${FIRMA.whatsappNum}&amp;text=Merhaba%20Orion%20Denetim%20Mali%20M%C3%BC%C5%9Favirlik%2C%20%C5%9Firket%20kurulu%C5%9Fu%20hakk%C4%B1nda%20g%C3%B6r%C3%BC%C5%9Fmek%20istiyorum.&amp;type=phone_number&amp;app_absent=0" target="_blank" rel="noopener noreferrer">WhatsApp'ta Görüşmeyi Başlat →</a>
        <a id="orion-wa-web-link" class="orion-wa__web-alt" href="https://web.whatsapp.com/send?phone=${FIRMA.whatsappNum}&amp;text=Merhaba%20Orion%20Denetim%20Mali%20M%C3%BC%C5%9Favirlik%2C%20%C5%9Firket%20kurulu%C5%9Fu%20hakk%C4%B1nda%20g%C3%B6r%C3%BC%C5%9Fmek%20istiyorum." target="_blank" rel="noopener noreferrer">Tarayıcıdan (WhatsApp Web) Aç ↗</a>
      </form>
    </section>
  </div>
  <a class="orion-hizli__btn orion-hizli__tel" href="${FIRMA.cepTelHref}" aria-label="Hemen arayın" title="Telefonla Arayın">${icon('telefon')}</a>
  <a class="orion-hizli__btn orion-hizli__ig" href="${FIRMA.instagramUrl}" target="_blank" rel="noopener noreferrer" aria-label="Instagram sayfamız" title="Instagram: @orionmalimusavirlik">${icon('instagram')}</a>
</div>
<div class="orion-ai orion-ai--hologram" data-acik="false">
  <button class="orion-ai__ac orion-ori-holo" type="button" aria-expanded="false" aria-controls="orion-ai-panel" aria-label="ORI Dijital Mali Asistan" title="ORI · Dijital Mali Asistan">
    <span class="orion-ori-holo__isik" aria-hidden="true"></span>
    <span class="orion-ori-holo__karakter" aria-hidden="true">
      <img src="/assets/img/ori-hologram.png" width="76" height="117" alt="" decoding="async">
    </span>
    <span class="orion-ori-holo__kaide" aria-hidden="true"><i></i></span>
    <span class="orion-ai__balon">Merhaba! Ben <b>ORI</b> · Nasıl yardımcı olabilirim?</span>
  </button>
  <section id="orion-ai-panel" class="orion-ai__panel" role="dialog" aria-label="ORI Dijital Mali Asistan" hidden>
    <header class="orion-ai__ust"><div class="orion-ai__avatar orion-ai__avatar--ori" aria-hidden="true"><img src="/assets/img/ori-avatar.png" width="44" height="44" alt=""></div><div><b>ORI · Dijital Asistan</b><small><i class="orion-nabiz"></i> Orion Denetim Mali Rehberi</small></div><button type="button" class="orion-ai__kapat" aria-label="Kapat">×</button></header>
    <div class="orion-ai__akis" aria-live="polite"></div>
    <div class="orion-ai__oneriler"><button type="button">Şirket kurmak istiyorum</button><button type="button">Süreç ve hizmet detayları nelerdir?</button><button type="button">Yaklaşan vergi son günleri</button><button type="button">E-faturaya geçmeli miyim?</button></div>
    <form class="orion-ai__form"><input type="text" name="q" placeholder="ORI'ye sorunuzu yazın…" autocomplete="off" maxlength="600" aria-label="Mesajınız"><button type="submit" aria-label="Gönder"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg></button></form>
    <p class="orion-ai__dipnot">Yanıtlar genel bilgilendirme amaçlıdır; kişisel danışmanlık yerine geçmez.</p>
  </section>
</div>
<div class="orion-ilerleme" aria-hidden="true"></div>
<script>window.ORION=${JSON.stringify({ rest: '/api/', canli: 1, tel: FIRMA.telefon, firma: FIRMA.ad })};</script>
<script defer src="/assets/js/main.js?v=3.2.0"></script>
</body>
</html>`;
}

function writeOut(rel, content) {
  const paths = [path.join('public', rel)];
  if (fs.existsSync('vercel-site')) paths.push(path.join('vercel-site', 'public', rel));
  for (const dest of paths) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content, 'utf8');
  }
}

const allUrls = ['/'];
writeOut('index.html', wrapHtml({
  url: '/',
  title: `${FIRMA.ad} | Türkiye Geneli ve Yurt Dışı`,
  desc: `${FIRMA.ad}: muhasebe, şirket kuruluşu, vergi danışmanlığı, bordro-SGK ve e-dönüşüm hizmetleri. ${FIRMA.kisa} ile ücretsiz ön görüşme için hemen ulaşın.`,
  main: homeMain,
  extraSchema: [{
    '@type': 'FAQPage',
    mainEntity: GLOBAL_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }],
}));

allUrls.push('/hizmetler/');
writeOut('hizmetler/index.html', wrapHtml({
  url: '/hizmetler/',
  title: `${FIRMA.ad} Hizmetleri | ${FIRMA.kisa}`,
  desc: `${FIRMA.konum} mali müşavirlik hizmetleri: muhasebe, şirket kuruluşu, vergi danışmanlığı, bordro, SGK, e-fatura ve teşvik danışmanlığı.`,
  main: `<div class="orion-sayfa"><div class="alignwide">${breadcrumbs([['Ana Sayfa', '/'], ['Hizmetlerimiz', '/hizmetler/']])}<h1>Mali Müşavirlik ve Danışmanlık Hizmetleri</h1><p class="has-orta-font-size">Muhasebeden şirket kuruluşuna, vergi danışmanlığından e-dönüşüme kadar işletmenizin ihtiyaç duyduğu tüm mali hizmetler.</p></div>${renderServices(10)}${ctaSection}</div>`,
}));

for (const s of SERVICES) {
  const u = `/hizmetler/${s.slug}/`;
  allUrls.push(u);
  const li = s.maddeler.map((m) => `<li>${esc(m)}</li>`).join('');
  const faq = s.sss.map(([q, a]) => `<details class="wp-block-details"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  writeOut(`hizmetler/${s.slug}/index.html`, wrapHtml({
    url: u,
    title: `${s.ad} | ${FIRMA.ad}`,
    desc: `${FIRMA.konum} ${s.ad.toLocaleLowerCase('tr-TR')}: ${s.kisa}`,
    main: `<div class="orion-sayfa"><div class="orion-dar">${breadcrumbs([['Ana Sayfa', '/'], ['Hizmetler', '/hizmetler/'], [s.ad, u]])}<p class="orion-ust-baslik">${esc(FIRMA.konum)} · Hizmetlerimiz</p><h1>${esc(s.ad)}</h1><p class="has-orta-font-size">${esc(s.giris)}</p>${s.foto ? `<div class="orion-sayfa-foto orion-reveal"><img src="${s.foto}" alt="${esc(s.ad)}" loading="lazy"></div>` : ''}<h2>${esc(s.ad)} kapsamında neler yapıyoruz?</h2><ul class="orion-tik-liste">${li}</ul><h2>Neden ${esc(FIRMA.ad)}?</h2><p>Türkiye geneli ve yurt dışındaki mükelleflerimize kurumsal standartlarda ve tamamen dijital altyapımızla ${esc(s.ad.toLocaleLowerCase('tr-TR'))} hizmeti sunuyoruz. Deneyimli mali müşavir kadromuz, mevzuat değişikliklerini yakından takip eder; tüm süreçleriniz zamanında, hatasız ve yasal avantajlar gözetilerek yönetilir.</p></div>${ctaSection}<div class="alignwide"><h2>Diğer hizmetlerimiz</h2></div>${renderServices(6, s.slug)}</div>`,
    extraSchema: [],
  }));
}

allUrls.push('/hakkimizda/');
writeOut('hakkimizda/index.html', wrapHtml({
  url: '/hakkimizda/',
  title: `Biz Kimiz? Hakkımızda | ${FIRMA.ad}`,
  desc: `${FIRMA.ad} hakkında: 2006 yılından bu yana Türkiye geneli ve yurt dışındaki mükelleflerine şeffaf, samimi ve güvenilir mali danışmanlık.`,
  main: `<div class="orion-sayfa orion-sayfa--hakkimizda">
    <div class="orion-dar">
      ${breadcrumbs([['Ana Sayfa', '/'], ['Hakkımızda', '/hakkimizda/']])}
      <p class="orion-ust-baslik">Biz Kimiz?</p>
      <h1>Rakamların Ötesinde, <em class="orion-altin-metin">Güvene Dayalı Bir Ortaklık.</em></h1>
      <p class="has-orta-font-size"><strong>2006 yılından bu yana</strong>, işletmelerin yalnızca muhasebe kayıtlarını tutan bir büro değil; her adımda yanlarında olan, samimi, ulaşılabilir ve sarsılmaz bir yol arkadaşı olduk.</p>
    </div>

    <div class="orion-ekip-sahne orion-reveal">
      <figure class="orion-ekip-sahne__cerceve" data-lb-idx="0" tabindex="0" role="button" aria-label="Orion Denetim Mali Müşavirlik ekibini tam ekran görüntüle">
        <div class="orion-ekip-sahne__gorsel">
          <img src="/assets/img/ekip/01-ekip.jpg" width="1024" height="565" alt="Orion Denetim Mali Müşavirlik Ekibi — Ataşehir Merkez Ofis" loading="eager" fetchpriority="high" decoding="async">
          <span class="orion-ekip-sahne__buyut" aria-hidden="true">⤢ Tam Ekran</span>
        </div>
        <figcaption class="orion-ekip-sahne__altyazi">
          <div class="orion-ekip-sahne__sol">
            <span class="orion-ekip-sahne__etiket">ORION DENETİM MALİ MÜŞAVİRLİK</span>
            <strong>Ataşehir Merkez Ofis &amp; Uzman Kadromuz</strong>
          </div>
          <div class="orion-ekip-sahne__etiketler">
            <span>2006'dan Bugüne</span>
            <span>Türkiye Geneli &amp; Yurt Dışı</span>
          </div>
        </figcaption>
      </figure>
    </div>

    ${renderEkipVitrin({ id: 'ekibimiz', altBaslikGoster: true })}

    <div class="orion-dar">
      <div class="orion-hakkimizda-metin orion-reveal">
        <h2>Samimiyet, Ulaşılabilirlik ve Mesleki Ciddiyet</h2>
        <p>Biliyoruz ki bir işletme sahibi için mali müşavir, şirketin en mahrem finansal ve vergisel gerçeklerini paylaştığı kişidir. Bu nedenle ilişkimizi soğuk bürokratik kalıplarla değil; açık, şeffaf, her sorunuza hızlıca cevap bulabildiğiniz samimi bir güven bağıyla kuruyoruz.</p>
        <p>Gelişmiş dijital altyapımız sayesinde mesafeleri ortadan kaldırıyor; Türkiye'nin dört bir yanındaki ve yurt dışındaki mükelleflerimize aynı titizlik ve yakınlıkla hizmet veriyoruz.</p>

        <div class="orion-degerler-izgara">
          <div class="orion-deger-kart">
            <span class="orion-deger-kart__no">01</span>
            <h3>Şeffaf &amp; Dürüst İletişim</h3>
            <p>Mevzuatın karmaşasında kaybolmanıza izin vermeyiz; her durumu anlaşılır ve dürüstçe aktarırız.</p>
          </div>
          <div class="orion-deger-kart">
            <span class="orion-deger-kart__no">02</span>
            <h3>2006'dan Beri Sarsılmaz Güven</h3>
            <p>Onlarca yıllık deneyimle vergi risklerinizi minimize eder, mevzuata tam uyum güvencesi sunarız.</p>
          </div>
          <div class="orion-deger-kart">
            <span class="orion-deger-kart__no">03</span>
            <h3>Türkiye Geneli &amp; Yurt Dışı</h3>
            <p>Teknopark, serbest bölge ve yurt dışı hizmet ihracatı dahil ulusal ve uluslararası vizyon.</p>
          </div>
        </div>
      </div>
    </div>
    ${rakamlarSection}
    ${ctaSection}
    ${ekipLightboxHtml}
  </div>`,
}));

allUrls.push('/iletisim/');
writeOut('iletisim/index.html', wrapHtml({
  url: '/iletisim/',
  title: `İletişim | ${FIRMA.ad}`,
  desc: `${FIRMA.konum} mali müşavir iletişim bilgileri, telefon ve ücretsiz ön görüşme formu.`,
  main: `<div class="orion-sayfa"><div class="alignwide">${breadcrumbs([['Ana Sayfa', '/'], ['İletişim', '/iletisim/']])}</div>${iletisimSection}</div>`,
}));

allUrls.push('/sikca-sorulan-sorular/');
writeOut('sikca-sorulan-sorular/index.html', wrapHtml({
  url: '/sikca-sorulan-sorular/',
  title: `Sıkça Sorulan Sorular | ${FIRMA.ad}`,
  desc: 'Orion Denetim Mali Müşavirlik hizmet süreçleri ve mevzuat takibi hakkında sıkça sorulan sorular.',
  main: `<div class="orion-sayfa"><div class="orion-dar">${breadcrumbs([['Ana Sayfa', '/'], ['SSS', '/sikca-sorulan-sorular/']])}</div>${sssSection}${ctaSection}</div>`,
}));

allUrls.push('/mali-gundem/');
writeOut('mali-gundem/index.html', wrapHtml({
  url: '/mali-gundem/',
  title: `Mali Gündem: Vergi, SGK ve Ekonomi Haberleri | ${FIRMA.kisa}`,
  desc: 'Vergi, SGK, muhasebe, döviz ve piyasalarla ilgili anlık güncellenen ekonomi haberleri ve güncel vergi takvimi.',
  main: `<div class="orion-sayfa"><div class="alignwide">${breadcrumbs([['Ana Sayfa', '/'], ['Mali Gündem', '/mali-gundem/']])}<h1>Vergi, SGK ve Ekonomi Gündemi</h1>${renderNews(24, 'izgara')}<h2>Yaklaşan Vergi ve SGK Takvimi</h2>${renderCalendar(10)}</div></div>`,
}));


allUrls.push('/hesaplama-araclari/');
writeOut('hesaplama-araclari/index.html', wrapHtml({
  url: '/hesaplama-araclari/',
  title: `Pratik Vergi ve KDV Hesaplama Araçları | ${FIRMA.ad}`,
  desc: 'Ücretsiz online KDV dahil/hariç hesaplama, tevkifatlı fatura hesaplama, şahıs vs limited şirket vergi karşılaştırması ve kira geliri istisna hesaplayıcı.',
  main: `<div class="orion-sayfa">
    <div class="alignwide">
      ${breadcrumbs([['Ana Sayfa', '/'], ['Vergi Hesaplama Araçları', '/hesaplama-araclari/']])}
      <p class="orion-ust-baslik">Pratik Mali Araçlar</p>
      <h1>Vergi ve Muhasebe <em class="orion-altin-metin">Hesaplama Araçları</em></h1>
      <p class="has-orta-font-size">İşletmenizin ve bireysel gelirlerinizin vergisel sonuçlarını ön bilgi amacıyla saniyeler içinde hesaplayın.</p>

      <aside class="orion-ori-rehber orion-reveal" id="orion-ori-rehber" aria-live="polite">
        <div class="orion-ori-rehber__avatar">
          <img id="orion-ori-rehber-img" src="/assets/img/ori-dusunen.png" width="76" height="79" alt="ORI Analitik Mali Rehber" decoding="async">
        </div>
        <div class="orion-ori-rehber__metin">
          <b id="orion-ori-rehber-baslik">ORI · Analitik Hesaplama Rehberi</b>
          <p id="orion-ori-rehber-not">Tutar ve oranları değiştirdiğinizde sonuçlar anında güncellenir; dilerseniz kesin vergi planlaması için uzman kadromuzla görüşebilirsiniz.</p>
        </div>
        <a href="/iletisim/" class="orion-ori-rehber__link">Ücretsiz Ön Görüşme →</a>
      </aside>

      <div class="orion-hesap-izgara">
        <!-- Araç 1: KDV & Tevkifat -->
        <section class="orion-hesap-kart orion-reveal" id="arac-kdv">
          <div class="orion-hesap-kart__bas">
            <span class="orion-hesap-kart__no">01</span>
            <h2>KDV &amp; Tevkifat Hesaplama</h2>
          </div>
          <div class="orion-hesap-form">
            <label><span>Tutar (₺)</span><input type="number" id="kdv-tutar" value="10000" min="0" step="100"></label>
            <div class="orion-hesap-satir">
              <label><span>Hesaplama Yönü</span>
                <select id="kdv-yon">
                  <option value="haric">KDV Hariç Tutardan Hesapla</option>
                  <option value="dahil">KDV Dahil Tutardan Ayrıştır</option>
                </select>
              </label>
              <label><span>KDV Oranı</span>
                <select id="kdv-oran">
                  <option value="20" selected>%20 (Genel Oran)</option>
                  <option value="10">%10 (İndirimli)</option>
                  <option value="1">%1 (Temel Gıda vb.)</option>
                </select>
              </label>
            </div>
            <label><span>KDV Tevkifatı</span>
              <select id="kdv-tevkifat">
                <option value="0" selected>Tevkifat Yok</option>
                <option value="0.2">2/10 Tevkifat (%20)</option>
                <option value="0.5">5/10 Tevkifat (%50)</option>
                <option value="0.7">7/10 Tevkifat (%70)</option>
                <option value="0.9">9/10 Tevkifat (%90)</option>
              </select>
            </label>
            <div class="orion-hesap-sonuc">
              <div><span>KDV Hariç (Matrah)</span><b id="res-matrah">10.000,00 ₺</b></div>
              <div><span>Hesaplanan KDV</span><b id="res-kdv">2.000,00 ₺</b></div>
              <div><span>Tevkif Edilen KDV</span><b id="res-tev">0,00 ₺</b></div>
              <div class="orion-hesap-sonuc__toplam"><span>Genel Toplam</span><b id="res-toplam">12.000,00 ₺</b></div>
            </div>
          </div>
        </section>

        <!-- Araç 2: Şahıs vs Limited -->
        <section class="orion-hesap-kart orion-reveal" id="arac-sirket">
          <div class="orion-hesap-kart__bas">
            <span class="orion-hesap-kart__no">02</span>
            <h2>Şahıs vs. Limited Şirket Simülatörü</h2>
          </div>
          <div class="orion-hesap-form">
            <label><span>Tahmini Yıllık Net Kâr (₺)</span><input type="number" id="sirket-kar" value="1500000" min="0" step="50000"></label>
            <p class="orion-hesap-aciklama">Şahıs şirketlerinde artan oranlı (%15–%40) Gelir Vergisi dilimleri uygulanırken; Limited ve Anonim şirketlerde sabit %25 Kurumlar Vergisi oranı esas alınır.</p>
            <div class="orion-hesap-sonuc">
              <div><span>Şahıs Şirketi Tahmini Gelir Vergisi</span><b id="res-sahis-vergi">-</b></div>
              <div><span>Limited / A.Ş. Tahmini Kurumlar Vergisi (%25)</span><b id="res-ltd-vergi">-</b></div>
              <div class="orion-hesap-sonuc__toplam"><span>Değerlendirme</span><b id="res-sirket-yorum">-</b></div>
            </div>
          </div>
        </section>

        <!-- Araç 3: Kira Geliri İstisnası -->
        <section class="orion-hesap-kart orion-reveal" id="arac-kira">
          <div class="orion-hesap-kart__bas">
            <span class="orion-hesap-kart__no">03</span>
            <h2>Kira Geliri Vergi Tahmini</h2>
          </div>
          <div class="orion-hesap-form">
            <label><span>Yıllık Toplam Kira Geliri (₺)</span><input type="number" id="kira-tutar" value="360000" min="0" step="10000"></label>
            <label><span>Mülk Türü</span>
              <select id="kira-tur">
                <option value="konut" selected>Konut Kira Geliri (İstisnalı)</option>
                <option value="isyeri">İş Yeri Kira Geliri</option>
              </select>
            </label>
            <div class="orion-hesap-sonuc">
              <div><span>Konut İstisna Tutarı (Örnek Baz)</span><b id="res-kira-istisna">47.000,00 ₺</b></div>
              <div><span>Götürü Gider İndirimi (%15)</span><b id="res-kira-gider">-</b></div>
              <div class="orion-hesap-sonuc__toplam"><span>Tahmini Vergi Matrahı</span><b id="res-kira-matrah">-</b></div>
            </div>
          </div>
        </section>
      </div>
      <p class="orion-not" style="margin-top:1.5rem;">* Hesaplamalar güncel yasal oranlar dikkate alınarak genel bilgilendirme amacıyla hazırlanmıştır. Kişisel vergi durumunuz, istisnalar (Genç Girişimci, Teknopark, Hizmet İhracatı vb.) ve resmi beyanlar için lütfen ön görüşme talep ediniz.</p>
    </div>
    ${ctaSection}
  </div>`,
}));

allUrls.push('/kvkk-aydinlatma-metni/');
writeOut('kvkk-aydinlatma-metni/index.html', wrapHtml({
  url: '/kvkk-aydinlatma-metni/',
  title: `KVKK Aydınlatma Metni | ${FIRMA.ad}`,
  desc: `${FIRMA.ad} 6698 sayılı Kişisel Verilerin Korunması Kanunu aydınlatma metni.`,
  main: `<div class="orion-sayfa"><div class="orion-dar">${breadcrumbs([['Ana Sayfa', '/'], ['KVKK', '/kvkk-aydinlatma-metni/']])}<h1>KVKK Aydınlatma Metni</h1><p>${esc(FIRMA.ad)} olarak, 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusu sıfatıyla; web sitemiz üzerinden ilettiğiniz ad, telefon ve e-posta bilgilerinizi yalnızca talebinize dönüş yapmak amacıyla işlemekteyiz.</p></div></div>`,
}));

writeOut('404.html', wrapHtml({
  url: '/404',
  title: `Sayfa Bulunamadı | ${FIRMA.ad}`,
  desc: FIRMA.slogan,
  main: `<div class="orion-sayfa"><div class="orion-dar has-text-align-center"><p class="orion-404__kod">404</p><h1>Aradığınız sayfa yörüngeden çıkmış.</h1><p>Ama hizmetlerimiz hâlâ burada. Aşağıdan devam edebilir veya sağ alttaki Orion AI'a sorabilirsiniz.</p></div>${renderServices(6)}</div>`,
}));

const llms = `# ${FIRMA.ad}\n\n> ${FIRMA.konum} merkezli mali müşavirlik bürosu. ${FIRMA.slogan}\n\nOfis Telefonu: ${FIRMA.ofisTel}
Cep / WhatsApp: ${FIRMA.cepTel}
Adres: ${FIRMA.adres}\nE-posta: ${FIRMA.eposta}\nHizmet bölgesi: ${FIRMA.bolge}\nÇalışma saatleri: ${FIRMA.saatler}\n\n## Hizmetler\n\n` +
  SERVICES.map((s) => `- [${s.ad}](${PROD}/hizmetler/${s.slug}/): ${s.kisa}`).join('\n') +
  `\n\n## Önemli Sayfalar\n\n- [Hakkımızda](${PROD}/hakkimizda/)\n- [Mali Gündem](${PROD}/mali-gundem/)\n- [SSS](${PROD}/sikca-sorulan-sorular/)\n- [Vergi Hesaplama Araçları](${PROD}/hesaplama-araclari/)
- [İletişim](${PROD}/iletisim/)\n`;
writeOut('llms.txt', llms);

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  allUrls.map((u) => `  <url><loc>${PROD}${u}</loc><lastmod>${today}</lastmod><priority>${u === '/' ? '1.0' : u.startsWith('/hizmetler/') ? '0.9' : '0.8'}</priority></url>`).join('\n') +
  `\n</urlset>\n`;
writeOut('sitemap.xml', sitemap);
writeOut('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Googlebot-Image\nAllow: /\n\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: YandexBot\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Google-Extended\nAllow: /\n\nSitemap: ${PROD}/sitemap.xml\nHost: ${PROD}\n`);

console.log(`Built ${allUrls.length} pages + 404.html + llms.txt + sitemap.xml + robots.txt`);
