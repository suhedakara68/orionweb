/* GitHub Pages static API fallback (main branch untouched for Vercel) */
(function () {
  var FIXED_HOLIDAYS = { '01-01':1, '04-23':1, '05-01':1, '05-19':1, '07-15':1, '08-30':1, '10-29':1 };
  var MONTHS_TR = ['', 'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var MONTHS_SHORT = ['', 'Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  function nextWorkday(d) {
    var cur = new Date(d.getTime());
    while (true) {
      var dow = cur.getDay();
      var md = String(cur.getMonth() + 1).padStart(2, '0') + '-' + String(cur.getDate()).padStart(2, '0');
      if (dow !== 0 && dow !== 6 && !FIXED_HOLIDAYS[md]) break;
      cur.setDate(cur.getDate() + 1);
    }
    return cur;
  }
  function getTaxDeadlines(limit) {
    limit = limit || 6;
    var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), list = [];
    function add(y, m, day, ad, aciklama) {
      var raw = day === 'son' ? new Date(y, m, 0) : new Date(y, m - 1, day);
      var d = nextWorkday(raw), diff = Math.round((d - today) / 86400000);
      if (diff >= 0) list.push({ ad: ad, aciklama: aciklama, gun: String(d.getDate()).padStart(2, '0'), ayKisa: MONTHS_SHORT[d.getMonth() + 1], iso: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), tarih: d.getDate() + ' ' + MONTHS_TR[d.getMonth() + 1], kalan: diff, doldu: false });
    }
    for (var i = 0; i < 6; i++) {
      var ref = new Date(today.getFullYear(), today.getMonth() + i, 1), y = ref.getFullYear(), m = ref.getMonth() + 1, pm = MONTHS_TR[new Date(y, m - 2, 1).getMonth() + 1];
      add(y, m, 26, 'Muhtasar ve Prim Hizmet', pm + ' dönemi muhtasar ve prim hizmet beyannamesi ile damga vergisi beyanı ve ödemesi.');
      add(y, m, 28, 'KDV Beyannamesi', pm + ' dönemi katma değer vergisi beyannamesi ve ödemesi.');
      add(y, m, 'son', 'SGK Prim Ödemesi', pm + ' dönemi SGK sigorta primlerinin son ödeme günü.');
    }
    add(2026, 12, 29, 'Tecil ve Taksitlendirme', 'Vergi ve SGK borçları tecil ve taksitlendirme son günü.');
    list.sort(function (a, b) { return a.kalan - b.kalan; });
    return list.slice(0, limit);
  }
  function ruleReply(q, takvim, isEn) {
    var t = String(q || '').toLocaleLowerCase('tr-TR');
    function has(arr) { return arr.some(function (w) { return t.indexOf(w) !== -1; }); }
    var cta = isEn ? '\n\nReach us via **Office: +90 216 450 40 40** / **Mobile: 0553 315 28 11** or fill out our [contact form](/orionweb/iletisim/).' : '\n\nDetaylı bilgi için **Ofis: +90 216 450 40 40** / **Cep: 0553 315 28 11** hatlarından bize ulaşabilir veya [iletişim formunu](/orionweb/iletisim/) doldurabilirsiniz.';
    if (isEn) {
      if (has(['fee', 'price', 'cost', 'pricing'])) return 'We prepare a tailored roadmap during a **free initial consultation** based on your company structure and scope of work.' + cta;
      if (has(['company', 'incorporat', 'llc', 'ltd', 'startup'])) return 'We manage end-to-end **Company Formation** across Turkey & for international founders.' + cta;
      return 'Since 2006, Orion Audit & CPA Advisory has served businesses across Turkey and internationally in bookkeeping, tax advisory, company formation, payroll-SGK, and special zone exemptions.' + cta;
    }
    if (has(['ücret', 'fiyat', 'tarife', 'kaç para', 'ne kadar'])) return 'Hizmet kapsamı işletmenizin yapısına göre **ücretsiz ön görüşme** sırasında değerlendirilir ve size özel yol haritası paylaşılır.' + cta;
    if (has(['şirket', 'kuruluş', 'limited', 'anonim', 'şahıs', 'nevi'])) return 'Şahıs, Limited ve Anonim **Şirket Kuruluşu** ile nev\'i değişikliği süreçlerini MERSİS, ticaret sicil ve vergi dairesi açılışı dahil uçtan uca yönetiyoruz.' + cta;
    if (has(['teknopark', 'serbest bölge', 'irtibat', 'istisna', 'ihracat'])) return '**Teknopark**, **Serbest Bölge**, yabancı şirket **İrtibat Bürosu** ve yurt dışı yazılım/hizmet ihracatı kazanç indirimlerinde mevzuata tam uyumlu danışmanlık sunuyoruz.' + cta;
    if (has(['e-fatura', 'efatura', 'e-defter', 'edefter'])) return '**E-Dönüşüm** kapsamında ciro ve sektör bazlı zorunluluk analizi, entegratör kurulumu ve aylık e-defter berat süreçlerini yönetiyoruz.' + cta;
    if (has(['takvim', 'beyanname', 'son gün', 'kdv', 'muhtasar', 'sgk'])) {
      var up = takvim.filter(function (d) { return d.kalan >= 0; }).slice(0, 3);
      return 'Yaklaşan vergi ve SGK son günleri:\n' + up.map(function (d) { return '• **' + d.tarih + '**: ' + d.ad + ' (' + (d.kalan === 0 ? 'Bugün' : d.kalan + ' gün kaldı') + ')'; }).join('\n') + cta;
    }
    return '2006\'dan bu yana Türkiye geneli ve yurt dışındaki işletmelere muhasebe, şirket kuruluşu, vergi danışmanlığı, bordro-SGK, e-dönüşüm ve özel bölge istisnaları alanlarında hizmet veriyoruz.' + cta;
  }
  var origFetch = window.fetch.bind(window);
  function jsonRes(obj, status) { return Promise.resolve(new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } })); }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url.indexOf('/api/kurlar') !== -1) { return jsonRes({ tarih: '', kurlar: {}, takvim: getTaxDeadlines(4), seritHtml: '' }); }
    if (url.indexOf('/api/haberler') !== -1) { return jsonRes([]); }
    if (url.indexOf('/api/sohbet') !== -1) {
      var b = {}; try { b = JSON.parse((init && init.body) || '{}'); } catch (e) {}
      var msgs = Array.isArray(b.mesajlar) ? b.mesajlar : [];
      return jsonRes({ cevap: ruleReply(msgs.length ? msgs[msgs.length - 1].metin : '', getTaxDeadlines(6), b.lang === 'en'), mod: 'kural' });
    }
    if (url.indexOf('/api/iletisim') !== -1) {
      var lb = {}; try { lb = JSON.parse((init && init.body) || '{}'); } catch (e) {}
      var en = lb.lang === 'en';
      var tel = lb.telefon || lb.tel;
      if (!lb.ad || String(lb.ad).trim().length < 2 || !tel || String(tel).trim().length < 7) return jsonRes({ message: en ? 'Please provide your name and phone number.' : 'Lütfen ad soyad ve geçerli bir telefon numarası girin.' }, 400);
      if (!lb.kvkk) return jsonRes({ message: en ? 'Please confirm the KVKK consent checkbox.' : 'Lütfen KVKK aydınlatma metnini onaylayın.' }, 400);
      return jsonRes({ ok: true, mesaj: en ? 'Thank you, ' + lb.ad + '! Your request has been received.' : 'Teşekkürler ' + lb.ad + '! Talebiniz alındı. Hızlı dönüş için WhatsApp (0553 315 28 11) üzerinden de yazabilirsiniz.' });
    }
    return origFetch(input, init);
  };
})();

