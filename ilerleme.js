'use strict';

/* İlerleme ekranı: genel durum, son 14 gün, seviyeler, zorlanılan konular,
   takılınan kartlar, haftalık rapor ve B1 sınav performans defteri. */
const ilerlemeEkran = (() => {
  const SEVIYELER = ['A1', 'A2', 'B1'];
  const PEKISME_ORANI = 0.8;
  const SON_GUN = 14;
  const sayi = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
  const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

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
  const genislik = (a, b) => (b ? 100 * a / b : 0).toFixed(1) + '%';

  function cubuk(t, etiket) {
    return `<div class="prog" role="progressbar" aria-label="${esc(etiket)}" aria-valuemin="0" aria-valuemax="${t.kart || 1}" aria-valuenow="${t.goruldu}">
      <i style="width:${genislik(t.olgun, t.kart)};background:var(--ok)"></i>
      <i style="width:${genislik(t.goruldu - t.olgun, t.kart)};background:var(--acc);opacity:.55"></i>
    </div>`;
  }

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

  function bitisHtml() {
    const kayitli = D.ayar.tahminYeniGunluk;
    const gunluk = Number.isInteger(kayitli) && kayitli >= 1 && kayitli <= 500 ? kayitli : 40;
    const t = bitisTahmini(gunluk);
    if (!t.toplam) return '';
    if (!t.kalan) return '<section class="panel"><h2>Müfredatın bitişi</h2><p><b>Müfredattaki bütün kartları gördün.</b> Artık tekrarlarla pekiştiriyorsun.</p></section>';
    const tarih = g => new Date(gunBasi(bugun() + g)).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
    const hucre = (g, kalan) => (!kalan ? 'Bitti' : g === null ? '—' : `<b>${sayi.format(g)} gün</b><span class="small muted">${g > 3650 ? '10 yıldan çok' : tarih(g)}</span>`);
    const sinir = D.ayar.yeniLimit;
    return `<section class="panel" id="ilr-bitis">
      <h2>Müfredatın bitişi</h2>
      <p><b>${sayi.format(t.kalan)}</b> kart kaldı; ${sayi.format(t.toplam)} karttan ${sayi.format(t.toplam - t.kalan)} tanesini gördün.</p>
      <p>${t.hiz ? `Son ${t.gunSayisi} günün ortalaması: günde <b>${sayi.format(t.hiz)}</b> yeni kart.${t.gunSayisi < 7 ? ' Henüz az gün var, tahmin kabadır.' : ''}`
        : t.gunSayisi ? `Son ${t.gunSayisi} günde yeni kart görmedin; bu gidişle bitiş tarihi çıkmıyor.` : 'Çalışmaya başlayınca kendi hızına göre tahmin burada görünecek.'}</p>
      <div class="ilr-gunluk"><label for="ilr-gunluk">Günde kaç yeni kart görsem?</label><input id="ilr-gunluk" type="number" min="1" max="500" inputmode="numeric" value="${gunluk}"></div>
      <table class="ilr-bitis"><thead><tr><th scope="col">Seviye</th><th scope="col">Bu gidişle</th><th scope="col">Günde ${sayi.format(gunluk)} kartla</th></tr></thead>
        <tbody>${t.satirlar.map(x => `<tr><th scope="row">${x.sv}<span class="small muted">${x.buSeviye ? `${sayi.format(x.buSeviye)} kart` : 'hepsi görüldü'}</span></th><td>${hucre(x.gidisat, x.kalan)}</td><td>${hucre(x.senaryo, x.kalan)}</td></tr>`).join('')}</tbody></table>
      <p class="small muted">Bütün yeni kartları ilk kez görme tarihidir; tekrarlar bundan sonra da sürer.${sinir < gunluk ? ` Günlük yeni kart sınırın şu an ${sayi.format(sinir)}; günde ${sayi.format(gunluk)} kart için Ayarlar’dan yükseltmen gerekir.` : ''}</p>
    </section>`;
  }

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
      .sort((a, b) => b.hata - a.hata || b.hata / b.toplam - a.hata / a.toplam).slice(0, 3)
      .map(k => ({ ...k, ad: `${uniteEtiketi(k.kart.unite)} · ${k.kart.baslik || TUR_AD[k.kart.tur]}`, sorular: konuSorulari(k.kart) }));
  }

  function konuSorulari(kart, adet = 5) {
    const kaynak = kart.tur === 'kural' ? [kart] : kart.unite.kartlar.filter(c => c.tur === kart.tur);
    return kaynak.flatMap(k => k.ogeler.map(oge => ({ kart: k, oge, son: D.durum.get(k.id)?.ogeSon?.[oge.id] ?? -Infinity })))
      .sort((a, b) => a.son - b.son).slice(0, adet);
  }

  function siradakiUnite(olcumler = D.uniteler.map(u => ({ u, o: uniteOlc(u), sv: seviye(u.no) }))) {
    return olcumler.find(x => x.o.toplam && x.sv && !D.ayar.pasif.includes(x.u.id) && x.o.goruldu < x.o.toplam);
  }

  function sulukKartlar(kartlar, esik = 4) {
    return kartlar.filter(k => (D.durum.get(k.id)?.unutma || 0) >= esik)
      .sort((a, b) => D.durum.get(b.id).unutma - D.durum.get(a.id).unutma);
  }


  function stilleriYukle() {
    if (document.getElementById('ilerleme-stilleri')) return;
    const stil = document.createElement('style');
    stil.id = 'ilerleme-stilleri';
    stil.textContent = `
      #ilerleme-sayfasi h1{font-size:1.625rem;margin:0 0 6px;letter-spacing:-.025em;line-height:1.18}
      @media(max-width:600px){#ilerleme-sayfasi h1{font-size:1.425rem}}
      #ilerleme-sayfasi p{margin:.5em 0}
      .ilr-ozet{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7.5rem),1fr));gap:10px;margin:14px 0}
      .ilr-ozet div{background:var(--panel-2);border:1px solid var(--line);border-radius:var(--radius);padding:11px 13px}
      .ilr-ozet b{display:block;font-size:1.45em;font-variant-numeric:tabular-nums;line-height:1.2}
      .ilr-seviye-izgara{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:12px;margin-top:8px}
      .ilr-seviye-kart{background:var(--panel-2);border:1px solid var(--line);border-radius:var(--radius);padding:13px 15px;display:grid;gap:8px;box-shadow:var(--shadow-sm)}
      .ilr-seviye-baslik{display:flex;justify-content:space-between;align-items:baseline}
      .ilr-seviye-baslik b{font-size:1.25em}
      .ilr-seviye-yuzde{font-weight:700;font-size:1.15em;color:var(--acc);font-variant-numeric:tabular-nums}
      .ilr-grup>summary{cursor:pointer;padding:10px 6px;margin:0 -6px;font-weight:600;border-radius:var(--radius-sm);transition:background-color .14s}
      .ilr-grup>summary:hover,.ilr-unite summary:hover{background:var(--panel-2)}
      .ilr-grup>summary:focus-visible,.ilr-unite summary:focus-visible,.ilr-gunluk input:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
      .ilr-unite{border-top:1px solid var(--line)}
      .ilr-unite summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;padding:10px 6px;margin:0 -6px;border-radius:var(--radius-sm);list-style-position:inside;transition:background-color .14s}
      .ilr-ad{flex:1 1 16rem;min-width:0;font-weight:500}
      .ilr-sayi{flex-basis:100%;padding-left:1.2em;font-variant-numeric:tabular-nums}
      .ilr-durum,.ilr-kart{font-size:12px;border-radius:99px;padding:2px 9px;background:var(--bg-subtle);border:1px solid var(--line);color:var(--muted);white-space:nowrap}
      .d-devam,.k-ogren{background:var(--warn-bg);border-color:var(--warn-border);color:var(--warn)}
      .d-tamam,.k-genc{background:var(--acc-soft);border-color:color-mix(in srgb,var(--acc) 26%,var(--line));color:var(--acc)}
      .d-pekisti,.k-olgun{background:var(--ok-bg);border-color:var(--ok-border);color:var(--ok)}
      .ilr-ic{padding:0 0 14px 1.2em;display:grid;gap:10px}
      .ilr-kurallar{list-style:none;margin:0;padding:0;display:grid;gap:6px}
      .ilr-kurallar li{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:4px 0;border-bottom:1px solid var(--line)}
      .ilr-kurallar li:last-child{border-bottom:0}
      .ilr-gunluk{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;margin:12px 0}
      .ilr-gunluk input{width:6.5rem;font-size:16px;font-variant-numeric:tabular-nums;border:1px solid var(--line-strong);border-radius:var(--radius-sm);background:var(--panel-2);color:inherit;padding:7px 10px;min-height:44px}
      .ilr-bitis{width:100%;font-variant-numeric:tabular-nums}
      .ilr-bitis :is(th,td){text-align:left;vertical-align:top}
      .ilr-bitis :is(th,td)>span{display:block;font-weight:400}
      .ilr-aktivite{display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:5px;align-items:end;height:126px;margin:14px 0 8px;padding-top:16px}
      .ilr-akt-sutun{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:11px;color:var(--muted);min-width:0}
      .ilr-akt-yigin{width:76%;display:flex;flex-direction:column;justify-content:flex-end;border-radius:4px 4px 0 0;overflow:hidden;min-height:2px;background:var(--bg-subtle)}
      .ilr-akt-yigin i{display:block;width:100%}
      .ilr-akt-sayi{font-size:11px;font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums;margin-bottom:2px}
      .ilr-akt-etiket{flex-shrink:0;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
      .ilr-donut-kapsam{display:grid;grid-template-columns:130px 1fr;gap:18px;align-items:center;margin:10px 0 16px}
      .ilr-donut{width:130px;height:130px;display:block}
      .ilr-donut-ana{font-size:18px;font-weight:700;fill:var(--ink);font-variant-numeric:tabular-nums}
      .ilr-donut-alt{font-size:11px;fill:var(--muted)}
      .ilr-donut-liste{display:grid;gap:6px}
      .ilr-donut-satir{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;font-variant-numeric:tabular-nums}
      .ilr-tur-liste{display:grid;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}
      .ilr-tur-satir{display:grid;gap:4px}
      .ilr-hata-cubuk{height:7px;background:var(--bg-subtle);border-radius:99px;overflow:hidden;margin-top:4px;width:100%}
      .ilr-hata-cubuk i{display:block;height:100%;background:var(--bad);border-radius:99px}
      @media(max-width:480px){
        .ilr-donut-kapsam{grid-template-columns:1fr;justify-items:center}
        .ilr-donut-liste{width:100%}
        .ilr-akt-etiket{font-size:9px}
      }
    `;
    document.head.append(stil);
  }

  const f = function ilerlemeEkran(secenek = {}) {
    stilleriYukle();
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

    const aktiviteHtml = `<section class="panel">
      <h2>Son 14 gün</h2>
      <div class="ilr-ozet">
        <div><b>${sayi.format(metrik.yanitlananTekrar)}</b><span class="small muted">son 30 gün yanıt${metrik.toplamTekrar > metrik.yanitlananTekrar ? ` (+${sayi.format(metrik.toplamTekrar - metrik.yanitlananTekrar)} eleme)` : ''}</span></div>
        <div><b>${metrik.yanitDogrulukOrani === null ? '—' : yuzde(metrik.yanitDogrulukOrani, 1)}</b><span class="small muted">yanıt doğruluk oranı</span></div>
        <div><b>${metrik.toplamDakika ? metrik.toplamDakika + ' dk' : '—'}</b><span class="small muted">son 30 gün süre</span></div>
        <div><b>${metrik.ortSaniye ? sayi.format(metrik.ortSaniye) + ' sn' : '—'}</b><span class="small muted">kart başına süre</span></div>
      </div>
      <div class="ilr-aktivite" role="img" aria-label="Son 14 günlük çalışma aktivitesi grafiği">
        ${aktivite.map(g => {
          const boy = g.toplam ? Math.max(6, Math.round(66 * g.toplam / aktMax)) : 2;
          const dogruOran = g.toplam ? (100 * g.dogru / g.toplam).toFixed(1) : 0;
          const zorOran = g.toplam ? (100 * g.zor / g.toplam).toFixed(1) : 0;
          return `<div class="ilr-akt-sutun" title="${g.tarih}: ${g.toplam} cevap (${g.dogru} iyi/doğru, ${g.zor} tekrar/zor)">
            <span class="ilr-akt-sayi">${g.toplam || ''}</span>
            <div class="ilr-akt-yigin" style="height:${boy}%">
              ${g.zor ? `<i style="height:${zorOran}%;background:var(--warn)"></i>` : ''}
              ${g.dogru ? `<i style="height:${dogruOran}%;background:var(--ok)"></i>` : ''}
            </div>
            <span class="ilr-akt-etiket">${esc(g.etiket)}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="legend">
        <span><i class="dot" style="background:var(--ok)"></i>İyi / Kolay / Biliyorum</span>
        <span><i class="dot" style="background:var(--warn)"></i>Tekrar / Zor</span>
        ${metrik.biliyorumSayisi ? `<span>· Toplam <b>${sayi.format(metrik.biliyorumSayisi)}</b> kart „zaten biliyorum“ olarak geçildi</span>` : ''}
      </div>
    </section>`;

    const seviyeHtml = `<div class="ilr-seviye-izgara">${SEVIYELER.map(sv => {
      const t = topla(kartli.filter(x => x.sv === sv));
      if (!t.unite) return '';
      return `<div class="ilr-seviye-kart">
        <div class="ilr-seviye-baslik"><b>${sv}</b><span class="ilr-seviye-yuzde">${yuzde(t.goruldu, t.kart)}</span></div>
        ${cubuk(t, sv + ' ilerlemesi')}
        <div class="small muted">${t.tamam}/${t.unite} ünite tamam · ${t.pekisti} pekişti · ${sayi.format(t.olgun)}/${sayi.format(t.kart)} olgun</div>
      </div>`;
    }).join('')}</div>`;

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

    $('#app').innerHTML = `<div id="ilerleme-sayfasi">
      <section class="panel">
        <h1 class="ekran-baslik" style="margin-bottom:8px">İlerleme</h1>
        <h2>Genel durum</h2>
        <p>${siradaki ? `Sıradaki ünite: <b>${esc(siradaki.u.baslik)}</b> · ${siradaki.o.goruldu}/${siradaki.o.toplam} kart görüldü`
          : '<b>Aktif ünitelerdeki bütün kartları gördün.</b>'}</p>
        <div class="ilr-ozet">
          <div><b>${genel.tamam}/${genel.unite}</b><span class="small muted">ünite tamamlandı</span></div>
          <div><b>${genel.pekisti}</b><span class="small muted">ünite pekişti</span></div>
          <div><b>${yuzde(genel.goruldu, genel.kart)}</b><span class="small muted">kart görüldü</span></div>
          <div><b>${yuzde(genel.olgun, genel.kart)}</b><span class="small muted">kart olgun</span></div>
        </div>
        ${cubuk(genel, 'Genel ilerleme')}
        <div class="legend"><span><i class="dot" style="background:var(--ok)"></i>Olgun</span><span><i class="dot" style="background:var(--acc);opacity:.55"></i>Görüldü</span><span><i class="dot" style="background:var(--chip)"></i>Görülmedi</span></div>
      </section>
      ${bitisHtml()}
      ${aktiviteHtml}
      <section class="panel"><h2>Seviyeler</h2>${seviyeHtml}</section>
      ${zayif.length ? `<section class="panel"><h2>Zorlandığın konular</h2>
        <p class="small muted">Son ${SON_GUN} günde Tekrar veya Zor puanı verdiğin konular.</p>
        <ul class="ilr-zayif">${zayif.map((z, i) => `<li><span>${esc(z.ad)} <span class="small muted">· ${z.hata}/${z.toplam}</span></span>
          <button class="btn small" data-zayif="${i}">${z.sorular.length} soru çöz</button></li>`).join('')}</ul></section>` : ''}
      ${suluk.length ? `<section class="panel"><h2>Takıldığın kartlar</h2>
        <p class="small muted">4 ya da daha fazla kez unuttuğun kartlar.</p>
        <ul class="ilr-zayif">${suluk.slice(0, 10).map((k, i) => `<li><span>${esc(uniteEtiketi(k.unite))} · ${esc(k.baslik || TUR_AD[k.tur])} <span class="small muted">· ${D.durum.get(k.id).unutma} kez unutuldu</span></span>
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

    const gunlukGiris = $('#ilr-gunluk');
    if (gunlukGiris) gunlukGiris.onchange = e => {
      const n = Number(e.target.value);
      if (Number.isInteger(n) && n >= 1 && n <= 500) { D.ayar.tahminYeniGunluk = n; ayarKaydet(); }
      ilerlemeEkran();
      $('#ilr-gunluk')?.focus({ preventScroll: true });
    };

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

    sayfa.addEventListener('click', e => {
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
  f.yardimci = { seviye, sulukKartlar, konuSorulari, siradakiUnite, gunlukAktivite, calismaMetrikleri, bitisTahmini };
  return f;
})();
globalThis.ilerlemeEkran = ilerlemeEkran;
