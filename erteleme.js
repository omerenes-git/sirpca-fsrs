'use strict';
// "Daha sonra öğren": ertelenen kelimeler ve onlara bağlı cümleler.
// D.ayar.ertelenen = { kartId: t } (ms). Eksi t, o anda listeden çıkarıldı demektir; cihazlar arasında yeni olan kazanır.
// Ertelendikten sonra çalışılan (tekrar kaydı yazılan) kelime listeden kendiliğinden düşer.
(() => {
  const TURLER = new Set(['kelime', 'kalip', 'tanima']);
  // Bu kadar soruda geçen temel kelimenin cümleleri ertelenmez: dilbilgisi çalışması boşalırdı.
  const GENIS_SINIR = 10;
  const AZAMI_KAYIT = 1200;
  const AD_EKLERI = ['', 'a', 'e', 'i', 'o', 'u', 'om', 'em', 'og', 'oga', 'oj', 'omu', 'im', 'ih', 'ima', 'ama'];
  const SIMDIKI = ['im', 'iš', 'i', 'imo', 'ite', 'e', 'em', 'eš', 'emo', 'ete', 'u', 'am', 'aš', 'a', 'amo', 'ate', 'aju'];
  const GECMIS = ['ti', 'o', 'la', 'lo', 'li', 'le', 'n', 'na', 'no', 'ni', 'ne'];
  const SESLI = /[aeiou]$/;

  const kucuk = s => String(s || '').normalize('NFC').toLowerCase();
  const parcala = s => kucuk(s).match(/\p{L}+/gu) || [];
  const cumle = oge => (oge?.tip === 'tanima' ? oge.soru : oge?.cevaplar?.[0] || oge?.cevap) || '';

  // Kartın baş sözcükleri: her seçenek, hepsi cümlede geçmesi gereken sözcüklerin dizisidir.
  function basSozcukler(kart) {
    const oge = kart?.ogeler?.[0];
    const ham = (kart?.tur === 'tanima' ? [oge?.soru] : (oge?.cevaplar?.length ? oge.cevaplar : [oge?.cevap]))
      .flatMap(s => String(s || '').split(/\s+\/\s+|\s+\|\s+/));
    const sonuc = new Map();
    for (const s of ham) {
      const p = parcala(s.replace(/\([^()]*\)/g, ' ').replace(/^\s*(?:moj|moja|moje)\s+/i, '')).filter((w, i, a) => a.length === 1 || w !== 'se');
      if (p.length) sonuc.set(p.join(' '), p);
    }
    return [...sonuc.values()];
  }

  function adBicimleri(w, kume) {
    kume.add(w);
    const kok = SESLI.test(w) ? w.slice(0, -1) : w;
    if (kok.length < 3) return;
    for (const ek of AD_EKLERI) if (ek || kok === w) kume.add(kok + ek);
    // knjiga → knjizi; pesak → peska; umoran → umorna
    const yumusak = { k: 'c', g: 'z', h: 's' }[kok.at(-1)];
    if (yumusak) for (const ek of ['i', 'ima']) kume.add(kok.slice(0, -1) + yumusak + ek);
    if (kok === w && w.length >= 4 && /[^aeiou]a[^aeiou]$/.test(w)) {
      for (const ek of AD_EKLERI) if (ek) kume.add(w.slice(0, -2) + w.at(-1) + ek);
    }
  }

  function fiilBicimleri(w, kume) {
    kume.add(w);
    const mastar = w.slice(0, -2);
    if (mastar.length < 3) return;
    for (const ek of GECMIS) kume.add(mastar + ek);
    if (!SESLI.test(mastar)) return;
    const kokler = [mastar.slice(0, -1)];
    if (/[oei]va$/.test(mastar)) kokler.push(mastar.slice(0, -3) + 'uj');
    for (const kok of kokler) if (kok.length >= 3) for (const ek of SIMDIKI) kume.add(kok + ek);
  }

  function sozcukBicimleri(w, not) {
    const kume = new Set();
    const isim = /(?:^|[^\p{L}])(?:eril|dişil|nötr|çoğul)(?=$|[^\p{L}])/iu.test(not);
    if (w.endsWith('ti') && w.length >= 4 && !isim) fiilBicimleri(w, kume);
    else adBicimleri(w, kume);
    return kume;
  }

  // Nottaki çoğul ve hâl biçimleri: „eril; G: novca", „çoğul: gradovi".
  function notBicimleri(w, not) {
    const kume = new Set();
    for (const m of not.matchAll(/(?:çoğul(?:\s*biçim)?|\b(?:G|D|A|L|I|Gen|Dat|Aku|Lok|Ins))\s*:\s*([^;,(]+)/giu)) {
      for (const p of parcala(m[1])) if (p.length >= 4 && p.slice(0, 2) === w.slice(0, 2)) adBicimleri(p, kume);
    }
    const ja = not.match(/(?:^|[^\p{L}])ja\s+(?:se\s+)?(\p{L}{3,})m(?=$|[^\p{L}])/iu);
    if (ja) {
      const kok = kucuk(ja[1]);
      for (const ek of ['m', 'š', '', 'mo', 'te', 'ju']) kume.add(kok + ek);
      kume.add(kok.slice(0, -1) + 'u');
    }
    return kume;
  }

  function desenler(kart) {
    const not = String(kart?.ogeler?.[0]?.not || '');
    return basSozcukler(kart).map(p => p.map(w => {
      const kume = sozcukBicimleri(w, not);
      if (p.length === 1) for (const x of notBicimleri(w, not)) kume.add(x);
      return kume;
    }));
  }
  const uyar = (desen, sozcukler) => desen.every(kume => sozcukler.some(w => kume.has(w)));

  // ---------------------------------------------------------------- dizin ve bağlantılar
  let dizin = null;
  function dizinAl(D) {
    if (dizin?.sira === D.sira && dizin.boy === D.sira.length) return dizin;
    dizin = { sira: D.sira, boy: D.sira.length, cumleler: [], sozcuk: new Map(), bas: new Map(), bagli: new Map() };
    for (const kart of D.sira) {
      if (kart.tur === 'kelime' || kart.tur === 'tanima') {
        for (const p of basSozcukler(kart)) {
          const a = p.join(' ');
          if (!dizin.bas.has(a)) dizin.bas.set(a, []);
          dizin.bas.get(a).push(kart);
        }
        continue;
      }
      for (const oge of kart.ogeler || []) {
        const no = dizin.cumleler.push({ kart, oge, sozcukler: parcala(cumle(oge)) }) - 1;
        for (const w of new Set(dizin.cumleler[no].sozcukler)) {
          if (!dizin.sozcuk.has(w)) dizin.sozcuk.set(w, []);
          dizin.sozcuk.get(w).push(no);
        }
      }
    }
    return dizin;
  }

  // { kartlar: birlikte ertelenen kart kimlikleri, ogeler: kartId → soru kimlikleri, adet, genis, desen }
  function baglantilar(D, kart) {
    const d = dizinAl(D);
    if (d.bagli.has(kart.id)) return d.bagli.get(kart.id);
    const sonuc = { kartlar: new Set([kart.id]), ogeler: new Map(), adet: 0, genis: false, desen: [] };
    d.bagli.set(kart.id, sonuc);
    if (kart.tur === 'kalip') {
      const hedef = kucuk(cumle(kart.ogeler?.[0]));
      for (const k of kart.unite?.kartlar || []) if (k.tur === 'dikte' && kucuk(cumle(k.ogeler?.[0])) === hedef) sonuc.kartlar.add(k.id);
      return sonuc;
    }
    // Aynı kelimenin başka ünitedeki kartı da aynı kelimedir.
    for (const p of basSozcukler(kart)) for (const k of d.bas.get(p.join(' ')) || []) sonuc.kartlar.add(k.id);
    const desen = desenler(kart);
    const nolar = new Set();
    for (const kumeler of desen) {
      for (const w of kumeler[0]) for (const no of d.sozcuk.get(w) || []) if (!nolar.has(no) && uyar(kumeler, d.cumleler[no].sozcukler)) nolar.add(no);
    }
    const bagli = [...nolar].map(no => d.cumleler[no]);
    sonuc.adet = bagli.filter(x => x.kart.tur !== 'dikte').length;
    sonuc.genis = sonuc.adet >= GENIS_SINIR;
    if (sonuc.genis) return sonuc;
    sonuc.desen = desen;
    for (const { kart: k, oge } of bagli) {
      if (k.tur !== 'kural') sonuc.kartlar.add(k.id);
      else {
        if (!sonuc.ogeler.has(k.id)) sonuc.ogeler.set(k.id, new Set());
        sonuc.ogeler.get(k.id).add(String(oge.id));
      }
    }
    return sonuc;
  }

  // ---------------------------------------------------------------- etkin durum
  const gun = t => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };
  const BOS = { liste: [], kartlar: new Map(), ogeler: new Map(), desenler: [], bitti: false };
  let bellek = null;
  function durum(D) {
    const harita = D?.ayar?.ertelenen;
    if (!harita || !Array.isArray(D.sira) || !D.kartlar?.get) return BOS;
    const bugun = gun(Date.now());
    const anahtar = [harita, D.sira, D.sira.length, D.kayitlar, D.kayitlar?.length, D.durum, D.durum?.size, D.ayar.pasif, bugun];
    if (bellek && bellek.anahtar.every((x, i) => x === anahtar[i])) return bellek.deger;
    const deger = hesapla(D, harita, bugun);
    bellek = { anahtar, deger };
    return deger;
  }

  function hesapla(D, harita, bugun) {
    const liste = [];
    for (const [id, t] of Object.entries(harita)) {
      const kart = t > 0 ? D.kartlar.get(id) : null;
      if (!kart || !TURLER.has(kart.tur) || Number(D.durum?.get?.(id)?.son) >= t) continue;
      liste.push({ kart, t, ...baglantilar(D, kart) });
    }
    if (!liste.length) return BOS;
    liste.sort((a, b) => a.t - b.t);
    const zaman = new Map();
    for (const x of liste) for (const id of x.kartlar) zaman.set(id, x.t);
    // Ertelenmemiş yeni kelime kalmadıysa eskiden ertelenenler sıraya girer; bugün ertelenen yarını bekler.
    const pasif = new Set(D.ayar.pasif || []);
    const bitti = !D.sira.some(k => TURLER.has(k.tur) && !pasif.has(k.unite?.id) && !D.durum?.has?.(k.id) && !zaman.has(k.id));
    const sonuc = { liste, zaman, kartlar: new Map(), ogeler: new Map(), desenler: [], bitti };
    for (const x of liste) {
      if (bitti && gun(x.t) < bugun) continue;
      for (const id of x.kartlar) sonuc.kartlar.set(id, x.t);
      for (const [id, ogeler] of x.ogeler) {
        if (!sonuc.ogeler.has(id)) sonuc.ogeler.set(id, new Set());
        for (const o of ogeler) sonuc.ogeler.get(id).add(o);
      }
      sonuc.desenler.push(...x.desen);
    }
    return sonuc;
  }

  const kartErtelendiMi = (D, kart) => Boolean(kart && durum(D).kartlar.has(kart.id));
  // Kartın şimdi sorulabilecek soruları.
  const acikOgeler = (D, kart) => (kart?.ogeler || []).filter(o => !ogeErtelendiMi(D, kart, o));
  const ogeErtelendiMi = (D, kart, oge) => kartErtelendiMi(D, kart) || Boolean(kart && oge && durum(D).ogeler.get(kart.id)?.has(String(oge.id)));
  function metinErtelendiMi(D, metin) {
    const d = durum(D).desenler;
    if (!d.length) return false;
    const sozcukler = parcala(metin);
    return d.some(x => uyar(x, sozcukler));
  }
  // Sırası gelen ertelenmişler, öteki yeni kartlardan sonra ve ertelenme sırasıyla gelir.
  function yeniSirala(D, liste) {
    const d = durum(D);
    if (!d.bitti) return liste;
    return [...liste.filter(k => !d.zaman.has(k.id)), ...liste.filter(k => d.zaman.has(k.id)).sort((a, b) => d.zaman.get(a.id) - d.zaman.get(b.id))];
  }

  function yaz(D, id, deger) {
    let girdiler = Object.entries({ ...D.ayar.ertelenen, [id]: deger });
    if (girdiler.length > AZAMI_KAYIT) girdiler = girdiler.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, AZAMI_KAYIT);
    D.ayar.ertelenen = Object.fromEntries(girdiler);
  }
  const damga = (D, id) => Math.max(Date.now(), Math.abs(D.ayar.ertelenen?.[id] || 0) + 1);
  function ertele(D, id) {
    const kart = D.kartlar.get(id);
    if (!kart || !TURLER.has(kart.tur)) return null;
    yaz(D, id, Math.max(damga(D, id), (Number(D.durum?.get?.(id)?.son) || 0) + 1));
    return baglantilar(D, kart);
  }
  function kaldir(D, id) {
    if (!(D.ayar.ertelenen?.[id] > 0)) return false;
    yaz(D, id, -damga(D, id));
    return true;
  }

  globalThis.ertelemeMotoru = {
    TURLER, kartErtelendiMi, ogeErtelendiMi, acikOgeler, metinErtelendiMi, yeniSirala, ertele, kaldir,
    liste: D => durum(D).liste, baglantilar,
  };
})();