( function () {
	'use strict';
	var d = document, w = window, C = w.ORION || {};
	var azHareket = w.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var dokunmatik = w.matchMedia( '(hover: none)' ).matches;
	d.documentElement.classList.add( 'orion-js' );

	function $( s, c ) { return ( c || d ).querySelector( s ); }
	function $$( s, c ) { return Array.prototype.slice.call( ( c || d ).querySelectorAll( s ) ); }
	function esc( s ) { return String( s == null ? '' : s ).replace( /[&<>"']/g, function ( c ) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ c ]; } ); }

	var ust = $( '.orion-ust' ), bar = $( '.orion-ilerleme' ), tik = false;
	var mBtn = $( '.orion-mobil-btn' ), mNav = $( '.orion-nav' ), tepeEl = $( '.orion-tepe' );
	if ( mBtn && mNav ) {
		var altLiler = $$( '.orion-nav__oge-alt', mNav );

		function tepeBoyGuncelle() {
			var refEl = ust || tepeEl;
			var altKenar = refEl ? Math.max( 52, Math.round( refEl.getBoundingClientRect().bottom ) ) : 58;
			d.documentElement.style.setProperty( '--orion-tepe-alt', altKenar + 'px' );
		}

		function menuKapat() {
			mNav.classList.remove( 'is-acik' );
			mBtn.classList.remove( 'is-acik' );
			mBtn.setAttribute( 'aria-expanded', 'false' );
			d.body.classList.remove( 'orion-menu-acik' );
			altLiler.forEach( function ( li ) {
				li.classList.remove( 'is-alt-acik' );
				var b = $( '.orion-nav__alt-btn', li );
				if ( b ) b.setAttribute( 'aria-expanded', 'false' );
			} );
		}

		function menuDurumAyarla( acik ) {
			if ( acik ) {
				tepeBoyGuncelle();
				mNav.classList.add( 'is-acik' );
				mBtn.classList.add( 'is-acik' );
				mBtn.setAttribute( 'aria-expanded', 'true' );
				d.body.classList.add( 'orion-menu-acik' );
			} else {
				menuKapat();
			}
		}

		mBtn.addEventListener( 'click', function ( e ) {
			e.preventDefault();
			e.stopPropagation();
			menuDurumAyarla( ! mNav.classList.contains( 'is-acik' ) );
		} );

		altLiler.forEach( function ( li ) {
			var b = $( '.orion-nav__alt-btn', li );
			if ( ! b ) return;
			b.addEventListener( 'click', function ( e ) {
				e.preventDefault();
				e.stopPropagation();
				var acik = li.classList.toggle( 'is-alt-acik' );
				b.setAttribute( 'aria-expanded', acik ? 'true' : 'false' );
			} );
		} );

		$$( 'a', mNav ).forEach( function ( a ) {
			a.addEventListener( 'click', function () { menuKapat(); } );
		} );

		d.addEventListener( 'keydown', function ( e ) {
			if ( e.key === 'Escape' && mNav.classList.contains( 'is-acik' ) ) menuKapat();
		} );

		d.addEventListener( 'click', function ( e ) {
			if ( ! mNav.classList.contains( 'is-acik' ) ) return;
			if ( ! mNav.contains( e.target ) && ! mBtn.contains( e.target ) ) menuKapat();
		} );

		w.addEventListener( 'resize', function () {
			if ( w.innerWidth > 900 && mNav.classList.contains( 'is-acik' ) ) {
				menuKapat();
			} else if ( mNav.classList.contains( 'is-acik' ) ) {
				tepeBoyGuncelle();
			}
		} );
	}

	function mobilTumuBagla( btnId, kapsayiciId, kapaliTr, kapaliEn ) {
		var btn = $( '#' + btnId ), kutu = $( '#' + kapsayiciId );
		if ( ! btn || ! kutu ) return;
		btn.addEventListener( 'click', function () {
			var acik = kutu.classList.toggle( 'is-tumu-acik' );
			btn.setAttribute( 'aria-expanded', acik ? 'true' : 'false' );
			var sp = $( 'span', btn );
			var isEn = d.documentElement.lang === 'en-US';
			if ( sp ) sp.textContent = acik ? ( isEn ? 'Show Less' : 'Daha Az Göster' ) : ( isEn ? kapaliEn : kapaliTr );
		} );
	}
	mobilTumuBagla( 'orion-hizmet-tumu-btn', 'hizmetler', 'Tüm Hizmetleri Gör (10)', 'View All Services (10)' );
	function kaydir() {
		var y = w.scrollY, h = d.documentElement.scrollHeight - w.innerHeight;
		if ( ust ) ust.classList.toggle( 'is-kaydirildi', y > 20 );
		if ( bar ) bar.style.setProperty( '--p', h > 0 ? y / h : 0 );
		tik = false;
	}
	w.addEventListener( 'scroll', function () { if ( ! tik ) { tik = true; requestAnimationFrame( kaydir ); } }, { passive: true } );
	kaydir();

	function sayac( el ) {
		var hedef = parseFloat( el.dataset.hedef ) || 0, ayrac = el.dataset.ayrac, t0 = null, sure = 2200;
		function bicim( n ) { return ayrac ? Math.round( n ).toLocaleString( 'tr-TR' ) : Math.round( n ); }
		if ( azHareket ) { el.textContent = bicim( hedef ); return; }
		function adim( t ) {
			if ( ! t0 ) t0 = t;
			var p = Math.min( 1, ( t - t0 ) / sure ), e = 1 - Math.pow( 1 - p, 4 );
			el.textContent = bicim( hedef * e );
			if ( p < 1 ) requestAnimationFrame( adim );
		}
		requestAnimationFrame( adim );
	}
	var io = 'IntersectionObserver' in w ? new IntersectionObserver( function ( ents ) {
		ents.forEach( function ( e ) {
			if ( ! e.isIntersecting ) return;
			e.target.classList.add( 'is-gorundu' );
			$$( '.orion-sayac', e.target ).forEach( function ( s ) { if ( ! s.dataset.bitti ) { s.dataset.bitti = 1; sayac( s ); } } );
			io.unobserve( e.target );
		} );
	}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' } ) : null;
	function gozle( kok ) {
		$$( '.orion-reveal, .orion-panel, .orion-rakamlar', kok ).forEach( function ( el ) {
			io ? io.observe( el ) : el.classList.add( 'is-gorundu' );
		} );
	}
	$$( '.orion-panel__grafik span' ).forEach( function ( s, i ) { s.style.setProperty( '--n', i ); } );
	gozle( d );

	$$( '.orion-donen' ).forEach( function ( el ) {
		var i = 0;
		function getList() { return ( el.dataset.kelimeler || '' ).split( '|' ).filter( Boolean ); }
		function yaz( s ) {
			el.innerHTML = ' ' + s.split( '' ).map( function ( c, j ) { return '<span class="k" style="transition-delay:' + j * 35 + 'ms">' + ( c === ' ' ? '&nbsp;' : esc( c ) ) + '</span>'; } ).join( '' );
			requestAnimationFrame( function () { requestAnimationFrame( function () { $$( '.k', el ).forEach( function ( x ) { x.classList.add( 'on' ); } ); } ); } );
		}
		el._orionYaz = function () { var k = getList(); if ( k.length ) yaz( k[ i % k.length ] ); };
		var k0 = getList();
		if ( k0.length < 2 ) return;
		yaz( k0[ 0 ] );
		if ( ! azHareket ) setInterval( function () { var k = getList(); if ( k.length < 2 ) return; i = ( i + 1 ) % k.length; yaz( k[ i ] ); }, 2800 );
	} );

	var cv = $( '.orion-gokyuzu' );
	if ( cv && cv.getContext && ! azHareket ) {
		var cx = cv.getContext( '2d' ), yildiz = [], W, H, dpr = Math.min( 2, w.devicePixelRatio || 1 ), fare = { x: -999, y: -999 }, gorunur = true;
		function boyut() {
			W = cv.offsetWidth; H = cv.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform( dpr, 0, 0, dpr, 0, 0 );
			var n = Math.min( 110, Math.floor( W * H / 13000 ) ); yildiz = [];
			for ( var i = 0; i < n; i++ ) yildiz.push( { x: Math.random() * W, y: Math.random() * H, vx: ( Math.random() - .5 ) * .18, vy: ( Math.random() - .5 ) * .18, r: Math.random() * 1.4 + .3, f: Math.random() * 6.28 } );
		}
		boyut(); w.addEventListener( 'resize', boyut );
		cv.parentNode.addEventListener( 'mousemove', function ( e ) { var r = cv.getBoundingClientRect(); fare.x = e.clientX - r.left; fare.y = e.clientY - r.top; } );
		cv.parentNode.addEventListener( 'mouseleave', function () { fare.x = fare.y = -999; } );
		if ( io ) new IntersectionObserver( function ( e ) { gorunur = e[ 0 ].isIntersecting; } ).observe( cv );
		( function ciz( t ) {
			requestAnimationFrame( ciz );
			if ( ! gorunur ) return;
			cx.clearRect( 0, 0, W, H );
			for ( var i = 0; i < yildiz.length; i++ ) {
				var a = yildiz[ i ];
				a.x += a.vx; a.y += a.vy;
				if ( a.x < 0 || a.x > W ) a.vx *= -1;
				if ( a.y < 0 || a.y > H ) a.vy *= -1;
				var fx = a.x - fare.x, fy = a.y - fare.y, fd = fx * fx + fy * fy;
				if ( fd < 22000 ) { a.x += fx * .006; a.y += fy * .006; }
				for ( var j = i + 1; j < yildiz.length; j++ ) {
					var b = yildiz[ j ], dx = a.x - b.x, dy = a.y - b.y, dd = dx * dx + dy * dy;
					if ( dd < 15000 ) { cx.strokeStyle = 'rgba(201,165,90,' + ( .16 * ( 1 - dd / 15000 ) ) + ')'; cx.lineWidth = .6; cx.beginPath(); cx.moveTo( a.x, a.y ); cx.lineTo( b.x, b.y ); cx.stroke(); }
				}
				var p = .55 + Math.sin( t / 900 + a.f ) * .45;
				cx.fillStyle = 'rgba(232,207,142,' + p + ')'; cx.beginPath(); cx.arc( a.x, a.y, a.r, 0, 6.283 ); cx.fill();
			}
		} )( 0 );
	}

	if ( ! dokunmatik && ! azHareket ) {
		d.addEventListener( 'pointermove', function ( e ) {
			var k = e.target.closest && e.target.closest( '.orion-isik' );
			if ( k ) { var r = k.getBoundingClientRect(); k.style.setProperty( '--mx', e.clientX - r.left + 'px' ); k.style.setProperty( '--my', e.clientY - r.top + 'px' ); }
		}, { passive: true } );
		$$( '.orion-miknatis' ).forEach( function ( m ) {
			m.addEventListener( 'pointermove', function ( e ) { var r = m.getBoundingClientRect(); m.style.transform = 'translate(' + ( e.clientX - r.left - r.width / 2 ) * .25 + 'px,' + ( e.clientY - r.top - r.height / 2 ) * .35 + 'px)'; } );
			m.addEventListener( 'pointerleave', function () { m.style.transform = ''; } );
		} );
		$$( '.orion-egim' ).forEach( function ( p ) {
			p.addEventListener( 'pointermove', function ( e ) { var r = p.getBoundingClientRect(), x = ( e.clientX - r.left ) / r.width - .5, y = ( e.clientY - r.top ) / r.height - .5; p.style.transform = 'perspective(1000px) rotateY(' + x * 10 + 'deg) rotateX(' + -y * 10 + 'deg)'; } );
			p.addEventListener( 'pointerleave', function () { p.style.transform = ''; } );
		} );
	}

	var HABER_KAPAKLARI = {
		Vergi: [
			'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
			'https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=900&q=80',
			'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80'
		],
		SGK: [
			'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=900&q=80',
			'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
			'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80'
		],
		Muhasebe: [
			'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
			'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80',
			'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80'
		],
		Ekonomi: [
			'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
			'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=900&q=80',
			'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=900&q=80'
		],
		Piyasa: [
			'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80',
			'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=900&q=80',
			'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=900&q=80'
		]
	};
	function haberKapakSec( n, i ) {
		var havuz = HABER_KAPAKLARI[ n.etiket ] || HABER_KAPAKLARI.Ekonomi;
		var h = i || 0, s = n.baslik || '';
		for ( var k = 0; k < s.length; k++ ) h = ( h * 31 + s.charCodeAt( k ) ) >>> 0;
		return havuz[ h % havuz.length ];
	}
	function haberKart( n, i ) {
		var yedek = haberKapakSec( n, i );
		var kapak = n.gorsel || yedek;
		var g = '<img src="' + esc( kapak ) + '" alt="' + esc( n.baslik || '' ) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=\'' + yedek + '\'">';
		return '<article class="orion-haber orion-reveal is-gorundu" style="--i:' + i + '" data-etiket="' + esc( n.etiket ) + '"><a href="' + esc( n.link ) + '" target="_blank" rel="noopener nofollow"><figure>' + g + '<span class="orion-haber__etiket">' + esc( n.etiket ) + '</span></figure><div class="orion-haber__govde"><h3>' + esc( n.baslik ) + '</h3><p>' + esc( n.ozet ) + '</p><footer><span>' + esc( n.kaynak ) + '</span><time>' + esc( n.once ) + '</time></footer></div></a></article>';
	}
	$$( '.orion-haberler' ).forEach( function ( kutu ) {
		var izgara = $( '.orion-haberler__izgara', kutu ), bos = $( '.orion-haber-bos--filtre', kutu ), sinir = parseInt( kutu.dataset.adet || '7', 10 ), aktif = '*';
		function uygula() {
			var say = 0;
			$$( '.orion-haber', izgara ).forEach( function ( h ) {
				var eslesir = aktif === '*' || h.dataset.etiket === aktif;
				var goster = eslesir && say < sinir;
				if ( goster ) { say++; h.classList.add( 'is-gorundu' ); }
				h.classList.toggle( 'is-gizli', ! goster );
			} );
			if ( bos ) bos.hidden = say > 0;
		}
		$$( '.orion-haberler__filtre button', kutu ).forEach( function ( b ) {
			b.addEventListener( 'click', function () {
				$$( '.orion-haberler__filtre button', kutu ).forEach( function ( x ) { x.setAttribute( 'aria-selected', 'false' ); } );
				b.setAttribute( 'aria-selected', 'true' ); aktif = b.dataset.filtre; uygula();
			} );
		} );
		$$( 'img', izgara ).forEach( function ( im ) { im.addEventListener( 'error', function () { im.remove(); } ); } );
		if ( ! C.rest ) return;
		function yenile() {
			if ( d.hidden ) return;
			fetch( C.rest + 'haberler?adet=' + Math.max( sinir, 30 ) ).then( function ( r ) { return r.json(); } ).then( function ( liste ) {
				if ( ! Array.isArray( liste ) || ! liste.length ) return;
				var eski = $$( '.orion-haber h3', izgara ).map( function ( h ) { return h.textContent; } );
				izgara.innerHTML = liste.map( haberKart ).join( '' );
				$$( '.orion-haber', izgara ).forEach( function ( h ) {
					if ( eski.length && eski.indexOf( $( 'h3', h ).textContent ) < 0 ) h.classList.add( 'is-yeni' );
					var im = $( 'img', h ); if ( im ) im.addEventListener( 'error', function () { im.remove(); } );
				} );
				uygula();
				var tm = $( '.orion-haberler__canli time', kutu );
				if ( tm ) tm.textContent = new Date().toLocaleTimeString( 'tr-TR', { hour: '2-digit', minute: '2-digit' } );
			} ).catch( function () {} );
		}
		if ( C.canli ) yenile();
		setInterval( yenile, 5 * 60 * 1000 );
	} );
	if ( C.canli && C.rest ) {
		fetch( C.rest + 'kurlar' ).then( function ( r ) { return r.json(); } ).then( function ( v ) {
			var s = $( '.orion-serit' );
			if ( s && v && v.seritHtml ) s.outerHTML = v.seritHtml;
		} ).catch( function () {} );
	}

	$$( '.orion-form' ).forEach( function ( f ) {
		f.addEventListener( 'submit', function ( e ) {
			e.preventDefault();
			var durum = $( '.orion-form__durum', f ), btn = $( 'button', f ), veri = {};
			new FormData( f ).forEach( function ( v, k ) { veri[ k ] = v; } );
			veri.sayfa = location.href; veri.lang = d.documentElement.lang === 'en-US' ? 'en' : 'tr';
			var isEn = veri.lang === 'en';

			function gosterBasari( mesaj ) {
				durum.className = 'orion-form__durum ok';
				var baslik = isEn ? 'Thank You — Request Received' : 'Teşekkürler — Talebiniz Alındı';
				durum.innerHTML = '<div class="orion-ori-tesekkur">' +
					'<div class="orion-ori-tesekkur__avatar"><img src="/orionweb/assets/img/ori-memnun.png" width="64" height="63" alt="ORI"></div>' +
					'<div class="orion-ori-tesekkur__govde"><b>' + esc( baslik ) + '</b><span>' + esc( mesaj ) + '</span></div>' +
				'</div>';
				f.reset();
			}

			btn.disabled = true; durum.className = 'orion-form__durum'; durum.textContent = isEn ? 'Sending…' : 'Gönderiliyor…';
			fetch( C.rest + 'iletisim', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify( veri ) } )
				.then( function ( r ) {
					var ct = ( r.headers.get( 'content-type' ) || '' ).toLowerCase();
					if ( ct.indexOf( 'application/json' ) === -1 ) throw new Error( 'no_api' );
					return r.json().then( function ( j ) { return { ok: r.ok, j: j }; } );
				} )
				.then( function ( s ) {
					if ( s.ok ) {
						gosterBasari( s.j.mesaj );
					} else {
						durum.className = 'orion-form__durum hata';
						durum.textContent = s.j.message || ( isEn ? 'An error occurred.' : 'Bir hata oluştu.' );
					}
				} )
				.catch( function () {
					// Statik yansıma veya API erişilemediğinde doğrudan info@oriondenetim.com.tr adresine FormSubmit üzerinden gönder
					var ad = String( veri.ad || '' ).trim();
					var tel = String( veri.telefon || '' ).trim();
					var mail = String( veri.eposta || '' ).trim();
					if ( ad.length < 2 || ( tel.replace( /\D/g, '' ).length < 10 && ! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test( mail ) ) ) {
						durum.className = 'orion-form__durum hata';
						durum.textContent = isEn ? 'Please enter your name and a valid phone number or email.' : 'Lütfen adınızı ve geçerli bir telefon ya da e-posta girin.';
						return;
					}
					if ( ! veri.kvkk ) {
						durum.className = 'orion-form__durum hata';
						durum.textContent = isEn ? 'Please confirm the KVKK checkbox.' : 'Lütfen KVKK aydınlatma metnini onaylayın.';
						return;
					}
					return fetch( 'https://formsubmit.co/ajax/info@oriondenetim.com.tr', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
						body: JSON.stringify( {
							'Ad Soyad': ad,
							'Telefon': tel,
							'E-posta': mail || '-',
							'Hizmet': veri.hizmet || '-',
							'Mesaj': veri.mesaj || '-',
							'Sayfa': veri.sayfa,
							_subject: '[Orion Web] Yeni Ön Görüşme Talebi: ' + ad,
							_replyto: mail || undefined,
							_template: 'table',
							_captcha: 'false'
						} )
					} ).then( function ( r2 ) {
						if ( ! r2.ok ) throw new Error( 'fallback_fail' );
						gosterBasari( isEn
							? 'Thank you, ' + ad + '! Your request has been sent to info@oriondenetim.com.tr.'
							: 'Teşekkürler ' + ad + '! Talebiniz info@oriondenetim.com.tr adresine iletildi, en geç 1 iş günü içinde dönüş yapacağız.' );
					} ).catch( function () {
						durum.className = 'orion-form__durum hata';
						durum.textContent = ( isEn ? 'Connection error. Please call us: ' : 'Bağlantı hatası. Lütfen bizi arayın: ' ) + ( C.tel || '' );
					} );
				} )
				.then( function () { btn.disabled = false; } );
		} );
	} );

	var ai = $( '.orion-ai' );
	if ( ai ) {
		var ac = $( '.orion-ai__ac', ai ), panel = $( '.orion-ai__panel', ai ), akis = $( '.orion-ai__akis', ai ), form = $( '.orion-ai__form', ai ), inp = $( 'input', form ), gecmis = [], bekliyor = false;
		try { gecmis = JSON.parse( sessionStorage.getItem( 'orion_ai' ) || '[]' ); } catch ( x ) { gecmis = []; }

		function md( t ) {
			var s = esc( t );
			s = s.replace( /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g, '<a href="$2">$1</a>' );
			s = s.replace( /\*\*([^*]+)\*\*/g, '<strong>$1</strong>' ).replace( /(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>' );
			return s.split( /\n{2,}/ ).map( function ( p ) {
				var satir = p.split( '\n' );
				if ( satir.every( function ( l ) { return /^\s*[-•*]\s+/.test( l ) || ! l.trim(); } ) ) return '<ul>' + satir.filter( function ( l ) { return l.trim(); } ).map( function ( l ) { return '<li>' + l.replace( /^\s*[-•*]\s+/, '' ) + '</li>'; } ).join( '' ) + '</ul>';
				var html = '', liste = '';
				satir.forEach( function ( l ) {
					if ( /^\s*[-•*]\s+/.test( l ) ) { liste += '<li>' + l.replace( /^\s*[-•*]\s+/, '' ) + '</li>'; }
					else { if ( liste ) { html += '<ul>' + liste + '</ul>'; liste = ''; } html += ( html && ! /<\/ul>$/.test( html ) ? '<br>' : '' ) + l; }
				} );
				if ( liste ) html += '<ul>' + liste + '</ul>';
				return '<p>' + html + '</p>';
			} ).join( '' );
		}
		function ekle( rol, metin, kaydet ) {
			var m = d.createElement( 'div' );
			m.className = 'orion-ai__msj orion-ai__msj--' + rol;
			m.innerHTML = rol === 'asistan' ? md( metin ) : esc( metin );
			akis.appendChild( m ); akis.scrollTop = akis.scrollHeight;
			if ( kaydet !== false ) { gecmis.push( { rol: rol, metin: metin } ); try { sessionStorage.setItem( 'orion_ai', JSON.stringify( gecmis.slice( -30 ) ) ); } catch ( x ) {} }
			return m;
		}
		function baslat() {
			if ( akis.childNodes.length ) return;
			var isEn = d.documentElement.lang === 'en-US';
			var msg = isEn
				? 'Hello! I am **ORI** — the digital financial assistant of **Orion Audit & CPA Advisory**.\n\nHow may I assist you with company formation, tax, social security, e-Invoice, or advisory processes?'
				: 'Merhaba! Ben **ORI** — **' + ( C.firma || 'Orion Denetim Mali Müşavirlik' ) + '** dijital mali asistanıyım.\n\nŞirket kuruluşu, vergi, SGK, e-fatura ve danışmanlık süreçlerimiz hakkında size nasıl yardımcı olabilirim?';
			ekle( 'asistan', msg, false );
			gecmis.forEach( function ( g ) { ekle( g.rol, g.metin, false ); } );
		}
		function ac_kapa( ac_ ) {
			ai.dataset.acik = ac_; ac.setAttribute( 'aria-expanded', ac_ ); panel.hidden = ! ac_;
			if ( ac_ ) { baslat(); setTimeout( function () { inp.focus(); }, 200 ); ai.classList.remove( 'is-selam' ); }
		}
		ac.addEventListener( 'click', function () { ac_kapa( ai.dataset.acik !== 'true' ); } );
		$( '.orion-ai__kapat', ai ).addEventListener( 'click', function () { ac_kapa( false ); ac.focus(); } );
		d.addEventListener( 'keydown', function ( e ) { if ( e.key === 'Escape' && ai.dataset.acik === 'true' ) ac_kapa( false ); } );

		function gonder( q ) {
			q = ( q || '' ).trim();
			if ( ! q || bekliyor ) return;
			bekliyor = true; ekle( 'kullanici', q ); inp.value = '';
			var y = d.createElement( 'div' ); y.className = 'orion-ai__msj orion-ai__msj--asistan orion-ai__yaziyor'; y.innerHTML = '<i></i><i></i><i></i>';
			akis.appendChild( y ); akis.scrollTop = akis.scrollHeight;
			fetch( C.rest + 'sohbet', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify( { mesajlar: gecmis.slice( -12 ), lang: d.documentElement.lang === 'en-US' ? 'en' : 'tr' } ) } )
				.then( function ( r ) { return r.json(); } )
				.then( function ( j ) { y.remove(); ekle( 'asistan', j.cevap || 'Şu an yanıt veremiyorum. Lütfen bizi arayın: ' + ( C.tel || '' ) ); } )
				.catch( function () { y.remove(); ekle( 'asistan', 'Bağlantı sorunu yaşandı. Bize **' + ( C.tel || '' ) + '** numarasından ulaşabilirsiniz.', false ); } )
				.then( function () { bekliyor = false; } );
		}
		form.addEventListener( 'submit', function ( e ) { e.preventDefault(); gonder( inp.value ); } );
		$$( '.orion-ai__oneriler button', ai ).forEach( function ( b ) { b.addEventListener( 'click', function () { gonder( b.textContent ); } ); } );
	}

	// =========================================================================
	// v3 · Gece / Gündüz Modu (Dark / Light Theme Toggle)
	// =========================================================================
	var temaBtn = $( '#orion-tema-toggle' );
	var kayitliTema = localStorage.getItem( 'orion_tema' );
	if ( kayitliTema === 'acik' ) {
		d.documentElement.setAttribute( 'data-tema', 'acik' );
	}
	if ( temaBtn ) {
		temaBtn.addEventListener( 'click', function () {
			var suanki = d.documentElement.getAttribute( 'data-tema' );
			var yeni = suanki === 'acik' ? 'koyu' : 'acik';
			if ( yeni === 'acik' ) {
				d.documentElement.setAttribute( 'data-tema', 'acik' );
				localStorage.setItem( 'orion_tema', 'acik' );
			} else {
				d.documentElement.removeAttribute( 'data-tema' );
				localStorage.removeItem( 'orion_tema' );
			}
		} );
	}

	// =========================================================================
	// v13 · Canlı Vergi & SGK Takvimi Otomatik Günceleme (Üst & Yan Takvim)
	// =========================================================================
	( function canliTakvimGuncelle() {
		var SABIT_TATILLER = { '01-01': 1, '04-23': 1, '05-01': 1, '05-19': 1, '07-15': 1, '08-30': 1, '10-29': 1 };
		var AYLAR_TR = [ '', 'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık' ];
		var AYLAR_KISA = [ '', 'Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara' ];
		function p2( n ) { return ( n < 10 ? '0' : '' ) + n; }
		function isGunu( dt ) {
			var c = new Date( dt.getTime() );
			while ( true ) {
				var g = c.getDay(), md = p2( c.getMonth() + 1 ) + '-' + p2( c.getDate() );
				if ( g !== 0 && g !== 6 && ! SABIT_TATILLER[ md ] ) break;
				c.setDate( c.getDate() + 1 );
			}
			return c;
		}
		function hesaplaYaklasanlar( limit ) {
			var simdi = new Date(), bugun = new Date( simdi.getFullYear(), simdi.getMonth(), simdi.getDate() ), liste = [];
			function ekleTarih( y, m, gun, ad, aciklama ) {
				var ham = gun === 'son' ? new Date( y, m, 0 ) : new Date( y, m - 1, gun );
				var dt = isGunu( ham ), fark = Math.round( ( dt - bugun ) / 86400000 );
				if ( fark >= 0 ) {
					liste.push( {
						ad: ad,
						aciklama: aciklama,
						gun: p2( dt.getDate() ),
						ayKisa: AYLAR_KISA[ dt.getMonth() + 1 ],
						iso: dt.getFullYear() + '-' + p2( dt.getMonth() + 1 ) + '-' + p2( dt.getDate() ),
						tarih: dt.getDate() + ' ' + AYLAR_TR[ dt.getMonth() + 1 ],
						kalan: fark
					} );
				}
			}
			for ( var i = 0; i < 6; i++ ) {
				var ref = new Date( bugun.getFullYear(), bugun.getMonth() + i, 1 );
				var y = ref.getFullYear(), m = ref.getMonth() + 1;
				var pm = AYLAR_TR[ new Date( y, m - 2, 1 ).getMonth() + 1 ];
				ekleTarih( y, m, 26, 'Muhtasar ve Prim Hizmet', pm + ' dönemi muhtasar ve prim hizmet beyannamesi ile damga vergisi beyanı ve ödemesi.' );
				ekleTarih( y, m, 28, 'KDV Beyannamesi', pm + ' dönemi katma değer vergisi beyannamesi ve ödemesi.' );
				ekleTarih( y, m, 'son', 'SGK Prim Ödemesi', pm + ' ayına ait SGK primlerinin son ödeme günü.' );
				if ( m === 1 ) ekleTarih( y, 1, 31, 'MTV 1. Taksit', 'Motorlu taşıtlar vergisi birinci taksit ödemesi.' );
				if ( m === 3 ) ekleTarih( y, 3, 31, 'Yıllık Gelir Vergisi', ( y - 1 ) + ' yılı gelir vergisi beyannamesi ve 1. taksit ödemesi.' );
				if ( m === 4 ) ekleTarih( y, 4, 30, 'Kurumlar Vergisi', ( y - 1 ) + ' yılı kurumlar vergisi beyannamesi ve ödemesi.' );
				if ( m === 5 ) {
					ekleTarih( y, 5, 17, 'Geçici Vergi (1. Dönem)', 'Ocak-Mart dönemi geçici vergi beyannamesi ve ödemesi.' );
					ekleTarih( y, 5, 31, 'Emlak Vergisi 1. Taksit', 'Emlak vergisi birinci taksit ödemesi.' );
				}
				if ( m === 7 ) {
					ekleTarih( y, 7, 31, 'Gelir Vergisi 2. Taksit', 'Yıllık gelir vergisi ikinci taksit ödemesi.' );
					ekleTarih( y, 7, 31, 'MTV 2. Taksit', 'Motorlu taşıtlar vergisi ikinci taksit ödemesi.' );
				}
				if ( m === 8 ) ekleTarih( y, 8, 17, 'Geçici Vergi (2. Dönem)', 'Nisan-Haziran dönemi geçici vergi beyannamesi ve ödemesi.' );
				if ( m === 11 ) {
					ekleTarih( y, 11, 17, 'Geçici Vergi (3. Dönem)', 'Temmuz-Eylül dönemi geçici vergi beyannamesi ve ödemesi.' );
					ekleTarih( y, 11, 30, 'Emlak Vergisi 2. Taksit', 'Emlak vergisi ikinci taksit ödemesi.' );
				}
			}
			ekleTarih( 2026, 12, 29, 'Tecil ve Taksitlendirme', 'Vergi ve SGK borçları tecil ve taksitlendirme son günü.' );
			liste.sort( function ( a, b ) { return a.kalan - b.kalan; } );
			return liste.slice( 0, limit );
		}

		var heroTakvimListeler = $$( '#orion-hero-takvim-liste' );
		var ustIzgaralar = $$( '.orion-takvim-modern__izgara' );
		var yanTakvimler = $$( '.orion-takvim' );
		if ( ! heroTakvimListeler.length && ! ustIzgaralar.length && ! yanTakvimler.length ) return;

		var yaklasan = hesaplaYaklasanlar( 12 );
		if ( ! yaklasan.length ) return;

		var hatirlatIkon = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="12" y1="14" x2="12" y2="18"/><line x1="10" y1="16" x2="14" y2="16"/></svg>';

		heroTakvimListeler.forEach( function ( kutu ) {
			var satirlarHtml = yaklasan.slice( 0, 8 ).map( function ( o ) {
				var acil = o.kalan <= 5 ? ' is-acil' : '';
				var etiket = o.kalan === 0 ? 'Bugün' : ( o.kalan + ' gün' );
				return '<a href="/mali-gundem/#vergi-takvimi" class="orion-hero-takvim__satir' + acil + '" title="' + esc( o.ad ) + ' detaylarını incele">' +
					'<time class="orion-hero-takvim__gun" datetime="' + esc( o.iso ) + '"><b>' + esc( o.gun ) + '</b><span>' + esc( o.ayKisa ) + '</span></time>' +
					'<div class="orion-hero-takvim__bilgi"><h3>' + esc( o.ad ) + '</h3><p>' + esc( o.tarih ) + '</p></div>' +
					'<div class="orion-hero-takvim__sag">' +
						'<span class="orion-hero-takvim__kalan">' + esc( etiket ) + '</span>' +
						'<span class="orion-hero-takvim__ok" aria-hidden="true">→</span>' +
					'</div>' +
				'</a>';
			} ).join( '' );
			kutu.innerHTML = '<div class="orion-hero-takvim__grup">' + satirlarHtml + '</div><div class="orion-hero-takvim__grup" aria-hidden="true">' + satirlarHtml + '</div>';
		} );

		$$( '.orion-hero-takvim__pencere' ).forEach( function ( pencere ) {
			if ( pencere.dataset.akisHazir ) return;
			pencere.dataset.akisHazir = '1';
			var duraklat = false;
			var dokunuyor = false;
			var birikim = 0;
			var sonZaman = 0;
			function yariYukseklik() {
				var akis = $( '.orion-hero-takvim__akis', pencere );
				return akis ? akis.scrollHeight / 2 : pencere.scrollHeight / 2;
			}
			pencere.addEventListener( 'mouseenter', function () { duraklat = true; } );
			pencere.addEventListener( 'mouseleave', function () { duraklat = false; } );
			pencere.addEventListener( 'focusin', function () { duraklat = true; } );
			pencere.addEventListener( 'focusout', function () { duraklat = false; } );
			pencere.addEventListener( 'touchstart', function () { dokunuyor = true; }, { passive: true } );
			pencere.addEventListener( 'touchend', function () { setTimeout( function () { dokunuyor = false; }, 1200 ); }, { passive: true } );
			pencere.addEventListener( 'wheel', function ( e ) {
				var yari = yariYukseklik();
				if ( ! yari ) return;
				e.preventDefault();
				var yeni = pencere.scrollTop + e.deltaY;
				if ( yeni < 0 ) yeni += yari;
				if ( yeni >= yari ) yeni -= yari;
				pencere.scrollTop = yeni;
			}, { passive: false } );
			pencere.addEventListener( 'scroll', function () {
				var yari = yariYukseklik();
				if ( ! yari ) return;
				if ( pencere.scrollTop >= yari ) pencere.scrollTop -= yari;
			}, { passive: true } );
			if ( ! azHareket ) {
				function adim( ts ) {
					if ( ! sonZaman ) sonZaman = ts;
					var dt = Math.min( 64, ts - sonZaman );
					sonZaman = ts;
					if ( ! duraklat && ! dokunuyor ) {
						var yari = yariYukseklik();
						if ( yari > 0 ) {
							birikim += ( dt * 24 ) / 1000;
							if ( birikim >= 1 ) {
								var px = Math.floor( birikim );
								birikim -= px;
								var sonraki = pencere.scrollTop + px;
								pencere.scrollTop = sonraki >= yari ? sonraki - yari : sonraki;
							}
						}
					}
					w.requestAnimationFrame( adim );
				}
				w.requestAnimationFrame( adim );
			}
		} );

		ustIzgaralar.forEach( function ( izgara ) {
			izgara.innerHTML = yaklasan.slice( 0, 4 ).map( function ( o, idx ) {
				var acil = o.kalan <= 5 ? ' orion-takvim-kart--acil' : '';
				var etiket = o.kalan === 0 ? 'Bugün Son Gün' : ( o.kalan + ' gün kaldı' );
				return '<article class="orion-takvim-kart' + acil + ' orion-reveal is-gorundu" style="--i:' + idx + '">' +
					'<div class="orion-takvim-kart__ust">' +
						'<div class="orion-takvim-kart__tarih"><b>' + esc( o.gun ) + '</b><span>' + esc( o.ayKisa ) + '</span></div>' +
						'<span class="orion-takvim-kart__rozet"><i></i>' + esc( etiket ) + '</span>' +
					'</div>' +
					'<div class="orion-takvim-kart__govde">' +
						'<h4>' + esc( o.ad ) + '</h4>' +
						'<p>' + esc( o.tarih ) + ' · Resmi Son Gün</p>' +
						'<button type="button" class="orion-takvim-hatirlat" data-ics-iso="' + esc( o.iso ) + '" data-ics-ad="' + esc( o.ad ) + '" data-ics-aciklama="' + esc( o.aciklama ) + '" title="Telefon veya bilgisayar takvimine 1 gün önce bildirimli ekle">' +
							hatirlatIkon + '<span>Hatırlatıcı Ekle</span>' +
						'</button>' +
					'</div>' +
				'</article>';
			} ).join( '' );
		} );

		yanTakvimler.forEach( function ( kutu ) {
			var adet = parseInt( kutu.dataset.adet || '5', 10 );
			var listeKutu = $( '.orion-takvim__liste', kutu );
			var satirlar = yaklasan.slice( 0, adet ).map( function ( o, idx ) {
				var acil = o.kalan <= 5 ? ' orion-takvim__oge--acil' : '';
				var bugunCls = o.kalan === 0 ? ' orion-takvim__kalan--bugun' : '';
				var etiket = o.kalan === 0 ? 'Bugün Son Gün' : ( o.kalan + ' gün kaldı' );
				return '<article class="orion-takvim__oge' + acil + ' orion-reveal is-gorundu" style="--i:' + idx + '">' +
					'<time datetime="' + esc( o.iso ) + '"><b>' + esc( o.gun ) + '</b><span>' + esc( o.ayKisa ) + '</span></time>' +
					'<div class="orion-takvim__detay">' +
						'<div class="orion-takvim__baslik-satir"><h3>' + esc( o.ad ) + '</h3><span class="orion-takvim__kalan' + bugunCls + '"><i></i>' + esc( etiket ) + '</span></div>' +
						'<p>' + esc( o.aciklama ) + '</p>' +
						'<button type="button" class="orion-takvim-hatirlat orion-takvim-hatirlat--yan" data-ics-iso="' + esc( o.iso ) + '" data-ics-ad="' + esc( o.ad ) + '" data-ics-aciklama="' + esc( o.aciklama ) + '" title="Telefon veya bilgisayar takvimine 1 gün önce bildirimli ekle">' +
							hatirlatIkon + '<span>Hatırlatıcı Ekle</span>' +
						'</button>' +
					'</div>' +
				'</article>';
			} ).join( '' );
			if ( listeKutu ) {
				listeKutu.innerHTML = satirlar;
			}
		} );

		function icsTemizle( metin ) {
			return String( metin || '' )
				.replace( /\\/g, '\\\\' )
				.replace( /;/g, '\\;' )
				.replace( /,/g, '\\,' )
				.replace( /\r?\n/g, '\\n' );
		}

		function icsIndir( iso, ad, aciklama ) {
			var parca = String( iso || '' ).split( '-' );
			if ( parca.length !== 3 ) return;
			var y = parca[ 0 ], m = parca[ 1 ], g = parca[ 2 ];
			var dtStart = y + m + g + 'T093000';
			var dtEnd = y + m + g + 'T170000';
			var now = new Date();
			var stamp = now.toISOString().replace( /[-:]/g, '' ).replace( /\.\d{3}Z$/, 'Z' );
			var uid = 'orion-vergi-' + y + m + g + '-' + Math.random().toString( 36 ).slice( 2, 8 ) + '@oriondenetim.com.tr';
			var ozet = 'Son Gün: ' + ad + ' (Orion Mali Müşavirlik)';
			var detay = ( aciklama ? aciklama + '\n\n' : '' ) +
				'Orion Denetim & Mali Müşavirlik\nTel: +90 216 450 40 40 | info@oriondenetim.com.tr\nhttps://orion-malimusavirlik.vercel.app/';

			var ics = [
				'BEGIN:VCALENDAR',
				'VERSION:2.0',
				'PRODID:-//Orion Denetim Mali Musavirlik//Vergi Takvimi//TR',
				'CALSCALE:GREGORIAN',
				'METHOD:PUBLISH',
				'BEGIN:VEVENT',
				'UID:' + uid,
				'DTSTAMP:' + stamp,
				'DTSTART;TZID=Europe/Istanbul:' + dtStart,
				'DTEND;TZID=Europe/Istanbul:' + dtEnd,
				'SUMMARY:' + icsTemizle( ozet ),
				'DESCRIPTION:' + icsTemizle( detay ),
				'LOCATION:GİB / Orion Denetim Mali Müşavirlik',
				'BEGIN:VALARM',
				'TRIGGER:-P1D',
				'ACTION:DISPLAY',
				'DESCRIPTION:' + icsTemizle( 'Yarın Son Gün: ' + ad ),
				'END:VALARM',
				'END:VEVENT',
				'END:VCALENDAR'
			].join( '\r\n' );

			var blob = new Blob( [ ics ], { type: 'text/calendar;charset=utf-8' } );
			var url = URL.createObjectURL( blob );
			var a = d.createElement( 'a' );
			var slug = String( ad || 'vergi' ).toLowerCase().replace( /[^a-z0-9]+/g, '-' ).replace( /^-|-$/g, '' );
			a.href = url;
			a.download = 'orion-' + slug + '-' + iso + '.ics';
			d.body.appendChild( a );
			a.click();
			setTimeout( function () {
				URL.revokeObjectURL( url );
				if ( a.parentNode ) a.parentNode.removeChild( a );
			}, 400 );
		}

		d.addEventListener( 'click', function ( e ) {
			var btn = e.target.closest( '.orion-takvim-hatirlat' );
			if ( ! btn ) return;
			e.preventDefault();
			icsIndir( btn.dataset.icsIso, btn.dataset.icsAd, btn.dataset.icsAciklama );
			var span = $( 'span', btn );
			var eski = span ? span.textContent : '';
			btn.classList.add( 'is-eklendi' );
			if ( span ) span.textContent = d.documentElement.lang === 'en-US' ? 'Added ✓' : 'Takvime İndi ✓';
			setTimeout( function () {
				btn.classList.remove( 'is-eklendi' );
				if ( span && eski ) span.textContent = eski;
			}, 2200 );
		} );
	} )();

	// =========================================================================
	// v5 · Tam Sayfa Türkçe / İngilizce Çeviri Motoru (Her Nokta Çevrilir)
	// =========================================================================
	var TR_TO_EN = {
		"Orion Denetim Mali Müşavirlik | Türkiye Geneli ve Yurt Dışı": "Orion Audit & CPA Advisory | Across Turkey & International",
		"Biz Kimiz? Hakkımızda | Orion Denetim Mali Müşavirlik": "Who Are We? About Us | Orion Audit & CPA Advisory",
		"Mali Gündem: Vergi, SGK ve Ekonomi Haberleri | Orion Denetim Mali Müşavirlik": "Financial Agenda: Tax, Social Security & Economy News | Orion Audit & CPA Advisory",
		"İletişim | Orion Denetim Mali Müşavirlik": "Contact | Orion Audit & CPA Advisory",
		"Sıkça Sorulan Sorular | Orion Denetim Mali Müşavirlik": "Frequently Asked Questions | Orion Audit & CPA Advisory",
		"KVKK Aydınlatma Metni | Orion Denetim Mali Müşavirlik": "Privacy Notice (KVKK) | Orion Audit & CPA Advisory",
		"Sayfa Bulunamadı | Orion Denetim Mali Müşavirlik": "Page Not Found | Orion Audit & CPA Advisory",
		"Orion Denetim Mali Müşavirlik Hizmetleri | Orion Denetim Mali Müşavirlik": "CPA & Financial Advisory Services | Orion Audit & CPA Advisory",
		"İçeriğe geç": "Skip to content",
		"VERGİ TAKVİMİ": "TAX CALENDAR",
		"Orion Denetim": "Orion Advisory",
		"Mali Müşavirlik": "CPA & Advisory",
		"Ana Sayfa": "Home",
		"Hizmetler": "Services",
		"Hakkımızda": "About Us",
		"Referanslar": "References",
		"Mali Gündem": "Tax News",
		"SSS": "FAQ",
		"İletişim": "Contact",
		"Teklif Alın": "Get Proposal",
		"Hizmet veya takvim ara…": "Search services or calendar…",
		"Detaylı İncele": "Explore Details",
		"Detaylı Bilgi": "Learn More",
		"Mali Müşavir": "Certified Public Accountant",
		"Stajyer Mali Müşavir": "CPA Trainee",
		"Muhasebe Meslek Elemanı": "Accounting Specialist",
		"Yaklaşan Beyan ve Ödeme Günleri": "Upcoming Tax & SSI Deadlines",
		"Tüm Takvim →": "Full Calendar →",
		"Tüm Takvimi İncele": "View Full Calendar",
		"Tüm Takvimi İncele →": "View Full Calendar →",
		"GİB & SGK resmî takvimine göre otomatik güncellenir": "Automatically updated per official Revenue & SSI calendar",
		"Türkiye Geneli": "Across Turkey",
		"Pzt-Cum 08:30 - 18:00": "Mon-Fri 08:30 - 18:00",
		"K. Bakkalköy, Ataşehir · Ofis Konumu": "K. Bakkalköy, Ataşehir · Office Location",
		"K. Bakkalköy Mah., Tevfik Fikret Cad., Orhan Apt. No: 40/9, Ataşehir, İstanbul": "K. Bakkalköy Mah., Tevfik Fikret Cad., Orhan Apt. No: 40/9, Ataşehir, Istanbul",
		"Pratik Vergi Hesaplayıcıları →": "Tax Calculators →",
		"Ücretsiz Ön Görüşme / Teklif": "Free Consultation / Proposal",
		"Tüm Hizmetleri Gör (10)": "View All Services (10)",
		"Tüm Soruları Gör": "View All Questions",
		"Daha Az Göster": "Show Less",
		"Hatırlatıcı Ekle": "Add Reminder",
		"Google Maps Yol Tarifi": "Google Maps Directions",
		"Apple Maps Yol Tarifi": "Apple Maps Directions",
		"Mali Müşavirlik & Stratejik Danışmanlık": "CPA Advisory & Strategic Consulting",
		"Mali Müşavirlikte": "New Standard in",
		"güven.": "trust.",
		"Muhasebe, şirket kuruluşu, vergi danışmanlığı, bordro-SGK ve e-dönüşüm süreçlerinizi tek çatı altında, tamamen dijital ve zamanında yönetiyoruz. Siz işinizi büyütün; rakamlarınız": "We manage your accounting, company formation, tax advisory, payroll-SSI, and e-transformation processes under one roof, fully digital and on time. Grow your business; your numbers are in",
		"güvencesinde.": "safe hands.",
		"Ücretsiz Ön Görüşme →": "Free Consultation →",
		"Hizmetlerimizi Keşfedin": "Explore Services",
		"Mevzuata tam uyumlu şeffaf çalışma": "Fully compliant & transparent workflow",
		"%100 dijital evrak süreci": "100% digital document workflow",
		"Aynı gün geri dönüş": "Same-day response",
		"✦ Orion Denetim Mali Müşavirlik": "✦ Orion Audit & CPA Advisory",
		"✦ Orion Denetim Mali Müşavirlik · Çalışma Ekibimiz": "✦ Orion Audit & CPA Advisory · Our Team",
		"Yıllık Kıdem &": "Years Seniority &",
		"Mevzuat Güvencesi": "Regulatory Security",
		"%100 Yasal Uyum & Mesleki Güven": "100% Legal Compliance & Trust",
		"Resmî Takvim": "Official Calendar",
		"Güncel Vergi & SGK Takvimi": "Current Tax & SSI Calendar",
		"Mali yükümlülüklerinizi kaçırmayın; süresi dolan bildirimler otomatik işaretlenir.": "Never miss statutory deadlines; expired filings are automatically marked.",
		"Tüm Takvimi İncele →": "View Full Calendar →",
		"⚠️ Süresi Doldu": "⚠️ Expired",
		"🔔 Bugün Son Gün": "🔔 Due Today",
		"Bugün son gün": "Due Today",
		"BUGÜN": "TODAY",
		"Hizmetlerimiz": "Our Services",
		"İşletmenizin tüm mali süreçleri,": "All financial processes of your business,",
		"tek bir güvenilir adreste.": "in one trusted address.",
		"Kuruluştan büyümeye, her aşamada yanınızdayız. Türkiye geneli ve yurt dışındaki işletmelere dijital ve kurumsal standartlarda kesintisiz hizmet veriyoruz.": "From incorporation to scale-up, we support companies across Turkey and internationally with digital and corporate precision.",
		"Detaylı incele": "Learn more",
		"Diğer hizmetlerimiz": "Other services",
		"Mali Müşavirlik ve Danışmanlık Hizmetleri": "CPA & Financial Advisory Services",
		"Muhasebeden şirket kuruluşuna, vergi danışmanlığından e-dönüşüme kadar işletmenizin ihtiyaç duyduğu tüm mali hizmetler.": "From accounting and company formation to tax advisory and e-transformation, all financial services your business needs.",
		"Türkiye Geneli ve Yurt Dışı · Hizmetlerimiz": "Turkey & International · Services",
		"Muhasebe ve Defter Tutma": "Accounting & Bookkeeping",
		"Muhasebe ve Defter Tutma kapsamında neler yapıyoruz?": "What do we offer under Accounting & Bookkeeping?",
		"Muhasebe ve Defter Tutma | Orion Denetim Mali Müşavirlik": "Accounting & Bookkeeping | Orion Audit & CPA Advisory",
		"Bilanço, işletme ve serbest meslek defterleriniz eksiksiz, zamanında ve mevzuata tam uyumlu tutulur.": "Balance sheet, operating, and self-employment ledgers kept accurately, on time, and fully compliant.",
		"Muhasebe, bir işletmenin hafızasıdır. Orion olarak defterlerinizi yalnızca kayıt altına almıyor; her ay size işinizin gerçek fotoğrafını sunuyoruz. Şahıs şirketinden anonim şirkete kadar tüm işletme türlerinde, dijital altyapımız ve deneyimli kadromuzla muhasebenizi güvenle yönetiyoruz.": "Accounting is the memory of a business. At Orion, we don't just record your books; each month we provide the true financial picture of your company across all entity types with our digital infrastructure and experienced team.",
		"Bilanço esasına göre çift taraflı kayıt": "Double-entry bookkeeping on balance sheet basis",
		"İşletme hesabı ve serbest meslek kazanç defteri": "Operating ledger & self-employment books",
		"Aylık mizan, gelir tablosu ve bilanço raporları": "Monthly trial balance, income statement & balance sheet",
		"Banka, kasa, cari hesap mutabakatları": "Bank, cash & current account reconciliations",
		"Sabit kıymet ve amortisman takibi": "Fixed asset & depreciation tracking",
		"Stok ve maliyet muhasebesi": "Inventory & cost accounting",
		"Şirket Kuruluşu": "Company Formation",
		"Şirket Kuruluşu kapsamında neler yapıyoruz?": "What do we offer under Company Formation?",
		"Şirket Kuruluşu | Orion Denetim Mali Müşavirlik": "Company Formation | Orion Audit & CPA Advisory",
		"Şahıs, limited ve anonim şirket kuruluşunu tek günde, tüm resmi işlemleriyle birlikte tamamlıyoruz.": "Sole proprietorship, LLC (Limited), and JSC (Anonim) incorporation completed seamlessly with all official registrations.",
		"Doğru şirket türünü seçmek, ilk günden itibaren ödeyeceğiniz vergiyi doğrudan etkiler. Şahıs şirketi mi, limited mi, anonim mi? Faaliyetinize, ortaklık yapınıza ve büyüme hedeflerinize göre en avantajlı yapıyı birlikte belirliyor, kuruluşun tüm adımlarını sizin yerinize yönetiyoruz.": "Choosing the right entity type directly impacts your taxes from day one. We analyze your activity, shareholding structure, and growth targets to establish the optimal entity on your behalf.",
		"Şirket türü ve vergi avantajı analizi": "Entity structure & tax advantage analysis",
		"MERSİS kaydı, ana sözleşme ve ticaret sicil işlemleri": "MERSİS registration, Articles of Association & Trade Registry",
		"Vergi dairesi açılış ve yoklama süreci": "Tax office registration & verification process",
		"Genç girişimci istisnası ve teşvik başvuruları": "Young entrepreneur exemption & incentive applications",
		"Banka hesabı, e-imza ve e-tebligat kurulumu": "Corporate bank account, e-signature & e-notification setup",
		"Yabancı ortaklı şirket kuruluşu": "Foreign-owned company incorporation",
		"Vergi Danışmanlığı": "Tax Advisory",
		"Vergi Danışmanlığı kapsamında neler yapıyoruz?": "What do we offer under Tax Advisory?",
		"Vergi Danışmanlığı | Orion Denetim Mali Müşavirlik": "Tax Advisory | Orion Audit & CPA Advisory",
		"Vergi yükünüzü yasal sınırlar içinde optimize ediyor, beyannamelerinizi hatasız ve zamanında veriyoruz.": "We optimize your tax burden within legal boundaries and file all returns accurately and on time.",
		"Vergi mevzuatı neredeyse her ay değişiyor. Orion olarak değişiklikleri sizin yerinize takip ediyor, yasal istisna ve indirimlerden en üst düzeyde yararlanmanızı sağlıyoruz. Amacımız; cezasız, sürprizsiz ve planlı bir vergi yönetimi.": "Tax regulations change frequently. Orion monitors every amendment on your behalf so you maximize legal exemptions and deductions with zero penalties or surprises.",
		"KDV, muhtasar ve prim hizmet beyannameleri": "VAT, withholding & social security tax returns",
		"Geçici vergi, gelir ve kurumlar vergisi beyannameleri": "Provisional, personal income & corporate tax returns",
		"KDV iadesi süreç yönetimi": "VAT refund process management",
		"Yasal vergi planlaması ve teşvik analizi": "Legal tax planning & incentive analysis",
		"Vergi dairesi yazışmaları ve izahat süreçleri": "Tax authority correspondence & clarification filings",
		"Uzlaşma ve pişmanlık başvuruları": "Settlement & voluntary disclosure filings",
		"Bordro ve SGK İşlemleri": "Payroll & Social Security (SSI)",
		"Bordro ve SGK İşlemleri kapsamında neler yapıyoruz?": "What do we offer under Payroll & SSI?",
		"Bordro ve SGK İşlemleri | Orion Denetim Mali Müşavirlik": "Payroll & SSI Services | Orion Audit & CPA Advisory",
		"Personel giriş-çıkışından aylık bordroya, SGK teşviklerinden kıdem hesabına kadar tüm İK süreçleri.": "End-to-end HR compliance from onboarding/offboarding to monthly payroll, SSI incentives, and severance calculations.",
		"Personel süreçlerindeki küçük bir hata, büyük idari para cezalarına yol açabilir. Bordro ve SGK işlemlerinizi uzman ekibimizle eksiksiz yönetiyor, yararlanabileceğiniz tüm SGK teşviklerini düzenli olarak tarıyoruz.": "Even minor payroll errors can lead to administrative fines. Our team handles all SSI and payroll filings accurately while screening all eligible employment incentives.",
		"Aylık ücret bordrosu ve puantaj": "Monthly payroll & timesheet processing",
		"SGK işe giriş / işten çıkış bildirgeleri": "SSI employee onboarding & termination filings",
		"Muhtasar ve prim hizmet beyannamesi": "Combined withholding & SSI premium returns",
		"SGK teşvik analizi ve uygulaması": "SSI employment incentive analysis & application",
		"Kıdem ve ihbar tazminatı hesaplamaları": "Severance & notice pay calculations",
		"İşyeri tescil ve SGK yazışmaları": "Workplace registration & SSI correspondence",
		"E-Dönüşüm (e-Fatura, e-Defter)": "E-Transformation (e-Invoice, e-Ledger)",
		"E-Dönüşüm (e-Fatura, e-Defter) kapsamında neler yapıyoruz?": "What do we offer under E-Transformation?",
		"E-Dönüşüm (e-Fatura, e-Defter) | Orion Denetim Mali Müşavirlik": "E-Transformation | Orion Audit & CPA Advisory",
		"e-Fatura, e-Arşiv, e-Defter ve e-İrsaliye geçişinizi sorunsuz yönetiyor, sistemlerinizi entegre ediyoruz.": "Seamless migration to e-Invoice, e-Archive, e-Ledger, and e-Waybill with full software integration.",
		"Dijital vergi dünyasına geçiş artık bir zorunluluk. Ciro sınırını aşan veya sektörü gereği zorunlu tutulan işletmelerin e-dönüşüm süreçlerini planlıyor, doğru entegratör seçiminden personel eğitimine kadar uçtan uca yönetiyoruz.": "Digital tax compliance is now mandatory. We plan and execute your e-transformation end-to-end, from selecting the right integrator to training your team.",
		"e-Fatura ve e-Arşiv geçişi": "e-Invoice & e-Archive transition",
		"e-Defter oluşturma ve berat yükleme": "e-Ledger generation & official certificate upload",
		"e-İrsaliye ve e-SMM kurulumu": "e-Waybill & e-Self-Employment Receipt setup",
		"Muhasebe ve ön muhasebe entegrasyonu": "Accounting & ERP integration",
		"Zorunluluk takibi ve süre yönetimi": "Mandatory threshold & deadline tracking",
		"Personel ve kullanıcı eğitimi": "Staff & user onboarding training",
		"E-Ticaret ve Freelancer Muhasebesi": "E-Commerce & Freelancer Accounting",
		"E-Ticaret ve Freelancer Muhasebesi kapsamında neler yapıyoruz?": "What do we offer under E-Commerce & Freelancer Accounting?",
		"E-Ticaret ve Freelancer Muhasebesi | Orion Denetim Mali Müşavirlik": "E-Commerce & Freelancer Accounting | Orion Audit & CPA Advisory",
		"Trendyol, Amazon, Etsy satıcıları, yazılımcılar ve içerik üreticileri için özel muhasebe çözümleri.": "Tailored accounting solutions for Amazon, Etsy & marketplace sellers, software engineers, and digital creators.",
		"Pazaryeri satıcıları, yurt dışına hizmet veren yazılımcılar, YouTuber ve içerik üreticileri için vergi kuralları farklıdır. Hizmet ihracatı istisnası, e-ihracat avantajları ve sosyal içerik üreticisi istisnası gibi fırsatları sizin için değerlendiriyoruz.": "Tax regulations differ for e-commerce sellers, remote software exporters, and digital creators. We optimize service export deductions, e-export benefits, and creator tax regimes.",
		"Pazaryeri (Trendyol, Hepsiburada, Amazon) muhasebesi": "Marketplace (Amazon, Trendyol, Hepsiburada) accounting",
		"Mikro ihracat ve e-ihracat süreçleri": "Micro-export & cross-border e-export workflows",
		"Yurt dışı hizmet ihracatı kazanç indirimi": "International service export tax deduction",
		"Sosyal içerik üreticisi ve uygulama geliştirici istisnası": "Digital content creator & app developer tax regime",
		"Döviz bazlı gelir ve kur farkı yönetimi": "FX revenue & exchange rate variance management",
		"Yurt dışı platform gelirlerinin kayda alınması": "Accounting for international platform revenues",
		"Şirket Nevi Değişikliği ve Tasfiye (Kapanış)": "Entity Conversion & Liquidation (Closure)",
		"Şirket Nevi Değişikliği ve Tasfiye (Kapanış) kapsamında neler yapıyoruz?": "What do we offer under Entity Conversion & Liquidation?",
		"Şirket Nevi Değişikliği ve Tasfiye (Kapanış) | Orion Denetim Mali Müşavirlik": "Entity Conversion & Liquidation | Orion Audit & CPA Advisory",
		"Şahıs şirketinden limited veya anonim şirkete geçiş, nev'i değişikliği, hisse devri ve tasfiye (kapanış) işlemleri.": "Transition from sole proprietorship to LLC/JSC, entity conversions, share transfers, and formal liquidation.",
		"İşletmeniz büyüdükçe şirket yapınız da değişmeli. Şahıs şirketinden limited şirkete veya anonim şirkete geçiş, ortaklık değişiklikleri, sermaye artırımı ve tasfiye süreçlerini uçtan uca yönetiyoruz.": "As your business grows, your legal structure should evolve too. We manage transitions from sole proprietorships to LLC or JSC structures, capital changes, and liquidations end-to-end.",
		"Şahıs şirketinden limited şirkete geçiş": "Conversion from sole proprietorship to Limited (LLC)",
		"Şahıs şirketinden anonim şirkete geçiş": "Conversion from sole proprietorship to Joint Stock (JSC)",
		"Limited şirketten anonim şirkete dönüşüm": "Transformation from Limited (LLC) to Joint Stock (JSC)",
		"Hisse devri ve ortaklık değişiklikleri": "Share transfers & shareholder amendments",
		"Sermaye artırımı ve azaltımı": "Share capital increases & reductions",
		"Adres, unvan ve faaliyet konusu değişiklikleri": "Address, trade name & scope amendments",
		"Tasfiye ve şirket kapanış işlemleri": "Corporate liquidation & deregistration procedures",
		"Finansal Raporlama ve Yönetim Danışmanlığı": "Financial Reporting & Management Advisory",
		"Finansal Raporlama ve Yönetim Danışmanlığı kapsamında neler yapıyoruz?": "What do we offer under Financial Reporting?",
		"Finansal Raporlama ve Yönetim Danışmanlığı | Orion Denetim Mali Müşavirlik": "Financial Reporting & Advisory | Orion Audit & CPA Advisory",
		"Bütçe, nakit akışı ve kârlılık raporlarıyla doğru kararları veriye dayanarak alın.": "Make data-driven executive decisions with budgets, cash flow projections, and profitability reports.",
		"Muhasebe verileriniz, doğru okunduğunda en değerli yönetim aracınızdır. Aylık yönetim raporları, bütçe-gerçekleşme karşılaştırmaları ve nakit akış projeksiyonları ile işletmenizi bir adım önden yönetmenizi sağlıyoruz.": "Properly analyzed accounting data is your strongest strategic asset. We deliver monthly management reports, budget-vs-actual analyses, and cash flow forecasts.",
		"Aylık yönetim raporları ve gösterge panelleri": "Monthly executive reports & KPI dashboards",
		"Bütçe hazırlama ve bütçe-gerçekleşme analizi": "Budgeting & budget-to-actual variance analysis",
		"Nakit akış projeksiyonu": "Cash flow forecasting & liquidity planning",
		"Ürün / hizmet bazlı kârlılık analizi": "Product & service-line profitability analysis",
		"Yatırım fizibilite raporlaması": "Investment feasibility reporting",
		"Vergi planlaması ve maliyet optimizasyonu": "Tax planning & cost structure optimization",
		"Bireysel Beyanname ve Kira Geliri": "Individual Tax Returns & Rental Income",
		"Bireysel Beyanname ve Kira Geliri kapsamında neler yapıyoruz?": "What do we offer under Individual Tax Returns?",
		"Bireysel Beyanname ve Kira Geliri | Orion Denetim Mali Müşavirlik": "Individual Tax Returns | Orion Audit & CPA Advisory",
		"Kira geliri, menkul sermaye iradı ve yıllık gelir vergisi beyannamelerinizi sizin için hazırlıyoruz.": "Accurate filing for residential/commercial rental income, capital gains, and annual personal income tax.",
		"Kira geliri, hisse senedi kazançları, değer artış kazançları… Bireysel yükümlülüklerinizi zamanında yerine getirmeniz için beyannamelerinizi hazırlıyor, yasal indirimleri eksiksiz uyguluyoruz.": "From rental income and securities earnings to real estate capital gains, we prepare your personal tax filings accurately while applying all eligible deductions.",
		"Konut ve işyeri kira geliri beyannamesi": "Residential & commercial rental income tax return",
		"Götürü ve gerçek gider yöntemi karşılaştırması": "Lump-sum vs. actual expense optimization",
		"Değer artış kazancı (gayrimenkul satışı) beyanı": "Real estate capital gains tax declaration",
		"Menkul ve gayrimenkul sermaye iratları": "Movable & immovable capital income filings",
		"Hazır beyan sistemi desteği": "Pre-filled Tax Return System advisory",
		"Vergi borcu ve ödeme planı danışmanlığı": "Tax payment & installment planning advisory",
		"İstisna ve Özel Bölge Hizmetleri": "Tax Exemptions & Special Economic Zones",
		"İstisna ve Özel Bölge Hizmetleri kapsamında neler yapıyoruz?": "What do we offer under Special Economic Zones?",
		"İstisna ve Özel Bölge Hizmetleri | Orion Denetim Mali Müşavirlik": "Tax Exemptions & Special Zones | Orion Audit & CPA Advisory",
		"Teknopark, serbest bölge, irtibat bürosu ve yurt dışı hizmet ihracatı alanlarında uzman mali müşavirlik.": "Specialized CPA advisory for Technoparks, Free Trade Zones, Liaison Offices, and service exports.",
		"Teknoloji Geliştirme Bölgeleri (Teknopark), serbest bölgeler, yabancı şirket irtibat büroları ve yurt dışı hizmet ihracatı yapan işletmeler özel vergi rejimlerine tabidir. Bu alanlardaki istisna ve muafiyetlerden tam olarak yararlanmanız için mevzuata hâkim ekibimizle yanınızdayız.": "Technology Development Zones (Technoparks), Free Zones, foreign liaison offices, and service exporters operate under specialized tax regimes. Our expert team ensures full compliance and maximum benefit.",
		"Teknopark şirketleri vergi istisna ve teşvik yönetimi": "Technopark R&D corporate & income tax exemption management",
		"Serbest bölge gelir ve kurumlar vergisi istisnası": "Free Zone income & corporate tax exemptions",
		"Yabancı şirket irtibat bürosu kuruluşu ve yönetimi": "Foreign Liaison Office setup & statutory compliance",
		"KDV tam istisna ve iade süreçleri": "Full VAT exemption & export VAT refund procedures",
		"Uluslararası çifte vergilendirmeyi önleme anlaşmaları": "Double Taxation Treaties (DTT) advisory",
		"Kurumsal Bakış & Çalışma Disiplinimiz": "Corporate Perspective & Work Ethic",
		"Rakamların arkasındaki": "Precision and care",
		"titizlik ve tecrübe.": "behind the numbers.",
		"Her işletmeye butik ilgi, her evraka sıfır hata prensibiyle yaklaşıyoruz. Ofisimizden ve dijital kanallarımızdan kesintisiz mali müşavirlik sunuyoruz.": "We bring boutique dedication to every client and zero-error precision to every filing, both in-office and digitally.",
		"Danışmanlık & İletişim": "Advisory & Communication",
		"Birebir Müşavir Desteği": "Direct CPA Advisory",
		"Mevzuata Tam Uyum": "Full Regulatory Compliance",
		"Hatasız Beyanname & Defter Kaydı": "Error-Free Returns & Ledgers",
		"Veriye Dayalı Yönetim": "Data-Driven Management",
		"Finansal Raporlama ve Bütçe": "Financial Reporting & Budgeting",
		"Kurumsal Standart": "Corporate Standard",
		"Modern Dijital Altyapı & Hızlı Dönüş": "Modern Digital Infrastructure & Rapid Response",
		"Kurumsal İlkelerimiz": "Our Corporate Principles",
		"Mali Süreçlerinizde": "Strategic Trust and",
		"Stratejik Güven ve Disiplin.": "Discipline in Finances.",
		"Orion Denetim Mali Müşavirlik, karmaşık vergi ve ticaret mevzuatında işletmenize net, güvenilir ve yasal çözümler üretir. Klasik muhasebe anlayışını; üst düzey profesyonellik, dijital altyapı ve mevzuata tam uyum güvencesiyle ileriye taşıyoruz.": "Orion Audit & CPA Advisory delivers clear, reliable, and fully compliant financial solutions across complex tax and commercial legislation.",
		"✦ Stratejik Mali Danışmanlık ve Raporlama": "✦ Strategic Financial Advisory & Reporting",
		"Biz Kimiz? Bizi Yakından Tanıyın →": "Who Are We? Get to Know Us →",
		"Uzman Müşavir Desteği": "Expert CPA Support",
		"Çağrı merkezi değil; doğrudan yetkili mali müşavirinizle birebir profesyonel iletişim.": "No call centers — direct one-on-one communication with your licensed CPA.",
		"Dijital ve Hızlı": "Digital & Fast",
		"Evrak trafiği yok. Her şey online; raporlarınız her an cebinizde.": "No paperwork bottleneck. Everything online; your financial reports always at hand.",
		"Proaktif Mevzuat Takibi": "Proactive Regulatory Tracking",
		"Değişiklikleri siz sormadan size bildiriyor, etkisini önceden hesaplıyoruz.": "We alert you before regulatory changes affect your business and model the impact early.",
		"Yasal Vergi Optimizasyonu": "Legal Tax Optimization",
		"İstisna, indirim ve teşviklerden en üst düzeyde, tamamen yasal biçimde yararlanın.": "Maximize exemptions, deductions, and incentives in strict compliance with the law.",
		"Gizlilik ve Güvenlik": "Privacy & Security",
		"Verileriniz KVKK uyumlu, şifreli altyapıda; meslek sırrı güvencesiyle korunur.": "Your data is protected on KVKK-compliant encrypted infrastructure under strict professional secrecy.",
		"Şeffaf ve Sözleşmeli Süreç": "Transparent & Contractual Process",
		"Şeffaf, sözleşmeye dayalı ve zamanında teslimat esasına dayalı kurumsal hizmet.": "Transparent, contract-backed corporate service built around guaranteed on-time delivery.",
		"Mali Gündem & Mevzuat": "Financial Agenda & Legislation",
		"Vergi, SGK ve ekonomide": "What's happening today in",
		"bugün neler oluyor?": "tax, SSI, and the economy?",
		"Vergi, SGK, muhasebe ve piyasalardaki son gelişmeler otomatik süzülerek güncellenir. Yaklaşan yasal son günleri ise sizin için hesaplıyoruz.": "Latest developments in tax, social security, accounting, and markets are curated while upcoming statutory deadlines are tracked for you.",
		"Tümü": "All",
		"Vergi": "Tax",
		"SGK": "SSI",
		"Muhasebe": "Accounting",
		"Ekonomi": "Economy",
		"Piyasa": "Markets",
		"Güncel": "Current",
		"Bu kategoride şu an güncel başlık bulunmuyor.": "No current headlines found in this category.",
		"◷ Vergi Takvimi": "◷ Tax Calendar",
		"Vergi, SGK ve Ekonomi Gündemi": "Tax, Social Security & Economy Agenda",
		"Yaklaşan Vergi ve SGK Takvimi": "Upcoming Tax & Social Security Calendar",
		"Hafta sonu ve sabit resmî tatillere denk gelen günler otomatik kaydırılır. Dini bayramlar ve süre uzatımları için GİB duyurularını sizin yerinize takip ediyoruz.": "Deadlines falling on weekends or public holidays shift to the next business day automatically. Official extensions are monitored on your behalf.",
		"Katma Değer Vergisi Genel Uygulama Tebliğinde Güncelleme": "Update to the General VAT Implementation Communiqué",
		"KDV iade süreçleri, tevkifat uygulamaları ve beyan esaslarına yönelik güncel mevzuat düzenlemeleri yayımlandı.": "Updated regulatory provisions covering VAT refund workflows, withholding rules, and filing standards have been published.",
		"Gelir İdaresi Başkanlığı": "Turkish Revenue Administration (GİB)",
		"SGK Prim Teşvikleri ve İstihdam Desteklerinde Yeni Dönem Esasları": "New Period Rules for SSI Premium Incentives & Employment Support",
		"İşverenlerin yararlanabileceği 5 puanlık prim indirimi ve genç-kadın istihdamı teşvik şartları güncellendi.": "Eligibility terms for the 5-point employer SSI discount and youth/female employment incentives have been updated.",
		"SGK Mevzuat": "SSI Legislation",
		"e-Defter Berat Yükleme ve e-Fatura Geçiş Takvimi Hatırlatması": "e-Ledger Certificate Upload & e-Invoice Transition Calendar Reminder",
		"Elektronik defter ve belge uygulamalarına geçiş hadleri ile aylık berat yükleme sürelerine ilişkin usul ve esaslar.": "Thresholds for mandatory e-document transition and procedures for monthly e-Ledger certificate submissions.",
		"GİB e-Belge": "GİB e-Document",
		"Teknopark ve Yurt Dışı Hizmet İhracatı Kazanç İstisnası Uygulamaları": "Technopark & Cross-Border Service Export Tax Exemption Practices",
		"Yazılım, tasarım ve Ar-Ge faaliyetlerinden elde edilen yurt dışı kazançlarda uygulanan vergi indirimi koşulları.": "Conditions for income and corporate tax exemptions on exported software, design, and R&D services.",
		"Resmî Mevzuat": "Official Legislation",
		"TCMB Döviz Kurları ve Finansal Piyasa Değerlendirmesi": "CBRT Exchange Rates & Financial Market Overview",
		"Merkez Bankası günlük gösterge niteliğindeki döviz kurları ve şirket bilançolarında kur değerleme esasları.": "Daily Central Bank indicative foreign exchange rates and balance-sheet FX valuation principles.",
		"TCMB Verileri": "CBRT Data",
		"Enflasyon Düzeltmesi ve Geçici Vergi Dönemi Bilanço Esasları": "Inflation Accounting & Provisional Tax Period Balance Sheet Standards",
		"Parasal olmayan kıymetlerin düzeltilmesi ve mali tablolara etkilerinin vergisel planlama açısından incelenmesi.": "Valuation adjustments for non-monetary items and strategic tax-planning impacts on financial statements.",
		"Mali Mevzuat": "Financial Legislation",
		"Geçici Vergi (3. Dönem)": "Provisional Tax (Q3)",
		"Muhtasar ve Prim Hizmet": "Withholding & SSI Return",
		"KDV Beyannamesi": "VAT Return",
		"SGK Prim Ödemesi": "SSI Premium Payment",
		"Emlak Vergisi 2. Taksit": "Property Tax 2nd Installment",
		"Temmuz-Eylül dönemi geçici vergi beyannamesi ve ödemesi.": "July–September period provisional corporate/income tax filing and payment.",
		"Ekim dönemi muhtasar ve prim hizmet beyannamesi ile damga vergisi beyanı ve ödemesi.": "October period withholding, social security, and stamp tax filing and payment.",
		"Ekim dönemi katma değer vergisi beyannamesi ve ödemesi.": "October period Value Added Tax (VAT) filing and payment.",
		"Ekim ayına ait SGK primlerinin son ödeme günü.": "Final payment deadline for October SSI social security premiums.",
		"Kasım dönemi muhtasar ve prim hizmet beyannamesi ile damga vergisi beyanı ve ödemesi.": "November period withholding, social security, and stamp tax filing and payment.",
		"Kasım dönemi katma değer vergisi beyannamesi ve ödemesi.": "November period Value Added Tax (VAT) filing and payment.",
		"Kasım ayına ait SGK primlerinin son ödeme günü.": "Final payment deadline for November SSI social security premiums.",
		"Aralık dönemi muhtasar ve prim hizmet beyannamesi ile damga vergisi beyanı ve ödemesi.": "December period withholding, social security, and stamp tax filing and payment.",
		"Aralık dönemi katma değer vergisi beyannamesi ve ödemesi.": "December period Value Added Tax (VAT) filing and payment.",
		"Emlak vergisi ikinci taksit ödemesi.": "Annual municipal real estate property tax second installment.",
		"Nasıl Çalışırız?": "How We Work",
		"Dört Adımda": "Seamless Transition",
		"Zahmetsiz Geçiş": "in Four Steps",
		"Tanışalım": "Let's Meet",
		"Ücretsiz ön görüşmede işletmenizi, sektörünüzü ve hedeflerinizi dinliyoruz.": "In our free initial consultation, we listen to your business model, industry, and goals.",
		"Analiz & Teklif": "Analysis & Proposal",
		"Mevcut durumunuzu inceliyor, vergi avantajlarını belirliyor ve şeffaf teklif sunuyoruz.": "We review your current setup, identify tax efficiencies, and present a clear roadmap.",
		"Devir & Kurulum": "Handover & Setup",
		"Önceki müşavirden devir veya sıfırdan kurulum; e-imza, e-fatura dahil her şey hazır.": "Smooth handover or new incorporation — e-signature, e-invoice, and ledgers ready.",
		"Sürekli Destek": "Ongoing Advisory",
		"Aylık raporlar, proaktif uyarılar ve uzman müşavir kadromuz ile kesintisiz hizmet.": "Monthly financial reports, proactive alerts, and continuous support from our senior team.",
		"Sıkça Sorulan Sorular": "Frequently Asked Questions",
		"Aklınızdaki": "Clear Answers to",
		"soruların yanıtları": "Your Questions",
		"Mali müşavir ne iş yapar?": "What does a Certified Public Accountant (CPA) do?",
		"Mali müşavir; işletmelerin muhasebe kayıtlarını tutar, vergi beyannamelerini hazırlayıp verir, bordro ve SGK işlemlerini yürütür, şirket kuruluşu ve değişiklik işlemlerini gerçekleştirir ve işletmelere vergi ile finans konularında danışmanlık sağlar.": "A licensed CPA maintains statutory accounting ledgers, prepares and files tax returns, handles payroll and social security compliance, executes incorporations and corporate amendments, and advises management on tax and financial strategy.",
		"Beyannamelerim zamanında verilecek mi?": "Will all my tax returns be filed on time?",
		"Evet. Orion Denetim Mali Müşavirlik olarak tüm beyanname takvimlerini yakından takip ediyor, beyannamelerinizi yasal süreler içinde hatasız hazırlayıp veriyoruz. Yaklaşan son günleri tarafınıza da önceden bildiriyoruz.": "Yes. At Orion Audit & CPA Advisory, we track every statutory calendar closely, prepare and submit your filings accurately ahead of deadlines, and notify you in advance.",
		"Türkiye dışından da hizmet alabiliyor muyuz?": "Can international clients also receive your services?",
		"Evet. Dijital altyapımız sayesinde Türkiye geneli ve yurt dışından müşterilerimize tamamen online olarak hizmet veriyoruz. Evraklarınızı dijital ortamda güvenle iletebilirsiniz.": "Yes. Thanks to our digital infrastructure, we serve both domestic Turkish businesses and international clients seamlessly online.",
		"İlk Görüşme Ücretsiz": "First Consultation is Free",
		"İşletmenizin mali süreçlerini": "Manage your business finances",
		"güvenle yönetin.": "with complete confidence.",
		"15 dakikalık bir ön görüşmede mevcut durumunuzu değerlendirelim, yasal vergi avantajlarınızı ve kurumsal çözüm önerilerimizi paylaşalım.": "In a 15-minute introductory call, let us assess your structure, identify legal tax advantages, and outline a tailored corporate roadmap.",
		"Online Teklif Alın": "Request Online Proposal",
		"Rakamlarınızı konuşalım,": "Let's review your numbers,",
		"geleceğinizi planlayalım.": "and plan your growth.",
		"Formu doldurun, uzman mali müşavirimiz en geç 1 iş günü içinde sizi arasın. Acil durumlar için doğrudan telefon hattımızdan ulaşabilirsiniz.": "Fill out the form and our senior CPA will contact you within 1 business day. For urgent matters, reach us directly by phone.",
		"Ofis Telefonu": "Office Phone",
		"Cep Telefonu": "Mobile Phone",
		"E-posta": "Email",
		"Hizmet Alanı": "Service Area",
		"Türkiye geneli ve yurt dışı": "All of Turkey & International",
		"Çalışma Saatleri": "Working Hours",
		"Pzt-Cum 09:00-18:00, Cmt 10:00-14:00": "Mon–Fri 09:00–18:00, Sat 10:00–14:00",
		"Ücretsiz ön görüşme talebi": "Request a free consultation",
		"Ad Soyad *": "Full Name *",
		"Telefon *": "Phone *",
		"Hizmet": "Service",
		"Hizmet seçin (isteğe bağlı)": "Select a service (optional)",
		"Mesajınız": "Your Message",
		"Kişisel verilerimin talebime dönüş yapılması amacıyla işlenmesini kabul ediyorum (KVKK).": "I consent to the processing of my personal data to respond to my inquiry (KVKK / GDPR).",
		"Ücretsiz Ön Görüşme Talep Et": "Request Free Consultation",
		"Rakamlarınız güvende, işiniz büyümede. Türkiye geneli ve yurt dışı odaklı; Türkiye geneline online muhasebe, vergi ve şirket danışmanlığı.": "Your numbers secured, your business growing. Focused across Turkey and abroad; online accounting, tax, and corporate advisory.",
		"Kurumsal": "Corporate",
		"KVKK": "Privacy (KVKK)",
		"Ofis Tel:": "Office:",
		"Cep Tel:": "Mobile:",
		"© 2026 Orion Denetim Mali Müşavirlik. Tüm hakları saklıdır.": "© 2026 Orion Audit & CPA Advisory. All rights reserved.",
		"Sitedeki bilgiler genel nitelikte olup danışmanlık yerine geçmez.": "Information on this website is for general guidance only and does not constitute formal advisory.",
		"Sorunuz mu var?": "Have a question?",
		"yanıtlasın": "is here to help",
		"Çevrimiçi · Mali asistanınız": "Online · Your financial assistant",
		"Şirket kurmak istiyorum": "I want to incorporate a company",
		"Süreç ve hizmet detayları nelerdir?": "How does your onboarding process work?",
		"Yaklaşan vergi son günleri": "Upcoming tax deadlines",
		"E-faturaya geçmeli miyim?": "Do I need to switch to e-Invoice?",
		"Yanıtlar genel bilgilendirme amaçlıdır; kişisel danışmanlık yerine geçmez.": "Responses are for general information only and do not replace tailored advisory.",
		"Biz Kimiz?": "Who Are We?",
		"Rakamların Ötesinde,": "Beyond the Numbers,",
		"Güvene Dayalı Bir Ortaklık.": "A Partnership Built on Trust.",
		"2006 yılından bu yana": "Since 2006",
		", işletmelerin yalnızca muhasebe kayıtlarını tutan bir büro değil; her adımda yanlarında olan, samimi, ulaşılabilir ve sarsılmaz bir yol arkadaşı olduk.": ", we have been more than an accounting office—we have stood alongside businesses as a sincere, accessible, and steadfast strategic partner.",
		"Samimiyet, Ulaşılabilirlik ve Mesleki Ciddiyet": "Sincerity, Accessibility & Professional Rigor",
		"Biliyoruz ki bir işletme sahibi için mali müşavir, şirketin en mahrem finansal ve vergisel gerçeklerini paylaştığı kişidir. Bu nedenle ilişkimizi soğuk bürokratik kalıplarla değil; açık, şeffaf, her sorunuza hızlıca cevap bulabildiğiniz samimi bir güven bağıyla kuruyoruz.": "We know a CPA is the trusted confidant with whom business owners share their most sensitive financial realities. That is why we replace cold bureaucracy with open, responsive, and transparent partnership.",
		"Gelişmiş dijital altyapımız sayesinde mesafeleri ortadan kaldırıyor; Türkiye'nin dört bir yanındaki ve yurt dışındaki mükelleflerimize aynı titizlik ve yakınlıkla hizmet veriyoruz.": "With modern digital workflows, distance disappears—we serve clients across Turkey and worldwide with identical care and precision.",
		"Şeffaf & Dürüst İletişim": "Transparent & Honest Communication",
		"Mevzuatın karmaşasında kaybolmanıza izin vermeyiz; her durumu anlaşılır ve dürüstçe aktarırız.": "We never leave you lost in legislative jargon; every matter is explained clearly and honestly.",
		"2006'dan Beri Sarsılmaz Güven": "Unwavering Trust Since 2006",
		"Onlarca yıllık deneyimle vergi risklerinizi minimize eder, mevzuata tam uyum güvencesi sunarız.": "Decades of experience minimizing tax exposure while ensuring complete statutory compliance.",
		"Türkiye Geneli & Yurt Dışı": "Turkey & International Reach",
		"Teknopark, serbest bölge ve yurt dışı hizmet ihracatı dahil ulusal ve uluslararası vizyon.": "National and cross-border expertise covering Technoparks, Free Zones, and service exports.",
		"KVKK Aydınlatma Metni": "KVKK Privacy Notice",
		"Orion Denetim Mali Müşavirlik olarak, 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusu sıfatıyla; web sitemiz üzerinden ilettiğiniz ad, telefon ve e-posta bilgilerinizi yalnızca talebinize dönüş yapmak amacıyla işlemekteyiz.": "As Orion Audit & CPA Advisory, acting as data controller under Law No. 6698 (KVKK), we process the name, phone, and email details submitted via our website solely to respond to your inquiry.",
		"Aradığınız sayfa yörüngeden çıkmış.": "The page you are looking for is out of orbit.",
		"Ama hizmetlerimiz hâlâ burada. Aşağıdan devam edebilir veya sağ alttaki Orion AI'a sorabilirsiniz.": "Our services are still right here. Continue below or ask Orion AI at the bottom right.",
		"E-Ticaret muhasebesi": "E-Commerce accounting",
		"Yazılım & Bilişim muhasebesi": "Software & IT accounting",
		"İnşaat muhasebesi": "Construction accounting",
		"Sağlık & Klinikler muhasebesi": "Healthcare & Clinics accounting",
		"Restoran & Kafe muhasebesi": "Hospitality & F&B accounting",
		"Lojistik muhasebesi": "Logistics accounting",
		"Emlak muhasebesi": "Real Estate accounting",
		"Serbest Meslek muhasebesi": "Freelance & Liberal Professions",
		"Tekstil muhasebesi": "Textile & Apparel accounting",
		"Danışmanlık muhasebesi": "Consulting firms accounting",
		"Turizm muhasebesi": "Tourism accounting",
		"Eğitim muhasebesi": "Education accounting",
		"Üretim muhasebesi": "Manufacturing accounting",
		"İthalat & İhracat muhasebesi": "Import & Export accounting",
		"İçerik Üreticileri muhasebesi": "Content Creators accounting",
		"Startup muhasebesi": "Startup & Tech Venture accounting",
		"Pratik Vergi Hesaplayıcıları ✦": "Practical Tax Calculators ✦",
		"Vergi Hesaplayıcı": "Tax Calculators",
		"Sektörel Referanslarımız & Vakalar": "Sector Case Studies & References",
		"Farklı sektörlerde": "Proven financial solutions",
		"kanıtlanmış çözüm deneyimi.": "across diverse industries.",
		"Türkiye genelinde ve yurt dışında hizmet verdiğimiz işletmeler için kurduğumuz yasal, şeffaf ve sürdürülebilir mali yapılar.": "Compliant, transparent, and scalable financial structures built for businesses across Turkey and abroad.",
		"Teknopark & Yazılım": "Technopark & Software",
		"Yurt Dışı Hizmet İhracatı ve Ar-Ge Vergi Yapılanması": "Cross-Border Service Export & R&D Tax Structuring",
		"Teknoloji geliştirme bölgesinde faaliyet gösteren ve yurt dışına SaaS yazılım ihraç eden teknoloji şirketinin kurumlar vergisi, KDV istisnası ve SGK Ar-Ge destek süreçlerinin uçtan uca kurulması.": "End-to-end corporate tax, VAT exemption, and R&D SSI incentive structuring for a Technopark SaaS company exporting software globally.",
		"Müşteri Profili:": "Client Profile:",
		"B2B Yazılım A.Ş. ·": "B2B Software JSC ·",
		"Teknopark": "Technopark",
		"Nev'i Değişikliği": "Entity Conversion",
		"Şahıs İşletmesinden Limited ve Anonim Şirkete Geçiş": "Transition from Sole Proprietorship to LLC & JSC",
		"Yüksek büyüme ivmesi yakalayan e-ticaret ve danışmanlık işletmelerinin vergisel yükünü optimize etmek üzere bilanço ve sermaye devriyle kesintisiz Limited ve Anonim şirkete dönüştürülmesi.": "Seamless conversion of high-growth e-commerce and consulting firms into Limited (LLC) and Joint Stock (JSC) entities to optimize tax efficiency.",
		"E-İhracat & Ticaret ·": "E-Export & Commerce ·",
		"Türkiye Geneli": "Across Turkey",
		"Özel Bölge & Global": "Special Zones & Global",
		"Serbest Bölge ve Yabancı İrtibat Bürosu Yönetimi": "Free Zone & Foreign Liaison Office Management",
		"Yurt dışı merkezli ticaret ve mühendislik firmalarının Türkiye'deki irtibat bürosu kuruluş izinleri, yıllık faaliyet bildirimleri ile serbest bölge tam istisna defter ve bordro yönetimi.": "Liaison office permits, annual compliance filings, and full tax-exempt Free Zone accounting and payroll for international engineering and trade groups.",
		"Uluslararası Grup ·": "International Group ·",
		"Yurt Dışı / TR": "Abroad / TR",
		"İnteraktif Mali Araçlar": "Interactive Financial Tools",
		"KDV, Şirket Türü ve Kira Gelirinizi Hemen Hesaplayın": "Calculate VAT, Company Structure & Rental Tax Instantly",
		"Güncel oranlarla ön bilgi edinin; KDV dahil/hariç ayrıştırma ve vergisel yapı simülasyonunu anında görün.": "Get instant preliminary insights with current rates, VAT breakdown, and entity tax simulations.",
		"Hesaplama Araçlarını Aç →": "Open Tax Calculators →",
		"📍 Merkez & Dijital Erişim": "📍 Hub & Digital Reach",
		"Haritada Aç ↗": "Open in Maps ↗",
		"Pratik Vergi ve KDV Hesaplama Araçları | Orion Denetim Mali Müşavirlik": "Practical Tax & VAT Calculators | Orion Audit & CPA Advisory",
		"Vergi Hesaplama Araçları": "Tax Calculators",
		"Pratik Mali Araçlar": "Practical Financial Tools",
		"Vergi ve Muhasebe": "Tax & Accounting",
		"Hesaplama Araçları": "Calculators",
		"İşletmenizin ve bireysel gelirlerinizin vergisel sonuçlarını ön bilgi amacıyla saniyeler içinde hesaplayın.": "Estimate tax outcomes for your business or individual income in seconds for preliminary guidance.",
		"KDV & Tevkifat Hesaplama": "VAT & Withholding Calculator",
		"Tutar (₺)": "Amount (₺)",
		"Hesaplama Yönü": "Calculation Mode",
		"KDV Hariç Tutardan Hesapla": "Add VAT (From Net Amount)",
		"KDV Dahil Tutardan Ayrıştır": "Extract VAT (From Gross Total)",
		"KDV Oranı": "VAT Rate",
		"%20 (Genel Oran)": "20% (Standard Rate)",
		"%10 (İndirimli)": "10% (Reduced Rate)",
		"%1 (Temel Gıda vb.)": "1% (Essential Goods)",
		"KDV Tevkifatı": "VAT Withholding",
		"Tevkifat Yok": "No Withholding",
		"2/10 Tevkifat (%20)": "2/10 Withholding (20%)",
		"5/10 Tevkifat (%50)": "5/10 Withholding (50%)",
		"7/10 Tevkifat (%70)": "7/10 Withholding (70%)",
		"9/10 Tevkifat (%90)": "9/10 Withholding (90%)",
		"KDV Hariç (Matrah)": "Net Amount (Tax Base)",
		"Hesaplanan KDV": "Calculated VAT",
		"Tevkif Edilen KDV": "Withheld VAT",
		"Genel Toplam": "Grand Total",
		"Şahıs vs. Limited Şirket Simülatörü": "Sole Proprietorship vs. LLC Simulator",
		"Tahmini Yıllık Net Kâr (₺)": "Estimated Annual Net Profit (₺)",
		"Şahıs şirketlerinde artan oranlı (%15–%40) Gelir Vergisi dilimleri uygulanırken; Limited ve Anonim şirketlerde sabit %25 Kurumlar Vergisi oranı esas alınır.": "Sole proprietorships are taxed under progressive brackets (15%–40%), while Limited (LLC) and Joint Stock (JSC) entities are subject to a flat 25% corporate tax rate.",
		"Şahıs Şirketi Tahmini Gelir Vergisi": "Est. Income Tax (Sole Prop.)",
		"Limited / A.Ş. Tahmini Kurumlar Vergisi (%25)": "Est. Corporate Tax (LLC / JSC 25%)",
		"Değerlendirme": "Assessment",
		"Kira Geliri Vergi Tahmini": "Rental Income Tax Estimator",
		"Yıllık Toplam Kira Geliri (₺)": "Annual Gross Rental Income (₺)",
		"Mülk Türü": "Property Type",
		"Konut Kira Geliri (İstisnalı)": "Residential Rental (With Exemption)",
		"İş Yeri Kira Geliri": "Commercial Property Rental",
		"Konut İstisna Tutarı (Örnek Baz)": "Residential Exemption (Sample Base)",
		"Götürü Gider İndirimi (%15)": "Lump-Sum Deduction (15%)",
		"Tahmini Vergi Matrahı": "Estimated Tax Base",
		"* Hesaplamalar güncel yasal oranlar dikkate alınarak genel bilgilendirme amacıyla hazırlanmıştır. Kişisel vergi durumunuz, istisnalar (Genç Girişimci, Teknopark, Hizmet İhracatı vb.) ve resmi beyanlar için lütfen ön görüşme talep ediniz.": "* Calculations are estimates based on current statutory rates for general information. Request a consultation for formal declarations and exemptions.",
		"Adres": "Address",
		"Küçükbakkalköy Mah., Tevfik Fikret Cad., Orhan Apt. No: 40/9, Ataşehir, İstanbul": "Küçükbakkalköy Mah., Tevfik Fikret Cad., Orhan Apt. No: 40/9, Ataşehir, Istanbul",
		"📞 Ofis: +90 216 450 40 40": "📞 Office: +90 216 450 40 40",
		"📱 Cep: 0553 315 28 11": "📱 Mobile: +90 553 315 28 11",
		"📍 Küçükbakkalköy, Ataşehir · Ofis Konumu": "📍 Ataşehir, Istanbul · Office Location",
		"Google Haritalar'da Aç ↗": "Open in Google Maps ↗",
		"Türkiye geneli ve yurt dışı · Pzt-Cum 09:00-18:00, Cmt 10:00-14:00": "Across Turkey & International · Mon–Fri 09:00–18:00, Sat 10:00–14:00",
		"WhatsApp Danışma Hattı": "WhatsApp Advisory Line",
		"Merhaba 👋": "Hello 👋",
		"Biz": "We are",
		"Orion Denetim Mali Müşavirlik": "Orion Audit & CPA Advisory",
		"; 2006'dan bu yana Türkiye geneli ve yurt dışındaki işletmelere muhasebe, vergi danışmanlığı, şirket kuruluşu ve Teknopark/Serbest Bölge istisnalarında kurumsal destek sunuyoruz.": "; since 2006 we have provided accounting, tax advisory, incorporation, and Technopark/Free Zone exemption support across Turkey and internationally.",
		"Ne hakkında görüşmek istiyorsunuz? Size nasıl yardımcı olabiliriz?": "What would you like to discuss? How can we assist you?",
		"Teknopark / Serbest Bölge": "Technopark / Free Zone",
		"E-Ticaret & İhracat": "E-Commerce & Export",
		"Diğer": "Other",
		"WhatsApp'ta Görüşmeyi Başlat →": "Start Chat on WhatsApp →",
		"Tarayıcıdan (WhatsApp Web) Aç ↗": "Open in WhatsApp Web ↗",
		"✦ Orion Denetim · Uzman Kadromuz": "✦ Orion Advisory · Senior Team",
		"Uzman Kadromuz & Ataşehir Merkez Ofis": "Senior Team & Ataşehir Headquarters",
		"Biz Kimiz? →": "Meet Our Team →",
		"Danışmanlık & Yönetim": "Advisory & Leadership",
		"Dijital Muhasebe & Uyum": "Digital Accounting & Compliance",
		"✦ ORION DENETİM MALİ MÜŞAVİRLİK": "✦ ORION AUDIT & CPA ADVISORY",
		"Ataşehir Merkez Ofis & Uzman Kadromuz": "Ataşehir Headquarters & Senior Team",
		"2006'dan Bugüne": "Since 2006",
		"⤢ Tam Ekran": "⤢ Full Screen",
		"Yönetim & Uzman Kadromuz": "Leadership & Senior Team",
		"Güveninizin Arkasındaki": "The Dedicated Team",
		"Güçlü Kadromuz.": "Behind Your Trust.",
		"Yirmi yılı aşkın mesleki birikim, samimi iletişim ve sıfır hata disipliniyle yanınızda olan ekibimiz.": "Over two decades of financial expertise, transparent communication, and zero-error discipline standing behind your business.",
		"✦ Yönetim": "✦ Leadership",
		"✦ Ekibimiz": "✦ Our Team",
		"✦ Ofisimiz": "✦ Our Office",
		"Kurucu & Yönetim Kadrosu": "Founding & Executive Leadership",
		"Uzman Mali Kadromuz": "Senior CPA & Accounting Team",
		"Ataşehir Merkez Ofis": "Ataşehir Headquarters",
		"Stratejik Mali Danışmanlık & Yönetim": "Strategic Financial Advisory & Management",
		"Dijital Muhasebe & Mevzuat Uyumu": "Digital Accounting & Regulatory Compliance",
		"↔ Kaydırarak inceleyin · Büyütmek için fotoğrafa tıklayın": "↔ Swipe or drag to explore · Click any photo to enlarge",
		"Biz Kimiz? · Hakkımızda": "Who Are We? · About Us",
		"Ekibimizi Yakından Tanıyın →": "Meet Our Full Team →",
		", işletmelerin yalnızca muhasebe kayıtlarını tutan bir büro değil; her adımda yanlarında olan, samimi, ulaşılabilir ve sarsılmaz bir yol arkadaşı olduk. Açık ve şeffaf iletişim anlayışımızla Türkiye'nin dört bir yanındaki ve yurt dışındaki mükelleflerimize aynı titizlik ve yakınlıkla hizmet veriyoruz.": ", we have been more than a bookkeeping firm—standing by our clients at every step with transparent, accessible, and steadfast financial advisory across Turkey and internationally.",
		"Mevzuatın karmaşasında kaybolmanıza izin vermeyiz; her durumu anlaşılır, açık ve dürüstçe aktarırız.": "We guide you clearly through complex regulations with straightforward, transparent communication.",
		"Yirmi yılı aşkın deneyimle vergi risklerinizi minimize eder, mevzuata tam uyum güvencesi sunarız.": "Over two decades of experience minimizing tax risks while ensuring full statutory compliance.",
		"RESMÎ VERGİ & SGK TAKVİMİ": "OFFICIAL TAX & SSI CALENDAR",
		"Yaklaşan Yasal Beyan ve Ödeme Günleri": "Upcoming Statutory Filing & Payment Deadlines",
		"Tüm Takvimi İncele": "View Full Calendar",
		"Süresi Doldu": "Expired",
		"Bugün Son Gün": "Due Today",
		"Ataşehir Merkez Ofis · Ulusal & Yurt Dışı": "Ataşehir HQ · Across Turkey & International",
		"✦ 2006'dan Bugüne": "✦ Since 2006",
		"Uzman Kadromuz & Yönetim Ekibimiz": "Senior CPA & Leadership Team",
		"Ekibimizi Tanıyın →": "Meet Our Team →",
		"Kıdem & Tecrübe": "Seniority & Trust",
		"1 Günde": "1-Day",
		"Mevzuat Uyumu": "Legal Compliance",
		"Hızlı Çözümler:": "Quick Solutions:",
		"Teknopark & İhracat": "Technopark & Export",
		"Vergi Hesapla": "Tax Calculator",
		"2006'dan Beri · Ataşehir, İstanbul": "Since 2006 · Ataşehir, Istanbul",
		"Biz Kimiz →": "About Us →",
		"Mevzuata tam uyum": "Full compliance",
		"Dijital süreç": "Digital workflow",
		"Aynı gün dönüş": "Same-day response",
		"Hakkımızda Sayfası →": "About Us Page →",
		"Yönetim, Ekip & Ofisimiz": "Leadership, Team & Office",
		"Ataşehir merkez ofisimiz ve uzman mali müşavir kadromuz": "Our Ataşehir headquarters and senior CPA advisory team",
		"Kaydırarak inceleyin · Büyütmek için fotoğrafa tıklayın": "Swipe to explore · Click any photo to enlarge",
		"Kurucu & Yönetim Kadrosu": "Founding & Leadership Team",
		"Uzman Mali Kadromuz": "Senior Financial Advisory Team",
		"Ataşehir Merkez Ofis": "Ataşehir Headquarters",
		"Stratejik Mali Danışmanlık & Yönetim": "Strategic Financial Advisory & Leadership",
		"Dijital Muhasebe & Mevzuat Uyumu": "Digital Accounting & Regulatory Compliance",
		"Hızlı Danışma": "Quick Inquiry",
		"Orion Dijital Rehber": "Orion Digital Guide",
		"Mevzuat & Süreç Bilgisi": "Legislation & Workflow Guide",
		"Online Teklif Alın →": "Request Online Quote →",
		"Küçükbakkalköy, Ataşehir · Ofis Konumu": "Küçükbakkalköy, Ataşehir · Office Location",
		"ORION DENETİM MALİ MÜŞAVİRLİK": "ORION AUDIT & CPA ADVISORY",
		"E-Ticaret": "E-Commerce",
		"Yazılım & Bilişim": "Software & IT",
		"İnşaat": "Construction",
		"Sağlık & Klinikler": "Healthcare & Clinics",
		"Restoran & Kafe": "Hospitality & F&B",
		"Lojistik": "Logistics",
		"Gayrimenkul": "Real Estate",
		"Serbest Meslek": "Independent Professionals",
		"Tekstil": "Textile",
		"Danışmanlık": "Consulting",
		"Turizm": "Tourism",
		"Eğitim": "Education",
		"Üretim": "Manufacturing",
		"İthalat & İhracat": "Import & Export",
		"Teknopark & Ar-Ge": "Technopark & R&D",
		"Serbest Bölge": "Free Zone",
		"ORI · Dijital Asistan": "ORI · Digital Assistant",
		"Orion Denetim Mali Rehberi": "Orion Financial Guide",
		"Merhaba! Ben": "Hello! I'm",
		"· Nasıl yardımcı olabilirim?": "· How can I help?",
		"Instagram:": "Instagram:",
		"Yönetim Kadrosu": "Leadership Team",
		"Tecil ve Taksitlendirme": "Tax Deferral & Installment",
		"Vergi ve SGK borçları tecil ve taksitlendirme son günü.": "Final day for tax and social security debt deferral and installment.",
		"ORI · Analitik Hesaplama Rehberi": "ORI · Analytical Tax Guide",
		"Tutar ve oranları değiştirdiğinizde sonuçlar anında güncellenir; dilerseniz kesin vergi planlaması için uzman kadromuzla görüşebilirsiniz.": "Results update instantly as you edit values; reach out to our CPA team anytime for tailored tax planning."
	};

	var MONTHS_TR_EN = {
		'Oca': 'Jan', 'Şub': 'Feb', 'Mar': 'Mar', 'Nis': 'Apr', 'May': 'May', 'Haz': 'Jun',
		'Tem': 'Jul', 'Ağu': 'Aug', 'Eyl': 'Sep', 'Eki': 'Oct', 'Kas': 'Nov', 'Ara': 'Dec',
		'Ocak': 'January', 'Şubat': 'February', 'Mart': 'March', 'Nisan': 'April', 'Mayıs': 'May',
		'Haziran': 'June', 'Temmuz': 'July', 'Ağustos': 'August', 'Eylül': 'September',
		'Ekim': 'October', 'Kasım': 'November', 'Aralık': 'December'
	};

	function cevirDinamikMetin( str ) {
		if ( TR_TO_EN[ str ] ) return TR_TO_EN[ str ];

		var mExp = str.match( /^✦\s*ORION DENETİM\s*·\s*(\d+\+)\s*YILLIK TECRÜBE$/ );
		if ( mExp ) return '✦ ORION ADVISORY · ' + mExp[1] + ' YEARS EXPERIENCE';

		var mYil = str.match( /^(\d+\+)\s*Yıl$/ );
		if ( mYil ) return mYil[1] + ' Years';

		// "X gün kaldı" / "X gün"
		var m1 = str.match( /^(⏳\s*)?(\d+)\s+gün\s+kaldı$/ );
		if ( m1 ) return ( m1[1] || '' ) + m1[2] + ' days left';

		var m2 = str.match( /^(\d+)\s+gün$/ );
		if ( m2 ) return m2[1] + ' days';

		// "28 Aralık · Resmi Son Gün"
		var m3b = str.match( /^(\d+)\s+(Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık)\s*·\s*Resmi Son Gün$/ );
		if ( m3b ) return m3b[1] + ' ' + MONTHS_TR_EN[ m3b[2] ] + ' · Statutory Deadline';

		// "28 Aralık" etc.
		var m3 = str.match( /^(\d+)\s+(Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık)$/ );
		if ( m3 ) return m3[1] + ' ' + MONTHS_TR_EN[ m3[2] ];

		// Short month "Oca", "Kas", etc.
		if ( MONTHS_TR_EN[ str ] ) return MONTHS_TR_EN[ str ];

		// Service detail page paragraph "Türkiye geneli ve yurt dışındaki mükelleflerimize ..."
		if ( str.indexOf( 'Türkiye geneli ve yurt dışındaki mükelleflerimize kurumsal standartlarda' ) === 0 ) {
			return 'We deliver institutional-grade, fully digital financial advisory and compliance services to clients across Turkey and internationally. Our senior CPA team closely monitors every legislative update so your filings remain accurate, timely, and tax-efficient.';
		}
		if ( str.indexOf( 'Neden Orion Denetim Mali Müşavirlik?' ) === 0 ) {
			return 'Why Choose Orion Audit & CPA Advisory?';
		}

		// Rotating hero words if active
		if ( str === 'hız.' ) return 'speed.';
		if ( str === 'şeffaflık.' ) return 'clarity.';
		if ( str === 'tecrübe.' ) return 'experience.';

		return str;
	}

	var orijinalMetinler = [];
	var orijinalAttrlar = [];
	var metinTarandi = false;

	function taramaYap() {
		if ( metinTarandi ) return;
		metinTarandi = true;

		var walker = d.createTreeWalker( d.body, NodeFilter.SHOW_TEXT, {
			acceptNode: function ( node ) {
				var p = node.parentNode;
				if ( ! p ) return NodeFilter.FILTER_REJECT;
				var tag = p.nodeName;
				if ( tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' ) return NodeFilter.FILTER_REJECT;
				if ( p.closest && ( p.closest( '.orion-dil-secici' ) || p.closest( 'svg' ) || p.closest( '.orion-donen' ) || p.closest( '.orion-hero__baslik' ) ) ) return NodeFilter.FILTER_REJECT;
				if ( ! node.nodeValue || ! node.nodeValue.trim() ) return NodeFilter.FILTER_REJECT;
				return NodeFilter.FILTER_ACCEPT;
			}
		} );
		var n;
		while ( ( n = walker.nextNode() ) ) {
			orijinalMetinler.push( { node: n, tr: n.nodeValue } );
		}

		$$( '[placeholder], [aria-label], [title]' ).forEach( function ( el ) {
			[ 'placeholder', 'aria-label', 'title' ].forEach( function ( attr ) {
				var v = el.getAttribute( attr );
				if ( v ) orijinalAttrlar.push( { el: el, attr: attr, tr: v } );
			} );
		} );
	}

	var ATTR_TR_TO_EN = {
		'Kısaca işletmenizden ve ihtiyacınızdan bahsedin…': 'Briefly describe your business and requirements…',
		'Sorunuzu yazın…': 'Type your question…',
		"ORI'ye sorunuzu yazın…": 'Ask ORI your question…',
		'Güncel döviz kurları ve vergi takvimi': 'Live exchange rates and tax calendar',
		'Ana menü': 'Main menu',
		'Dil seçimi': 'Language selector',
		'Gece/Gündüz Modu Değiştir': 'Toggle Dark / Light Mode',
		'Gece / Gündüz Modu': 'Dark / Light Mode',
		'Menüyü aç': 'Open menu',
		'Aşağı kaydır': 'Scroll down',
		'Hizmet verdiğimiz sektörler': 'Industries we serve',
		'Mali gündem kategorileri': 'Financial news categories',
		'Sayfa yolu': 'Breadcrumb',
		'Kurumsal': 'Corporate',
		'Hızlı iletişim': 'Quick contact',
		'Hemen arayın': 'Call now',
		'Instagram sayfamız': 'Our Instagram page',
		'Instagram: @oriondenetim.smmm': 'Instagram: @oriondenetim.smmm',
		'Orion AI Asistan': 'Orion AI Assistant',
		'Orion Dijital Rehber': 'Orion Digital Guide',
		'ORI Dijital Mali Asistan': 'ORI Digital Financial Assistant',
		'ORI · Dijital Mali Asistan': 'ORI · Digital Financial Assistant',
		'Hızlı Danışma': 'Quick Inquiry',
		'Kapat': 'Close',
		'Mesajınız': 'Your message',
		'Gönder': 'Send',
		'WhatsApp ile yazın': 'Chat on WhatsApp',
		'WhatsApp İletişim': 'WhatsApp Contact',
		'Telefonla Arayın': 'Call by Phone',
		'Orion Denetim Mali Müşavirlik Konum Haritası': 'Orion Audit & CPA Advisory Location Map',
		'Orion Denetim Mali Müşavirlik Ataşehir Ofis Haritası': 'Orion Audit & CPA Advisory Ataşehir Office Map',
		'WhatsApp Görüşme Başlat': 'Start WhatsApp Conversation',
		'Görüşme konusu seçin': 'Select discussion topic',
		'Kısaca sorunuzu veya talebinizi yazabilirsiniz (isteğe bağlı)…': 'Briefly type your question or inquiry (optional)…',
		'WhatsApp mesajınız': 'Your WhatsApp message'
	};

	var orijinalTitle = d.title;
	var dilButonlari = $$( '.orion-dil-btn' );

	function diliUygula( secilenDil ) {
		taramaYap();
		dilButonlari.forEach( function ( b ) {
			var aktif = b.dataset.dil === secilenDil;
			b.classList.toggle( 'is-aktif', aktif );
			b.setAttribute( 'aria-pressed', aktif ? 'true' : 'false' );
		} );
		localStorage.setItem( 'orion_dil', secilenDil );
		d.documentElement.setAttribute( 'lang', secilenDil === 'en' ? 'en-US' : 'tr-TR' );

		if ( secilenDil === 'en' ) {
			d.title = TR_TO_EN[ orijinalTitle ] || orijinalTitle.replace( 'Orion Denetim Mali Müşavirlik', 'Orion Audit & CPA Advisory' );

			orijinalMetinler.forEach( function ( item ) {
				var raw = item.tr;
				var leading = ( raw.match( /^\s*/ ) || [''] )[0];
				var trailing = ( raw.match( /\s*$/ ) || [''] )[0];
				var trimmed = raw.replace( /\s+/g, ' ' ).trim();
				var translated = cevirDinamikMetin( trimmed );
				item.node.nodeValue = leading + translated + trailing;
			} );

			orijinalAttrlar.forEach( function ( item ) {
				if ( ATTR_TR_TO_EN[ item.tr ] ) item.el.setAttribute( item.attr, ATTR_TR_TO_EN[ item.tr ] );
			} );

			$$( '.orion-hero__baslik' ).forEach( function ( h1 ) {
				var em = $( 'em', h1 );
				if ( h1.firstChild && h1.firstChild.nodeType === 3 ) {
					if ( ! h1.dataset.trBas ) h1.dataset.trBas = h1.firstChild.nodeValue;
					h1.firstChild.nodeValue = 'Corporate Standard in ';
				}
				if ( em ) {
					if ( ! em.dataset.trEm ) em.dataset.trEm = em.textContent;
					em.textContent = 'CPA & Tax Advisory.';
				}
			} );
			$$( '.orion-donen' ).forEach( function ( el ) {
				if ( ! el.dataset.trKelimeler ) el.dataset.trKelimeler = el.dataset.kelimeler || '';
				el.dataset.kelimeler = 'trust.|speed.|clarity.|experience.';
				if ( el._orionYaz ) el._orionYaz();
			} );
		} else {
			d.title = orijinalTitle;

			orijinalMetinler.forEach( function ( item ) {
				item.node.nodeValue = item.tr;
			} );

			orijinalAttrlar.forEach( function ( item ) {
				item.el.setAttribute( item.attr, item.tr );
			} );

			$$( '.orion-hero__baslik' ).forEach( function ( h1 ) {
				var em = $( 'em', h1 );
				if ( h1.firstChild && h1.firstChild.nodeType === 3 && h1.dataset.trBas ) {
					h1.firstChild.nodeValue = h1.dataset.trBas;
				}
				if ( em && em.dataset.trEm ) {
					em.textContent = em.dataset.trEm;
				}
			} );
			$$( '.orion-donen' ).forEach( function ( el ) {
				if ( el.dataset.trKelimeler ) el.dataset.kelimeler = el.dataset.trKelimeler;
				if ( el._orionYaz ) el._orionYaz();
			} );
		}
		if ( typeof hesaplaSirket === 'function' ) hesaplaSirket();
		if ( typeof hesaplaHomeSim === 'function' ) hesaplaHomeSim( false );
	}

	var kayitliDil = localStorage.getItem( 'orion_dil' ) || 'tr';
	if ( kayitliDil !== 'tr' ) {
		diliUygula( kayitliDil );
	}

	dilButonlari.forEach( function ( b ) {
		b.addEventListener( 'click', function () {
			diliUygula( b.dataset.dil );
		} );
	} );

	// =========================================================================
	// v3 · Açılışta Logo İki Parça Birleşme ve Parıltı Efekti
	// =========================================================================
	var logoKonteyner = $( '#orion-logo-container' );
	if ( logoKonteyner && ! azHareket ) {
		var solKanat = $( '.orion-logo__kanat--sol', logoKonteyner );
		var sagKanat = $( '.orion-logo__kanat--sag', logoKonteyner );
		var parilti = $( '.orion-logo__parilti', logoKonteyner );

		if ( solKanat && sagKanat && parilti ) {
			// Açılışta animasyon tetikleme
			solKanat.style.animation = 'o-kanat-sol-giris 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
			sagKanat.style.animation = 'o-kanat-sag-giris 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
			setTimeout( function () {
				parilti.style.animation = 'o-parilti-patlama 1s cubic-bezier(0.16, 1, 0.3, 1) forwards';
			}, 900 );
		}
	}


	// =========================================================================
	// v5 · Pratik Vergi & Muhasebe Hesaplama Araçları (/hesaplama-araclari/)
	// =========================================================================
	function para( n ) {
		return Number( n || 0 ).toLocaleString( 'tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 } ) + ' ₺';
	}

	// 1. KDV Hesaplama
	var kdvTutar = $( '#kdv-tutar' ), kdvYon = $( '#kdv-yon' ), kdvOran = $( '#kdv-oran' ), kdvTev = $( '#kdv-tevkifat' );
	function hesaplaKdv() {
		if ( ! kdvTutar ) return;
		var val = Math.max( 0, parseFloat( kdvTutar.value ) || 0 );
		var oran = ( parseFloat( kdvOran.value ) || 20 ) / 100;
		var tev = parseFloat( kdvTev.value ) || 0;
		var matrah, kdv;
		if ( kdvYon.value === 'dahil' ) {
			matrah = val / ( 1 + oran );
			kdv = val - matrah;
		} else {
			matrah = val;
			kdv = matrah * oran;
		}
		var tevTutar = kdv * tev;
		var toplam = matrah + kdv - tevTutar;
		$( '#res-matrah' ).textContent = para( matrah );
		$( '#res-kdv' ).textContent = para( kdv );
		$( '#res-tev' ).textContent = para( tevTutar );
		$( '#res-toplam' ).textContent = para( toplam );
	}
	[ kdvTutar, kdvYon, kdvOran, kdvTev ].forEach( function ( el ) {
		if ( el ) el.addEventListener( 'input', hesaplaKdv );
		if ( el ) el.addEventListener( 'change', hesaplaKdv );
	} );
	hesaplaKdv();

	// 2. Şahıs vs Limited Karşılaştırıcı
	var sirketKar = $( '#sirket-kar' );
	function hesaplaSirket() {
		if ( ! sirketKar ) return;
		var kar = Math.max( 0, parseFloat( sirketKar.value ) || 0 );
		// Artan oranlı gelir vergisi kademeleri (temsili güncel dilimler)
		var dilimler = [
			[ 158000, 0.15 ],
			[ 330000, 0.20 ],
			[ 800000, 0.27 ],
			[ 4300000, 0.35 ],
			[ Infinity, 0.40 ]
		];
		var kalan = kar, alt = 0, sahisVergi = 0;
		for ( var i = 0; i < dilimler.length && kalan > 0; i++ ) {
			var ust = dilimler[ i ][ 0 ], r = dilimler[ i ][ 1 ];
			var pay = Math.min( kalan, ust - alt );
			sahisVergi += pay * r;
			kalan -= pay;
			alt = ust;
		}
		var ltdVergi = kar * 0.25;
		var isEn = d.documentElement.lang === 'en-US';
		$( '#res-sahis-vergi' ).textContent = para( sahisVergi );
		$( '#res-ltd-vergi' ).textContent = para( ltdVergi );
		var fark = Math.abs( sahisVergi - ltdVergi );
		var yorum = '';
		if ( kar === 0 ) {
			yorum = '-';
		} else if ( sahisVergi > ltdVergi ) {
			yorum = isEn ? 'LLC saves ~' + para( fark ) : 'Limited ~' + para( fark ) + ' avantajlı';
		} else {
			yorum = isEn ? 'Sole Prop. saves ~' + para( fark ) : 'Şahıs ~' + para( fark ) + ' avantajlı';
		}
		$( '#res-sirket-yorum' ).textContent = yorum;
	}
	if ( sirketKar ) {
		sirketKar.addEventListener( 'input', hesaplaSirket );
		hesaplaSirket();
	}

	// 3. Kira Geliri Hesaplama
	var kiraTutar = $( '#kira-tutar' ), kiraTur = $( '#kira-tur' );
	function hesaplaKira() {
		if ( ! kiraTutar ) return;
		var brut = Math.max( 0, parseFloat( kiraTutar.value ) || 0 );
		var isKonut = kiraTur.value === 'konut';
		var istisnaBaz = 47000;
		var istisna = isKonut ? Math.min( brut, istisnaBaz ) : 0;
		var kalan = Math.max( 0, brut - istisna );
		var goturu = kalan * 0.15;
		var matrah = Math.max( 0, kalan - goturu );
		$( '#res-kira-istisna' ).textContent = para( istisna );
		$( '#res-kira-gider' ).textContent = para( goturu );
		$( '#res-kira-matrah' ).textContent = para( matrah );
	}
	[ kiraTutar, kiraTur ].forEach( function ( el ) {
		if ( el ) el.addEventListener( 'input', hesaplaKira );
		if ( el ) el.addEventListener( 'change', hesaplaKira );
	} );
	hesaplaKira();

	// Düşünen ORI -> Hesaplama yapıldığında Memnun ORI geçişi
	var oriRehber = $( '#orion-ori-rehber' );
	if ( oriRehber ) {
		var oriImg = $( '#orion-ori-rehber-img', oriRehber );
		var oriBas = $( '#orion-ori-rehber-baslik', oriRehber );
		var oriNot = $( '#orion-ori-rehber-not', oriRehber );
		var oriMemnunTimer = null;
		function oriHesapTamam() {
			clearTimeout( oriMemnunTimer );
			oriMemnunTimer = setTimeout( function () {
				var isEn = d.documentElement.lang === 'en-US';
				if ( oriImg && oriImg.getAttribute( 'src' ) !== '/orionweb/assets/img/ori-memnun.png' ) {
					oriImg.setAttribute( 'src', '/orionweb/assets/img/ori-memnun.png' );
				}
				oriRehber.classList.add( 'is-tamam' );
				if ( oriBas ) oriBas.textContent = isEn ? 'ORI · Calculation Updated' : 'ORI · Hesaplamanız Güncellendi';
				if ( oriNot ) oriNot.textContent = isEn
					? 'Your estimate is ready! Contact our senior CPA team for legal tax incentives and exact compliance.'
					: 'Ön hesaplamanız hazır! Bu rakamlar üzerinden yasal teşvik ve vergi optimizasyonu için ekibimizle görüşebilirsiniz.';
			}, 320 );
		}
		[ kdvTutar, kdvYon, kdvOran, kdvTev, sirketKar, kiraTutar, kiraTur ].forEach( function ( el ) {
			if ( el ) {
				el.addEventListener( 'input', oriHesapTamam );
				el.addEventListener( 'change', oriHesapTamam );
			}
		} );
	}

	// Ana Sayfa Gömülü Hızlı Vergi / Şirket Simülatörü (#home-sim-kar)
	var homeSimKar = $( '#home-sim-kar' );
	function hesaplaHomeSim( etkilesim ) {
		if ( ! homeSimKar ) return;
		var aylik = Math.max( 0, parseFloat( homeSimKar.value ) || 0 );
		var yillik = aylik * 12;
		var dilimler = [
			[ 158000, 0.15 ],
			[ 330000, 0.20 ],
			[ 800000, 0.27 ],
			[ 4300000, 0.35 ],
			[ Infinity, 0.40 ]
		];
		var kalan = yillik, alt = 0, sahis = 0;
		for ( var i = 0; i < dilimler.length && kalan > 0; i++ ) {
			var ust = dilimler[ i ][ 0 ], r = dilimler[ i ][ 1 ];
			var pay = Math.min( kalan, ust - alt );
			sahis += pay * r;
			kalan -= pay;
			alt = ust;
		}
		var ltd = yillik * 0.25;
		var fark = Math.abs( sahis - ltd );
		var maxV = Math.max( 1, sahis, ltd );
		var isEn = d.documentElement.lang === 'en-US';
		function tamPara( n ) {
			return Math.round( n ).toLocaleString( 'tr-TR' ) + ' ₺';
		}

		var elAylik = $( '#home-sim-aylik' );
		var elYillik = $( '#home-sim-yillik' );
		var elSahis = $( '#home-sim-sahis' );
		var elLtd = $( '#home-sim-ltd' );
		var elYorum = $( '#home-sim-yorum' );
		var barSahis = $( '#home-sim-bar-sahis' );
		var barLtd = $( '#home-sim-bar-ltd' );
		var kutuSahis = $( '#home-sim-kutu-sahis' );
		var kutuLtd = $( '#home-sim-kutu-ltd' );

		if ( elAylik ) elAylik.textContent = tamPara( aylik );
		if ( elYillik ) elYillik.textContent = ( isEn ? 'Annual: ' : 'Yıllık: ' ) + tamPara( yillik );
		if ( elSahis ) elSahis.textContent = tamPara( sahis );
		if ( elLtd ) elLtd.textContent = tamPara( ltd );
		if ( barSahis ) barSahis.style.width = Math.max( 14, Math.round( ( sahis / maxV ) * 100 ) ) + '%';
		if ( barLtd ) barLtd.style.width = Math.max( 14, Math.round( ( ltd / maxV ) * 100 ) ) + '%';

		var ltdAvantajli = sahis > ltd;
		if ( kutuSahis ) kutuSahis.classList.toggle( 'is-avantajli', ! ltdAvantajli );
		if ( kutuLtd ) kutuLtd.classList.toggle( 'is-avantajli', ltdAvantajli );

		if ( elYorum ) {
			if ( ltdAvantajli ) {
				elYorum.textContent = isEn
					? 'LLC / Corp saves ~' + tamPara( fark ) + '/yr'
					: 'Limited / A.Ş. ~' + tamPara( fark ) + ' avantajlı';
			} else {
				elYorum.textContent = isEn
					? 'Sole Prop. saves ~' + tamPara( fark ) + '/yr'
					: 'Şahıs Şirketi ~' + tamPara( fark ) + ' avantajlı';
			}
		}

		if ( etkilesim ) {
			var simOri = $( '#home-sim-ori' );
			var simImg = $( '#home-sim-ori-img' );
			var simBas = $( '#home-sim-ori-baslik' );
			var simNot = $( '#home-sim-ori-not' );
			if ( simOri ) simOri.classList.add( 'is-tamam' );
			if ( simImg && simImg.getAttribute( 'src' ) !== '/orionweb/assets/img/ori-memnun.png' ) {
				simImg.setAttribute( 'src', '/orionweb/assets/img/ori-memnun.png' );
			}
			if ( simBas ) simBas.textContent = isEn ? 'ORI · Estimate Ready' : 'ORI · Simülasyon Hazır';
			if ( simNot ) {
				simNot.textContent = ltdAvantajli
					? ( isEn ? 'At this profit level, an LLC / Corp structure can reduce annual tax burden.' : 'Bu kâr düzeyinde Limited / A.Ş. yapısı yıllık vergi yükünüzü azaltabilir.' )
					: ( isEn ? 'At this profit level, a Sole Proprietorship may offer lower initial tax.' : 'Bu kâr düzeyinde Şahıs Şirketi başlangıç için daha avantajlı görünüyor.' );
			}
		}
	}
	if ( homeSimKar ) {
		homeSimKar.addEventListener( 'input', function () { hesaplaHomeSim( true ); } );
		homeSimKar.addEventListener( 'change', function () { hesaplaHomeSim( true ); } );
		hesaplaHomeSim( false );
	}


	// =========================================================================
	// v6 · WhatsApp İnteraktif Karşılama & Konu Seçim Penceresi
	// =========================================================================
	var waBox = $( '.orion-wa' );
	if ( waBox ) {
		var waBtn = $( '.orion-hizli__wa', waBox );
		var waPanel = $( '#orion-wa-panel', waBox );
		var waKapat = $( '.orion-wa__kapat', waBox );
		var waForm = $( '.orion-wa__form', waBox );
		var waKonular = $$( '.orion-wa__konu', waBox );
		var waInp = $( 'input[name="wa_not"]', waForm );
		var waLink = $( '#orion-wa-link', waBox );
		var waWebLink = $( '#orion-wa-web-link', waBox );
		var seciliKonu = 'Şirket Kuruluşu';

		function waHrefGuncelle() {
			var num = ( waForm && waForm.dataset.num ) || '905533152811';
			var not = waInp ? waInp.value.trim() : '';
			var isEn = d.documentElement.lang === 'en-US';
			var msg = isEn
				? 'Hello Orion Audit & CPA Advisory, I would like information regarding: ' + seciliKonu + ( not ? ' — ' + not : '' )
				: 'Merhaba Orion Denetim Mali Müşavirlik, "' + seciliKonu + '" hakkında görüşmek istiyorum.' + ( not ? ' Not: ' + not : '' );
			var enc = encodeURIComponent( msg );
			var url = 'https://api.whatsapp.com/send/?phone=' + num + '&text=' + enc + '&type=phone_number&app_absent=0';
			var webUrl = 'https://web.whatsapp.com/send?phone=' + num + '&text=' + enc;
			if ( waLink ) waLink.href = url;
			if ( waWebLink ) waWebLink.href = webUrl;
			return url;
		}

		function waAcKapa( ac ) {
			waBox.dataset.acik = ac;
			waBtn.setAttribute( 'aria-expanded', ac );
			waPanel.hidden = ! ac;
			if ( ac ) waHrefGuncelle();
		}
		waBtn.addEventListener( 'click', function () { waAcKapa( waBox.dataset.acik !== 'true' ); } );
		waKapat.addEventListener( 'click', function () { waAcKapa( false ); waBtn.focus(); } );
		d.addEventListener( 'keydown', function ( e ) { if ( e.key === 'Escape' && waBox.dataset.acik === 'true' ) waAcKapa( false ); } );

		waKonular.forEach( function ( kBtn ) {
			kBtn.addEventListener( 'click', function () {
				waKonular.forEach( function ( x ) { x.classList.remove( 'is-secili' ); } );
				kBtn.classList.add( 'is-secili' );
				seciliKonu = kBtn.dataset.konu || kBtn.textContent.trim();
				waHrefGuncelle();
			} );
		} );

		if ( waInp ) waInp.addEventListener( 'input', waHrefGuncelle );
		waForm.addEventListener( 'submit', function ( e ) {
			e.preventDefault();
			w.open( waHrefGuncelle(), '_blank', 'noopener,noreferrer' );
		} );
		waHrefGuncelle();
	}

	// =========================================================================
	// v7 · Biz Kimiz Kaydırmalı Ekip Vitrini & Tam Ekran Lightbox
	// =========================================================================
	var ekipRay = $( '#orion-ekip-ray' );
	var ekipLb = $( '#orion-ekip-lb' );

	if ( ekipRay ) {
		var slaytlar = $$( '.orion-slayt', ekipRay );
		var noktalar = $$( '.orion-slider__nokta' );
		var geriBtn = $( '#orion-ekip-geri' );
		var ileriBtn = $( '#orion-ekip-ileri' );
		var sayacEl = $( '#orion-ekip-sayac b' );
		var cubukEl = $( '#orion-ekip-ilerleme' );
		var aktifIdx = 0;
		var surukleAktif = false, surukleHareket = false, basX = 0, basScroll = 0;
		var otoDurdur = false;

		function pad2( n ) { return ( n < 10 ? '0' : '' ) + n; }

		function rayBilgiGuncelle() {
			if ( ! slaytlar.length ) return;
			var maxScroll = Math.max( 1, ekipRay.scrollWidth - ekipRay.clientWidth );
			var oran = Math.min( 1, Math.max( 0, ekipRay.scrollLeft / maxScroll ) );
			if ( cubukEl ) {
				cubukEl.style.width = Math.max( 10, Math.round( 10 + oran * 90 ) ) + '%';
			}

			var padSol = parseFloat( w.getComputedStyle( ekipRay ).paddingLeft ) || 0;
			var hedefSol = ekipRay.scrollLeft + padSol + 60;
			var enYakin = 0, enFark = Infinity;
			for ( var i = 0; i < slaytlar.length; i++ ) {
				var fark = Math.abs( slaytlar[ i ].offsetLeft - ( ekipRay.scrollLeft + padSol ) );
				if ( fark < enFark ) {
					enFark = fark;
					enYakin = i;
				}
			}
			if ( ekipRay.scrollLeft >= maxScroll - 8 ) enYakin = slaytlar.length - 1;
			aktifIdx = enYakin;

			if ( sayacEl ) sayacEl.textContent = pad2( aktifIdx + 1 );
			noktalar.forEach( function ( n, idx ) {
				n.classList.toggle( 'is-aktif', idx === aktifIdx );
			} );
			if ( geriBtn ) geriBtn.disabled = ekipRay.scrollLeft <= 6;
			if ( ileriBtn ) ileriBtn.disabled = ekipRay.scrollLeft >= maxScroll - 6;
		}

		function slaytaGit( idx ) {
			if ( ! slaytlar.length ) return;
			var i = Math.max( 0, Math.min( slaytlar.length - 1, idx ) );
			var padSol = parseFloat( w.getComputedStyle( ekipRay ).paddingLeft ) || 0;
			var hedef = Math.max( 0, slaytlar[ i ].offsetLeft - padSol );
			ekipRay.scrollTo( { left: hedef, behavior: azHareket ? 'auto' : 'smooth' } );
		}

		ekipRay.addEventListener( 'scroll', function () {
			requestAnimationFrame( rayBilgiGuncelle );
		}, { passive: true } );
		w.addEventListener( 'resize', rayBilgiGuncelle );

		var kullaniciSecimi = false;

		if ( geriBtn ) geriBtn.addEventListener( 'click', function () { kullaniciSecimi = true; slaytaGit( aktifIdx - 1 ); } );
		if ( ileriBtn ) ileriBtn.addEventListener( 'click', function () { kullaniciSecimi = true; slaytaGit( aktifIdx + 1 ); } );

		noktalar.forEach( function ( n ) {
			n.addEventListener( 'click', function () {
				kullaniciSecimi = true;
				slaytaGit( parseInt( n.dataset.slaytHedef || '0', 10 ) );
			} );
		} );

		// Mouse ile sürükleyerek kaydırma (Drag-to-scroll)
		ekipRay.addEventListener( 'mousedown', function ( e ) {
			if ( e.button !== 0 ) return;
			kullaniciSecimi = true;
			surukleAktif = true;
			surukleHareket = false;
			basX = e.pageX;
			basScroll = ekipRay.scrollLeft;
			ekipRay.classList.add( 'is-surukleniyor' );
		} );
		ekipRay.addEventListener( 'wheel', function ( e ) {
			if ( Math.abs( e.deltaX ) > 4 ) kullaniciSecimi = true;
		}, { passive: true } );
		w.addEventListener( 'mousemove', function ( e ) {
			if ( ! surukleAktif ) return;
			var dx = e.pageX - basX;
			if ( Math.abs( dx ) > 7 ) surukleHareket = true;
			if ( surukleHareket ) {
				e.preventDefault();
				ekipRay.scrollLeft = basScroll - dx * 1.15;
			}
		} );
		w.addEventListener( 'mouseup', function () {
			if ( ! surukleAktif ) return;
			surukleAktif = false;
			ekipRay.classList.remove( 'is-surukleniyor' );
			setTimeout( function () { surukleHareket = false; }, 60 );
		} );

		// Açılışta her zaman 01. karttan (Arslan UZUN) başlamayı ve sırayla ilerlemeyi garantile
		function basaAl() {
			ekipRay.style.scrollBehavior = 'auto';
			ekipRay.scrollLeft = 0;
			aktifIdx = 0;
			rayBilgiGuncelle();
			requestAnimationFrame( function () {
				ekipRay.style.scrollBehavior = '';
			} );
		}
		basaAl();
		w.addEventListener( 'load', basaAl );
		w.addEventListener( 'pageshow', basaAl );

		// Lightbox (Tam Ekran Orijinal Netlikte İnceleme)
		if ( ekipLb ) {
			var lbTetikler = $$( '[data-lb-idx]' );
			var lbImg = $( '#orion-lb-img', ekipLb );
			var lbUst = $( '#orion-lb-ust', ekipLb );
			var lbBaslik = $( '#orion-lb-baslik', ekipLb );
			var lbSayac = $( '#orion-lb-sayac', ekipLb );
			var lbGeri = $( '#orion-lb-geri', ekipLb );
			var lbIleri = $( '#orion-lb-ileri', ekipLb );
			var lbListe = [];
			var lbAktif = 0;

			lbTetikler.forEach( function ( el ) {
				var im = $( 'img', el );
				if ( ! im ) return;
				var siraIdx = lbListe.length;
				var ustMetin = $( 'small, .orion-ekip-sahne__etiket', el );
				var altBaslik = $( 'b, strong', el );
				var unvanEl = $( '.orion-slayt__unvan', el );
				lbListe.push( {
					src: im.getAttribute( 'src' ),
					alt: im.getAttribute( 'alt' ) || '',
					w: parseInt( im.getAttribute( 'width' ) || '1024', 10 ),
					ustEl: ustMetin,
					basEl: altBaslik,
					unvanEl: unvanEl
				} );
				el.addEventListener( 'click', function ( e ) {
					if ( surukleHareket ) {
						e.preventDefault();
						return;
					}
					lbAc( siraIdx );
				} );
				el.addEventListener( 'keydown', function ( e ) {
					if ( e.key === 'Enter' || e.key === ' ' ) {
						e.preventDefault();
						lbAc( siraIdx );
					}
				} );
			} );

			function lbGoster( i ) {
				if ( ! lbListe.length ) return;
				lbAktif = ( i + lbListe.length ) % lbListe.length;
				var oge = lbListe[ lbAktif ];
				if ( ! oge ) return;
				lbImg.style.setProperty( '--lb-w', oge.w + 'px' );
				lbImg.src = oge.src;
				lbImg.alt = oge.alt;
				if ( lbUst ) lbUst.textContent = oge.ustEl ? oge.ustEl.textContent.replace( /^(\d{2})(?=\S)/, '$1 · ' ) : '';
				if ( lbBaslik ) {
					var adTxt = oge.basEl ? oge.basEl.textContent : '';
					var unvTxt = oge.unvanEl ? oge.unvanEl.textContent : '';
					lbBaslik.textContent = unvTxt ? ( adTxt + ' · ' + unvTxt ) : adTxt;
				}
				if ( lbSayac ) lbSayac.textContent = pad2( lbAktif + 1 ) + ' / ' + pad2( lbListe.length );
			}

			function lbAc( i ) {
				lbGoster( i );
				ekipLb.hidden = false;
				d.body.style.overflow = 'hidden';
			}

			function lbKapat() {
				ekipLb.hidden = true;
				d.body.style.overflow = '';
			}

			$$( '[data-lb-kapat]', ekipLb ).forEach( function ( b ) {
				b.addEventListener( 'click', lbKapat );
			} );
			if ( lbGeri ) lbGeri.addEventListener( 'click', function () { lbGoster( lbAktif - 1 ); } );
			if ( lbIleri ) lbIleri.addEventListener( 'click', function () { lbGoster( lbAktif + 1 ); } );

			d.addEventListener( 'keydown', function ( e ) {
				if ( ekipLb.hidden ) return;
				if ( e.key === 'Escape' ) lbKapat();
				if ( e.key === 'ArrowLeft' ) lbGoster( lbAktif - 1 );
				if ( e.key === 'ArrowRight' ) lbGoster( lbAktif + 1 );
			} );
		}
	}

	// =========================================================================
	// v19 · Şık Site İçi Anlık Arama Çubuğu & Hızlı Gezinme Paneli
	// =========================================================================
	( function () {
		var acBtn = $( '#orion-arama-ac' );
		var modal = $( '#orion-arama-modal' );
		var inp = $( '#orion-arama-input' );
		var sonuclarEl = $( '#orion-arama-sonuclar' );
		if ( ! acBtn || ! modal || ! inp || ! sonuclarEl ) return;

		var indeks = Array.isArray( C.arama ) ? C.arama.slice() : [];
		// Sayfada canlı haberler varsa arama dizinine ekle
		$$( '.orion-haber a' ).forEach( function ( a ) {
			var h = $( 'h3', a );
			if ( h && h.textContent ) {
				indeks.push( { k: 'Mali Gündem', b: h.textContent.trim(), a: 'Güncel ekonomi ve mevzuat haberi', u: a.getAttribute( 'href' ) || '/mali-gundem/', dis: true } );
			}
		} );

		function trKucuk( s ) {
			return String( s || '' ).toLocaleLowerCase( 'tr-TR' );
		}

		function listele( sorgu ) {
			var q = trKucuk( sorgu ).trim();
			var eslesen = ! q ? indeks.slice( 0, 8 ) : indeks.filter( function ( o ) {
				return trKucuk( o.b ).indexOf( q ) !== -1 || trKucuk( o.a ).indexOf( q ) !== -1 || trKucuk( o.k ).indexOf( q ) !== -1;
			} ).slice( 0, 10 );

			if ( ! eslesen.length ) {
				var isEn = d.documentElement.lang === 'en-US';
				sonuclarEl.innerHTML = '<p class="orion-arama-bos">' + ( isEn ? 'No matching results found.' : 'Aramanızla eşleşen sonuç bulunamadı.' ) + '</p>';
				return;
			}

			sonuclarEl.innerHTML = eslesen.map( function ( o ) {
				var hedef = o.dis ? ' target="_blank" rel="noopener noreferrer"' : '';
				return '<a class="orion-arama-oge" href="' + esc( o.u ) + '"' + hedef + '>' +
					'<div class="orion-arama-oge__sol">' +
						'<span class="orion-arama-oge__kat">' + esc( o.k ) + '</span>' +
						'<b>' + esc( o.b ) + '</b>' +
						( o.a ? '<small>' + esc( o.a ) + '</small>' : '' ) +
					'</div>' +
					'<i aria-hidden="true">→</i>' +
				'</a>';
			} ).join( '' );
		}

		function aramaAc() {
			modal.hidden = false;
			acBtn.setAttribute( 'aria-expanded', 'true' );
			d.body.classList.add( 'orion-menu-acik' );
			listele( inp.value );
			setTimeout( function () { inp.focus(); }, 40 );
		}

		function aramaKapat() {
			modal.hidden = true;
			acBtn.setAttribute( 'aria-expanded', 'false' );
			d.body.classList.remove( 'orion-menu-acik' );
		}

		acBtn.addEventListener( 'click', aramaAc );
		$$( '[data-arama-kapat]', modal ).forEach( function ( el ) {
			el.addEventListener( 'click', aramaKapat );
		} );
		inp.addEventListener( 'input', function () { listele( inp.value ); } );
		sonuclarEl.addEventListener( 'click', function ( e ) {
			if ( e.target.closest( 'a' ) ) aramaKapat();
		} );
		d.addEventListener( 'keydown', function ( e ) {
			if ( ( e.metaKey || e.ctrlKey ) && e.key.toLowerCase() === 'k' ) {
				e.preventDefault();
				if ( modal.hidden ) aramaAc(); else aramaKapat();
			} else if ( e.key === 'Escape' && ! modal.hidden ) {
				aramaKapat();
			}
		} );
	} )();

} )();
