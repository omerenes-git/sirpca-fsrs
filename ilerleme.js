'use strict';

/* İlerleme ekranı: genel durum, son 14 gün, seviyeler, zorlanılan konular,
   takılınan kartlar, haftalık rapor ve B1 sınav performans defteri. */
const ilerlemeEkran = (() => {
  const SEVIYELER = ['A1', 'A2', 'B1'];
  const PEKISME_ORANI = 0.8;
  const SON_GUN = 14;
  const sayi = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
  const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const GUN_UZUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

  function seviye(no) {
    if (no === null || no === undefined || no < 0) return null; // hatalarim.md (Kişisel)
    return no <= 12 ? 'A1' : no <= 24 ? 'A2' : 'B1';
  }

  function uniteOlc(u) {
    const o = { toplam: u.kartlar.length, goruldu: 0, olgun: 0, durum: 'baslanmadi' };
    for (const k of u.kartlar) {
      const d = kartDurumu(k);
      if (d !== 'yeni') o.goruldu++;
      if (d === 'olgun') o.olgun++;
    }
    if (o.goruldu) o.durum = 'devam';
    if (o.toplam && o.goruldu === o.toplam) o.durum = o.olgun >= PEKISME_ORANI * o.toplam ? 'pekisti' : 'tamam';
    return o;
  }

  function topla(liste) {
    const t = { unite: 0, tamam: 0, pekisti: 0, kart: 0, goruldu: 0, olgun: 0 };
    for (const { o } of liste) {
      if (!o.toplam) continue;
      t.unite++; t.kart += o.toplam; t.goruldu += o.goruldu; t.olgun += o.olgun;
      if (o.durum === 'tamam' || o.durum === 'pekisti') t.tamam++;
      if (o.durum === 'pekisti') t.pekisti++;
    }
    return t;
  }

  const yuzde = (a, b) => b ? '%' + sayi.format(100 * a / b) : '—';
  function gunlukAktivite(kayitlar, gunSayisi = 14, simdi = Date.now()) {
    const b = gunNo(simdi);
    const harita = new Map();
    for (let i = gunSayisi - 1; i >= 0; i--) {
      const g = b - i;
      const d = new Date(gunBasi(g));
      const etiket = i === 0 ? 'Bugün' : GUN_KISA[d.getDay()];
      const tarih = `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
      harita.set(g, { gun: g, etiket, tarih, toplam: 0, dogru: 0, zor: 0, ms: 0 });
    }
    for (const l of kayitlar) {
      if (l.ok === 'oge_biliyorum') continue;
      const t = Date.parse(l.t);
      if (!Number.isFinite(t)) continue;
      const g = gunNo(t);
      const veri = harita.get(g);
      if (!veri) continue;
      veri.toplam++;
      if (globalThis.ortak.basariliMi(l)) veri.dogru++;
      else veri.zor++;
      if (l.ms > 0) veri.ms += l.ms;
    }
    return [...harita.values()];
  }

  function calismaMetrikleri(kayitlar, gunSayisi = 30, simdi = Date.now()) {
    const sinir = simdi - gunSayisi * 86400000;
    let toplamTekrar = 0, basarili = 0, yanitlananTekrar = 0, yanitBasarili = 0;
    let toplamMs = 0, sureliAdet = 0, biliyorumSayisi = 0;
    for (const l of kayitlar) {
      if (l.ok === 'oge_biliyorum') continue;
      const bil = l.ok === 'biliyorum';
      if (bil) biliyorumSayisi++;
      const t = Date.parse(l.t);
      if (!(t >= sinir)) continue;
      toplamTekrar++;
      const ok = globalThis.ortak.basariliMi(l);
      if (ok) basarili++;
      if (!bil) {
        yanitlananTekrar++;
        if (ok) yanitBasarili++;
        if (l.ms > 0) {
          toplamMs += Math.min(l.ms, 120000);
          sureliAdet++;
        }
      }
    }
    return {
      toplamTekrar,
      dogrulukOrani: toplamTekrar ? basarili / toplamTekrar : null,
      yanitlananTekrar,
      yanitDogrulukOrani: yanitlananTekrar ? yanitBasarili / yanitlananTekrar : null,
      toplamDakika: Math.round(toplamMs / 60000),
      ortSaniye: sureliAdet ? Math.round((toplamMs / sureliAdet) / 100) / 10 : null,
      biliyorumSayisi,
    };
  }

  // Son 14 tam günde (boş günler dahil) günde ortalama kaç yeni müfredat kartı görüldü.
  // Bugün bitmediği için yalnız çalışmaya bugün başlandıysa sayılır.
  function yeniKartHizi(kartlar) {
    const hedef = new Set(kartlar.map(k => k.id)), b = bugun(), ilk = new Map();
    let basla = Infinity;
    for (const l of D.kayitlar) {
      const g = gunNo(Date.parse(l.t));
      if (l.ok === 'oge_biliyorum' || !Number.isFinite(g) || g > b) continue;
      if (l.ok !== 'biliyorum') basla = Math.min(basla, g);
      if (hedef.has(l.c) && !(ilk.get(l.c)?.g <= g)) ilk.set(l.c, { g, bil: l.ok === 'biliyorum' });
    }
    if (basla === Infinity) return { hiz: 0, gunSayisi: 0 };
    const son = basla === b ? b : b - 1, gunSayisi = Math.min(SON_GUN, son - basla + 1);
    const yeni = [...ilk.values()].filter(x => !x.bil && x.g <= son && x.g > son - gunSayisi).length;
    return { hiz: yeni / gunSayisi, gunSayisi };
  }

  // Seviyeler sırayla biter: her satır önceki seviyelerin kalanını da kapsar.
  function bitisTahmini(gunluk) {
    const kartlar = D.sira.filter(k => seviye(k.unite?.no) && !pasifMi(k));
    const { hiz, gunSayisi } = yeniKartHizi(kartlar);
    const gun = (kalan, h) => (h > 0 ? Math.ceil(kalan / h) : null);
    let kalan = 0;
    const satirlar = SEVIYELER.map(sv => {
      const liste = kartlar.filter(k => seviye(k.unite.no) === sv);
      const buSeviye = liste.filter(k => kartDurumu(k) === 'yeni').length;
      kalan += buSeviye;
      return { sv, toplam: liste.length, buSeviye, kalan, gidisat: gun(kalan, hiz), senaryo: gun(kalan, gunluk) };
    }).filter(x => x.toplam);
    return { toplam: kartlar.length, kalan, hiz, gunSayisi, satirlar };
  }

  // Bir günün sonuna kadar görülmüş kart sayısı; bugünkü değer her zaman şu anki toplamdır.
  function gorulmeGecmisi(kartlar) {
    const b = bugun(), hedef = new Set(kartlar.filter(k => kartDurumu(k) !== 'yeni').map(k => k.id)), ilk = new Map();
    for (const l of D.kayitlar) {
      const g = gunNo(Date.parse(l.t));
      if (l.ok === 'oge_biliyorum' || !Number.isFinite(g) || !hedef.has(l.c)) continue;
      ilk.set(l.c, Math.min(ilk.get(l.c) ?? b, g));
    }
    const gunler = [...ilk.values()].sort((a, c) => a - c), tarihsiz = hedef.size - gunler.length;
    const f = g => tarihsiz + gunler.filter(x => x <= g).length;
    f.ilk = gunler.length ? b - gunler[0] : 0;
    return f;
  }

  // Yatay eksen gün (0 = bugün), dikey eksen görülen kart. Uzak tahmin yakındakini ezmesin diye ufuk sınırlıdır.
  function yolOlcegi(t, gunluk, ilkGun, en) {
    const plan = Math.ceil(t.kalan / gunluk), gidisat = t.hiz ? Math.ceil(t.kalan / t.hiz) : null;
    const ufuk = Math.max(1, gidisat === null ? plan : Math.min(Math.max(gidisat, plan), Math.ceil(2.5 * Math.min(gidisat, plan))));
    const geri = ilkGun ? Math.min(ilkGun + 1, Math.max(14, Math.round(ufuk * 0.45))) : 0;
    const boy = en > 520 ? 290 : 230, sol = 6, sag = 10, ust = 30, alt = 26;
    return {
      en, boy, ust, taban: boy - alt, ufuk, geri, plan, gidisat,
      x: g => sol + (g + geri) / (ufuk + geri) * (en - sol - sag),
      y: n => boy - alt - n / t.toplam * (boy - alt - ust),
      gun: px => Math.round((px - sol) / (en - sol - sag) * (ufuk + geri) - geri),
    };
  }

  const tarihYaz = (g, ay = 'short', yil = 'numeric') => new Date(gunBasi(bugun() + g)).toLocaleDateString('tr-TR', { day: 'numeric', month: ay, ...(yil ? { year: yil } : {}) });
  const uzakMi = g => g > 3650;

  function yolGrafigi(t, gunluk, gecmis, o) {
    const b = bugun(), gorulen = t.toplam - t.kalan, n = v => v.toFixed(1);
    const nokta = (g, k) => `${n(o.x(g))},${n(o.y(k))}`;
    const gecmisNokta = [];
    for (let g = -o.geri; g <= 0; g++) gecmisNokta.push(nokta(g, gecmis(b + g)));
    const son = hiz => { const g = Math.min(o.ufuk, t.kalan / hiz); return [g, gorulen + hiz * g]; };
    // Aynı kart sayısında biten seviyeler tek çizgide birleşir.
    const esikler = new Map();
    for (const s of t.satirlar) if (s.kalan) esikler.set(s.kalan, [...(esikler.get(s.kalan) || []), s.sv]);
    const izgara = [...esikler].map(([kalan, sv]) => {
      const y = o.y(gorulen + kalan);
      return `<line class="ilr-yol-izgara" x1="0" x2="${o.en}" y1="${n(y)}" y2="${n(y)}"/><text class="ilr-yol-yazi" x="2" y="${n(y - 6)}">${sv.join(', ')} sonu</text>`;
    }).join('');
    const bugunX = o.x(0), aylar = [], ilkAy = new Date(gunBasi(b - o.geri));
    for (let i = 1; i < 240; i++) {
      const d = new Date(ilkAy.getFullYear(), ilkAy.getMonth() + i, 1), g = gunNo(d.getTime() + 12 * 36e5) - b;
      if (g > o.ufuk) break;
      const x = o.x(g);
      if (Math.abs(x - bugunX) < 44 || x < 14 || x > o.en - 18 || (aylar.length && x - aylar.at(-1).x < 46)) continue;
      aylar.push({ x, ad: d.toLocaleDateString('tr-TR', d.getMonth() ? { month: 'short' } : { month: 'short', year: '2-digit' }) });
    }
    const noktalar = (hiz, sinif) => [...esikler.keys()].map(kalan => [Math.ceil(kalan / hiz), kalan]).filter(([g]) => g <= o.ufuk)
      .map(([g, kalan]) => `<circle class="${sinif}" cx="${n(o.x(g))}" cy="${n(o.y(gorulen + kalan))}" r="5"/>`).join('');
    // Bitiş tarihleri uçlara yazılır; sığmayan ikincisi yalnız tabloda kalır.
    let bos = 0;
    const uclar = [o.plan, o.gidisat].filter(g => g !== null && g <= o.ufuk).sort((a, c) => a - c).map(g => {
      const x = Math.min(o.en - 1, o.x(g) + 6);
      if (x - 82 < bos) return '';
      bos = x;
      return `<text class="ilr-yol-uc" text-anchor="end" x="${n(x)}" y="13">${tarihYaz(g)}</text>`;
    }).join('');
    const [pg, pk] = son(gunluk), gd = t.hiz ? son(t.hiz) : null;
    return `<svg class="ilr-yol" viewBox="0 0 ${o.en} ${o.boy}" width="${o.en}" height="${o.boy}" role="slider" tabindex="0" aria-label="Görülen kart sayısının geçmişi ve bitiş tahminleri; günler oklarla gezilir" aria-valuemin="${-o.geri}" aria-valuemax="${o.ufuk}" aria-valuenow="0" aria-valuetext="Bugün: ${sayi.format(gorulen)} kart görüldü">
      ${izgara}<line class="ilr-yol-taban" x1="0" x2="${o.en}" y1="${o.taban}" y2="${o.taban}"/>
      ${o.geri ? `<line class="ilr-yol-bugun" x1="${n(bugunX)}" x2="${n(bugunX)}" y1="${n(o.y(gorulen))}" y2="${o.taban}"/>` : ''}
      <g class="ilr-yol-cizgi">
        ${o.geri ? `<polygon class="ilr-yol-alan" points="${nokta(-o.geri, 0)} ${gecmisNokta.join(' ')} ${nokta(0, 0)}"/>` : ''}
        <polyline class="ilr-yol-plan" points="${nokta(0, gorulen)} ${nokta(pg, pk)}"/>
        ${gd ? `<polyline class="ilr-yol-gidisat" points="${nokta(0, gorulen)} ${nokta(...gd)}"/>` : ''}
        ${o.geri ? `<polyline class="ilr-yol-gecmis" points="${gecmisNokta.join(' ')}"/>` : ''}
        ${noktalar(gunluk, 'n-plan')}${t.hiz ? noktalar(t.hiz, 'n-gidisat') : ''}
        <circle class="n-bugun" cx="${n(bugunX)}" cy="${n(o.y(gorulen))}" r="6"/>
      </g>
      ${uclar}<line class="ilr-yol-imlec" x1="0" x2="0" y1="${o.ust}" y2="${o.taban}" visibility="hidden"/>
      <text class="ilr-yol-yazi guclu" text-anchor="${bugunX < 24 ? 'start' : 'middle'}" x="${n(bugunX < 24 ? 2 : bugunX)}" y="${o.boy - 8}">Bugün</text>
      ${aylar.map(a => `<text class="ilr-yol-yazi" text-anchor="middle" x="${n(a.x)}" y="${o.boy - 8}">${a.ad}</text>`).join('')}
    </svg>`;
  }

  // Sürgüyle değişen iki parça: üstte tarih ve grafik, sürgünün altında tablo.
  function bitisGovde(t, gunluk, gecmis, o) {
    const ana = o.gidisat ?? o.plan, fark = o.gidisat === null ? 0 : o.gidisat - o.plan;
    return `<div class="ilr-bitis-bas">
        <p class="ilr-bitis-tarih"><span>${o.gidisat === null ? `Günde ${sayi.format(gunluk)} yeni kartla biter` : 'Bu gidişle biter'}</span><b>${uzakMi(ana) ? '10 yıldan sonra' : tarihYaz(ana, 'long')}</b></p>
        ${o.gidisat === null ? '' : `<p class="ilr-bitis-fark">${fark ? `Günde ${sayi.format(gunluk)} yeni kartla <b>${sayi.format(Math.abs(fark))} gün ${fark > 0 ? 'erken' : 'geç'}</b> biter.` : `Günde ${sayi.format(gunluk)} yeni kartla da aynı gün biter.`}</p>`}
      </div>
      ${yolGrafigi(t, gunluk, gecmis, o)}
      <p class="ilr-bilgi" id="ilr-yol-bilgi">${YOL_IPUCU}</p>`;
  }

  function bitisTablosu(t, gunluk) {
    const plan = x => Math.ceil(x.kalan / gunluk), sinir = D.ayar.yeniLimit;
    const hucre = (g, kalan) => (!kalan ? 'Bitti' : g === null ? '—' : `<b>${sayi.format(g)} gün</b><span>${uzakMi(g) ? '10 yıldan çok' : tarihYaz(g)}</span>`);
    return `<table class="ilr-bitis"><thead><tr><th scope="col">Seviye</th><th scope="col"><i class="ilr-anahtar a-gidisat"></i>Bu gidişle</th><th scope="col"><i class="ilr-anahtar a-plan"></i>Günde ${sayi.format(gunluk)} kartla</th></tr></thead>
        <tbody>${t.satirlar.map(x => `<tr><th scope="row">${x.sv}<span>${x.buSeviye ? `${sayi.format(x.buSeviye)} kart` : 'hepsi görüldü'}</span></th><td>${hucre(x.gidisat, x.kalan)}</td><td>${hucre(plan(x), x.kalan)}</td></tr>`).join('')}</tbody></table>
      <p class="small muted">Tarihler bütün yeni kartları ilk kez görmüş olacağın gündür; tekrarlar sonra da sürer.${sinir < gunluk ? ` Günlük yeni kart sınırın şu an ${sayi.format(sinir)}; günde ${sayi.format(gunluk)} kart için Ayarlar’dan yükseltmen gerekir.` : ''}</p>`;
  }
  const YOL_IPUCU = 'O günü görmek için grafiğe dokun.';

  function bitisBolumu(en) {
    const kayitli = D.ayar.tahminYeniGunluk;
    let gunluk = Number.isInteger(kayitli) && kayitli >= 1 && kayitli <= 500 ? kayitli : 40;
    const t = bitisTahmini(gunluk);
    if (!t.toplam) return { html: '', bagla() {} };
    if (!t.kalan) return { html: '<section class="panel"><h2>Müfredatın bitişi</h2><p><b>Müfredattaki bütün kartları gördün.</b> Artık tekrarlarla pekiştiriyorsun.</p></section>', bagla() {} };
    const gecmis = gorulmeGecmisi(D.sira.filter(k => seviye(k.unite?.no) && !pasifMi(k)));
    let o = yolOlcegi(t, gunluk, gecmis.ilk, en);
    const ust = Math.max(100, gunluk), surguYeri = n => (100 * (n - 1) / (ust - 1)).toFixed(1) + '%';
    const html = `<section class="panel" id="ilr-bitis">
      <h2>Müfredatın bitişi</h2>
      <div id="ilr-bitis-govde" class="ilk">${bitisGovde(t, gunluk, gecmis, o)}</div>
      <div class="ilr-gunluk"><label for="ilr-gunluk">Günde kaç yeni kart görsem?</label><output id="ilr-gunluk-deger" for="ilr-gunluk">${gunluk}</output>
        <input id="ilr-gunluk" type="range" min="1" max="${ust}" step="1" value="${gunluk}" style="--p:${surguYeri(gunluk)}"></div>
      <div id="ilr-bitis-tablo">${bitisTablosu(t, gunluk)}</div>
      <p class="small muted">${t.hiz ? `Son ${t.gunSayisi} günün ortalaması: günde <b>${sayi.format(t.hiz)}</b> yeni kart.${t.gunSayisi < 7 ? ' Henüz az gün var, tahmin kabadır.' : ''}`
        : t.gunSayisi ? `Son ${t.gunSayisi} günde yeni kart görmedin; bu gidişle bitiş tarihi çıkmıyor.` : 'Çalışmaya başlayınca kendi hızına göre tahmin burada görünecek.'}</p>
    </section>`;
    const bagla = () => {
      const govde = $('#ilr-bitis-govde'), giris = $('#ilr-gunluk');
      if (!govde || !giris) return;
      const ciz = () => { o = yolOlcegi(t, gunluk, gecmis.ilk, en); govde.innerHTML = bitisGovde(t, gunluk, gecmis, o); };
      const oku = e => { const n = Number(e.target.value); return Number.isInteger(n) && n >= 1 && n <= 500 ? n : null; };
      giris.oninput = e => {
        const n = oku(e);
        if (n === null) return;
        gunluk = n;
        govde.classList?.remove('ilk');
        $('#ilr-gunluk-deger').textContent = String(n);
        giris.style?.setProperty?.('--p', surguYeri(n));
        ciz();
        $('#ilr-bitis-tablo').innerHTML = bitisTablosu(t, n);
      };
      giris.onchange = e => { const n = oku(e); if (n !== null) { D.ayar.tahminYeniGunluk = n; ayarKaydet(); } };
      const gunGoster = (svg, gun) => {
        const g = Math.max(-o.geri, Math.min(o.ufuk, gun));
        const gorulen = t.toplam - t.kalan, k = hiz => sayi.format(Math.min(t.toplam, Math.round(gorulen + hiz * g)));
        const imlec = svg.querySelector('.ilr-yol-imlec'), x = o.x(g).toFixed(1);
        imlec.setAttribute('x1', x); imlec.setAttribute('x2', x); imlec.setAttribute('visibility', 'visible');
        const bilgi = g <= 0 ? `${sayi.format(gecmis(bugun() + g))} kart görmüştün`
          : `${t.hiz ? `bu gidişle ${k(t.hiz)}, ` : ''}günde ${sayi.format(gunluk)} ile ${k(gunluk)} kart`;
        svg.setAttribute('aria-valuenow', g);
        svg.setAttribute('aria-valuetext', `${tarihYaz(g)}: ${bilgi}`);
        $('#ilr-yol-bilgi').innerHTML = `<b>${tarihYaz(g)}</b> ${bilgi}`;
      };
      const goster = e => {
        const svg = e.target.closest?.('.ilr-yol');
        if (svg) gunGoster(svg, o.gun(e.clientX - svg.getBoundingClientRect().left));
      };
      govde.onkeydown = e => {
        const svg = e.target.closest?.('.ilr-yol'), g = Number(svg?.getAttribute('aria-valuenow')) || 0;
        const yeni = { ArrowRight: g + 1, ArrowUp: g + 1, ArrowLeft: g - 1, ArrowDown: g - 1, PageUp: g + 30, PageDown: g - 30, Home: -o.geri, End: o.ufuk }[e.key];
        if (!svg || yeni === undefined) return;
        e.preventDefault();
        gunGoster(svg, yeni);
      };
      govde.onpointerdown = goster;
      govde.onpointermove = goster;
      govde.onpointerleave = e => {
        if (e.pointerType === 'touch') return;
        govde.querySelector('.ilr-yol-imlec')?.setAttribute('visibility', 'hidden');
        if ($('#ilr-yol-bilgi')) $('#ilr-yol-bilgi').textContent = YOL_IPUCU;
      };
      if (typeof ResizeObserver === 'function') new ResizeObserver((_, gozcu) => {
        // Ekrandan çıkınca boyut 0'a iner ve gözcü bir kez daha çağrılır; o anda bırakılır.
        if (!govde.isConnected) { gozcu.disconnect(); return; }
        const yeni = Math.floor(govde.clientWidth);
        if (yeni > 0 && yeni !== en) { en = yeni; ciz(); }
      }).observe(govde);
    };
    return { html, bagla };
  }

  // Genel durum halkası: koyu dilim olgun, açık dilim görülmüş ama henüz oturmamış kartlar.
  function halka(g) {
    const olgun = g.kart ? 100 * g.olgun / g.kart : 0, genc = g.kart ? 100 * (g.goruldu - g.olgun) / g.kart : 0;
    const dilim = (oran, bas, sinif) => (oran > 0 ? `<circle class="${sinif}" cx="70" cy="70" r="58" pathLength="100" stroke-dasharray="${Math.max(0.6, oran - 0.5).toFixed(2)} 100" stroke-dashoffset="${(-bas).toFixed(2)}"/>` : '');
    return `<svg class="ilr-halka" viewBox="0 0 140 140" role="img" aria-label="Kartların ${yuzde(g.goruldu, g.kart)} kadarı görüldü, ${yuzde(g.olgun, g.kart)} kadarı olgun">
      <circle class="h-iz" cx="70" cy="70" r="58"/><g transform="rotate(-90 70 70)">${dilim(olgun, 0, 'h-olgun')}${dilim(genc, olgun, 'h-goruldu')}</g>
      <text class="h-sayi" x="70" y="72">${yuzde(g.goruldu, g.kart)}</text><text class="h-alt" x="70" y="91">görüldü</text></svg>`;
  }

  // Dokununca ayrıntısını gösteren grafik parçası. Gruba tek sekmeyle girilir, içinde oklarla gezilir.
  const parcaOzellik = (ad, bilgi, durak) => `role="button" tabindex="${durak ? 0 : -1}" aria-label="${esc(`${ad}: ${bilgi}`)}" data-bilgi="${esc(`${ad}|${bilgi}`)}"`;

  const sureYaz = dk => (dk >= 60 ? `${Math.floor(dk / 60)} sa ${dk % 60} dk` : `${dk} dk`);

  function zayifKonular(kartlar) {
    const b = bugun(), konular = new Map(), harita = new Map(kartlar.map(k => [k.id, k]));
    for (const l of D.kayitlar) {
      if (l.ok === 'oge_biliyorum') continue;
      const kart = harita.get(l.c);
      if (!kart || b - gunNo(Date.parse(l.t)) > SON_GUN) continue;
      const id = kart.tur === 'kural' ? kart.id : kart.unite.id + ':' + kart.tur;
      if (!konular.has(id)) konular.set(id, { id, kart, hata: 0, toplam: 0 });
      const k = konular.get(id);
      k.toplam++;
      if (!globalThis.ortak.basariliMi(l)) k.hata++;
    }
    return [...konular.values()].filter(k => k.hata)
      .sort((a, b) => b.hata - a.hata || b.hata / b.toplam - a.hata / a.toplam)
      .map(k => ({ ...k, ad: `${uniteEtiketi(k.kart.unite)} · ${k.kart.baslik || TUR_AD[k.kart.tur]}`, sorular: konuSorulari(k.kart) })).filter(k => k.sorular.length).slice(0, 3);
  }

  function konuSorulari(kart, adet = 5) {
    const kaynak = kart.tur === 'kural' ? [kart] : kart.unite.kartlar.filter(c => c.tur === kart.tur);
    return kaynak.filter(k => !D.durum.get(k.id)?.kapali).flatMap(k => k.ogeler.filter(oge => !D.ogeBilinen.get(k.id)?.has(oge.id)).map(oge => ({ kart: k, oge, son: D.durum.get(k.id)?.ogeSon?.[oge.id] ?? -Infinity })))
      .sort((a, b) => a.son - b.son).slice(0, adet);
  }

  function siradakiUnite(olcumler = D.uniteler.map(u => ({ u, o: uniteOlc(u), sv: seviye(u.no) }))) {
    return olcumler.find(x => x.o.toplam && x.sv && !D.ayar.pasif.includes(x.u.id) && x.o.goruldu < x.o.toplam);
  }

  function sulukKartlar(kartlar, esik = 4) {
    return kartlar.filter(k => (D.durum.get(k.id)?.unutma || 0) >= esik && !D.durum.get(k.id).kapali)
      .sort((a, b) => D.durum.get(b.id).unutma - D.durum.get(a.id).unutma);
  }


  const f = function ilerlemeEkran(secenek = {}) {
    const olcumler = D.uniteler.map(u => ({ u, o: uniteOlc(u), sv: seviye(u.no) }));
    const kartli = olcumler.filter(x => x.o.toplam);
    const genel = topla(kartli.filter(x => x.sv));
    const siradaki = siradakiUnite(kartli);
    const aktifKartlar = D.sira.filter(k => !pasifMi(k));
    const zayif = zayifKonular(aktifKartlar);
    const suluk = sulukKartlar(aktifKartlar);

    const aktivite = gunlukAktivite(D.kayitlar, 14);
    const aktMax = Math.max(1, ...aktivite.map(x => x.toplam));
    const metrik = calismaMetrikleri(D.kayitlar, 30);

    const calisilan = aktivite.filter(g => g.toplam).length;
    const aktToplam = aktivite.reduce((a, g) => a + g.toplam, 0);
    const aktEn = aktivite.findLastIndex(g => g.toplam && g.toplam === aktMax);
    const aktiviteHtml = `<section class="panel yarim">
      <h2>Son 14 gün</h2>
      <p class="ilr-bilgi" aria-live="polite">${aktToplam ? `<b>${calisilan} gün</b> çalıştın, ${sayi.format(aktToplam)} yanıt verdin.` : 'Çalıştığın günler burada sütun olarak görünecek.'}</p>
      <div class="ilr-aktivite" role="group" aria-label="Son 14 günün yanıtları">
        ${aktivite.map((g, i) => {
          const yaz = g.toplam && (i === aktEn || i === aktivite.length - 1);
          const bilgi = g.toplam ? `${sayi.format(g.toplam)} yanıt, ${sayi.format(g.zor)} tanesi tekrar veya zor` : 'çalışma yok';
          return `<div class="ilr-akt-sutun" ${parcaOzellik(`${tarihYaz(g.gun - bugun(), 'long', '')} ${GUN_UZUN[new Date(gunBasi(g.gun)).getDay()]}`, bilgi, i === aktivite.length - 1)}>
            ${yaz ? `<span class="ilr-akt-sayi">${sayi.format(g.toplam)}</span>` : ''}
            <div class="ilr-akt-yigin" style="height:${g.toplam ? Math.max(5, 100 * g.toplam / aktMax).toFixed(1) : 0}%">
              ${g.zor ? `<i class="r-zor" style="flex-grow:${g.zor}"></i>` : ''}${g.dogru ? `<i class="r-iyi" style="flex-grow:${g.dogru}"></i>` : ''}
            </div>
            <span class="ilr-akt-etiket">${i === aktivite.length - 1 ? 'Bugün' : i === aktivite.length - 2 ? '' : +g.tarih.slice(0, 2)}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="legend"><span><i class="dot r-iyi"></i>İyi, kolay veya biliyorum</span><span><i class="dot r-zor"></i>Tekrar veya zor</span></div>
      <h3>Son 30 gün</h3>
      <dl class="ilr-sayilar">
        <div><dt>Yanıt</dt><dd>${sayi.format(metrik.yanitlananTekrar)}</dd></div>
        <div><dt>Doğruluk</dt><dd>${metrik.yanitDogrulukOrani === null ? '—' : yuzde(metrik.yanitDogrulukOrani, 1)}</dd></div>
        <div><dt>Süre</dt><dd>${metrik.toplamDakika ? sureYaz(metrik.toplamDakika) : '—'}</dd></div>
        <div><dt>Kart başına</dt><dd>${metrik.ortSaniye ? sayi.format(metrik.ortSaniye) + ' sn' : '—'}</dd></div>
      </dl>
      ${metrik.biliyorumSayisi ? `<p class="small muted">Şimdiye kadar ${sayi.format(metrik.biliyorumSayisi)} kartı “zaten biliyorum” diye geçtin.</p>` : ''}
    </section>`;

    const seviyeHtml = `<p class="ilr-bilgi" aria-live="polite">Her kutu bir ünite. Adını görmek için dokun.</p>${SEVIYELER.map(sv => {
      const liste = kartli.filter(x => x.sv === sv), t = topla(liste);
      if (!t.unite) return '';
      const oran = (a, b) => (100 * a / b).toFixed(1) + '%';
      return `<div class="ilr-seviye">
        <div class="ilr-seviye-baslik"><h3>${sv}</h3><span class="small muted">${t.tamam}/${t.unite} ünite tamam${t.pekisti ? `, ${t.pekisti} pekişti` : ''}</span><b>${yuzde(t.goruldu, t.kart)}</b></div>
        <div class="ilr-harita" role="group" aria-label="${sv} üniteleri">${liste.map(({ u, o }, i) => `<div class="ilr-hucre${siradaki?.u === u ? ' siradaki' : ''}" style="--o:${oran(o.olgun, o.toplam)};--g:${oran(o.goruldu, o.toplam)}" ${parcaOzellik(u.baslik, `${o.goruldu}/${o.toplam} kart görüldü, ${o.olgun} olgun`, i === 0)}><i></i><span>${u.no}</span></div>`).join('')}</div>
      </div>`;
    }).join('')}`;

    const pm = globalThis.planlayiciMotor;
    const yerelDepo = typeof localStorage !== 'undefined' ? localStorage : null;
    const rapor = D.ayar?.kisiselProgram !== false && pm?.haftalikOgretmenRaporu
      ? pm.haftalikOgretmenRaporu({
          D,
          profil: typeof kisiselProfilAl === 'function' ? kisiselProfilAl() : null,
          kayitlar: D.kayitlar,
          iptalIdler: D.iptalIdler,
          simdi: Date.now(),
          depo: yerelDepo,
        })
      : null;
    const raporDurumEtiketi = {
      ilerleme: 'İlerleme',
      gerileme: 'Gerileme',
      celiskili: 'Çelişkili',
      denge: 'Denge',
      yetersiz: 'Veri birikiyor',
    };
    const raporBosMu = Boolean(rapor && !rapor.donemler.son7.ornekSayisi && !rapor.donemler.onceki7.ornekSayisi && !rapor.kalicilik.hikayeSayisi && !rapor.hataKalicilik?.kayitSayisi);
    const raporHtml = rapor ? `<section class="panel" id="haftalik-ogretmen-raporu">
      <h2>Haftalık rapor</h2>
      <details id="rapor-detay">
        <summary>${raporBosMu ? 'Henüz kayıt yok' : `${esc(raporDurumEtiketi[rapor.gelisim.durum] || 'Bugün hariç')} · bugün hariç`}</summary>
        ${raporBosMu
          ? `<p class="small muted">Henüz kayıt yok.</p>
             <div class="row"><button class="btn primary small" id="rapor-pratik-basla" data-rapor-pratik="1" type="button">${esc(rapor.sonrakiAdim.etiket)}</button></div>`
          : `<div class="ilr-ozet">
              <div><b>${esc(rapor.donemler.onceki7.yuzde === null ? '—' : '%' + rapor.donemler.onceki7.yuzde)}</b><span class="small muted">${esc(rapor.donemler.onceki7.baslangicTarih)} .. ${esc(rapor.donemler.onceki7.bitisTarih)} (${rapor.donemler.onceki7.ornekSayisi} yardımsız${!rapor.donemler.onceki7.yeterli && rapor.donemler.onceki7.ornekSayisi > 0 ? ' · az veri' : ''})</span></div>
              <div><b>${esc(rapor.donemler.son7.yuzde === null ? '—' : '%' + rapor.donemler.son7.yuzde)}</b><span class="small muted">${esc(rapor.donemler.son7.baslangicTarih)} .. ${esc(rapor.donemler.son7.bitisTarih)} (${rapor.donemler.son7.ornekSayisi} yardımsız${!rapor.donemler.son7.yeterli && rapor.donemler.son7.ornekSayisi > 0 ? ' · az veri' : ''})</span></div>
            </div>
            <p class="small"><b>Gelişim:</b> ${esc(rapor.gelisim.baslik)} — <span class="muted">${esc(rapor.gelisim.aciklama)}</span></p>
            ${rapor.baglamAyrimi ? `<p class="small"><b>Genel ve farklı bağlam ayrımı:</b> <span class="muted">${esc(rapor.baglamAyrimi.aciklama)}</span></p>` : ''}
            ${rapor.gucluYapi ? `<p class="small"><b>Güçlü yapı:</b> <span class="muted">${esc(rapor.gucluYapi.aciklama)}</span></p>` : ''}
            ${rapor.zorlanilanYapi ? `<p class="small"><b>Zorlanılan yapı:</b> <span class="muted">${esc(rapor.zorlanilanYapi.aciklama)}</span></p>` : ''}
            ${rapor.oncelikliOneri
              ? `<p class="small" id="rapor-oncelik-metin"><b>Tek öncelikli öneri (${esc(rapor.oncelikliOneri.yarinKonu)} · yarın ${rapor.oncelikliOneri.yarinDakika} dk):</b> <span class="muted">${esc(rapor.oncelikliOneri.neden)}</span></p>`
              : `<p class="small" id="rapor-oncelik-metin"><b>Ölçüm önerisi (yarın ${rapor.olcumOnerisi?.yarinDakika || 10} dk):</b> <span class="muted">${esc(rapor.olcumOnerisi?.neden || rapor.oncelikliIhtiyac.neden)}</span></p>`}
            ${rapor.kalicilik.hikayeSayisi ? `<div class="small" style="margin-top:8px">
              <p class="small muted" style="margin:0 0 6px">Hikâye kalıcılığı (kartlardan ayrı · cihaz yerel): 1. gün ${rapor.kalicilik.ozet.gun1Dogru} · +1 gün ${rapor.kalicilik.ozet.gunSonrasiDogru} · 30. gün ${rapor.kalicilik.ozet.gun30Dogru} doğru (bekleyen ${rapor.kalicilik.ozet.bekleyenSayisi}, kaçırılan ${rapor.kalicilik.ozet.kacirilanSayisi}). ${esc(rapor.kalicilik.cihazYerelNotu)}</p>
              <ul class="ilr-zayif" id="hikaye-kalicilik-liste">${rapor.kalicilik.hikayeler.map(h => `<li><span><b>${esc(h.ad)}</b></span><span class="small muted">1. gün: ${esc(h.gun1.etiket)} · +1 gün: ${esc(h.gunSonrasi.etiket)} · 30. gün: ${esc(h.gun30.etiket)}</span></li>`).join('')}</ul>
            </div>` : ''}
            ${rapor.hataKalicilik?.kayitSayisi ? `<div class="small" style="margin-top:8px">
              <p class="small muted" style="margin:0 0 6px"><b>Somut hata kalıcılık takibi</b> (${rapor.hataKalicilik.kaliciDuzelenSayisi}/${rapor.hataKalicilik.kayitSayisi} kalıcı düzeldi · cihaz yerel): ${esc(rapor.hataKalicilik.cihazYerelNotu)}</p>
              <ul class="ilr-zayif" id="hata-kalicilik-liste">${rapor.hataKalicilik.kayitlar.map(t => `<li><span><b>${esc(t.kural)}</b> <span class="chip">${esc(t.durumEtiketi)}</span>${t.donguSayisi > 1 ? ` <span class="chip">Döngü ${t.donguSayisi}</span>` : ''}</span><span class="small muted">+1g: ${esc(t.asamalar.gun1.etiket)} · +7g: ${esc(t.asamalar.gun7.etiket)} · +30g: ${esc(t.asamalar.gun30.etiket)}${t.havuzYetersizMesaji ? ' · Havuz yetersiz' : ''}</span></li>`).join('')}</ul>
            </div>` : ''}
            <div class="row">
              <button class="btn primary" id="rapor-pratik-basla" data-rapor-pratik="1" type="button">${esc(rapor.sonrakiAdim.etiket)}</button>
              ${rapor.oncelikliOneri ? `<button class="btn" id="rapor-oneri-atla" data-rapor-atla="${esc(rapor.oncelikliOneri.atlamaAnahtar)}" type="button">Öneriyi atla</button>` : ''}
              ${globalThis.yzMotoru?.etkinMi?.() ? '<button class="btn" id="rapor-yz-ozet" data-rapor-yz="1" type="button">YZ haftalık geri bildirim</button>' : ''}
            </div>
            ${globalThis.yzMotoru?.etkinMi?.() ? '<div id="rapor-yz-cikti" class="small muted" style="margin-top:8px" role="status"></div>' : ''}`}
      </details>
    </section>` : '';

    const snv = globalThis.sinavPerformans;
    const snvSeciliModul = snv?.MODULLER?.[secenek?.sinavModul] ? secenek.sinavModul : 'citanje';
    const snvOzet = snv?.genelOzet?.({ depo: yerelDepo }) || null;
    const snvModBilgi = snv?.MODULLER?.[snvSeciliModul] || null;
    const snvBugunStr = new Date().toISOString().slice(0, 10);
    const snvOlcutHtml = m => (m?.olcutler?.length
      ? `<p class="small muted" style="margin:4px 0 0">Ölçüt bazlı değerlendirme (${esc(m.ad)}): ${m.olcutler.map(esc).join(' · ')}</p>`
      : '<p class="small muted" style="margin:4px 0 0">Cevap anahtarı puanına dayalı kayıt (kelime sayısı veya konuşma süresinden puan türetilmez).</p>');
    const snvBosMu = Boolean(snvOzet && !snvOzet.kayitlar.length);
    const sinavHtml = snvOzet ? `<section class="panel" id="sinav-performans-bolumu">
      <h2>B1 sınavına hazırlık</h2>
      <details id="sinav-detay"${secenek?.sinavModul ? ' open' : ''}>
        <summary>${snvBosMu ? 'Henüz kayıt yok' : `${snvOzet.kayitlar.length} kayıt · ${esc(snvOzet.hedefTarih)}`}</summary>
        <p class="small muted" style="margin:6px 0 8px">Dört modül (Čitanje, Slušanje, Pisanje, Govor) ayrı izlenir; %60 geçme eşiği esas alınır. ${esc(snvOzet.cihazYerelNotu)}</p>
        <div class="snv-modul-izgara">
          ${Object.values(snvOzet.moduller).map(m => `<article class="snv-modul-kart" data-sinav-modul-kart="${esc(m.modulId)}">
            <div class="row spread"><h3 style="margin:0">${esc(m.modul.ad)}</h3><span class="chip">${m.olculdu ? (m.tamDenemeSayisi ? `${m.tamDenemeSayisi} tam` : `${m.kisaPratikSayisi} kısa`) : '0 kayıt'}</span></div>
            <p class="small muted" style="margin:0">${esc(m.modul.altBaslik)}</p>
            <p class="small" style="margin:2px 0"><b>Son durum:</b> ${esc(m.durumEtiketi)}</p>
            <p class="small muted" style="margin:0">Son tarih: <b>${esc(m.sonKayit?.tarih || '—')}</b> · Tam deneme: ${m.tamDenemeSayisi} · Kısa pratik: ${m.kisaPratikSayisi}${m.modul.olcumTipi === 'olcut_bazli' ? ` · Öz: ${m.kaynakSayilari.oz_degerlendirme} / Öğretmen: ${m.kaynakSayilari.ogretmen}` : ''}</p>
            <p class="small muted" style="margin:0">${esc(m.degisimAciklama)}</p>
            <p class="small" style="margin:0"><b>Öneri:</b> <span class="muted">${esc(m.oneri)}</span></p>
            <div class="row" style="margin-top:4px">
              <button type="button" class="btn small" data-sinav-studyo="${esc(m.modul.studyoSekme)}">Stüdyo’da çalış</button>
              <button type="button" class="btn small" data-sinav-form-modul="${esc(m.modulId)}">Sonuç ekle</button>
            </div>
          </article>`).join('')}
        </div>
        <div class="row" style="margin:8px 0">
          <button type="button" class="btn small" id="sinav-okuma-aktar" data-sinav-aktar="1">Uygulama içi okuma skorlarını aktar</button>
          <span class="small muted" id="sinav-aktar-durum" role="status"></span>
        </div>
        <form class="snv-kayit-form" id="sinav-kayit-form">
          <input type="hidden" id="sinav-duzenle-id" value="">
          <div class="row spread"><b id="sinav-form-baslik">Yeni B1 Deneme / Pratik Kaydı</b><button type="button" class="btn small" id="sinav-iptal-btn" hidden>Düzenlemeyi iptal et</button></div>
          <div class="snv-form-izgara">
            <label>Modül <select id="sinav-modul">${Object.values(snv.MODULLER).map(m => `<option value="${esc(m.id)}"${m.id === snvSeciliModul ? ' selected' : ''}>${esc(m.ad)}</option>`).join('')}</select></label>
            <label>Tarih <input type="date" id="sinav-tarih" value="${snvBugunStr}" required></label>
            <label>Deneme / kaynak adı <input type="text" id="sinav-ad" maxlength="120" placeholder="Örn. Filološki B1 Deneme 1" required></label>
            <label>Ölçüm türü <select id="sinav-tur"><option value="tam_deneme">Tam deneme</option><option value="kisa_pratik">Kısa pratik</option></select></label>
            <label>Kaynak <select id="sinav-kaynak">${Object.entries(snv.KAYNAKLAR).map(([k, v]) => `<option value="${esc(k)}"${k === snvModBilgi?.varsayilanKaynak ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></label>
            <label>Alınan puan <input type="number" id="sinav-alinan" min="0" step="0.5" value="0" required></label>
            <label>Mümkün puan <input type="number" id="sinav-mumkun" min="1" step="0.5" value="${snvModBilgi?.varsayilanMumkun || 100}" required></label>
            <label>Not (isteğe bağlı) <input type="text" id="sinav-not" maxlength="400" placeholder="Ölçüt veya hata notu…"></label>
          </div>
          <div id="sinav-olcut-rehber">${snvOlcutHtml(snvModBilgi)}</div>
          <div class="row">
            <button type="submit" class="btn primary small" id="sinav-kaydet-btn">Kaydı Deftere Ekle</button>
            <span class="small muted" id="sinav-form-durum" role="status"></span>
          </div>
        </form>
        <div id="sinav-kayit-kapsam">
          ${snvOzet.kayitlar.length
            ? `<ul class="snv-kayit-liste" id="sinav-kayit-liste">${snvOzet.kayitlar.map(k => `<li class="snv-kayit-satir" data-sinav-id="${esc(k.id)}">
                <div>
                  <div><b>${esc(snv.MODULLER[k.modul]?.ad || k.modul)}</b> · ${esc(k.ad)} <span class="chip">${esc(snv.TURLER[k.tur] || k.tur)}</span> <span class="chip">${esc(snv.KAYNAKLAR[k.kaynak] || k.kaynak)}</span></div>
                  <div class="small muted">${esc(k.tarih)} · <b>${k.alinanPuan} / ${k.mumkunPuan} (%${k.yuzde})</b>${k.not ? ` · ${esc(k.not)}` : ''}</div>
                </div>
                <div class="row" data-sinav-eylem="${esc(k.id)}">
                  <button type="button" class="btn small" data-sinav-duzenle="${esc(k.id)}">Düzenle</button>
                  <button type="button" class="btn small" data-sinav-sil="${esc(k.id)}">Sil</button>
                </div>
              </li>`).join('')}</ul>`
            : '<p class="small muted" id="sinav-kayit-liste" style="margin:6px 0 0">Henüz kayıt yok.</p>'}
        </div>
      </details>
    </section>` : '';

    const appEl = $('#app'), bitis = bitisBolumu(Math.max(260, (appEl.clientWidth || 374) - 50));
    appEl.innerHTML = `<div id="ilerleme-sayfasi">
      <section class="panel">
        <h1 class="ekran-baslik" style="margin-bottom:8px">İlerleme</h1>
        <h2>Genel durum</h2>
        <div class="ilr-genel-satir"><div class="ilr-genel">
          ${halka(genel)}
          <dl class="ilr-dokum">
            <div><dt><i class="dot r-iyi"></i>Olgun</dt><dd>${sayi.format(genel.olgun)}</dd></div>
            <div><dt><i class="dot r-goruldu"></i>Görüldü, pekişiyor</dt><dd>${sayi.format(genel.goruldu - genel.olgun)}</dd></div>
            <div><dt><i class="dot r-yeni"></i>Henüz görülmedi</dt><dd>${sayi.format(genel.kart - genel.goruldu)}</dd></div>
            <div><dt>Tamamlanan ünite</dt><dd>${genel.tamam}/${genel.unite}</dd></div>
          </dl>
        </div>
        ${siradaki ? `<div class="ilr-siradaki"><p><span>Sıradaki ünite</span><b>${esc(siradaki.u.baslik)}</b></p>
          <div class="prog" role="progressbar" aria-label="Sıradaki ünitede görülen kart" aria-valuemin="0" aria-valuemax="${siradaki.o.toplam}" aria-valuenow="${siradaki.o.goruldu}"><i class="r-iyi" style="width:${(100 * siradaki.o.goruldu / siradaki.o.toplam).toFixed(1)}%"></i></div>
          <span class="small muted">${siradaki.o.goruldu}/${siradaki.o.toplam} kart görüldü</span></div>`
          : '<p><b>Aktif ünitelerdeki bütün kartları gördün.</b></p>'}
        </div>
      </section>
      ${bitis.html}
      ${aktiviteHtml}
      <section class="panel yarim"><h2>Seviyeler</h2>${seviyeHtml}</section>
      ${zayif.length ? `<section class="panel yarim"><h2>Zorlandığın konular</h2>
        <p class="small muted">Son ${SON_GUN} günde Tekrar veya Zor puanı verdiğin konular.</p>
        <ul class="ilr-konular">${zayif.map((z, i) => `<li><div><b>${esc(z.ad)}</b><div class="ilr-hata-cubuk" aria-hidden="true"><i style="width:${(100 * z.hata / z.toplam).toFixed(1)}%"></i></div><span class="small muted">${z.toplam} yanıtta ${z.hata} hata</span></div>
          <button class="btn small" data-zayif="${i}">${z.sorular.length} soru çöz</button></li>`).join('')}</ul></section>` : ''}
      ${suluk.length ? `<section class="panel yarim"><h2>Takıldığın kartlar</h2>
        <p class="small muted">4 ya da daha fazla kez unuttuğun kartlar.</p>
        <ul class="ilr-konular">${suluk.slice(0, 10).map((k, i) => `<li><div><b>${esc(uniteEtiketi(k.unite))} · ${esc(k.baslik || TUR_AD[k.tur])}</b><span class="small muted">${D.durum.get(k.id).unutma} kez unutuldu</span></div>
          <span class="row"><button class="btn small" data-suluk-konu="${i}">Konu</button> <button class="btn small" data-suluk="${i}">5 soru</button></span></li>`).join('')}</ul></section>` : ''}
      ${raporHtml}
      ${sinavHtml}
    </div>`;

    const raporAdimBaslat = () => {
      if (!rapor) return;
      if (rapor.sonrakiAdim.tur === 'konu_pratik' && rapor.sonrakiAdim.konuId && globalThis.beceriMotoru?.konuIcinOgeler) {
        const sorular = globalThis.beceriMotoru.konuIcinOgeler(rapor.sonrakiAdim.konuId, D, { pasifDahil: false })
          .slice(0, rapor.sonrakiAdim.adet || 5)
          .map(x => ({ kart: x.kart, oge: x.oge }));
        if (sorular.length) return pratikBaslat(sorular, rapor.sonrakiAdim.baslik, 'ilerleme');
      }
      if (pm?.gunlukPlanOlustur && typeof planliOturumBaslat === 'function') {
        const plan = pm.gunlukPlanOlustur({ sureDk: rapor.sonrakiAdim.sureDk || 10, D, simdi: Date.now() });
        if (plan?.adimlar?.length) return planliOturumBaslat(plan);
      }
      ekranGoster('ana');
    };
    const raporYzGetir = async () => {
      const ciktiEl = $('#rapor-yz-cikti');
      const ym = globalThis.yzMotoru;
      if (!rapor || !ciktiEl || !ym) return;
      ciktiEl.textContent = 'Haftalık yapay zekâ geri bildirimi hazırlanıyor…';
      const yuk = {
        seviye: rapor.oncelikliIhtiyac?.konuId ? (globalThis.beceriMotoru?.konuBilgisi?.(rapor.oncelikliIhtiyac.konuId)?.seviye || 'A1') : 'A1',
        konuId: rapor.oncelikliIhtiyac?.konuId || '',
        konuAd: rapor.oncelikliIhtiyac?.baslik || '',
        hedefYapi: rapor.oncelikliIhtiyac?.baslik || '',
        donemOzet: {
          son7Yuzde: rapor.donemler?.son7?.yuzde ?? null,
          onceki7Yuzde: rapor.donemler?.onceki7?.yuzde ?? null,
          son7Ornek: rapor.donemler?.son7?.ornekSayisi || 0,
          onceki7Ornek: rapor.donemler?.onceki7?.ornekSayisi || 0,
          gelisimDurum: rapor.gelisim?.baslik || '',
          oncelikBaslik: rapor.oncelikliIhtiyac?.baslik || '',
          oncelikKonuId: rapor.oncelikliIhtiyac?.konuId || '',
        },
      };
      const sonuc = await ym.istekYap('haftalik_geri_bildirim', yuk, () => ({
        seviye: yuk.seviye,
        ozet: `${rapor.gelisim?.baslik || ''} — ${rapor.gelisim?.aciklama || ''}`.trim(),
        odakOnerisi: rapor.oncelikliIhtiyac?.neden || rapor.sonrakiAdim?.etiket || '',
      }));
      const kaynakNotu = sonuc.kaynak === 'yz'
        ? 'YZ haftalık geri bildirim'
        : `Yerel özet (${sonuc.neden || 'çevrimdışı/kapalı'})`;
      ciktiEl.innerHTML = sonuc.veri
        ? `<b>${esc(kaynakNotu)}:</b> ${esc(sonuc.veri.ozet || '')}${sonuc.veri.odakOnerisi ? ` — <span>${esc(sonuc.veri.odakOnerisi)}</span>` : ''}`
        : esc(kaynakNotu);
    };

    bitis.bagla();

    const sayfa = $('#ilerleme-sayfasi');
    const snvForm = snv ? $('#sinav-kayit-form') : null;
    const snvModulSec = snv ? $('#sinav-modul') : null;
    const snvVarsayilanAyarla = mId => {
      const m = snv?.MODULLER?.[mId];
      if (!m) return;
      const duzenleId = $('#sinav-duzenle-id')?.value;
      if (!duzenleId) {
        if ($('#sinav-mumkun')) $('#sinav-mumkun').value = String(m.varsayilanMumkun);
        if ($('#sinav-kaynak')) $('#sinav-kaynak').value = m.varsayilanKaynak;
      }
      const rehber = $('#sinav-olcut-rehber');
      if (rehber) rehber.innerHTML = snvOlcutHtml(m);
    };
    if (snvModulSec && typeof snvModulSec === 'object') {
      snvModulSec.onchange = () => snvVarsayilanAyarla(snvModulSec.value);
    }
    if (snvForm && typeof snvForm === 'object') {
      snvForm.onsubmit = e => {
        e?.preventDefault?.();
        const duzenleId = $('#sinav-duzenle-id')?.value?.trim() || '';
        const girdi = {
          modul: $('#sinav-modul')?.value || 'citanje',
          tarih: $('#sinav-tarih')?.value || snvBugunStr,
          ad: $('#sinav-ad')?.value || '',
          tur: $('#sinav-tur')?.value || 'tam_deneme',
          kaynak: $('#sinav-kaynak')?.value || 'cevap_anahtari',
          alinanPuan: $('#sinav-alinan')?.value,
          mumkunPuan: $('#sinav-mumkun')?.value,
          not: $('#sinav-not')?.value || '',
        };
        const r = duzenleId
          ? snv.kayitGuncelle(duzenleId, girdi, { depo: yerelDepo })
          : snv.kayitEkle(girdi, { depo: yerelDepo });
        if (!r.ok) {
          const durumEl = $('#sinav-form-durum');
          if (durumEl) durumEl.textContent = r.hata || 'Kayıt doğrulanamadı.';
          return;
        }
        toast(duzenleId ? 'Sınav kaydı güncellendi' : 'Sınav kaydı deftere eklendi');
        ilerlemeEkran({ sinavModul: girdi.modul });
      };
    }
    if (secenek?.sinavModul && snv?.MODULLER?.[secenek.sinavModul]) {
      try { $('#sinav-performans-bolumu')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }); } catch {}
    }

    sayfa.addEventListener('keydown', e => {
      const parca = e.target.closest?.('[data-bilgi]');
      if (!parca) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); parca.click(); return; }
      const hedef = e.key === 'ArrowRight' ? parca.nextElementSibling : e.key === 'ArrowLeft' ? parca.previousElementSibling : null;
      if (!hedef) return;
      e.preventDefault();
      parca.tabIndex = -1; hedef.tabIndex = 0; hedef.focus(); hedef.click();
    });
    sayfa.addEventListener('click', e => {
      const parca = e.target.closest('[data-bilgi]');
      if (parca) {
        const bolum = parca.closest('section'), [ad, bilgi] = parca.dataset.bilgi.split('|');
        bolum.querySelectorAll('.secili').forEach(x => x.classList.remove('secili'));
        parca.classList.add('secili');
        bolum.querySelector('.ilr-bilgi').innerHTML = `<b>${esc(ad)}</b> ${esc(bilgi)}`;
        return;
      }
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.raporPratik) raporAdimBaslat();
      else if (b.dataset.raporAtla) {
        globalThis.beceriMotoru?.oneriAtla?.(b.dataset.raporAtla, rapor?.bugun, 'rapor', yerelDepo);
        toast('Öneri atlandı');
        ilerlemeEkran();
      }
      else if (b.dataset.raporYz) raporYzGetir();
      else if (b.dataset.sinavStudyo) ekranGoster('studyo', { sekme: b.dataset.sinavStudyo });
      else if (b.dataset.sinavFormModul && snv) {
        if ($('#sinav-duzenle-id')) $('#sinav-duzenle-id').value = '';
        if ($('#sinav-form-baslik')) $('#sinav-form-baslik').textContent = 'Yeni B1 Deneme / Pratik Kaydı';
        if ($('#sinav-kaydet-btn')) $('#sinav-kaydet-btn').textContent = 'Kaydı Deftere Ekle';
        if ($('#sinav-iptal-btn')) $('#sinav-iptal-btn').hidden = true;
        if ($('#sinav-modul')) $('#sinav-modul').value = b.dataset.sinavFormModul;
        snvVarsayilanAyarla(b.dataset.sinavFormModul);
        $('#sinav-ad')?.focus?.();
      }
      else if (b.dataset.sinavAktar && snv) {
        const sonuc = snv.okumaSkorlariniAktar({ depo: yerelDepo, okumaKutuphanesi: globalThis.okumaKutuphanesi });
        toast(sonuc.eklenen ? `${sonuc.eklenen} okuma sonucu sınav defterine aktarıldı` : 'Aktarılacak yeni okuma sonucu yok');
        ilerlemeEkran({ sinavModul: 'citanje' });
      }
      else if (b.dataset.sinavDuzenle && snv) {
        const kayit = snvOzet?.kayitlar?.find(x => x.id === b.dataset.sinavDuzenle);
        if (!kayit) return;
        if ($('#sinav-duzenle-id')) $('#sinav-duzenle-id').value = kayit.id;
        if ($('#sinav-form-baslik')) $('#sinav-form-baslik').textContent = 'Sınav Kaydını Düzenle';
        if ($('#sinav-kaydet-btn')) $('#sinav-kaydet-btn').textContent = 'Değişiklikleri Kaydet';
        if ($('#sinav-iptal-btn')) $('#sinav-iptal-btn').hidden = false;
        if ($('#sinav-modul')) $('#sinav-modul').value = kayit.modul;
        if ($('#sinav-tarih')) $('#sinav-tarih').value = kayit.tarih;
        if ($('#sinav-ad')) $('#sinav-ad').value = kayit.ad;
        if ($('#sinav-tur')) $('#sinav-tur').value = kayit.tur;
        if ($('#sinav-kaynak')) $('#sinav-kaynak').value = kayit.kaynak;
        if ($('#sinav-alinan')) $('#sinav-alinan').value = String(kayit.alinanPuan);
        if ($('#sinav-mumkun')) $('#sinav-mumkun').value = String(kayit.mumkunPuan);
        if ($('#sinav-not')) $('#sinav-not').value = kayit.not || '';
        const rehber = $('#sinav-olcut-rehber');
        if (rehber) rehber.innerHTML = snvOlcutHtml(snv.MODULLER[kayit.modul]);
        $('#sinav-ad')?.focus?.();
      }
      else if (b.id === 'sinav-iptal-btn') {
        ilerlemeEkran({ sinavModul: $('#sinav-modul')?.value || 'citanje' });
      }
      else if (b.dataset.sinavSil) {
        const kId = b.dataset.sinavSil;
        const kutu = document.querySelector?.(`[data-sinav-eylem="${kId}"]`);
        if (kutu) {
          kutu.innerHTML = `<button type="button" class="btn small danger" data-sinav-sil-onay="${esc(kId)}">Silmeyi onayla</button><button type="button" class="btn small" data-sinav-sil-iptal="${esc(kId)}">Vazgeç</button>`;
        }
      }
      else if (b.dataset.sinavSilIptal) {
        const kId = b.dataset.sinavSilIptal;
        const kutu = document.querySelector?.(`[data-sinav-eylem="${kId}"]`);
        if (kutu) {
          kutu.innerHTML = `<button type="button" class="btn small" data-sinav-duzenle="${esc(kId)}">Düzenle</button><button type="button" class="btn small" data-sinav-sil="${esc(kId)}">Sil</button>`;
        }
      }
      else if (b.dataset.sinavSilOnay && snv) {
        const s = snv.kayitSil(b.dataset.sinavSilOnay, { onayli: true, depo: yerelDepo });
        if (s.ok) {
          toast('Sınav kaydı silindi');
          ilerlemeEkran({ sinavModul: $('#sinav-modul')?.value || 'citanje' });
        }
      }
      else if (b.dataset.zayif) { const z = zayif[+b.dataset.zayif]; pratikBaslat(z.sorular, z.ad, 'ilerleme'); }
      else if (b.dataset.sulukKonu) konuAc(suluk[+b.dataset.sulukKonu].unite);
      else if (b.dataset.suluk) {
        const k = suluk[+b.dataset.suluk];
        const sorular = k.ogeler.map(oge => ({ kart: k, oge, son: D.durum.get(k.id)?.ogeSon?.[oge.id] ?? -Infinity }))
          .sort((a, b) => a.son - b.son).slice(0, 5);
        pratikBaslat(sorular, `${uniteEtiketi(k.unite)} · ${k.baslik || TUR_AD[k.tur]}`, 'ilerleme');
      }
    });
  };
  f.yardimci = { seviye, sulukKartlar, konuSorulari, siradakiUnite, gunlukAktivite, calismaMetrikleri, bitisTahmini, gorulmeGecmisi, yolOlcegi };
  return f;
})();
globalThis.ilerlemeEkran = ilerlemeEkran;
