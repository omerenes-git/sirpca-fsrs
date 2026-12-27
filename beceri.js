'use strict';

/* Kişisel Sırpça Öğrenme Sistemi — Beceri Haritası, Öğrenme Profili,
   Sırpça Hata Analizi ve Ön Koşula Dayalı Kısa Destek Motoru. */
globalThis.beceriMotoru = (() => {
  const GUN_MS = 86400000;
  const DEVIR_SAATI = 4;

  const BECERI_TURLERI = [
    'tanima',
    'hatirlama',
    'yazili_uretim',
    'dinleme',
    'konusma_oz',
    'aktarim',
  ];

  const BECERI_ETIKET = {
    tanima: 'Tanıma & Anlama',
    hatirlama: 'Kelime & Biçim Hatırlama',
    yazili_uretim: 'Yazılı Cümle Üretimi',
    dinleme: 'Dinleme & Dikte',
    konusma_oz: 'Konuşma (Öz Değerlendirme)',
    aktarim: 'Yeni Bağlamda Aktarım',
  };

  let aktifHarita = null;
  let konuHarita = new Map();
  let erkenHarita = new Map();

  function haritaYukle(veri) {
    if (!veri || typeof veri !== 'object') {
      aktifHarita = null;
      konuHarita = new Map();
      erkenHarita = new Map();
      return null;
    }
    aktifHarita = veri;
    konuHarita = new Map();
    for (const k of veri.konular || []) {
      if (k && k.id) konuHarita.set(k.id, k);
    }
    erkenHarita = new Map();
    for (const e of veri.erkenKarsilasma || []) {
      if (!e || !e.uniteId) continue;
      if (!erkenHarita.has(e.uniteId)) erkenHarita.set(e.uniteId, []);
      erkenHarita.get(e.uniteId).push(e);
    }
    return aktifHarita;
  }

  async function haritaHazirla() {
    if (typeof fetch !== 'function') return null;
    try {
      const r = await fetch('./beceri-haritasi.json', { cache: 'no-store' });
      if (!r?.ok) return null;
      const veri = await r.json();
      return haritaYukle(veri);
    } catch {
      return null;
    }
  }

  function haritaAl() {
    return aktifHarita;
  }

  function konuBilgisi(konuId) {
    return konuHarita.get(konuId) || null;
  }

  function erkenKarsilasmaBilgisi(uniteId) {
    return erkenHarita.get(uniteId) || [];
  }

  function kartBeceriTuru(kart, kayit = null) {
    if (kayit?.beceriTuru && BECERI_TURLERI.includes(kayit.beceriTuru)) {
      return kayit.beceriTuru;
    }
    if (kayit?.aktarim === true || kayit?.kaynak === 'aktarim') return 'aktarim';
    if (kayit?.kaynak === 'hikaye') {
      const idx = Number(kayit.i);
      if (idx === 0) return 'dinleme';
      if (idx === 1) return 'tanima';
      if (idx === 2) return 'hatirlama';
      if (idx === 3) return 'konusma_oz';
      if (idx === 4) return 'yazili_uretim';
      if (idx === 5 || idx === 6 || idx === 7) return 'aktarim';
    }
    if (kayit?.kaynak === 'konusma') return 'konusma_oz';
    if (kayit?.kaynak === 'okuma') return 'tanima';
    if (kayit?.cinsiyetModu) return 'hatirlama';
    const tur = kart?.tur;
    if (tur === 'dikte') return 'dinleme';
    if (tur === 'tanima') return 'tanima';
    if (tur === 'kelime') {
      if (kayit?.ok === 'oz' || kayit?.y === 'oz') return 'tanima';
      return 'hatirlama';
    }
    if (tur === 'kalip' || tur === 'kural' || tur === 'yazma') return 'yazili_uretim';
    return 'hatirlama';
  }

  function kartKonuBul(kart, ogeId = null, harita = aktifHarita) {
    if (!harita || !kart) {
      return { konuId: null, seviye: null, kaynak: 'eslesmedi' };
    }
    if (ogeId !== null && ogeId !== undefined) {
      const anahtar = `${kart.id}#${ogeId}`;
      const ogeKonu = harita.ogeler?.[anahtar];
      if (ogeKonu) {
        const info = konuHarita.get(ogeKonu) || (harita.konular || []).find(x => x.id === ogeKonu);
        return { konuId: ogeKonu, seviye: info?.seviye || null, kaynak: 'oge' };
      }
    }
    const kuralKayit = harita.kurallar?.[kart.id];
    if (kuralKayit?.konuId) {
      const info = konuHarita.get(kuralKayit.konuId) || (harita.konular || []).find(x => x.id === kuralKayit.konuId);
      return {
        konuId: kuralKayit.konuId,
        ikincilKonular: kuralKayit.ikincilKonular || [],
        seviye: info?.seviye || null,
        kaynak: 'kural',
      };
    }
    const uid = kart.unite?.id;
    const uKayit = uid ? harita.uniteler?.[uid] : null;
    if (uKayit?.anaKonu) {
      return {
        konuId: uKayit.anaKonu,
        seviye: uKayit.seviye || null,
        kaynak: 'unite',
      };
    }
    return { konuId: null, seviye: null, kaynak: 'eslesmedi' };
  }

  function eslesmeyenleriBul(D, harita = aktifHarita) {
    const sonuc = { uniteler: [], kurallar: [], ogeler: [], bayatKurallar: [], toplam: 0 };
    if (!harita || !D) return sonuc;
    for (const u of D.uniteler || []) {
      if (!harita.uniteler?.[u.id]) sonuc.uniteler.push(u.id);
    }
    const gecerliKartIds = new Set();
    for (const k of D.sira || []) {
      gecerliKartIds.add(k.id);
      if (k.tur !== 'kural') continue;
      const kuralKayit = harita.kurallar?.[k.id];
      if (!kuralKayit) {
        sonuc.kurallar.push(k.id);
        continue;
      }
      if (kuralKayit.cokluKonu) {
        for (const o of k.ogeler || []) {
          const ok = `${k.id}#${o.id}`;
          if (!harita.ogeler?.[ok]) sonuc.ogeler.push(ok);
        }
      }
    }
    for (const cid of Object.keys(harita.kurallar || {})) {
      if (!gecerliKartIds.has(cid)) sonuc.bayatKurallar.push(cid);
    }
    sonuc.toplam = sonuc.uniteler.length + sonuc.kurallar.length + sonuc.ogeler.length + sonuc.bayatKurallar.length;
    return sonuc;
  }

  function haritaDogrula(harita = aktifHarita, D = null) {
    const hatalar = [];
    if (!harita || typeof harita !== 'object') {
      return { gecerli: false, hatalar: ['Harita yüklenmedi.'], donguler: [], eslesmeyenler: null };
    }
    const konuIds = new Set();
    const yinelenenKonu = [];
    for (const k of harita.konular || []) {
      if (!k || !k.id) {
        hatalar.push('Kimliği olmayan konu kaydı var.');
        continue;
      }
      if (konuIds.has(k.id)) yinelenenKonu.push(k.id);
      konuIds.add(k.id);
    }
    if (yinelenenKonu.length) hatalar.push(`Yinelenen konu kimliği: ${yinelenenKonu.join(', ')}`);

    const uniteIds = new Set(Object.keys(harita.uniteler || {}));
    for (const k of harita.konular || []) {
      if (k.ilkAdimUnite && !uniteIds.has(k.ilkAdimUnite)) {
        hatalar.push(`Eksik ilkAdimUnite (${k.id}): ${k.ilkAdimUnite}`);
      }
      for (const p of k.onKosullar || []) {
        if (!konuIds.has(p)) hatalar.push(`Eksik ön koşul (${k.id}): ${p}`);
      }
    }
    for (const [uid, u] of Object.entries(harita.uniteler || {})) {
      if (!konuIds.has(u.anaKonu)) hatalar.push(`Ünite anaKonu bulunamadı (${uid}): ${u.anaKonu}`);
      for (const c of u.konular || []) {
        if (!konuIds.has(c)) hatalar.push(`Ünite konusu bulunamadı (${uid}): ${c}`);
      }
    }
    for (const [kid, kr] of Object.entries(harita.kurallar || {})) {
      if (!konuIds.has(kr.konuId)) hatalar.push(`Kural konusu bulunamadı (${kid}): ${kr.konuId}`);
      for (const c of kr.ikincilKonular || []) {
        if (!konuIds.has(c)) hatalar.push(`Kural ikincil konusu bulunamadı (${kid}): ${c}`);
      }
    }
    for (const [oid, cid] of Object.entries(harita.ogeler || {})) {
      if (!konuIds.has(cid)) hatalar.push(`Öğe konusu bulunamadı (${oid}): ${cid}`);
    }
    for (const e of harita.erkenKarsilasma || []) {
      if (!uniteIds.has(e.uniteId) || !uniteIds.has(e.asilUniteId) || !konuIds.has(e.konuId)) {
        hatalar.push(`Geçersiz erkenKarsilasma kaydı: ${JSON.stringify(e)}`);
      }
    }
    for (const [hid, h] of Object.entries(harita.hikayeler || {})) {
      if (!konuIds.has(h.konuId)) hatalar.push(`Hikâye konusu bulunamadı (${hid}): ${h.konuId}`);
    }

    const renk = new Map();
    const donguler = [];
    const komsu = new Map((harita.konular || []).map(k => [k.id, k.onKosullar || []]));
    function dfs(u, yol) {
      renk.set(u, 1);
      for (const v of komsu.get(u) || []) {
        const r = renk.get(v) || 0;
        if (r === 1) {
          donguler.push([...yol.slice(yol.indexOf(v)), v].join(' -> '));
        } else if (r === 0 && komsu.has(v)) {
          dfs(v, [...yol, v]);
        }
      }
      renk.set(u, 2);
    }
    for (const k of harita.konular || []) {
      if ((renk.get(k.id) || 0) === 0) dfs(k.id, [k.id]);
    }
    if (donguler.length) hatalar.push(`Ön koşul döngüsü: ${donguler.join('; ')}`);

    const eslesmeyenler = D ? eslesmeyenleriBul(D, harita) : null;
    if (eslesmeyenler && eslesmeyenler.toplam > 0) {
      if (eslesmeyenler.uniteler.length) hatalar.push(`Eşleşmeyen üniteler: ${eslesmeyenler.uniteler.join(', ')}`);
      if (eslesmeyenler.kurallar.length) hatalar.push(`Eşleşmeyen kurallar: ${eslesmeyenler.kurallar.join(', ')}`);
      if (eslesmeyenler.ogeler.length) hatalar.push(`Eşleşmeyen öğeler: ${eslesmeyenler.ogeler.length}`);
      if (eslesmeyenler.bayatKurallar.length) hatalar.push(`İçerikte bulunmayan harita kuralı: ${eslesmeyenler.bayatKurallar.join(', ')}`);
    }

    return {
      gecerli: hatalar.length === 0,
      hatalar,
      donguler,
      eslesmeyenler,
    };
  }

  function konuIcinOgeler(konuId, D, secenek = {}) {
    const pasifDahil = Boolean(secenek.pasifDahil);
    const pasifSet = new Set(D?.ayar?.pasif || []);
    const sonuc = [];
    for (const kart of D?.sira || []) {
      if (!pasifDahil && pasifSet.has(kart.unite?.id)) continue;
      if (kart.tur !== 'kural') continue;
      for (const oge of kart.ogeler || []) {
        const es = kartKonuBul(kart, oge.id);
        if (es.konuId === konuId || (es.ikincilKonular || []).includes(konuId)) {
          sonuc.push({ kart, oge, pasif: pasifSet.has(kart.unite?.id) });
        }
      }
    }
    return sonuc;
  }

  const YEREL_DURUM_ANAHTAR = 'sirpca-kisisel-durum-v1';
  const BECERI_OLAY_ANAHTAR = 'sirpca-beceri-olaylari-v1';
  const KANIT_ESIK = { minOrnek: 5, minFarkliOge: 3, minGun: 2 };
  const PENCERELER = [7, 30, 90];
  const AY_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

  const KLITIK_ZAMIR_KUME = new Set([
    'sam', 'si', 'je', 'smo', 'ste', 'su',
    'ću', 'ćeš', 'će', 'ćemo', 'ćete',
    'bih', 'bi', 'bismo', 'biste',
    'se', 'me', 'te', 'ga', 'mu', 'joj', 'nas', 'vas', 'ih', 'im', 'nam', 'vam', 'mi', 'ti',
  ]);
  const GENITIV_EDAT = new Set(['od', 'do', 'iz', 'sa', 's', 'kod', 'bez', 'preko', 'oko', 'pored', 'blizu', 'ispred', 'iza', 'pre', 'posle', 'tokom', 'zbog', 'umesto', 'ispod', 'iznad', 'između']);
  const DATIV_EDAT = new Set(['ka', 'k', 'prema', 'uprkos']);
  const LOKATIV_EDAT = new Set(['u', 'na', 'o', 'po', 'pri']);
  const LOKATIV_DATIV_EDAT = new Set([...LOKATIV_EDAT, ...DATIV_EDAT]);
  const INSTRUMENTAL_EDAT = new Set(['sa', 's', 'pred', 'nad', 'pod', 'među']);
  const AKUZATIV_EDAT = new Set(['za', 'kroz', 'niz', 'uz']);
  const BAGLAC_KUME = new Set(['jer', 'zato', 'što', 'ako', 'kad', 'kada', 'dok', 'iako', 'mada', 'da', 'pošto', 'čim', 'ukoliko']);
  const BIRLESIK_OLUMSUZ_HARITA = new Map([
    ['ne sam', 'nisam'], ['ne si', 'nisi'], ['ne je', 'nije'], ['ne smo', 'nismo'], ['ne ste', 'niste'], ['ne su', 'nisu'],
    ['ne imam', 'nemam'], ['ne imaš', 'nemaš'], ['ne ima', 'nema'], ['ne imamo', 'nemamo'], ['ne imate', 'nemate'], ['ne imaju', 'nemaju'],
    ['ne ću', 'neću'], ['ne ćeš', 'nećeš'], ['ne će', 'neće'], ['ne ćemo', 'nećemo'], ['ne ćete', 'nećete'],
  ]);
  const HAREKET_FIILLERI = new Set([
    'idem', 'ideš', 'ide', 'idemo', 'idete', 'idu', 'ići', 'išao', 'išla', 'išli',
    'putujem', 'putuješ', 'putuje', 'putujemo', 'putujete', 'putuju', 'putovati',
    'dolazim', 'dolaziš', 'dolazi', 'dolazimo', 'dolazite', 'dolaze', 'doći', 'došao', 'došla',
    'odlazim', 'odlaziš', 'odlazi', 'odlazimo', 'odlazite', 'odlaze', 'otići', 'otišao', 'otišla',
    'stižem', 'stižeš', 'stiže', 'stići', 'stigao', 'stigla',
    'stavi', 'stavim', 'stavljam', 'ulazim', 'ući', 'izlazim', 'izaći', 'vraćam', 'vratiti',
  ]);
  const VID_CIFTLERI = [
    ['učiti', 'naučiti'], ['učim', 'naučim'], ['kupovati', 'kupiti'], ['kupujem', 'kupim'],
    ['čitati', 'pročitati'], ['čitam', 'pročitam'], ['pisati', 'napisati'], ['pišem', 'napišem'],
    ['raditi', 'uraditi'], ['radim', 'uradim'], ['dolaziti', 'doći'], ['dolazim', 'dođem'],
    ['davati', 'dati'], ['uzimati', 'uzeti'], ['plaćati', 'platiti'], ['praviti', 'napraviti'],
    ['piti', 'popiti'], ['jesti', 'pojesti'], ['slati', 'poslati'], ['spremati', 'spremiti'],
  ];
  const ARAC_KELIMELERI = new Set([
    'autobusom', 'tramvajem', 'vozom', 'taksijem', 'kolima', 'autom', 'automobilom',
    'avionom', 'biciklom', 'metroom', 'brodom', 'karticom', 'gotovinom', 'kešom',
    'telefonom', 'mejlom', 'olovkom', 'nožem', 'viljuškom', 'kašikom',
  ]);

  function gunNoYerel(t) {
    let ms;
    if (t === undefined || t === null) ms = Date.now();
    else if (typeof t === 'number') ms = t;
    else if (t instanceof Date) ms = t.getTime();
    else ms = Date.parse(String(t));
    if (!Number.isFinite(ms)) return null;
    const d = new Date(ms);
    const kayma = d.getHours() < DEVIR_SAATI ? 1 : 0;
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() - kayma) / GUN_MS);
  }

  function gunTarihiEtiketi(gun) {
    if (!Number.isFinite(gun)) return '';
    const d = new Date(gun * GUN_MS);
    const y = d.getUTCFullYear();
    const a = String(d.getUTCMonth() + 1).padStart(2, '0');
    const g = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${a}-${g}`;
  }

  function gunKisaEtiketi(gun) {
    if (!Number.isFinite(gun)) return '';
    const d = new Date(gun * GUN_MS);
    return `${d.getUTCDate()} ${AY_KISA[d.getUTCMonth()]}`;
  }

  function varsayilanYerelDurum() {
    return {
      surum: 2,
      secilenSureDk: 10,
      hataDuzeltmeler: {},
      atlananOneriler: {},
      destekGecmisi: [],
      yarimOturum: null,
      hataKalicilik: {},
      studyoGun: null, // { gun, sekmeler }: bugün yapılan Stüdyo görevleri
    };
  }

  const GECERLI_KALICILIK_ASAMA_DURUMLARI = new Set(['bekliyor', 'yardimsiz_dogru', 'ipucuyla_dogru', 'yanlis', 'kacirildi']);

  function asamaTemizle(ham) {
    if (!ham || typeof ham !== 'object') return null;
    const vadeGun = Number(ham.vadeGun);
    const sonGun = Number(ham.sonGun);
    if (!Number.isFinite(vadeGun) || !Number.isFinite(sonGun)) return null;
    return {
      vadeGun: Math.floor(vadeGun),
      sonGun: Math.floor(sonGun),
      durum: GECERLI_KALICILIK_ASAMA_DURUMLARI.has(ham.durum) ? ham.durum : 'bekliyor',
      ogeAnahtar: typeof ham.ogeAnahtar === 'string' && ham.ogeAnahtar ? ham.ogeAnahtar : null,
      sonucGun: Number.isFinite(Number(ham.sonucGun)) ? Math.floor(Number(ham.sonucGun)) : null,
      yardimsiz: typeof ham.yardimsiz === 'boolean' ? ham.yardimsiz : null,
    };
  }

  function hataKalicilikKaydiTemizle(anahtar, deger) {
    if (!anahtar || !deger || typeof deger !== 'object' || Array.isArray(deger)) return null;
    const tespitGun = Number(deger.tespitGun);
    if (!Number.isFinite(tespitGun)) return null;
    const a = deger.asamalar && typeof deger.asamalar === 'object' ? deger.asamalar : {};
    const gun1 = asamaTemizle(a.gun1) || { vadeGun: tespitGun + 1, sonGun: tespitGun + 3, durum: 'bekliyor', ogeAnahtar: null, sonucGun: null, yardimsiz: null };
    const gun7 = asamaTemizle(a.gun7) || { vadeGun: tespitGun + 7, sonGun: tespitGun + 11, durum: 'bekliyor', ogeAnahtar: null, sonucGun: null, yardimsiz: null };
    const gun30 = asamaTemizle(a.gun30) || { vadeGun: tespitGun + 30, sonGun: tespitGun + 45, durum: 'bekliyor', ogeAnahtar: null, sonucGun: null, yardimsiz: null };
    const gecerliDurum = new Set(['takipte', 'kalici_duzeldi', 'yeniden_takip', 'havuz_yetersiz']);
    const gecmis = Array.isArray(deger.gecmis)
      ? deger.gecmis.filter(g => g && typeof g === 'object' && Number.isFinite(Number(g.tespitGun))).slice(-10).map(g => ({
          dongu: Math.max(1, Math.floor(Number(g.dongu) || 1)),
          tespitGun: Math.floor(Number(g.tespitGun)),
          durum: typeof g.durum === 'string' ? g.durum : 'takipte',
          bitisGun: Number.isFinite(Number(g.bitisGun)) ? Math.floor(Number(g.bitisGun)) : null,
          asamalar: g.asamalar && typeof g.asamalar === 'object' ? {
            gun1: asamaTemizle(g.asamalar.gun1),
            gun7: asamaTemizle(g.asamalar.gun7),
            gun30: asamaTemizle(g.asamalar.gun30),
          } : {},
        }))
      : [];
    return {
      kalipAnahtar: String(anahtar),
      konuId: typeof deger.konuId === 'string' && deger.konuId ? deger.konuId : null,
      kural: typeof deger.kural === 'string' ? deger.kural : String(anahtar),
      neden: typeof deger.neden === 'string' ? deger.neden : '',
      baslik: typeof deger.baslik === 'string' ? deger.baslik : '',
      tespitGun: Math.floor(tespitGun),
      dongu: Math.max(1, Math.floor(Number(deger.dongu) || 1)),
      durum: gecerliDurum.has(deger.durum) ? deger.durum : 'takipte',
      hataSayisi: Math.max(0, Math.floor(Number(deger.hataSayisi) || 0)),
      sonHataGun: Number.isFinite(Number(deger.sonHataGun)) ? Math.floor(Number(deger.sonHataGun)) : Math.floor(tespitGun),
      ornekKaynaklar: Array.isArray(deger.ornekKaynaklar) ? deger.ornekKaynaklar.filter(x => typeof x === 'string' && x).slice(-30) : [],
      sonKontrolGun: Number.isFinite(Number(deger.sonKontrolGun)) ? Math.floor(Number(deger.sonKontrolGun)) : null,
      sonKontrolAsama: typeof deger.sonKontrolAsama === 'string' ? deger.sonKontrolAsama : null,
      havuzYetersizMesaji: typeof deger.havuzYetersizMesaji === 'string' ? deger.havuzYetersizMesaji : '',
      asamalar: { gun1, gun7, gun30 },
      gecmis,
    };
  }

  function yerelDurumTemizle(ham) {
    const temiz = varsayilanYerelDurum();
    if (!ham || typeof ham !== 'object') return temiz;
    if ([10, 20, 30, 60].includes(Number(ham.secilenSureDk))) {
      temiz.secilenSureDk = Number(ham.secilenSureDk);
    }
    if (ham.hataDuzeltmeler && typeof ham.hataDuzeltmeler === 'object' && !Array.isArray(ham.hataDuzeltmeler)) {
      for (const [anahtar, deger] of Object.entries(ham.hataDuzeltmeler)) {
        if (!anahtar || !deger || typeof deger !== 'object') continue;
        if (typeof deger.konuId !== 'string' || !deger.konuId.trim()) continue;
        temiz.hataDuzeltmeler[anahtar] = {
          konuId: deger.konuId.trim(),
          guncellendi: typeof deger.guncellendi === 'string' ? deger.guncellendi : '',
        };
      }
    }
    if (ham.atlananOneriler && typeof ham.atlananOneriler === 'object' && !Array.isArray(ham.atlananOneriler)) {
      for (const [anahtar, deger] of Object.entries(ham.atlananOneriler)) {
        if (!anahtar || !deger || typeof deger !== 'object') continue;
        if (!Number.isFinite(Number(deger.gun))) continue;
        temiz.atlananOneriler[anahtar] = {
          gun: Number(deger.gun),
          tur: typeof deger.tur === 'string' ? deger.tur : 'oneri',
        };
      }
    }
    if (Array.isArray(ham.destekGecmisi)) {
      temiz.destekGecmisi = ham.destekGecmisi
        .filter(x => x && typeof x === 'object' && typeof x.hedefKonuId === 'string')
        .slice(-30)
        .map(x => ({
          gun: Number.isFinite(Number(x.gun)) ? Number(x.gun) : null,
          hedefKonuId: String(x.hedefKonuId),
          temelKonuId: typeof x.temelKonuId === 'string' ? x.temelKonuId : null,
          secilenKonuId: typeof x.secilenKonuId === 'string' ? x.secilenKonuId : null,
          dogru: Number(x.dogru) || 0,
          toplam: Number(x.toplam) || 0,
        }));
    }
    if (ham.yarimOturum && typeof ham.yarimOturum === 'object' && !Array.isArray(ham.yarimOturum)) {
      const y = ham.yarimOturum;
      temiz.yarimOturum = {
        gun: Number.isFinite(Number(y.gun)) ? Number(y.gun) : null,
        sureDk: Number(y.sureDk) || 10,
        gecenAktifMs: Math.max(0, Number(y.gecenAktifMs) || 0),
        kalanAdimlar: Array.isArray(y.kalanAdimlar) ? y.kalanAdimlar.slice(0, 120) : [],
        yapilan: Math.max(0, Number(y.yapilan) || 0),
        dogru: Math.max(0, Number(y.dogru) || 0),
        yardimsizToplam: Math.max(0, Number(y.yardimsizToplam) || 0),
        tanitildi: Array.isArray(y.tanitildi) ? y.tanitildi.filter(x => typeof x === 'string' && x).slice(0, 200) : [],
        sonrakiHedef: typeof y.sonrakiHedef === 'string' ? y.sonrakiHedef : '',
      };
    }
    if (ham.hataKalicilik && typeof ham.hataKalicilik === 'object' && !Array.isArray(ham.hataKalicilik)) {
      for (const [anahtar, deger] of Object.entries(ham.hataKalicilik)) {
        const kayit = hataKalicilikKaydiTemizle(anahtar, deger);
        if (kayit) temiz.hataKalicilik[anahtar] = kayit;
      }
    }
    if (Number.isFinite(ham.studyoGun?.gun) && Array.isArray(ham.studyoGun.sekmeler)) {
      temiz.studyoGun = { gun: ham.studyoGun.gun, sekmeler: ham.studyoGun.sekmeler.filter(x => typeof x === 'string').slice(0, 10) };
    }
    return temiz;
  }

  function yerelDurumBirlestir(yerel, disari) {
    const a = yerelDurumTemizle(yerel);
    const b = yerelDurumTemizle(disari);
    const birlesik = {
      ...a,
      hataDuzeltmeler: { ...a.hataDuzeltmeler, ...b.hataDuzeltmeler },
      atlananOneriler: { ...a.atlananOneriler, ...b.atlananOneriler },
      // Aynı yedek yeniden yüklenirse kayıtlar çoğalmasın.
      destekGecmisi: [...new Map([...a.destekGecmisi, ...b.destekGecmisi].map(x => [JSON.stringify(x), x])).values()].slice(-30),
      hataKalicilik: { ...a.hataKalicilik },
    };
    for (const [k, tkB] of Object.entries(b.hataKalicilik || {})) {
      const tkA = birlesik.hataKalicilik[k];
      if (!tkA || (tkB.dongu > tkA.dongu) || (tkB.dongu === tkA.dongu && (tkB.sonKontrolGun || 0) > (tkA.sonKontrolGun || 0))) {
        birlesik.hataKalicilik[k] = tkB;
      }
    }
    return birlesik;
  }

  function depoAl(depo) {
    if (depo && typeof depo.getItem === 'function' && typeof depo.setItem === 'function') return depo;
    try { return globalThis.localStorage || null; } catch { return null; }
  }

  function yerelDurumOku(depo = null) {
    const hedef = depoAl(depo);
    if (!hedef) return varsayilanYerelDurum();
    try {
      const ham = hedef.getItem(YEREL_DURUM_ANAHTAR);
      if (!ham) return varsayilanYerelDurum();
      return yerelDurumTemizle(JSON.parse(ham));
    } catch {
      return varsayilanYerelDurum();
    }
  }

  function yerelDurumYaz(durum, depo = null) {
    const temiz = yerelDurumTemizle(durum);
    const hedef = depoAl(depo);
    if (!hedef) return temiz;
    try { hedef.setItem(YEREL_DURUM_ANAHTAR, JSON.stringify(temiz)); } catch {}
    return temiz;
  }

  function yerelDurumGeriYukle(disari, depo = null) {
    return yerelDurumYaz(yerelDurumBirlestir(yerelDurumOku(depo), disari), depo);
  }

  function studyoYapilanlar(gun = gunNoYerel(Date.now()), depo = null) {
    const s = yerelDurumOku(depo).studyoGun;
    return new Set(s?.gun === gun ? s.sekmeler : []);
  }
  function studyoYapildiYaz(sekme, gun = gunNoYerel(Date.now()), depo = null) {
    const d = yerelDurumOku(depo);
    d.studyoGun = { gun, sekmeler: [...studyoYapilanlar(gun, depo).add(sekme)] };
    return yerelDurumYaz(d, depo);
  }

  function beceriOlaylariOku(depo = null) {
    const hedef = depoAl(depo);
    if (!hedef) return [];
    try {
      const ham = JSON.parse(hedef.getItem(BECERI_OLAY_ANAHTAR) || '[]');
      if (!Array.isArray(ham)) return [];
      return ham.filter(x => x && typeof x === 'object' && BECERI_TURLERI.includes(x.beceri) && Number.isFinite(Number(x.t)));
    } catch {
      return [];
    }
  }

  let beceriOlaySurum = 0;

  function beceriOlaySurumu() {
    return beceriOlaySurum;
  }

  function beceriOlayiKaydet(olay, depo = null) {
    if (!olay || typeof olay !== 'object' || !BECERI_TURLERI.includes(olay.beceri)) return null;
    const hedef = depoAl(depo);
    if (!hedef) return null;
    const liste = beceriOlaylariOku(hedef);
    const tMs = Number.isFinite(Number(olay.t)) ? Math.floor(Number(olay.t)) : Date.now();
    const ok = typeof olay.ok === 'string' && olay.ok ? olay.ok : 'dogru';
    const y = ['yok', 'ipucu', 'tas', 'oz', 'cozum'].includes(olay.y) ? olay.y : 'yok';
    const kayit = {
      t: tMs,
      beceri: olay.beceri,
      ok,
      y,
      konuId: typeof olay.konuId === 'string' && olay.konuId ? olay.konuId.slice(0, 60) : null,
      kaynak: typeof olay.kaynak === 'string' && olay.kaynak ? olay.kaynak.slice(0, 40) : 'pratik',
    };
    liste.push(kayit);
    const kirpilmis = liste.slice(-500);
    try { hedef.setItem(BECERI_OLAY_ANAHTAR, JSON.stringify(kirpilmis)); } catch {}
    beceriOlaySurum++;
    return kayit;
  }

  function kayitOgeDegeri(k) {
    if (k && k.i !== undefined && k.i !== null && k.i !== '') return String(k.i);
    if (k && k.oge !== undefined && k.oge !== null && k.oge !== '') return String(k.oge);
    if (k && k.ogeId !== undefined && k.ogeId !== null && k.ogeId !== '') return String(k.ogeId);
    return '0';
  }

  function kayitGunOgeAnahtari(k, simdi = null) {
    if (!k || typeof k !== 'object') return '';
    const c = k.c || k.kartId || k.kart?.id || '';
    const gun = Number.isFinite(k._gun) ? k._gun
      : Number.isFinite(k.gun) ? k.gun : gunNoYerel(k.t ?? simdi ?? Date.now());
    const ogeId = kayitOgeDegeri(k);
    return c && gun !== null ? `${gun}:${c}:${ogeId}` : '';
  }

  function hataSinifDuzelt(kayitVeyaAnahtar, yeniKonuId, secenek = {}) {
    if (typeof yeniKonuId !== 'string' || !yeniKonuId.trim()) return null;
    const temizKonu = yeniKonuId.trim();
    if (aktifHarita && !konuHarita.has(temizKonu)) return null;
    const anahtarlar = [];
    if (typeof kayitVeyaAnahtar === 'string' && kayitVeyaAnahtar.trim()) {
      anahtarlar.push(kayitVeyaAnahtar.trim());
    } else if (kayitVeyaAnahtar && typeof kayitVeyaAnahtar === 'object') {
      if (kayitVeyaAnahtar.id) anahtarlar.push(String(kayitVeyaAnahtar.id));
      const gunOge = kayitGunOgeAnahtari(kayitVeyaAnahtar, secenek.simdi);
      if (gunOge) anahtarlar.push(gunOge);
    }
    if (!anahtarlar.length) return null;
    const durum = yerelDurumOku(secenek.depo);
    const zaman = new Date(secenek.simdi ?? Date.now()).toISOString();
    for (const a of anahtarlar) {
      durum.hataDuzeltmeler[a] = { konuId: temizKonu, guncellendi: zaman };
    }
    return yerelDurumYaz(durum, secenek.depo);
  }

  function oneriAtla(anahtar, gun = null, secenek = {}) {
    if (!anahtar || typeof anahtar !== 'string') return null;
    const g = Number.isFinite(Number(gun)) ? Number(gun) : gunNoYerel(secenek.simdi ?? Date.now());
    const durum = yerelDurumOku(secenek.depo);
    durum.atlananOneriler[anahtar] = { gun: g, tur: secenek.tur || 'oneri' };
    return yerelDurumYaz(durum, secenek.depo);
  }

  function oneriAtlandiMi(anahtar, bugun = gunNoYerel(), pencereGun = 7, yerelDurum = null) {
    const durum = yerelDurum || yerelDurumOku();
    const kayit = durum?.atlananOneriler?.[anahtar];
    if (!kayit || !Number.isFinite(kayit.gun) || !Number.isFinite(bugun)) return false;
    const fark = bugun - kayit.gun;
    return fark >= 0 && fark <= pencereGun;
  }

  function kayitlariNormalizeEt(kayitlar, iptalIdler = null) {
    const iptalSet = new Set();
    if (iptalIdler) {
      const setMi = iptalIdler instanceof Set || Object.prototype.toString.call(iptalIdler) === '[object Set]';
      const liste = setMi ? [...iptalIdler] : Array.isArray(iptalIdler) ? iptalIdler : Object.keys(iptalIdler);
      for (const x of liste) {
        if (!x) continue;
        if (typeof x === 'string') iptalSet.add(x);
        else if (typeof x === 'object' && (x.iptalId || x.hedefId || x.id)) {
          iptalSet.add(String(x.iptalId || x.hedefId || x.id));
        }
      }
    }
    const hamListe = Array.isArray(kayitlar) ? kayitlar : [];
    for (const k of hamListe) {
      if (k && (k.ok === 'geri' || k.tur === 'geri')) {
        const hedefId = k.iptalId || k.iptal || k.hedefId;
        if (hedefId) iptalSet.add(String(hedefId));
      }
    }

    const gorulen = new Set();
    const sonuc = [];
    for (let idx = 0; idx < hamListe.length; idx++) {
      const k = hamListe[idx];
      if (!k || typeof k !== 'object') continue;
      if (k.ok === 'geri' || k.tur === 'geri') continue;
      if (k.id && iptalSet.has(String(k.id))) continue;
      if (!k.c) continue;
      const tMs = typeof k.t === 'number' ? k.t : Date.parse(String(k.t || ''));
      if (!Number.isFinite(tMs)) continue;
      const gun = gunNoYerel(tMs);
      if (gun === null) continue;
      const ogeId = kayitOgeDegeri(k);
      const tekil = k.id ? `id:${k.id}` : `sig:${tMs}:${k.c}:${ogeId}:${k.ok || ''}:${k.r ?? k.q ?? ''}:${k.y || ''}`;
      if (gorulen.has(tekil)) continue;
      gorulen.add(tekil);
      sonuc.push({ ...k, _tMs: tMs, _gun: gun, _ogeId: ogeId, _sira: idx });
    }

    sonuc.sort((a, b) => {
      if (a._tMs !== b._tMs) return a._tMs - b._tMs;
      const cid = String(a.c).localeCompare(String(b.c));
      if (cid !== 0) return cid;
      const oid = String(a._ogeId).localeCompare(String(b._ogeId));
      if (oid !== 0) return oid;
      return String(a.id || a._sira).localeCompare(String(b.id || b._sira));
    });
    return sonuc;
  }

  function alternatifleriAyir(hedef) {
    if (Array.isArray(hedef)) {
      return hedef.flatMap(x => alternatifleriAyir(x)).filter(Boolean);
    }
    if (typeof hedef !== 'string' || !hedef.trim()) return [];
    const parca = hedef.split('|').map(x => x.trim()).filter(Boolean);
    return parca.map(s => s.replace(/\(([^)]+)\)/g, '$1').replace(/\s+/g, ' ').trim());
  }

  function metinKelimeleri(metin) {
    return String(metin || '')
      .replace(/[.,!?;:"„“‚‘()[\]]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }

  function enYakinHedefiSec(girdi, hedef) {
    const altlar = alternatifleriAyir(hedef);
    if (!altlar.length) return Array.isArray(hedef) ? String(hedef[0] || '') : String(hedef || '');
    if (altlar.length === 1) return altlar[0];
    const gSet = new Set(metinKelimeleri(girdi).map(x => x.toLowerCase()));
    let enIyi = altlar[0];
    let enYuksek = -1;
    for (const alt of altlar) {
      const kListe = metinKelimeleri(alt).map(x => x.toLowerCase());
      let ortak = 0;
      for (const w of kListe) if (gSet.has(w)) ortak++;
      const skor = ortak - Math.abs(kListe.length - gSet.size) * 0.25;
      if (skor > enYuksek) {
        enYuksek = skor;
        enIyi = alt;
      }
    }
    return enIyi;
  }

  function asciiKatla(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[čć]/g, 'c')
      .replace(/š/g, 's')
      .replace(/ž/g, 'z')
      .replace(/đ/g, 'd')
      .replace(/dj/g, 'd');
  }

  function ikiMetinFarkParcasi(girdi, dogru) {
    const gKelime = metinKelimeleri(girdi);
    const dKelime = metinKelimeleri(dogru);
    let bas = 0;
    while (bas < gKelime.length && bas < dKelime.length && gKelime[bas] === dKelime[bas]) bas++;
    let gSon = gKelime.length - 1;
    let dSon = dKelime.length - 1;
    while (gSon >= bas && dSon >= bas && gKelime[gSon] === dKelime[dSon]) {
      gSon--;
      dSon--;
    }
    const yanlisParca = gKelime.slice(bas, gSon + 1).join(' ') || String(girdi || '').trim();
    const dogruParca = dKelime.slice(bas, dSon + 1).join(' ') || String(dogru || '').trim();
    return { yanlisParca, dogruParca, bas, gKelime, dKelime };
  }

  function belirleyiciCiftiMi(w) {
    return /^(moj|moja|moje|mog|mom|moju|mojoj|moji|tvoj|tvoja|tvoje|tvog|tvom|tvoju|njegov|njegova|njegovo|njen|njena|njeno|naš|naša|naše|vaš|vaša|vaše|ovaj|ova|ovo|ovog|ovom|ovu|taj|ta|to|tog|tom|tu|onaj|ona|ono|koji|koja|koje|kojeg|kojem|koju|svaki|svaka|svako)$/i.test(w);
  }

  function nominatifZamirMi(sozler, idx, dSozler) {
    const w = (sozler[idx] || '').toLowerCase();
    if (idx !== 0 || (w !== 'mi' && w !== 'ti')) return false;
    if ((dSozler[0] || '').toLowerCase() === w) return true;
    const sonraki = (sozler[1] || '').toLowerCase();
    if (w === 'mi' && ['smo', 'nismo', 'ćemo', 'nećemo', 'bismo', 'se', 'idemo', 'radimo', 'učimo', 'živimo'].includes(sonraki)) return true;
    if (w === 'ti' && ['si', 'nisi', 'ćeš', 'nećeš', 'bi', 'se', 'ideš', 'radiš', 'učiš', 'živiš'].includes(sonraki)) return true;
    return false;
  }

  function karsilastirmaEkle(sonuc) {
    if (!sonuc || sonuc.karsilastirmaOrnek) return sonuc;
    const a = sonuc.kalipAnahtar || '';
    if (a.startsWith('olumsuz:neć')) sonuc.karsilastirmaOrnek = 'ću raditi ↔ neću raditi (ne + ću birleşir)';
    else if (a.startsWith('olumsuz:nem')) sonuc.karsilastirmaOrnek = 'imam vremena ↔ nemam vremena (ne + imam → nemam)';
    else if (a.startsWith('olumsuz:')) sonuc.karsilastirmaOrnek = 'Ja sam student. ↔ Ja nisam student. (ne + sam → nisam)';
    else if (a.startsWith('klitik:')) sonuc.karsilastirmaOrnek = 'Student sam. / Ja sam student. (sam/si/je/se 2. konumda durur)';
    else if (a.startsWith('zamir:')) sonuc.karsilastirmaOrnek = 'Boli me glava. (Akuzativ: me/te/ga) ↔ Treba mi voda. (Dativ: mi/ti/mu)';
    else if (a.startsWith('yon:') || a === 'edat:u' || a === 'edat:na' || a === 'edat:iz') sonuc.karsilastirmaOrnek = 'u Beogradu (nerede? Lokativ) ↔ u Beograd (nereye? Akuzativ) ↔ iz Beograda (nereden? Genitiv)';
    else if (a.startsWith('arac:') || a === 'edat:sa' || a === 'edat:s') sonuc.karsilastirmaOrnek = 'autobusom / karticom (araç: sa YOK) ↔ sa prijateljem (birliktelik) ↔ sa stola (üzerinden: Genitiv)';
    else if (a.startsWith('edat:bez') || a.startsWith('edat:od') || a.startsWith('edat:kod')) sonuc.karsilastirmaOrnek = 'bez šećera (Genitiv) ↔ sa mlekom (Instrumental)';
    else if (a.startsWith('edat:prema') || a.startsWith('edat:ka') || a.startsWith('edat:k')) sonuc.karsilastirmaOrnek = 'prema stanici / ka centru (Dativ)';
    else if (a.startsWith('cinsiyet:')) sonuc.karsilastirmaOrnek = 'moj brat (eril) · moja kafa (dişil) · moje pivo (nötr)';
    else if (a.startsWith('perfekat:cinsiyet')) sonuc.karsilastirmaOrnek = 'Ja sam radio (eril) ↔ Ja sam radila (dişil) ↔ Dete je spavalo (nötr)';
    else if (a.startsWith('futur:')) sonuc.karsilastirmaOrnek = 'raditi → radiću (bitişik) ↔ ići → ići ću (ayrı)';
    else if (a.startsWith('vid:')) sonuc.karsilastirmaOrnek = 'učim (süreç: nesvršeni) ↔ naučim (sonuç: svršeni)';
    else if (a === 'yazim:c_cc') sonuc.karsilastirmaOrnek = 'č (sert, Türkçedeki ç): čaj · ć (yumuşak): kuća, noć';
    else if (a === 'yazim:dz_dj') sonuc.karsilastirmaOrnek = 'dž (sert, Türkçedeki c): džep · đ (yumuşak): đak, hvala puno / viđamo se';
    else if (a.startsWith('yazim:isaret')) sonuc.karsilastirmaOrnek = 'kuća (ev) ≠ kuca (tıklar/köpek) · šuma (orman) ≠ suma (toplam)';
    return sonuc;
  }

  function hataAcikla(girdi, hedef, kart = null, oge = null, secenek = {}) {
    const hamGirdiHam = typeof girdi === 'string' ? girdi.trim() : '';
    const hedefVar = Array.isArray(hedef) ? hedef.some(x => String(x || '').trim()) : Boolean(hedef);
    if (!hamGirdiHam || !hedefVar) return null;
    const tekBoslukTam = (oge?.tip === 'bosluk' && Array.isArray(oge.parcalar) && oge.parcalar.length === 3
      && typeof oge.parcalar[0] === 'string' && typeof oge.parcalar[2] === 'string'
      && metinKelimeleri(hamGirdiHam).length < metinKelimeleri(String(oge.cevap || enYakinHedefiSec(hamGirdiHam, hedef))).length - 1
      && (!oge.parcalar[0].trim() || !hamGirdiHam.toLowerCase().startsWith(oge.parcalar[0].trim().toLowerCase())))
      ? `${oge.parcalar[0]}${hamGirdiHam}${oge.parcalar[2]}`.replace(/\s+/g, ' ').trim()
      : hamGirdiHam;
    const hamGirdi = tekBoslukTam;
    const seciliHedef = enYakinHedefiSec(hamGirdi, hedef);
    if (!seciliHedef || hamGirdi === seciliHedef) return null;

    const esleme = kartKonuBul(kart, oge?.id);
    const konuInfo = esleme.konuId ? konuBilgisi(esleme.konuId) : null;
    const fark = ikiMetinFarkParcasi(hamGirdi, seciliHedef);
    const { gKelime, dKelime } = fark;
    const gAlt = gKelime.map(x => x.toLowerCase());
    const dAlt = dKelime.map(x => x.toLowerCase());
    let sonuc = null;

    // 1. Birleşik olumsuzluk kontrolü (ne sam -> nisam, ne imam -> nemam, ne ću -> neću)
    const gKucukStr = gAlt.join(' ');
    for (const [ayri, birlesik] of BIRLESIK_OLUMSUZ_HARITA.entries()) {
      if (gKucukStr.includes(ayri) && seciliHedef.toLowerCase().includes(birlesik)) {
        sonuc = {
          konuId: birlesik.startsWith('neć') ? 'futur_i' : 'biti_klitik',
          kalipAnahtar: `olumsuz:${birlesik}`,
          genelEksikCikarilmaz: false,
          yanlisParca: ayri,
          dogruParca: birlesik,
          kural: `Birleşik olumsuz (${ayri} → ${birlesik})`,
          neden: `Sırpçada bu olumsuz biçim ayrı yazılmaz: "${ayri}" yerine "${birlesik}" kullanılmalı.`,
          baslik: 'Birleşik olumsuz fiil',
          kaynak: 'kural_analizi',
        };
        break;
      }
    }

    // 2. Wackernagel klitik sırası veya söz dizimi (nominatif mi/ti hariç)
    if (!sonuc && gKelime.length >= 2) {
      const ilkG = gAlt[0] || '';
      const ilkD = dAlt[0] || '';
      if (KLITIK_ZAMIR_KUME.has(ilkG) && !nominatifZamirMi(gAlt, 0, dAlt) && !KLITIK_ZAMIR_KUME.has(ilkD)) {
        sonuc = {
          konuId: 'biti_klitik',
          kalipAnahtar: `klitik:cumle_basi:${ilkG}`,
          genelEksikCikarilmaz: false,
          yanlisParca: gKelime.slice(0, 2).join(' '),
          dogruParca: dKelime.slice(0, 2).join(' '),
          kural: 'Wackernagel kuralı: kısa klitikler cümle başında duramaz',
          neden: `"${ilkG}" kısa bir klitiktir ve cümlenin ilk kelimesi olamaz; 2. konuma gelmeli ("${seciliHedef}").`,
          baslik: 'Klitik konumu (Wackernagel)',
          kaynak: 'kural_analizi',
        };
      }
    }
    if (!sonuc && gKelime.length >= 2 && gKelime.length === dKelime.length) {
      const gSirali = [...gAlt].sort().join('|');
      const dSirali = [...dAlt].sort().join('|');
      if (gSirali === dSirali) {
        const klitikVar = dAlt.some((w, idx) => KLITIK_ZAMIR_KUME.has(w) && !nominatifZamirMi(dAlt, idx, dAlt));
        sonuc = {
          konuId: klitikVar ? 'biti_klitik' : (esleme.konuId || 'baglaclar_soylem'),
          kalipAnahtar: klitikVar ? 'klitik:wackernagel_sira' : 'sozdizimi:kelime_sirasi',
          genelEksikCikarilmaz: false,
          yanlisParca: hamGirdi,
          dogruParca: seciliHedef,
          kural: klitikVar ? 'Klitik 2. konum kuralı (Wackernagel)' : 'Sırpça kelime sırası',
          neden: klitikVar
            ? `Tüm kelimeler doğru ancak klitik 2. konumda ve doğru küme sırasında durmalı: "${seciliHedef}".`
            : `Tüm kelimeler doğru ancak cümle dizilimi farklı olmalı: "${seciliHedef}".`,
          baslik: 'Klitik / söz dizimi',
          kaynak: 'kural_analizi',
        };
      }
    }

    // 2b. Akuzativ ↔ Dativ kısa zamir karışımı (me/mi, te/ti, ga/mu)
    if (!sonuc && gKelime.length === dKelime.length) {
      const ciftler = [['me', 'mi'], ['mi', 'me'], ['te', 'ti'], ['ti', 'te'], ['ga', 'mu'], ['mu', 'ga']];
      for (let i = 0; i < gAlt.length; i++) {
        if (gAlt[i] === dAlt[i]) continue;
        if (ciftler.some(([x, y]) => x === gAlt[i] && y === dAlt[i]) && !nominatifZamirMi(gAlt, i, dAlt)) {
          const dativMi = ['mi', 'ti', 'mu'].includes(dAlt[i]);
          sonuc = {
            konuId: esleme.konuId || 'boli_treba_modal',
            kalipAnahtar: `zamir:${gAlt[i]}_${dAlt[i]}`,
            genelEksikCikarilmaz: false,
            yanlisParca: gKelime[i],
            dogruParca: dKelime[i],
            kural: dativMi ? 'Dativ kısa zamir (mi / ti / mu)' : 'Akuzativ kısa zamir (me / te / ga)',
            neden: `Bu yapıda "${gKelime[i]}" yerine ${dativMi ? 'Dativ (-e/-a)' : 'Akuzativ (-i)'} kısa zamiri "${dKelime[i]}" gerekir.`,
            baslik: 'Zamir klitik hâli (Akuzativ / Dativ)',
            kaynak: 'kural_analizi',
          };
          break;
        }
      }
    }

    // 2c. Yalın Instrumental araç/ödeme hatası (sa autobusom → autobusom, sa karticom → karticom)
    if (!sonuc) {
      for (let i = 0; i < gAlt.length - 1; i++) {
        if ((gAlt[i] === 'sa' || gAlt[i] === 's') && ARAC_KELIMELERI.has(gAlt[i + 1]) && dAlt.includes(gAlt[i + 1]) && !dAlt.includes('sa') && !dAlt.includes('s')) {
          sonuc = {
            konuId: 'instrumental_arac',
            kalipAnahtar: 'arac:yalin_instrumental',
            genelEksikCikarilmaz: false,
            yanlisParca: `${gKelime[i]} ${gKelime[i + 1]}`,
            dogruParca: gKelime[i + 1],
            kural: 'Araç ve ödeme aracı: "sa" kullanılmaz',
            neden: `Ulaşım ve ödeme araçlarıyla Sırpçada "sa" gelmez; yalnız Instrumental eki kullanılır ("${gKelime[i + 1]}").`,
            baslik: 'Yalın Instrumental (araç)',
            kaynak: 'kural_analizi',
          };
          break;
        }
      }
    }

    // 2d. Hareket vs konum edatı karışımı (u ↔ iz, u Beograd ↔ u Beogradu)
    if (!sonuc) {
      const hedefHareket = dAlt.some(w => HAREKET_FIILLERI.has(w));
      for (let i = 0; i < dAlt.length - 1; i++) {
        if (dAlt[i] === 'iz' && (gAlt[i] === 'u' || gAlt[i] === 'od')) {
          sonuc = {
            konuId: 'genitiv_edat',
            kalipAnahtar: 'yon:kaynak_iz',
            genelEksikCikarilmaz: false,
            yanlisParca: `${gKelime[i]} ${gKelime[i + 1] || ''}`.trim(),
            dogruParca: `${dKelime[i]} ${dKelime[i + 1]}`,
            kural: 'Kaynak bildirirken: iz + Genitiv',
            neden: `Bir yerden/ülkeden çıkış bildirirken "${gKelime[i]}" yerine "iz + Genitiv" kullanılır ("${dKelime[i]} ${dKelime[i + 1]}").`,
            baslik: 'Konum / yön / kaynak edatı',
            kaynak: 'kural_analizi',
          };
          break;
        }
        if ((dAlt[i] === 'u' || dAlt[i] === 'na') && gAlt[i] === dAlt[i] && gAlt[i + 1] && gAlt[i + 1] !== dAlt[i + 1]) {
          const isStaticLoc = !hedefHareket && /(u|i|e|oj|om|em)$/.test(dAlt[i + 1]);
          const halAd = hedefHareket ? 'Akuzativ (yön)' : isStaticLoc ? 'Lokativ (konum)' : 'Lokativ / Akuzativ';
          sonuc = {
            konuId: hedefHareket ? 'akuzativ_nesne' : 'lokativ_yer',
            kalipAnahtar: hedefHareket ? `yon:${dAlt[i]}_aku` : `edat:${dAlt[i]}`,
            genelEksikCikarilmaz: false,
            yanlisParca: `${gKelime[i]} ${gKelime[i + 1]}`,
            dogruParca: `${dKelime[i]} ${dKelime[i + 1]}`,
            kural: `${dKelime[i]} + ${halAd}`,
            neden: hedefHareket
              ? `Hareket/yönelme fiiliyle "${dKelime[i]}" edatı Akuzativ alır: "${gKelime[i]} ${gKelime[i + 1]}" yerine "${dKelime[i]} ${dKelime[i + 1]}".`
              : `Durum/konum bildirirken "${dKelime[i]}" edatı Lokativ alır: "${gKelime[i]} ${gKelime[i + 1]}" yerine "${dKelime[i]} ${dKelime[i + 1]}".`,
            baslik: hedefHareket ? 'Yönelme (Akuzativ)' : 'Konum (Lokativ)',
            kaynak: 'kural_analizi',
          };
          break;
        }
      }
    }

    // 3. Edat + padež uyumu (sa/s Instrumental vs Genitiv, DATIV_EDAT, LOKATIV_EDAT ayrımı)
    if (!sonuc) {
      for (let i = 0; i < dKelime.length; i++) {
        const edat = dAlt[i];
        if (!GENITIV_EDAT.has(edat) && !LOKATIV_DATIV_EDAT.has(edat) && !INSTRUMENTAL_EDAT.has(edat) && !AKUZATIV_EDAT.has(edat)) continue;
        const gAday = gAlt[i] || '';
        const dSonraki = dKelime[i + 1] || '';
        const gSonraki = gKelime[i + 1] || '';
        if (gAday === edat && dSonraki && gSonraki && dSonraki.toLowerCase() !== gSonraki.toLowerCase()) {
          let edatKonu = 'genitiv_edat';
          let halAd = 'Genitiv';
          if (edat === 'sa' || edat === 's') {
            const dsLow = dSonraki.toLowerCase();
            if (/(om|em|im|ju|ima|ama)$/.test(dsLow)) {
              edatKonu = 'instrumental_arac';
              halAd = 'Instrumental';
            } else {
              edatKonu = 'genitiv_edat';
              halAd = 'Genitiv (yüzeyden / -den)';
            }
          } else if (DATIV_EDAT.has(edat)) {
            edatKonu = edat === 'prema' ? 'dolayli_anlatim' : (esleme.konuId || 'lokativ_yer');
            halAd = 'Dativ';
          } else if (LOKATIV_EDAT.has(edat)) {
            const hareket = dAlt.some(w => HAREKET_FIILLERI.has(w));
            edatKonu = hareket ? 'akuzativ_nesne' : 'lokativ_yer';
            halAd = hareket ? 'Akuzativ (yön)' : 'Lokativ (konum)';
          } else if (INSTRUMENTAL_EDAT.has(edat)) {
            edatKonu = 'instrumental_arac';
            halAd = 'Instrumental';
          } else if (AKUZATIV_EDAT.has(edat)) {
            edatKonu = 'akuzativ_nesne';
            halAd = 'Akuzativ';
          }
          const yanlisParca = `${gKelime[i]} ${gSonraki}`;
          const dogruParca = `${dKelime[i]} ${dSonraki}`;
          sonuc = {
            konuId: edatKonu,
            kalipAnahtar: `edat:${edat}`,
            genelEksikCikarilmaz: false,
            yanlisParca,
            dogruParca,
            kural: `${dKelime[i]} + ${halAd}`,
            neden: `"${dKelime[i]}" edatından sonra ${halAd} çekimi gerekir: "${yanlisParca}" yerine "${dogruParca}" olmalı.`,
            baslik: `Edat ve padež (${dKelime[i]})`,
            kaynak: 'kural_analizi',
          };
          break;
        }
      }
    }

    // 3b. Perfekat cinsiyet uyumu (-o / -la / -lo / -li / -le; došao/došla dâhil)
    if (!sonuc && gKelime.length === dKelime.length) {
      const pRx = /(o|la|lo|li|le)$/;
      for (let i = 0; i < gAlt.length; i++) {
        if (gAlt[i] === dAlt[i]) continue;
        if (pRx.test(gAlt[i]) && pRx.test(dAlt[i]) && gAlt[i].length >= 3 && dAlt[i].length >= 3) {
          const kokG = gAlt[i].replace(pRx, '');
          const kokD = dAlt[i].replace(pRx, '');
          const aDusmesi = (gAlt[i].endsWith('ao') && kokG.slice(0, -1) === kokD)
            || (dAlt[i].endsWith('ao') && kokD.slice(0, -1) === kokG);
          if ((kokG === kokD || aDusmesi) && Math.min(kokG.length, kokD.length) >= 2) {
            sonuc = {
              konuId: esleme.konuId || 'perfekat',
              kalipAnahtar: 'perfekat:cinsiyet',
              genelEksikCikarilmaz: false,
              yanlisParca: gKelime[i],
              dogruParca: dKelime[i],
              kural: 'Perfekat ortaç cinsiyet/sayı uyumu',
              neden: `Özne cinsiyeti veya sayısına göre geçmiş zaman ortacı değişir: "${gKelime[i]}" yerine "${dKelime[i]}" olmalı.`,
              baslik: 'Perfekat cinsiyet uyumu',
              kaynak: 'kural_analizi',
            };
            break;
          }
        }
      }
    }

    // 3c. Futur I yazımı (-ti bitişik radiću vs -ći ayrı ići ću)
    if (!sonuc) {
      const futBitisikG = gAlt.find(w => /(tiću|tićeš|tiće|tićemo|tićete|ćiću|ćićeš|ćiće|ćićemo|ćićete)$/.test(w));
      if (futBitisikG) {
        const ciBitisik = /ćić/.test(futBitisikG);
        sonuc = {
          konuId: 'futur_i',
          kalipAnahtar: ciBitisik ? 'futur:ci_ayri' : 'futur:ti_bitisik',
          genelEksikCikarilmaz: false,
          yanlisParca: futBitisikG,
          dogruParca: fark.dogruParca,
          kural: ciBitisik ? 'Futur I: -ći fiilleri ayrı yazılır' : 'Futur I: -ti fiillerinde -ti düşer ve bitişir',
          neden: ciBitisik
            ? `"-ći" ile biten fiillerde (ići, doći) yardımcı fiil ayrı yazılır: "${seciliHedef}".`
            : `"-ti" ile biten fiillerde "-ti" düşer ve ek doğrudan köke bitişir (ör. raditi → radiću).`,
          baslik: 'Futur I yazım kuralı',
          kaynak: 'kural_analizi',
        };
      }
    }

    // 3d. Fiil görünüşü (vid) karışımı
    if (!sonuc) {
      for (const [nes, sv] of VID_CIFTLERI) {
        if ((gAlt.includes(nes) && dAlt.includes(sv)) || (gAlt.includes(sv) && dAlt.includes(nes))) {
          const dogruOlan = dAlt.includes(sv) ? sv : nes;
          const yanlisOlan = dogruOlan === sv ? nes : sv;
          sonuc = {
            konuId: esleme.konuId || 'fiil_gorunusu',
            kalipAnahtar: `vid:${nes}_${sv}`,
            genelEksikCikarilmaz: false,
            yanlisParca: yanlisOlan,
            dogruParca: dogruOlan,
            kural: 'Fiil görünüşü (nesvršeni ↔ svršeni)',
            neden: `Bu bağlamda "${yanlisOlan}" yerine ${dogruOlan === sv ? 'bitmiş/tek seferlik (svršeni)' : 'süreç/tekrar (nesvršeni)'} biçimi olan "${dogruOlan}" kullanılmalı.`,
            baslik: 'Fiil görünüşü (vid)',
            kaynak: 'kural_analizi',
          };
          break;
        }
      }
    }

    // 4. İsim cinsiyeti / iyelik / sıfat belirleyici uyumu (moj/moja/moje)
    const karsilastirFn = typeof globalThis.karsilastir === 'function'
      ? globalThis.karsilastir
      : (a, b) => (String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase() ? 'dogru' : 'yanlis');
    const cinsiyetUyarisi = globalThis.calismaYardim?.cinsiyetHatasiMi?.(hamGirdi, seciliHedef, karsilastirFn) || false;
    if (!sonuc && (cinsiyetUyarisi || (gKelime.length === dKelime.length && gKelime.some((w, i) => belirleyiciCiftiMi(w) && belirleyiciCiftiMi(dKelime[i]) && w.toLowerCase() !== dKelime[i].toLowerCase())))) {
      const idx = gKelime.findIndex((w, i) => belirleyiciCiftiMi(w) && belirleyiciCiftiMi(dKelime[i] || '') && w.toLowerCase() !== dKelime[i].toLowerCase());
      if (idx >= 0) {
        const isimG = gKelime[idx + 1] ? ` ${gKelime[idx + 1]}` : '';
        const isimD = dKelime[idx + 1] ? ` ${dKelime[idx + 1]}` : '';
        const yanlisParca = `${gKelime[idx]}${isimG}`;
        const dogruParca = `${dKelime[idx]}${isimD}`;
        sonuc = {
          konuId: esleme.konuId || 'cinsiyet_iyelik',
          kalipAnahtar: `cinsiyet:${(dKelime[idx + 1] || dKelime[idx]).toLowerCase()}`,
          genelEksikCikarilmaz: true,
          yanlisParca,
          dogruParca,
          kural: konuInfo?.ad || 'Cinsiyet ve belirleyici uyumu (moj/moja/moje)',
          neden: `İsim cinsiyeti veya hâline göre "${yanlisParca}" yerine "${dogruParca}" yazılmalı.`,
          baslik: 'Cinsiyet / iyelik uyumu',
          kaynak: 'cinsiyet_analizi',
        };
      }
    }

    // 5. İşaretli harfler (č/ć/š/ž/đ) — č/ć ve dž/đ özel tespiti dahil — ve büyük/küçük harf
    if (!sonuc && asciiKatla(hamGirdi) === asciiKatla(seciliHedef)) {
      const sadeceBuyukKucuk = hamGirdi.toLowerCase() === seciliHedef.toLowerCase();
      const gl = hamGirdi.toLowerCase(), dl = seciliHedef.toLowerCase();
      const cKarisik = !sadeceBuyukKucuk && ((gl.includes('č') && dl.includes('ć')) || (gl.includes('ć') && dl.includes('č')));
      const dzKarisik = !sadeceBuyukKucuk && ((gl.includes('dž') && dl.includes('đ')) || (gl.includes('đ') && dl.includes('dž')) || (gl.includes('dj') && dl.includes('đ')));
      sonuc = {
        konuId: esleme.konuId || 'alfabe_yazim',
        kalipAnahtar: sadeceBuyukKucuk ? 'yazim:buyuk_harf' : cKarisik ? 'yazim:c_cc' : dzKarisik ? 'yazim:dz_dj' : 'yazim:isaret',
        genelEksikCikarilmaz: true,
        yanlisParca: fark.yanlisParca,
        dogruParca: fark.dogruParca,
        kural: sadeceBuyukKucuk
          ? 'Özel ad ve cümle başı büyük harfle yazılır'
          : cKarisik ? 'č / ć ayrımı' : dzKarisik ? 'dž / đ ayrımı' : 'Sırpça işaretli harfler (č/ć/š/ž/đ) anlamı değiştirir',
        neden: sadeceBuyukKucuk
          ? `Büyük/küçük harf farkı var: "${fark.yanlisParca}" yerine "${fark.dogruParca}" yazılmalı.`
          : cKarisik
            ? `Sert č ile yumuşak ć karışmış: "${fark.yanlisParca}" yerine "${fark.dogruParca}".`
            : dzKarisik
              ? `Sert dž ile yumuşak đ karışmış: "${fark.yanlisParca}" yerine "${fark.dogruParca}".`
              : `İşaretli harf (č/ć/š/ž/đ) eksik veya farklı: "${fark.yanlisParca}" yerine "${fark.dogruParca}" yazılmalı.`,
        baslik: sadeceBuyukKucuk ? 'Büyük/küçük harf' : cKarisik ? 'č / ć ayrımı' : dzKarisik ? 'dž / đ ayrımı' : 'İşaretli harf (č/ć/š/ž/đ)',
        kaynak: 'yazim_analizi',
      };
    }

    // 6. Yedek: somut fark parçası + studyoMotor / konu notu
    if (!sonuc) {
      const stSinif = globalThis.studyoMotor?.hataSiniflandir?.(hamGirdi, seciliHedef, kart) || null;
      const altKonu = esleme.konuId || null;
      const notBilgi = oge?.not ? ` İpucu: ${oge.not}.` : '';
      sonuc = {
        konuId: altKonu,
        kalipAnahtar: stSinif ? `studyo:${stSinif}` : (altKonu ? `konu:${altKonu}` : 'genel:fark'),
        genelEksikCikarilmaz: Boolean(kart?.tur === 'kelime' || kart?.tur === 'kalip'),
        yanlisParca: fark.yanlisParca,
        dogruParca: fark.dogruParca,
        kural: konuInfo?.ad || konuInfo?.baslik || (kart?.baslik || 'Doğru biçim'),
        neden: `"${fark.yanlisParca}" yerine "${fark.dogruParca}" bekleniyordu.${notBilgi}`,
        baslik: konuInfo?.ad || konuInfo?.baslik || 'Biçim / kelime farkı',
        kaynak: stSinif ? 'studyo_yedek' : 'fark_analizi',
      };
    }

    if (secenek.duzeltilmisKonuId && typeof secenek.duzeltilmisKonuId === 'string') {
      sonuc.konuId = secenek.duzeltilmisKonuId;
      sonuc.duzeltildi = true;
    }
    karsilastirmaEkle(sonuc);
    sonuc.aciklama = sonuc.neden;
    return sonuc;
  }

  // Closure ile iç hataAcikla çağırır; dışarıdan mock'lanan beceriMotoru.hataAcikla tetiklenmez ve doğru cevap asla sızdırılmaz.
  function ikinciDenemeYonlendirmesi(girdi, hedefler, kart = null, oge = null, sonucKod = '') {
    if (sonucKod === 'isaretEksik') {
      return 'Harf işaretlerine bak (č, ć, š, ž, đ).';
    }
    if (sonucKod === 'isaret') {
      return 'İşaretli harflerde küçük bir karışıklık var (č ↔ ć veya dž ↔ đ).';
    }
    const analiz = hataAcikla(girdi, hedefler, kart, oge);
    if (!analiz) return '';
    const a = analiz.kalipAnahtar || '';
    if (a.startsWith('olumsuz:')) return 'Olumsuz yardımcı fiilin birleşik yazımına dikkat et.';
    if (a.startsWith('klitik:')) return 'Kısa klitik sözcüğün (sam/si/je/se/će…) cümledeki sırasını kontrol et.';
    if (a.startsWith('zamir:')) return 'Kısa zamir hâline bak: -i (Akuzativ) mi, -e (Dativ) mi?';
    if (a.startsWith('arac:')) return 'Ulaşım veya ödeme aracında edat gerekip gerekmediğine bak.';
    if (a.startsWith('yon:')) return 'Hareket/yönelme mi, konum mu, çıkış mı? Edat ve hâl ekini kontrol et.';
    if (a.startsWith('edat:')) return 'Edattan sonraki ismin hâl ekine (padež) dikkat et.';
    if (a.startsWith('perfekat:cinsiyet')) return 'Özne cinsiyeti/sayısına göre geçmiş zaman ortacını kontrol et.';
    if (a.startsWith('futur:')) return 'Fiilin -ti mi -ći mi bittiğine göre bitişik/ayrı yazımı kontrol et.';
    if (a.startsWith('vid:')) return 'Süreç mi yoksa tamamlanmış tek eylem mi? Fiil görünüşünü gözden geçir.';
    if (a.startsWith('cinsiyet:')) return 'Belirleyici/iyelik zamirini ismin cinsiyetine göre kontrol et.';
    if (a === 'yazim:c_cc') return 'Sert č ile yumuşak ć ayrımına dikkat et.';
    if (a === 'yazim:dz_dj') return 'Sert dž ile yumuşak đ ayrımına dikkat et.';
    if (a.startsWith('yazim:isaret')) return 'Harf işaretlerine bak (č, ć, š, ž, đ).';
    return '';
  }

  function bosKova(id, etiket, ek = {}) {
    return {
      id,
      etiket,
      ...ek,
      yardimsiz: 0,
      yardimsizDogru: 0,
      yardimsizYakin: 0,
      yardimsizYanlis: 0,
      destekli: 0,
      cozumGosterimi: 0,
      ozDegerlendirme: 0,
      eleme: 0,
      yardimBilinmeyen: 0,
      tekrarDeneme: 0,
      tekrarDenemeDogru: 0,
      toplamIlkDeneme: 0,
      aktifSureMs: 0,
      aktifSureSayisi: 0,
      _ogeler: new Set(),
      _gunler: new Set(),
      _sonuclar: [],
      _kaliplar: new Map(),
      _konuOrijinal: null,
    };
  }

  function yardimKovasiBelirle(k) {
    const ok = k.ok || '';
    const y = k.y || '';
    if (y === 'eleme' || ok === 'biliyorum' || ok === 'oge_biliyorum') return 'eleme';
    if (y === 'oz' || ok === 'oz') return 'ozDegerlendirme';
    if (y === 'cozum' || ok === 'bos') return 'cozumGosterimi';
    if (y === 'ipucu' || y === 'tas') return 'destekli';
    if (y === 'yok') return 'yardimsiz';
    return 'yardimBilinmeyen';
  }

  function denemeBasariliMi(k) {
    const ok = k.ok || '';
    if (ok === 'dogru' || ok === 'evet') return { tam: true, yakin: false };
    if (ok === 'isaretEksik' || ok === 'yakin' || ok === 'umlautEksik') return { tam: false, yakin: true };
    if (!ok && Number(k.r ?? k.q) >= 3) return { tam: true, yakin: false };
    return { tam: false, yakin: false };
  }

  function celiskiliKanitMi(sonuclar) {
    if (!Array.isArray(sonuclar) || sonuclar.length < 4) return false;
    for (let kuyrukUzunluk = Math.min(5, sonuclar.length - 1); kuyrukUzunluk >= 3; kuyrukUzunluk--) {
      const onde = sonuclar.slice(0, sonuclar.length - kuyrukUzunluk);
      const kuyruk = sonuclar.slice(sonuclar.length - kuyrukUzunluk);
      const ondeHata = onde.filter(v => !v).length;
      if (ondeHata < 1) continue;
      const kuyrukDogru = kuyruk.filter(Boolean).length;
      const kuyrukOran = kuyrukDogru / kuyruk.length;
      if (kuyrukOran >= 0.8) {
        const son3 = sonuclar.slice(-3);
        const son3Dogru = son3.filter(Boolean).length;
        if (son3Dogru / 3 >= 0.66) return true;
      }
    }
    return false;
  }

  function kovaSonuclandir(kova, bugun, yerelDurum) {
    const farkliOgeSayisi = kova._ogeler.size;
    const gunSayisi = kova._gunler.size;
    const yardimsiz = kova.yardimsiz;
    const oran = yardimsiz > 0 ? kova.yardimsizDogru / yardimsiz : null;
    const yeterli = yardimsiz >= KANIT_ESIK.minOrnek &&
      farkliOgeSayisi >= KANIT_ESIK.minFarkliOge &&
      gunSayisi >= KANIT_ESIK.minGun;

    let darKalip = null;
    if (kova.yardimsizYanlis > 0 && kova._kaliplar.size > 0) {
      let baskin = null;
      for (const kp of kova._kaliplar.values()) {
        if (!baskin || kp.sayi > baskin.sayi) baskin = kp;
      }
      if (baskin && baskin.genelEksikCikarilmaz && baskin.ogeler.size < 3 && baskin.sayi >= kova.yardimsizYanlis * 0.7) {
        darKalip = {
          kalipAnahtar: baskin.kalipAnahtar,
          kural: baskin.kural,
          neden: baskin.neden,
          sayi: baskin.sayi,
          ogeler: baskin.ogeler.size,
        };
      }
    }

    const celiskili = celiskiliKanitMi(kova._sonuclar);
    let durum = 'yetersiz_veri';
    let mesaj = 'Henüz yeterli veri yok';
    let genelEksik = false;

    if (!yeterli) {
      durum = 'yetersiz_veri';
      mesaj = 'Henüz yeterli veri yok';
    } else if (celiskili) {
      durum = 'toparlaniyor';
      mesaj = 'Önceki hatalara karşın son denemeler toparlanıyor; veri çelişkili';
    } else if (darKalip) {
      durum = 'dar_hata';
      mesaj = `Dar kalıp odaklı hata (${darKalip.kural}); konunun tamamında genel eksik kanıtlanmadı`;
    } else if (oran < 0.70) {
      durum = 'zayif';
      genelEksik = true;
      mesaj = 'Yardımsız ilk denemelerde destek gerekiyor';
    } else if (oran < 0.85) {
      durum = 'gelisiyor';
      mesaj = 'Gelişiyor';
    } else {
      durum = 'saglam';
      mesaj = 'Sağlam';
    }

    const atlandi = oneriAtlandiMi(`konu:${kova.id}`, bugun, 7, yerelDurum);
    return {
      id: kova.id,
      etiket: kova.etiket,
      seviye: kova.seviye || null,
      yardimsiz,
      yardimsizDogru: kova.yardimsizDogru,
      yardimsizYakin: kova.yardimsizYakin,
      yardimsizYanlis: kova.yardimsizYanlis,
      oran,
      yuzde: oran === null ? null : Math.round(oran * 100),
      destekli: kova.destekli,
      cozumGosterimi: kova.cozumGosterimi,
      ozDegerlendirme: kova.ozDegerlendirme,
      eleme: kova.eleme,
      yardimBilinmeyen: kova.yardimBilinmeyen,
      tekrarDeneme: kova.tekrarDeneme,
      tekrarDenemeDogru: kova.tekrarDenemeDogru,
      toplamIlkDeneme: kova.toplamIlkDeneme,
      farkliOgeSayisi,
      gunSayisi,
      yeterli,
      celiskili,
      genelEksik,
      darKalip,
      atlandi,
      durum,
      mesaj,
      aktifSureMs: kova.aktifSureMs,
    };
  }

  function kartHaritasiKur(kartlar, durum) {
    const map = new Map();
    if (kartlar instanceof Map) {
      for (const [k, v] of kartlar.entries()) if (v) map.set(k, v);
    } else if (Array.isArray(kartlar)) {
      for (const k of kartlar) if (k?.id) map.set(k.id, k);
    } else if (kartlar && typeof kartlar === 'object') {
      for (const [k, v] of Object.entries(kartlar)) if (v) map.set(k, v);
    }
    for (const k of durum?.sira || []) {
      if (k?.id && !map.has(k.id)) map.set(k.id, k);
    }
    return map;
  }

  function kartOgeleriniHazirla(kartHaritasi) {
    const ogeMap = new Map();
    for (const kart of kartHaritasi.values()) {
      for (const o of kart.ogeler || []) {
        if (o && o.id !== undefined && o.id !== null) {
          ogeMap.set(`${kart.id}#${o.id}`, o);
        }
      }
    }
    return ogeMap;
  }

  function tekPencereAnalizi({ normKayitlar, baslangicGun, bitisGun, kartHaritasi, ogeHaritasi, yerelDurum, bugun, beceriOlaylari = null }) {
    const genel = bosKova('genel', 'Genel');
    const beceriler = {};
    for (const tur of BECERI_TURLERI) {
      beceriler[tur] = bosKova(tur, BECERI_ETIKET[tur] || tur);
    }
    const konular = {};
    for (const k of aktifHarita?.konular || []) {
      konular[k.id] = bosKova(k.id, k.ad || k.baslik || k.id, { seviye: k.seviye || null });
    }
    const konuAl = konuId => {
      if (!konuId) return null;
      if (!konular[konuId]) {
        const info = konuBilgisi(konuId);
        konular[konuId] = bosKova(konuId, info?.ad || info?.baslik || konuId, { seviye: info?.seviye || null });
      }
      return konular[konuId];
    };

    const ilkDenemeSet = new Set();
    const aktifGunSet = new Set();
    const darHataHarita = new Map();
    let toplamKayit = 0;
    let toplamAktifSureMs = 0;

    for (const k of normKayitlar) {
      if (k._gun < baslangicGun || k._gun > bitisGun) continue;
      toplamKayit++;
      aktifGunSet.add(k._gun);

      const kart = kartHaritasi.get(k.c) || null;
      const oge = ogeHaritasi.get(`${k.c}#${k._ogeId}`) || null;
      const beceriTur = kartBeceriTuru(kart, k);
      const beceriKova = beceriler[beceriTur] || (beceriler[beceriTur] = bosKova(beceriTur, BECERI_ETIKET[beceriTur] || beceriTur));

      const gunOgeAnahtar = `${k._gun}:${k.c}:${k._ogeId}`;
      const duzeltme = (k.id && yerelDurum.hataDuzeltmeler[k.id]) || yerelDurum.hataDuzeltmeler[gunOgeAnahtar] || null;
      const eslesme = kartKonuBul(kart, k._ogeId);
      const hedefKonuId = duzeltme?.konuId || eslesme.konuId || null;
      const konuKova = konuAl(hedefKonuId);

      const aktifMs = (k.ok !== 'biliyorum' && k.ok !== 'oge_biliyorum' && Number.isFinite(k.ms) && k.ms > 0)
        ? Math.min(k.ms, 90000)
        : 0;
      toplamAktifSureMs += aktifMs;

      if (ilkDenemeSet.has(gunOgeAnahtar)) {
        const basari = denemeBasariliMi(k);
        for (const kv of [genel, beceriKova, konuKova]) {
          if (!kv) continue;
          kv.tekrarDeneme++;
          if (basari.tam) kv.tekrarDenemeDogru++;
          kv.aktifSureMs += aktifMs;
          if (aktifMs > 0) kv.aktifSureSayisi++;
        }
        continue;
      }
      ilkDenemeSet.add(gunOgeAnahtar);

      const yKova = yardimKovasiBelirle(k);
      const basari = denemeBasariliMi(k);
      const ogeAnahtari = `${k.c}#${k._ogeId}`;
      let hataDetay = null;
      if (!basari.tam && typeof k.g === 'string' && k.g.trim() && oge?.cevap) {
        hataDetay = hataAcikla(k.g, oge.cevap, kart, oge, {
          duzeltilmisKonuId: duzeltme?.konuId || null,
        });
      }

      for (const kv of [genel, beceriKova, konuKova]) {
        if (!kv) continue;
        kv.toplamIlkDeneme++;
        kv[yKova]++;
        kv.aktifSureMs += aktifMs;
        if (aktifMs > 0) kv.aktifSureSayisi++;
        if (yKova === 'yardimsiz') {
          kv._ogeler.add(ogeAnahtari);
          kv._gunler.add(k._gun);
          kv._sonuclar.push(basari.tam);
          if (basari.tam) kv.yardimsizDogru++;
          else {
            if (basari.yakin) kv.yardimsizYakin++;
            else kv.yardimsizYanlis++;
            if (hataDetay && hataDetay.kalipAnahtar) {
              if (!kv._kaliplar.has(hataDetay.kalipAnahtar)) {
                kv._kaliplar.set(hataDetay.kalipAnahtar, {
                  kalipAnahtar: hataDetay.kalipAnahtar,
                  kural: hataDetay.kural,
                  neden: hataDetay.neden,
                  genelEksikCikarilmaz: Boolean(hataDetay.genelEksikCikarilmaz),
                  sayi: 0,
                  ogeler: new Set(),
                  konuId: hataDetay.konuId || hedefKonuId,
                });
              }
              const kp = kv._kaliplar.get(hataDetay.kalipAnahtar);
              kp.sayi++;
              kp.ogeler.add(ogeAnahtari);
            }
          }
        }
      }

      if (hataDetay && hataDetay.genelEksikCikarilmaz && yKova === 'yardimsiz' && !basari.tam) {
        const mevcut = darHataHarita.get(hataDetay.kalipAnahtar) || {
          kalipAnahtar: hataDetay.kalipAnahtar,
          konuId: hataDetay.konuId || hedefKonuId,
          kural: hataDetay.kural,
          neden: hataDetay.neden,
          sayi: 0,
          atlandi: oneriAtlandiMi(`kalip:${hataDetay.kalipAnahtar}`, bugun, 7, yerelDurum),
        };
        mevcut.sayi++;
        darHataHarita.set(hataDetay.kalipAnahtar, mevcut);
      }
    }

    if (Array.isArray(beceriOlaylari)) {
      for (const o of beceriOlaylari) {
        const g = gunNoYerel(o.t);
        if (g === null || g < baslangicGun || g > bitisGun) continue;
        const bk = beceriler[o.beceri] || (beceriler[o.beceri] = bosKova(o.beceri, BECERI_ETIKET[o.beceri] || o.beceri));
        const okTam = o.ok === 'dogru' || o.ok === 'evet';
        const okYakin = o.ok === 'isaretEksik' || o.ok === 'isaret' || o.ok === 'yakin';
        const yKova = o.y === 'oz' || o.ok === 'oz' ? 'ozDegerlendirme'
          : o.y === 'cozum' || o.ok === 'bos' ? 'cozumGosterimi'
          : (o.y === 'ipucu' || o.y === 'tas') ? 'destekli'
          : 'yardimsiz';
        bk.toplamIlkDeneme++;
        bk[yKova]++;
        if (yKova === 'yardimsiz') {
          bk._ogeler.add(`olay:${o.kaynak}:${o.t}`);
          bk._gunler.add(g);
          bk._sonuclar.push(okTam);
          if (okTam) bk.yardimsizDogru++;
          else if (okYakin) bk.yardimsizYakin++;
          else bk.yardimsizYanlis++;
        }
      }
    }

    const beceriSonuc = {};
    for (const [id, kv] of Object.entries(beceriler)) {
      beceriSonuc[id] = kovaSonuclandir(kv, bugun, yerelDurum);
    }
    const konuSonuc = {};
    const zayifKonular = [];
    const toparlananKonular = [];
    const yetersizKonular = [];
    const gucluKonular = [];
    const atlananKonular = [];

    for (const [id, kv] of Object.entries(konular)) {
      const r = kovaSonuclandir(kv, bugun, yerelDurum);
      konuSonuc[id] = r;
      if (r.atlandi && (r.durum === 'zayif' || r.durum === 'toparlaniyor')) {
        atlananKonular.push(r);
      } else if (r.durum === 'zayif') {
        zayifKonular.push(r);
      } else if (r.durum === 'toparlaniyor') {
        toparlananKonular.push(r);
      } else if (r.durum === 'saglam') {
        gucluKonular.push(r);
      } else if (r.yardimsiz > 0) {
        yetersizKonular.push(r);
      }
    }

    zayifKonular.sort((a, b) => (a.oran ?? 1) - (b.oran ?? 1) || b.yardimsiz - a.yardimsiz);
    toparlananKonular.sort((a, b) => (a.oran ?? 1) - (b.oran ?? 1));
    gucluKonular.sort((a, b) => (b.oran ?? 0) - (a.oran ?? 0));

    return {
      gun: bitisGun - baslangicGun + 1,
      baslangicGun,
      bitisGun,
      baslangicTarih: gunTarihiEtiketi(baslangicGun),
      bitisTarih: gunTarihiEtiketi(bitisGun),
      baslangicKisa: gunKisaEtiketi(baslangicGun),
      bitisKisa: gunKisaEtiketi(bitisGun),
      toplamKayit,
      aktifGunSayisi: aktifGunSet.size,
      aktifSureMs: toplamAktifSureMs,
      genel: kovaSonuclandir(genel, bugun, yerelDurum),
      beceriler: beceriSonuc,
      konular: konuSonuc,
      darHatalar: [...darHataHarita.values()].filter(x => !x.atlandi),
      ozet: {
        zayifKonular,
        toparlananKonular,
        yetersizKonular,
        gucluKonular,
        atlananKonular,
      },
    };
  }

  function profilOlustur({
    kayitlar = [],
    kartlar = null,
    durum = null,
    hikayeKayitlar = null,
    beceriOlaylari = null,
    simdi = Date.now(),
    iptalIdler = null,
    yerelDurum = null,
    ozelPencere = null,
  } = {}) {
    const bugun = gunNoYerel(simdi) ?? gunNoYerel(Date.now());
    const aktifYerelDurum = yerelDurum ? yerelDurumTemizle(yerelDurum) : yerelDurumOku();
    const aktifOlaylar = Array.isArray(beceriOlaylari) ? beceriOlaylari : beceriOlaylariOku();
    const normKayitlar = kayitlariNormalizeEt(kayitlar, iptalIdler);
    const kartHaritasi = kartHaritasiKur(kartlar, durum);
    const ogeHaritasi = kartOgeleriniHazirla(kartHaritasi);

    const pencereler = {};
    for (const pGun of PENCERELER) {
      pencereler[pGun] = tekPencereAnalizi({
        normKayitlar,
        baslangicGun: bugun - (pGun - 1),
        bitisGun: bugun,
        kartHaritasi,
        ogeHaritasi,
        yerelDurum: aktifYerelDurum,
        bugun,
        beceriOlaylari: aktifOlaylar,
      });
    }

    let ozel = null;
    if (ozelPencere && Number.isFinite(ozelPencere.baslangicGun) && Number.isFinite(ozelPencere.bitisGun)) {
      ozel = tekPencereAnalizi({
        normKayitlar,
        baslangicGun: ozelPencere.baslangicGun,
        bitisGun: ozelPencere.bitisGun,
        kartHaritasi,
        ogeHaritasi,
        yerelDurum: aktifYerelDurum,
        bugun,
        beceriOlaylari: aktifOlaylar,
      });
    }

    const anaPencere = pencereler[30];
    return {
      surum: 1,
      olusturulma: new Date(simdi).toISOString(),
      bugun,
      esik: { ...KANIT_ESIK },
      hikayeSayisi: Array.isArray(hikayeKayitlar) ? hikayeKayitlar.length : 0,
      pencereler,
      ozel,
      genel: anaPencere.genel,
      zayifKonular: anaPencere.ozet.zayifKonular,
      toparlananKonular: anaPencere.ozet.toparlananKonular,
      darHatalar: anaPencere.darHatalar,
      gucluKonular: anaPencere.ozet.gucluKonular,
      yeterliVeriVarMi: anaPencere.genel.yeterli,
      durumMesaji: anaPencere.genel.yeterli ? anaPencere.genel.mesaj : 'Henüz yeterli veri yok',
    };
  }

  function htmlDuzMetin(html) {
    return String(html || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h\d)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n\s+/g, '\n')
      .replace(/\n{2,}/g, '\n')
      .trim();
  }

  function cevapKarsilastir(girdi, beklenen) {
    const ham = typeof girdi === 'string' ? girdi.trim() : '';
    if (!ham) return { dogru: false, yakin: false, kod: 'bos' };
    const temizle = s => String(s || '')
      .replace(/[.,!?;:"„“‚‘]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const gTemiz = temizle(ham);
    const altlar = (Array.isArray(beklenen) ? beklenen : String(beklenen || '').split('|')).map(x => x.trim()).filter(Boolean);
    const adaylar = [];
    for (const alt of altlar) {
      adaylar.push(temizle(alt.replace(/\(([^)]+)\)/g, '$1')));
      adaylar.push(temizle(alt.replace(/\([^)]*\)/g, '')));
    }
    const tekilAday = [...new Set(adaylar.filter(Boolean))];
    for (const a of tekilAday) {
      if (gTemiz.toLowerCase() === a.toLowerCase()) {
        return { dogru: true, yakin: false, kod: 'dogru' };
      }
    }
    for (const a of tekilAday) {
      if (asciiKatla(gTemiz) === asciiKatla(a)) {
        return { dogru: false, yakin: true, kod: 'isaretEksik' };
      }
    }
    return { dogru: false, yakin: false, kod: 'yanlis' };
  }

  function erkenKarsilasmaKontrol({ konuId, uniteId, D = null }) {
    if (!uniteId || !konuId) return null;
    const kayitlar = erkenKarsilasmaBilgisi(uniteId);
    for (const e of kayitlar) {
      if (e.konuId === konuId && e.asilUniteId !== uniteId) return e;
    }
    const u = (D?.uniteler || []).find(x => x.id === uniteId);
    if (u?.onBilgi && kayitlar.length > 0 && kayitlar.some(e => e.konuId === konuId)) {
      return kayitlar.find(e => e.konuId === konuId);
    }
    return null;
  }

  function onKosulKontroluGerekliMi({
    konuId = null,
    uniteId = null,
    kart = null,
    oge = null,
    profil = null,
    harita = aktifHarita,
    D = null,
    tekrarlayanHata = false,
    yerelDurum = null,
  } = {}) {
    const esleme = (!konuId && kart) ? kartKonuBul(kart, oge?.id, harita) : { konuId };
    const hedefKonuId = konuId || esleme.konuId || null;
    const gercekUniteId = uniteId || kart?.unite?.id || null;
    if (!hedefKonuId) {
      return {
        gerekli: false,
        erkenKarsilasma: false,
        hedefKonuId: null,
        onKosulKonuId: null,
        ayirtEtmeGerekli: false,
        uniteSirasiTekBasinaKanitDegil: true,
        neden: 'Konu eşlemesi bulunamadı.',
      };
    }

    const erken = erkenKarsilasmaKontrol({ konuId: hedefKonuId, uniteId: gercekUniteId, D });
    if (erken) {
      return {
        gerekli: false,
        erkenKarsilasma: true,
        erkenNot: erken.not || '',
        asilUniteId: erken.asilUniteId || null,
        hedefKonuId,
        onKosulKonuId: null,
        ayirtEtmeGerekli: false,
        uniteSirasiTekBasinaKanitDegil: true,
        neden: erken.not || 'Bu yapı henüz ön izleme düzeyinde; asıl ünitesinde öğretilecek.',
      };
    }

    const aktifYerel = yerelDurum || yerelDurumOku();
    const bugun = profil?.bugun ?? gunNoYerel();
    if (oneriAtlandiMi(`destek:${hedefKonuId}`, bugun, 7, aktifYerel) ||
      oneriAtlandiMi(`konu:${hedefKonuId}`, bugun, 7, aktifYerel)) {
      return {
        gerekli: false,
        atlandi: true,
        erkenKarsilasma: false,
        hedefKonuId,
        onKosulKonuId: null,
        ayirtEtmeGerekli: false,
        uniteSirasiTekBasinaKanitDegil: true,
        neden: 'Kullanıcı bu konu desteğini atladı.',
      };
    }

    const konuHaritasi = profil?.pencereler?.[30]?.konular || profil?.konular || {};
    const hedefStat = konuHaritasi[hedefKonuId] || null;
    const sinyalVar = Boolean(
      tekrarlayanHata ||
      hedefStat?.durum === 'zayif' ||
      hedefStat?.durum === 'dar_hata' ||
      (hedefStat && hedefStat.yardimsizYanlis >= 2)
    );
    if (!sinyalVar) {
      return {
        gerekli: false,
        erkenKarsilasma: false,
        hedefKonuId,
        onKosulKonuId: null,
        ayirtEtmeGerekli: false,
        uniteSirasiTekBasinaKanitDegil: true,
        neden: 'Tekrarlayan hata veya yetersizlik kanıtı yok.',
      };
    }

    const info = konuHarita.get(hedefKonuId) || (harita?.konular || []).find(x => x.id === hedefKonuId) || null;
    const onKosullar = Array.isArray(info?.onKosullar) ? info.onKosullar : [];
    let secilenOnKosul = null;
    let enDusukSkor = Infinity;
    for (const pId of onKosullar) {
      const pStat = konuHaritasi[pId] || null;
      if (pStat?.yeterli && pStat?.durum === 'saglam') continue;
      const skor = pStat?.oran !== null && pStat?.oran !== undefined ? pStat.oran : 0.5;
      if (skor < enDusukSkor) {
        enDusukSkor = skor;
        secilenOnKosul = pId;
      }
    }

    return {
      gerekli: true,
      erkenKarsilasma: false,
      hedefKonuId,
      onKosulKonuId: secilenOnKosul,
      ayirtEtmeGerekli: Boolean(secilenOnKosul),
      ilkAdimUnite: info?.ilkAdimUnite || null,
      uniteSirasiTekBasinaKanitDegil: true,
      neden: secilenOnKosul
        ? `Ön koşul (${konuBilgisi(secilenOnKosul)?.ad || secilenOnKosul}) ile ayırt etme önerilir.`
        : `Hedef konu (${info?.ad || hedefKonuId}) için kısa destek önerilir.`,
    };
  }

  function ayirtEtmeSorusuSec({
    hedefKonuId,
    onKosulKonuId,
    D,
    harita = aktifHarita,
    haricKey = null,
  } = {}) {
    const kaynakKonu = onKosulKonuId || hedefKonuId;
    if (!kaynakKonu || !D) return null;
    const adaylar = konuIcinOgeler(kaynakKonu, D, { pasifDahil: false })
      .filter(({ kart, oge }) => {
        const soruMetni = oge?.soru || oge?.iskelet || '';
        if (!oge || !soruMetni || !oge.cevap) return false;
        const k = `${kart.id}#${oge.id}`;
        if (haricKey && k === haricKey) return false;
        return true;
      });
    if (!adaylar.length) return null;

    adaylar.sort((a, b) => {
      const aSoru = a.oge.soru || a.oge.iskelet || '';
      const bSoru = b.oge.soru || b.oge.iskelet || '';
      const aSkor = (aSoru.length + a.oge.cevap.length) + (a.oge.cevap.includes('|') ? 40 : 0);
      const bSkor = (bSoru.length + b.oge.cevap.length) + (b.oge.cevap.includes('|') ? 40 : 0);
      return aSkor - bSkor;
    });
    const secilen = adaylar[0];
    return {
      tip: 'ayirt_etme',
      konuId: kaynakKonu,
      hedefKonuId,
      kart: secilen.kart,
      oge: secilen.oge,
      anahtar: `${secilen.kart.id}#${secilen.oge.id}`,
      soruMetni: secilen.oge.soru || secilen.oge.iskelet,
      beklenen: secilen.oge.cevap,
    };
  }

  function ilkAdimOrnegiBul(konuId, D, harita = aktifHarita) {
    const info = konuHarita.get(konuId) || (harita?.konular || []).find(x => x.id === konuId) || null;
    const uniteId = info?.ilkAdimUnite || null;
    const u = (D?.uniteler || []).find(x => x.id === uniteId) || null;
    const pasifSet = new Set(D?.ayar?.pasif || []);
    let metin = '';
    if (u?.ilkAdim) {
      if (typeof u.ilkAdim === 'string') {
        metin = htmlDuzMetin(u.ilkAdim);
      } else if (typeof u.ilkAdim === 'object') {
        const parcalar = [u.ilkAdim.hedef, u.ilkAdim.kural, u.ilkAdim.ornek, u.ilkAdim.anlam]
          .filter(Boolean)
          .map(x => htmlDuzMetin(x));
        metin = parcalar.join(' — ');
      }
    }
    if (!metin && info) {
      metin = `${info.ad}: ${info.aciklama || ''}`.trim();
    }
    return {
      konuId,
      konuAd: info?.ad || konuId,
      uniteId,
      uniteBaslik: u?.baslik || uniteId || '',
      metin,
      kaynakPasif: Boolean(uniteId && pasifSet.has(uniteId)),
      pasifAktiflestirilmedi: true,
    };
  }

  function kisaDestekPlaniHazirla({
    hedefKonuId,
    onKosulKonuId = null,
    ayirtEtmeDogruMu = true,
    D,
    harita = aktifHarita,
    asilGorev = null,
    adet = 3,
    haricOgeler = null,
  } = {}) {
    const secilenKonuId = (!ayirtEtmeDogruMu && onKosulKonuId) ? onKosulKonuId : hedefKonuId;
    const hedefAdet = Math.min(5, Math.max(2, Number(adet) || 3));
    const haricSet = new Set(haricOgeler || []);
    if (asilGorev?.kart?.id && asilGorev?.oge?.id !== undefined && asilGorev?.oge?.id !== null) {
      haricSet.add(`${asilGorev.kart.id}#${asilGorev.oge.id}`);
    }

    const adaylar = konuIcinOgeler(secilenKonuId, D, { pasifDahil: false })
      .filter(({ kart, oge }) => (oge?.soru || oge?.iskelet) && oge?.cevap && !haricSet.has(`${kart.id}#${oge.id}`)
        // "Bu soruyu biliyorum" ile havuzdan çıkarılan soru ek pratikte de gelmez.
        && !D?.ogeBilinen?.get?.(kart.id)?.has?.(oge.id) && !D?.durum?.get?.(kart.id)?.kapali
        && !globalThis.ertelemeMotoru?.ogeErtelendiMi(D, kart, oge));

    const havuzGruplari = new Map();
    for (const a of adaylar) {
      if (!havuzGruplari.has(a.kart.id)) havuzGruplari.set(a.kart.id, []);
      havuzGruplari.get(a.kart.id).push(a);
    }
    const secilenler = [];
    const gorulen = new Set();
    let tur = 0;
    while (secilenler.length < hedefAdet) {
      let eklendi = false;
      for (const liste of havuzGruplari.values()) {
        if (tur < liste.length && secilenler.length < hedefAdet) {
          const item = liste[tur];
          const k = `${item.kart.id}#${item.oge.id}`;
          if (!gorulen.has(k)) {
            gorulen.add(k);
            secilenler.push({
              kart: item.kart,
              oge: item.oge,
              konuId: secilenKonuId,
              ekPratik: true,
              fsrsKayitYok: true,
            });
            eklendi = true;
          }
        }
      }
      if (!eklendi) break;
      tur++;
    }

    const ilkAdim = ilkAdimOrnegiBul(secilenKonuId, D, harita);
    return {
      surum: 1,
      tur: 'kisa_destek',
      ekPratik: true,
      fsrsKayitYok: true,
      pasifAktiflestirilmedi: true,
      kilitlemez: true,
      hedefKonuId,
      onKosulKonuId,
      secilenKonuId,
      dal: secilenKonuId === onKosulKonuId && onKosulKonuId ? 'on_kosul' : 'hedef',
      ilkAdim,
      sorular: secilenler,
      soruSayisi: secilenler.length,
      asilGorev,
      mesaj: secilenler.length
        ? `${ilkAdim.konuAd} için ${secilenler.length} kısa soru hazırlandı.`
        : 'Aktif ünitelerde bu konu için ek soru kalmadı; doğrudan asıl göreve devam edebilirsin.',
    };
  }

  function destekSonucuKaydet(sonuc, secenek = {}) {
    if (!sonuc || !sonuc.hedefKonuId) return null;
    const durum = yerelDurumOku(secenek.depo);
    const gun = Number.isFinite(Number(sonuc.gun)) ? Number(sonuc.gun) : gunNoYerel(secenek.simdi ?? Date.now());
    durum.destekGecmisi.push({
      gun,
      hedefKonuId: String(sonuc.hedefKonuId),
      temelKonuId: sonuc.temelKonuId ? String(sonuc.temelKonuId) : null,
      secilenKonuId: sonuc.secilenKonuId ? String(sonuc.secilenKonuId) : String(sonuc.hedefKonuId),
      dogru: Number(sonuc.dogru) || 0,
      toplam: Number(sonuc.toplam) || 0,
    });
    return yerelDurumYaz(durum, secenek.depo);
  }

  return {
    BECERI_TURLERI,
    BECERI_ETIKET,
    YEREL_DURUM_ANAHTAR,
    BECERI_OLAY_ANAHTAR,
    KANIT_ESIK,
    PENCERELER,
    KLITIK_ZAMIR_KUME,
    GENITIV_EDAT,
    DATIV_EDAT,
    LOKATIV_EDAT,
    LOKATIV_DATIV_EDAT,
    INSTRUMENTAL_EDAT,
    AKUZATIV_EDAT,
    haritaYukle,
    haritaHazirla,
    haritaAl,
    konuBilgisi,
    erkenKarsilasmaBilgisi,
    kartBeceriTuru,
    kartKonuBul,
    eslesmeyenleriBul,
    haritaDogrula,
    konuIcinOgeler,
    gunNoYerel,
    gunTarihiEtiketi,
    gunKisaEtiketi,
    yerelDurumOku,
    yerelDurumYaz,
    studyoYapilanlar,
    studyoYapildiYaz,
    beceriOlaylariOku,
    beceriOlayiKaydet,
    beceriOlaySurumu,
    yerelDurumTemizle,
    yerelDurumBirlestir,
    yerelDurumGeriYukle,
    kayitOgeDegeri,
    kayitlariNormalizeEt,
    hataSinifDuzelt,
    oneriAtla,
    oneriAtlandiMi,
    hataAcikla,
    ikinciDenemeYonlendirmesi,
    profilOlustur,
    cevapKarsilastir,
    onKosulKontroluGerekliMi,
    ayirtEtmeSorusuSec,
    ilkAdimOrnegiBul,
    kisaDestekPlaniHazirla,
    destekSonucuKaydet,
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = globalThis.beceriMotoru;
}
