'use strict';

/* Sırpça FSRS — Antrenman Stüdyosu ve Kişisel Koçluk Motoru
   1. Aktif Konuşma, Gölgeleme & 4/3/2 Akıcılık Antrenörü
   2. Otomatik Sırpça Hata DNA'sı & 5 Dakikalık Sniper Drill
   3. Ünite Sonu Mikro-Okuma & Mikro-Dinleme (A1 → B1 Köprüsü)
   4. 3 Dakika Refleks Hız Turu (Olgun kart refleksi + Skor Tablosu)
   5. B1 Yazma Stüdyosu (yazma.js ile entegre)
   6. Kişisel Koçluk & FSRS-6 Parametre Kalibrasyonu */
globalThis.studyoMotor = (() => {
  const ORTAK = globalThis.ortak || (typeof require === 'function' ? require('./ortak.js') : null);
  const SPRINT_SKOR_ANAHTAR = 'sirpca-sprint-skorlar';
  const FSRS_KAL_ANAHTAR = 'sirpca-fsrs-kalibrasyon';
  const GUN_MS = 86400000;

  const DNA_KATEGORILER = [
    { id: 'isaret', ad: 'İşaretli Harfler (č / ć / š / ž / đ)', kisa: 'č ć š ž đ', aciklama: 'Sırpça diakritik karakter eksikliği veya karışması.' },
    { id: 'klitik', ad: 'Klitik Sırası & Birleşik Olumsuzluk', kisa: 'Klitik / Olumsuz', aciklama: 'Wackernagel 2. konum sırası veya nisam/nemam/neću biçimleri.' },
    { id: 'padez', ad: 'Padež & Edat Çekimi', kisa: 'Padež / Edat', aciklama: 'Genitiv, Lokativ, Akuzativ veya Instrumental hâl ekleri.' },
    { id: 'cinsiyet', ad: 'İsim Cinsiyeti & İyelik (moj/moja/moje)', kisa: 'Cinsiyet / İyelik', aciklama: 'İsim cinsiyetine göre iyelik/sıfat uyumu hatası.' },
    { id: 'zaman_vid', ad: 'Zamanlar & Fiil Görünüşü (Vid)', kisa: 'Zaman / Vid', aciklama: 'Prezent, Perfekat (-o/-la), Futur I, Potencijal veya vid ayrımı.' },
    { id: 'kelime_diger', ad: 'Kelime & Kalıp Hatırlama', kisa: 'Kelime / Boş', aciklama: 'Sözcük hatırlama, boş bırakma veya kalıp karışıklığı.' },
  ];

  const KLITIK_KELIMELER = new Set([
    'sam', 'si', 'je', 'smo', 'ste', 'su', 'nisam', 'nisi', 'nije', 'nismo', 'niste', 'nisu',
    'ću', 'ćeš', 'će', 'ćemo', 'ćete', 'neću', 'nećeš', 'neće', 'bih', 'bi', 'bismo', 'biste',
    'se', 'me', 'te', 'ga', 'mu', 'joj', 'nas', 'vas', 'ih', 'im', 'nam', 'vam', 'mi', 'ti',
  ]);
  const PADEZ_EDATLAR = new Set(['u', 'na', 'iz', 'od', 'do', 'sa', 's', 'kod', 'za', 'o', 'po', 'prema', 'kroz', 'bez', 'pored', 'ispred', 'iza', 'pre', 'posle', 'zbog', 'uprkos']);
  const BELIRLEYICILER = new Set(['moj', 'moja', 'moje', 'tvoj', 'tvoja', 'tvoje', 'njegov', 'njegova', 'njegovo', 'njen', 'njena', 'njeno', 'naš', 'naša', 'naše', 'ovaj', 'ova', 'ovo', 'taj', 'ta', 'to']);

  function temizKelimeler(metin) {
    return String(metin || '')
      .normalize('NFC')
      .toLowerCase()
      .replace(/[„“”«»"'.,!?;:()…[\]—–]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean);
  }

  function hedefMetniBul(kart, ogeId, girdi = '') {
    if (!kart) return '';
    const oge = (kart.ogeler || []).find(o => o.id === ogeId) || kart.ogeler?.[0];
    if (!oge) return '';
    const tam = oge.cevaplar?.[0] || oge.cevap || '';
    if (oge.tip === 'bosluk' && oge.dolgular?.[0]) {
      const dolgu = oge.dolgular[0];
      const gTok = temizKelimeler(girdi);
      const dTok = temizKelimeler(dolgu);
      const tTok = temizKelimeler(tam);
      if (gTok.length > 0 && gTok.length <= dTok.length + 2 && tTok.length > dTok.length + 2) {
        return dolgu;
      }
    }
    return tam;
  }

  function hataSiniflandir(kayitOrGirdi, kartOrHedef, kartOpt = null) {
    const kayit = (kayitOrGirdi && typeof kayitOrGirdi === 'object') ? kayitOrGirdi : { g: String(kayitOrGirdi || '') };
    const kart = (kartOrHedef && typeof kartOrHedef === 'object') ? kartOrHedef : kartOpt;
    const hedefOverride = typeof kartOrHedef === 'string' ? kartOrHedef : '';

    const ok = kayit?.ok || '';
    const g = String(kayit?.g || '').trim();
    const hedef = hedefOverride || hedefMetniBul(kart, kayit?.i, g);
    const baslik = `${kart?.baslik || ''} ${kart?.unite?.baslik || ''}`.toLowerCase();

    if (ok === 'isaretEksik' || ok === 'isaret' || ok === 'umlautEksik') return 'isaret';
    if (!g || ok === 'bos') {
      if (kart?.tur === 'kural') {
        if (/klitik|wackernagel|biti|olumsuz/i.test(baslik)) return 'klitik';
        if (/padež|genitiv|lokativ|akuzativ|dativ|instrumental|edat/i.test(baslik)) return 'padez';
        if (/cinsiyet|iyelik|sıfat|moj|množina|çoğul/i.test(baslik)) return 'cinsiyet';
        if (/perfekat|futur|potencijal|prezent|emir|vid|görünüş|pasif/i.test(baslik)) return 'zaman_vid';
      }
      return 'kelime_diger';
    }

    const fold = s => s.toLowerCase().replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'd').replace(/dj/g, 'd');
    if (hedef && g.toLowerCase() !== hedef.toLowerCase() && fold(g) === fold(hedef)) return 'isaret';

    if (hedef) {
      const cinsHata = globalThis.calismaYardim?.cinsiyetHatasiMi?.(g, hedef, globalThis.karsilastir);
      if (cinsHata) return 'cinsiyet';
    }

    const ga = temizKelimeler(g);
    const ha = temizKelimeler(hedef);
    const havuzG = new Map();
    const havuzH = new Map();
    for (const w of ga) havuzG.set(w, (havuzG.get(w) || 0) + 1);
    for (const w of ha) havuzH.set(w, (havuzH.get(w) || 0) + 1);
    const sadeceG = [];
    const sadeceH = [];
    for (const w of ga) {
      const hAdet = havuzH.get(w) || 0;
      if (hAdet > 0) havuzH.set(w, hAdet - 1);
      else sadeceG.push(w);
    }
    for (const w of ha) {
      const gAdet = havuzG.get(w) || 0;
      if (gAdet > 0) havuzG.set(w, gAdet - 1);
      else sadeceH.push(w);
    }
    const tumFark = [...sadeceG, ...sadeceH];
    if (tumFark.length > 0 && tumFark.every(w => KLITIK_KELIMELER.has(w))) return 'klitik';
    if (tumFark.length === 0 && ga.join(' ') !== ha.join(' ') && (
      ga.some((w, i) => KLITIK_KELIMELER.has(w) && ha[i] !== w) ||
      ha.some((w, i) => KLITIK_KELIMELER.has(w) && ga[i] !== w)
    )) return 'klitik';
    if (sadeceG.length === 1 && sadeceH.length === 1) {
      const cy = globalThis.calismaYardim;
      if (cy?.sifatMi?.(sadeceH[0]) && cy?.bicimAilesi?.(sadeceH[0], { bosluk: true })?.includes(sadeceG[0])) {
        return 'cinsiyet';
      }
    }

    const farkG = ga.filter(w => !ha.includes(w));
    const farkH = ha.filter(w => !ga.includes(w));
    if (farkG.some(w => KLITIK_KELIMELER.has(w)) || farkH.some(w => KLITIK_KELIMELER.has(w))) {
      if (/\bne\s+(sam|si|je|smo|ste|su|imam|imaš|ima|ću|ćeš|će)\b/i.test(g)) return 'klitik';
      if (kart?.tur === 'kural' && /klitik|wackernagel|biti/i.test(baslik)) return 'klitik';
    }
    if (farkG.some(w => BELIRLEYICILER.has(w)) && farkH.some(w => BELIRLEYICILER.has(w))) return 'cinsiyet';
    if (kart?.tur !== 'kelime' && (farkG.some(w => PADEZ_EDATLAR.has(w)) || farkH.some(w => PADEZ_EDATLAR.has(w)))) return 'padez';

    if (kart?.tur === 'kural') {
      if (/klitik|wackernagel|biti|olumsuz/i.test(baslik)) return 'klitik';
      if (/padež|genitiv|lokativ|akuzativ|dativ|instrumental|edat/i.test(baslik)) return 'padez';
      if (/cinsiyet|iyelik|sıfat|moj|množina|çoğul/i.test(baslik)) return 'cinsiyet';
      if (/perfekat|futur|potencijal|prezent|emir|vid|görünüş|pasif/i.test(baslik)) return 'zaman_vid';
    }

    return 'kelime_diger';
  }

  function hataDnaAnaliz(kayitlar, kartHarita, simdi = Date.now(), gun = 30) {
    const sinir = simdi - gun * GUN_MS;
    const harita = new Map(DNA_KATEGORILER.map(k => [k.id, { ...k, adet: 0, oran: 0, ornekler: [], kartIdSet: new Set() }]));
    let toplamHata = 0;

    for (const l of kayitlar || []) {
      if (!l || ['dogru', 'harf', 'oz', 'biliyorum', 'oge_biliyorum', 'geri'].includes(l.ok)) continue;
      if (!l.ok && l.r >= 3) continue;
      const t = Date.parse(l.t);
      if (!(t >= sinir)) continue;
      const kart = kartHarita?.get?.(l.c) || null;
      const katId = hataSiniflandir(l, kart);
      const kova = harita.get(katId);
      if (!kova) continue;
      kova.adet++;
      toplamHata++;
      if (l.c) kova.kartIdSet.add(l.c);
      if (kova.ornekler.length < 3 && l.g && kart) {
        const beklenen = hedefMetniBul(kart, l.i, l.g);
        if (beklenen && !kova.ornekler.some(x => x.girdi === l.g && x.beklenen === beklenen)) {
          kova.ornekler.push({ girdi: l.g, beklenen, kartId: l.c });
        }
      }
    }

    const kategoriler = [...harita.values()]
      .map(k => ({
        id: k.id,
        ad: k.ad,
        kisa: k.kisa,
        aciklama: k.aciklama,
        adet: k.adet,
        oran: toplamHata ? k.adet / toplamHata : 0,
        ornekler: k.ornekler,
        kartIdler: [...k.kartIdSet],
      }))
      .filter(k => k.adet > 0)
      .sort((a, b) => b.adet - a.adet);

    const ozgunKacak = kategoriler.find(k => k.id !== 'kelime_diger' && k.adet >= 3) || kategoriler.find(k => k.id !== 'kelime_diger');
    return {
      gun,
      toplamHata,
      kategoriler,
      enBuyukKacak: ozgunKacak || kategoriler[0] || null,
    };
  }

  // "Daha sonra öğren" denen kelimelere bağlı sorular stüdyoda da beklemede kalır.
  const acikOgeler = kart => globalThis.ertelemeMotoru?.acikOgeler(globalThis.D, kart) || kart?.ogeler || [];

  function sniperDrillSorulari(katId, dna, aktifKartlar, adet = 12) {
    const secilen = [];
    const gorulen = new Set();
    const ekle = (kart, oge) => {
      if (!kart || !oge || secilen.length >= adet) return;
      const anahtar = `${kart.id}|${oge.id}`;
      if (gorulen.has(anahtar)) return;
      gorulen.add(anahtar);
      secilen.push({ kart, oge });
    };

    const kat = dna?.kategoriler?.find(k => k.id === katId);
    const aktifHarita = new Map((aktifKartlar || []).map(k => [k.id, k]));

    for (const cid of kat?.kartIdler || []) {
      const k = aktifHarita.get(cid);
      if (!k || k.tur === 'tanima') continue;
      for (const oge of acikOgeler(k)) {
        ekle(k, oge);
        if (secilen.length >= Math.ceil(adet * 0.6)) break;
      }
    }

    const desenMap = {
      isaret: null,
      klitik: /klitik|wackernagel|biti|olumsuz/i,
      padez: /padež|genitiv|lokativ|akuzativ|dativ|instrumental|edat/i,
      cinsiyet: /cinsiyet|iyelik|sıfat|moj|çoğul/i,
      zaman_vid: /perfekat|futur|potencijal|prezent|emir|vid|görünüş|pasif/i,
      kelime_diger: null,
    };
    const rx = desenMap[katId];
    const havuz = [];
    for (const k of aktifKartlar || []) {
      if (k.tur === 'tanima' || k.tur === 'dikte') continue;
      if (katId === 'cinsiyet' && k.tur === 'kelime' && globalThis.calismaYardim?.isimCinsiyeti?.(k.ogeler?.[0])) {
        havuz.push({ kart: k, oge: k.ogeler[0] });
      } else if (katId === 'isaret') {
        for (const oge of acikOgeler(k)) {
          if (/[čćšžđČĆŠŽĐ]/.test(oge.cevap || '')) havuz.push({ kart: k, oge });
        }
      } else if (rx) {
        const b = `${k.baslik || ''} ${k.unite?.baslik || ''}`;
        if (k.tur === 'kural' && rx.test(b)) {
          for (const oge of acikOgeler(k)) havuz.push({ kart: k, oge });
        }
      } else {
        for (const oge of acikOgeler(k)) havuz.push({ kart: k, oge });
      }
    }
    for (let i = havuz.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [havuz[i], havuz[j]] = [havuz[j], havuz[i]];
    }
    for (const s of havuz) ekle(s.kart, s.oge);
    return secilen;
  }

  function konusmaKarsilastir(soylenen, hedef) {
    const a = temizKelimeler(soylenen);
    const b = temizKelimeler(hedef);
    if (!b.length) return { yuzde: 0, tamEslesme: false, parcalar: [] };
    if (!a.length) {
      return {
        yuzde: 0,
        tamEslesme: false,
        parcalar: b.map(metin => ({ metin, durum: 'eksik' })),
      };
    }

    const n = a.length, m = b.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }

    const parcalar = [];
    let i = 0, j = 0, eslesen = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) {
        parcalar.push({ metin: b[j], durum: 'es' });
        eslesen++; i++; j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        parcalar.push({ metin: a[i], durum: 'fazla' });
        i++;
      } else {
        parcalar.push({ metin: b[j], durum: 'eksik' });
        j++;
      }
    }
    while (i < n) parcalar.push({ metin: a[i++], durum: 'fazla' });
    while (j < m) parcalar.push({ metin: b[j++], durum: 'eksik' });

    const fazlaSayi = parcalar.filter(p => p.durum === 'fazla').length;
    const payda = Math.max(m, eslesen + fazlaSayi);
    const yuzde = Math.round(100 * eslesen / payda);
    return { yuzde, tamEslesme: eslesen === m && fazlaSayi === 0, parcalar };
  }

  function latinYapCevir(metin) {
    return globalThis.ortak?.latinYap?.(metin) ?? ORTAK?.latinYap?.(metin) ?? String(metin || '');
  }

  function secenekKaristir(uzunluk, seed) {
    const idx = Array.from({ length: uzunluk }, (_, i) => i);
    let h = 2166136261;
    const s = String(seed || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const rnd = () => {
      h += 0x6d2b79f5;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx;
  }

  function uniteSeviyesi(uniteNo) {
    if (!Number.isInteger(uniteNo)) return null;
    return uniteNo <= 12 ? 'A1' : uniteNo <= 24 ? 'A2' : 'B1';
  }

  function aktifHedefSeviye() {
    return globalThis.ilerlemeEkran?.yardimci?.siradakiUnite?.()?.sv || null;
  }

  const MINIMAL_CIFTLER = [
    { grup: 'č/ć', a: 'čaša', b: 'ćao', aTr: 'bardak', bTr: 'selam / hoşça kal', not: 'č sert (diş sırtında), ć yumuşak (dil sırtı damağa yakın).' },
    { grup: 'č/ć', a: 'kuče', b: 'kuće', aTr: 'köpek yavrusu', bTr: 'evler', not: 'Tek harf anlamı tamamen değiştirir: kuče ↔ kuće.' },
    { grup: 'č/ć', a: 'čaj', b: 'ćebe', aTr: 'çay', bTr: 'battaniye', not: 'Sert č kısa patlamalı; yumuşak ć ince ve sürtünmeli.' },
    { grup: 'č/ć', a: 'čuti', b: 'ćutati', aTr: 'duymak', bTr: 'susmak', not: 'Belgrad günlük konuşmasında sık karışan fiil çifti.' },
    { grup: 'č/ć', a: 'pečat', b: 'peć', aTr: 'mühür / damga', bTr: 'soba / fırın', not: 'Sonda yumuşak ć net duyulmalı.' },
    { grup: 'č/ć', a: 'čovek', b: 'ćevap', aTr: 'insan / adam', bTr: 'köfte', not: 'č Türkçe ç gibi ama biraz daha sert; ć daha ince.' },
    { grup: 'dž/đ', a: 'džep', b: 'đak', aTr: 'cep', bTr: 'öğrenci', not: 'dž sert (Türkçe c’den tok), đ yumuşak (di+y gibi).' },
    { grup: 'dž/đ', a: 'džem', b: 'đubre', aTr: 'reçel', bTr: 'çöp', not: 'đ harfi asla “dj” yerine geçmez; ayrı tek ses olarak söyle.' },
    { grup: 'dž/đ', a: 'džez', b: 'đavo', aTr: 'caz', bTr: 'şeytan', not: 'Džez kısa ve sert; đavo yumuşak başlangıçlı.' },
    { grup: 'dž/đ', a: 'džungla', b: 'đevrek', aTr: 'orman', bTr: 'simit', not: 'Sert dž ile yumuşak đ arasındaki dil pozisyonunu dinle.' },
    { grup: 'lj/nj', a: 'ljubav', b: 'njiva', aTr: 'aşk / sevgi', bTr: 'tarla', not: 'lj = tek yumuşak l; nj = tek yumuşak n (ayrı iki harf değil).' },
    { grup: 'lj/nj', a: 'bolje', b: 'konj', aTr: 'daha iyi', bTr: 'at', not: 'Hece sonunda nj (“konj”) Türkçedeki “ny”ye yakındır.' },
    { grup: 'lj/nj', a: 'ključ', b: 'knjiga', aTr: 'anahtar', bTr: 'kitap', not: 'Ključ başında lj yumuşatması, knjiga içinde nj sesi.' },
    { grup: 'lj/nj', a: 'polje', b: 'ponedeljak', aTr: 'alan / tarla', bTr: 'pazartesi', not: '“Ponedeljak” içinde l+j değil tek ses lj bulunur.' },
    { grup: 'Hece r', a: 'trg', b: 'prst', aTr: 'meydan', bTr: 'parmak', not: 'Ünlü yok gibi görünse de r kendi başına hece taşır (araya ı koyma).' },
    { grup: 'Hece r', a: 'krv', b: 'crn', aTr: 'kan', bTr: 'siyah', not: 'Sırpça hece taşıyan r kısa ve titreşimlidir.' },
    { grup: 'Hece r', a: 'brz', b: 'vrt', aTr: 'hızlı', bTr: 'bahçe', not: 'Kısa vurguyla r sesini doğrudan bağla.' },
    { grup: 'Hece r', a: 'prvi', b: 'vrh', aTr: 'birinci', bTr: 'zirve', not: 'Prvi ve vrh kelimelerinde ünlü eklemeden r’yi hece gibi oku.' },
  ];

  function konusmaHavuzuSec(aktifKartlar, durumHaritasi, adet = 12, mod = 'golgeleme', hedefSeviye = null) {
    const havuz = [];
    const hedefSv = hedefSeviye || aktifHedefSeviye();
    const turkceCeviriKurali = kart => kart?.tur === 'kural' && /türkçeden\s+sırpçaya/i.test(`${kart.baslik || ''} ${kart.talimat || ''}`);
    const turkceSoruMu = (kart, oge) => {
      if (!oge || oge.tip !== 'cift' || !oge.soru || /[{}→]/.test(oge.soru)) return false;
      return kart.tur === 'kalip' || turkceCeviriKurali(kart);
    };
    for (const kart of aktifKartlar || []) {
      if (kart.tur !== 'kalip' && kart.tur !== 'kural') continue;
      if (mod === 'kur' && kart.tur !== 'kalip' && !turkceCeviriKurali(kart)) continue;
      const goruldu = durumHaritasi?.has?.(kart.id) ? 1 : 0;
      const uNo = Number.isInteger(kart.unite?.no) ? kart.unite.no : null;
      const seviyeUyum = hedefSv && uniteSeviyesi(uNo) === hedefSv ? 1 : 0;
      for (const oge of acikOgeler(kart)) {
        const sr = String(oge.cevaplar?.[0] || oge.cevap || '').replace(/\s*\([^()]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
        if (!sr || sr.includes(' / ') || /…|\.\.\./.test(sr)) continue;
        const kelimeler = temizKelimeler(sr);
        if (kelimeler.length < 3 || kelimeler.length > 14) continue;
        const tr = turkceSoruMu(kart, oge) ? oge.soru : '';
        if (mod === 'kur' && !tr) continue;
        havuz.push({
          kart,
          oge,
          sr,
          tr,
          goruldu,
          seviyeUyum,
          uniteNo: uNo,
        });
      }
    }
    for (let i = havuz.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [havuz[i], havuz[j]] = [havuz[j], havuz[i]];
    }
    havuz.sort((a, b) => b.goruldu - a.goruldu || b.seviyeUyum - a.seviyeUyum || (b.tr ? 1 : 0) - (a.tr ? 1 : 0));
    const benzersiz = [];
    const seen = new Set();
    for (const h of havuz) {
      const k = h.sr.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      benzersiz.push(h);
      if (benzersiz.length >= adet) break;
    }
    return benzersiz;
  }

  function sprintHavuzuSec(aktifKartlar, durumHaritasi, adet = 30, hedefSeviye = null) {
    const olgun = [], genc = [], diger = [];
    const elenenHarita = globalThis.D?.ogeBilinen;
    const hedefSv = hedefSeviye || aktifHedefSeviye();
    for (const kart of aktifKartlar || []) {
      if (kart.tur === 'tanima' || kart.tur === 'dikte') continue;
      const st = durumHaritasi?.get?.(kart.id);
      const S = st?.S || 0;
      const elenen = elenenHarita?.get?.(kart.id);
      const acik = acikOgeler(kart);
      const adaylar = elenen?.size ? acik.filter(o => !elenen.has(o.id)) : acik;
      const liste = adaylar.length ? adaylar : acik;
      if (!liste.length) continue;
      const oge = liste[Math.floor(Math.random() * liste.length)];
      const uNo = Number.isInteger(kart.unite?.no) ? kart.unite.no : null;
      const seviyeUyum = hedefSv && uniteSeviyesi(uNo) === hedefSv ? 1 : 0;
      const paket = { kart, oge, S, seviyeUyum };
      if (S >= 21) olgun.push(paket);
      else if (S >= 7) genc.push(paket);
      else diger.push(paket);
    }
    const seviyeSirala = arr => {
      const k = ORTAK.karistir(arr);
      if (!hedefSv) return k;
      return k.sort((a, b) => b.seviyeUyum - a.seviyeUyum);
    };
    const kaynak = olgun.length >= 6 ? 'olgun' : (olgun.length + genc.length) >= 6 ? 'olgun+genc' : 'karma';
    const birlesik = [...seviyeSirala(olgun), ...seviyeSirala(genc), ...seviyeSirala(diger)].slice(0, adet);
    return { kaynak, sorular: birlesik, olgunSayisi: olgun.length };
  }

  function sprintSkorlariOku() {
    try {
      const ham = globalThis.localStorage?.getItem(SPRINT_SKOR_ANAHTAR);
      const arr = ham ? JSON.parse(ham) : [];
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }

  function sprintSkorKaydet(kayit) {
    const liste = [...sprintSkorlariOku(), {
      tarih: new Date().toISOString(),
      puan: kayit.puan || 0,
      dogru: kayit.dogru || 0,
      toplam: kayit.toplam || 0,
      refleks: kayit.refleks || 0,
      enIyiKombo: kayit.enIyiKombo || 0,
      ortMs: kayit.ortMs || 0,
    }]
      .sort((a, b) => b.puan - a.puan || b.refleks - a.refleks)
      .slice(0, 10);
    try { globalThis.localStorage?.setItem(SPRINT_SKOR_ANAHTAR, JSON.stringify(liste)); } catch {}
    return liste;
  }

  function koclukAnalizi(kayitlar, ayar, durumHaritasi, simdi = Date.now()) {
    const sinir30 = simdi - 30 * GUN_MS;
    let toplamGercek = 0, son30Yanit = 0, son30Dogru = 0, son30Bos = 0;
    for (const l of kayitlar || []) {
      if (!l || l.ok === 'oge_biliyorum') continue;
      if (l.ok !== 'biliyorum') toplamGercek++;
      const t = Date.parse(l.t);
      if (!(t >= sinir30) || l.ok === 'biliyorum') continue;
      son30Yanit++;
      if (globalThis.ortak.basariliMi(l)) son30Dogru++;
      if (l.ok === 'bos') son30Bos++;
    }

    let olgunSayi = 0;
    for (const st of durumHaritasi?.values?.() || []) {
      if ((st?.S || 0) >= 21) olgunSayi++;
    }

    const son30Oran = son30Yanit ? son30Dogru / son30Yanit : null;
    const bosOrani = son30Yanit ? son30Bos / son30Yanit : 0;
    const girisModu = globalThis.calismaYardim?.girisModuOku?.() || 'tas';
    const sessiz = Boolean(globalThis.sessizModMu?.());
    const oneriler = [];

    if (son30Oran !== null && son30Oran < 0.80 && (ayar?.yeniLimit || 0) > 25) {
      oneriler.push({
        id: 'limit-dusur',
        oncelik: 'yuksek',
        baslik: `Günlük yeni kartı 20 bandına çek (şu an ${ayar.yeniLimit})`,
        aciklama: `Son 30 günde doğru oranın %${Math.round(son30Oran * 100)}. %80'in altındayken günde 20 yeni kartla çalışmak birikmeyi önler ve hatırlamayı hızla toparlar.`,
        buton: 'Günlük limiti 20 yap',
        aksiyon: { yeniLimit: 20 },
      });
    }
    if (!sessiz && ayar?.sesOto === false) {
      oneriler.push({
        id: 'ses-ac',
        oncelik: 'orta',
        baslik: 'Otomatik Sırpça seslendirmeyi aç',
        aciklama: 'Her doğru cevabı duyarak tekrar etmek dinleme refleksini ve telaffuz hafızasını pasif olarak güçlendirir.',
        buton: 'Otomatik sesi aç',
        aksiyon: { sesOto: true },
      });
    }
    if (!sessiz && ayar?.dikte === false) {
      oneriler.push({
        id: 'dikte-ac',
        oncelik: 'orta',
        baslik: 'Dikte kartlarını (Slušanje pratiği) aç',
        aciklama: 'Kalıp cümlelerini dinleyip yazmak Slušanje bölümü ve č/ć/š/ž/đ imla doğruluğu için yüksek verimli bir egzersizdir.',
        buton: 'Dikteyi aç',
        aksiyon: { dikte: true, yenile: true },
      });
    }
    if (olgunSayi >= 5 && girisModu !== 'mezuniyet') {
      oneriler.push({
        id: 'mezuniyet-ac',
        oncelik: 'normal',
        baslik: 'Akıllı Mezuniyet modunu dene',
        aciklama: `${olgunSayi} olgun kartın var. Akıllı Mezuniyet, S < 7g kartları taşlarla, 7–21g kartları zorlu taşlarla, ≥ 21g kartları sıfırdan klavye/mikrofonla çalıştırır.`,
        buton: 'Akıllı Mezuniyeti aç',
        aksiyon: { girisModu: 'mezuniyet' },
      });
    }
    if (son30Yanit >= 15 && bosOrani > 0.25) {
      oneriler.push({
        id: 'bos-azalt',
        oncelik: 'bilgi',
        baslik: `Boş bırakma oranı yüksek (%${Math.round(bosOrani * 100)})`,
        aciklama: 'Hiç yazmadan geçmek yerine İpucu (Alt+I) ya da Kelime Taşları ile geri çağırmayı zorlamak hafıza izini iki kat güçlendirir.',
        buton: null,
        aksiyon: null,
      });
    }

    return {
      toplamGercek,
      son30Yanit,
      son30Oran,
      bosOrani,
      olgunSayi,
      fsrsIlerleme: {
        mevcut: toplamGercek,
        hedef: 1000,
        yuzde: Math.min(100, Math.round(100 * toplamGercek / 1000)),
        hazir: toplamGercek >= 1000,
      },
      oneriler,
    };
  }

  function fsrsKalibrasyonAnalizi(kayitlar, fsrs, gunNoFn) {
    const sirali = (kayitlar || [])
      .filter(l => l && l.ok !== 'oge_biliyorum' && l.ok !== 'biliyorum' && l.r >= 1 && l.r <= 4 && Number.isFinite(Date.parse(l.t)))
      .slice()
      .sort((a, b) => Date.parse(a.t) - Date.parse(b.t));

    const durum = new Map();
    const gozlemler = [];
    const kovalar = [
      { ad: '1–3 gün', min: 0, max: 3, adet: 0, tahminSum: 0, gercekSum: 0 },
      { ad: '4–10 gün', min: 3, max: 10, adet: 0, tahminSum: 0, gercekSum: 0 },
      { ad: '11–30 gün', min: 10, max: 30, adet: 0, tahminSum: 0, gercekSum: 0 },
      { ad: '30+ gün', min: 30, max: Infinity, adet: 0, tahminSum: 0, gercekSum: 0 },
    ];

    for (const l of sirali) {
      const t = Date.parse(l.t);
      const st = durum.get(l.c);
      if (!st) {
        durum.set(l.c, { ...fsrs.adim(null, l.r, 0), son: t });
      } else {
        const gecen = gunNoFn(t) - gunNoFn(st.son);
        if (gecen >= 1) {
          const rTahmin = Math.min(0.999, Math.max(0.001, fsrs.R(gecen, st.S)));
          const y = l.r === 1 ? 0 : 1;
          gozlemler.push({ rTahmin, y, S: st.S, gecen });
          const kova = kovalar.find(k => st.S >= k.min && st.S < k.max) || kovalar[kovalar.length - 1];
          kova.adet++;
          kova.tahminSum += rTahmin;
          kova.gercekSum += y;
        }
        const yeni = fsrs.adim(st, l.r, Math.max(0, gecen));
        durum.set(l.c, { ...yeni, son: t });
      }
    }

    const n = gozlemler.length;
    let logLoss = null, brier = null, ortTahmin = null, ortGercek = null;
    if (n > 0) {
      let ll = 0, br = 0, ts = 0, ys = 0;
      for (const o of gozlemler) {
        ll += -(o.y * Math.log(o.rTahmin) + (1 - o.y) * Math.log(1 - o.rTahmin));
        br += (o.rTahmin - o.y) ** 2;
        ts += o.rTahmin;
        ys += o.y;
      }
      logLoss = Math.round((ll / n) * 1000) / 1000;
      brier = Math.round((br / n) * 1000) / 1000;
      ortTahmin = ts / n;
      ortGercek = ys / n;
    }

    const toplamTekrar = sirali.length;
    const sapma = (ortGercek !== null && ortTahmin !== null) ? ortGercek - ortTahmin : null;
    let yorum = 'Henüz çok günlü FSRS kalibrasyonu için yeterli tekrar yok.';
    if (n >= 10 && sapma !== null) {
      if (sapma < -0.07) yorum = `Gerçek hatırlama (%${Math.round(ortGercek * 100)}), model tahmininin (%${Math.round(ortTahmin * 100)}) altında. Hedef hatırlamayı %92 tutmak ya da yeni kart temposunu azaltmak önerilir.`;
      else if (sapma > 0.07) yorum = `Gerçek hatırlama (%${Math.round(ortGercek * 100)}), model tahmininin (%${Math.round(ortTahmin * 100)}) üstünde. Hafızan çok sağlam; hedefi %88–%90 bandında tutabilirsin.`;
      else yorum = `FSRS-6 tahminleri (%${Math.round(ortTahmin * 100)}) ile gerçek hatırlama oranın (%${Math.round(ortGercek * 100)}) yüksek uyum içinde.`;
    }

    return {
      toplamTekrar,
      gozlemSayisi: n,
      hazir: toplamTekrar >= 1000,
      kalanTekrar: Math.max(0, 1000 - toplamTekrar),
      logLoss,
      brier,
      ortTahmin,
      ortGercek,
      sapma,
      yorum,
      kovalar: kovalar.filter(k => k.adet > 0).map(k => ({
        ad: k.ad,
        adet: k.adet,
        tahmin: k.tahminSum / k.adet,
        gercek: k.gercekSum / k.adet,
      })),
    };
  }

  // Kişisel kalibrasyon, Ayarlar'daki düğmeyle aynı motoru (yontem.js, çapraz doğrulamalı) kullanır;
  // burada yalnız sonuç gösterilir, ağırlıklar Ayarlar → Kişisel FSRS ağırlıkları bölümünden uygulanır.
  function fsrsOptimizeEt(kayitlar, gunNoFn) {
    const YMf = globalThis.yontemMotoru;
    if (!YMf?.fsrsOptimizeEtAsenkron || typeof VARSAYILAN_W === 'undefined') {
      return Promise.resolve({ ok: false, neden: 'FSRS ayar motoru yüklenemedi.' });
    }
    return YMf.fsrsOptimizeEtAsenkron({ kayitlar, w: VARSAYILAN_W, gunNoFn, kartVarMi: id => D.kartlar.has(id) });
  }

  function kalibrasyonMetni(r) {
    if (!r?.ok || r.testOnce == null) return '';
    const tarih = r.tarih ? ` (${String(r.tarih).slice(0, 10)})` : '';
    const kayip = `görülmemiş kayıtlarda kayıp ${r.testOnce.toFixed(3)} → ${r.testSonra.toFixed(3)}, ${r.gozlem} gözlem`;
    return r.iyilesti
      ? `Son kalibrasyon${tarih}: kişisel ağırlıklar tahmini iyileştiriyor (${kayip}). Uygulamak için Ayarlar → Kişisel FSRS ağırlıkları → Kayıtlarıma göre hesapla.`
      : `Son kalibrasyon${tarih}: varsayılan FSRS-6 ağırlıkları sana uygun (${kayip}).`;
  }

  let aktifSekme = 'konusma';
  let aktifZamanlayici = null;
  let sesDurdurucu = null;

  function temizle() {
    if (aktifZamanlayici) { clearInterval(aktifZamanlayici); aktifZamanlayici = null; }
    if (sesDurdurucu) { sesDurdurucu(); sesDurdurucu = null; }
    globalThis.yazmaEkran?.sayacDurdur?.();
    try { globalThis.sesMotoru?.durdur?.(); } catch {}
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch {}
  }

  function sureFmt(sn) {
    const s = Math.max(0, Math.round(sn));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function studyoEkran(secilenSekme = null, secenek = {}) {
    temizle();
    if (secilenSekme) aktifSekme = secilenSekme;
    const sekmeler = [
      ['konusma', 'Konuşma & Gölgeleme'],
      ['okuma', 'Okuma & Dinleme'],
      ['telaffuz', 'Ses & Telaffuz'],
      ['dikte', 'Dikte'],
      ['sprint', '3 dk Refleks'],
      ['lab', 'Gramer Lab'],
      ['yazma', 'B1 Yazma'],
      ['dna', 'Hatalarım ve öneriler'],
    ];

    const planDonusHtml = (typeof D !== 'undefined' && D?.planStudyoDonus)
      ? `<div class="sniper-serit donus-serit" id="studyo-plan-serit" role="region" aria-label="Günlük program dönüşü" style="margin-bottom:12px">
          <div class="sniper-serit-metin">
            <b>Günlük programdan gelen Stüdyo görevi</b>
            <span class="small muted">FSRS kartlarına etki etmez; tamamladığında programa kaldığın yerden dönebilirsin.</span>
          </div>
          <div class="sniper-serit-islem">
            <button type="button" class="btn primary small" id="studyo-plana-don">Tamamlandı · Programa dön</button>
            <button type="button" class="btn small" id="studyo-plana-bekle">Geri dön</button>
          </div>
        </div>`
      : '';

    $('#app').innerHTML = `
      <div class="studyo-kabuk">
        ${planDonusHtml}
        <div class="studyo-ust">
          <div>
            <h1 class="ekran-baslik">Antrenman Stüdyosu</h1>
            <p class="small muted" style="margin:4px 0 0">Sırpça A1–B1 üretim, konuşma, okuma/dinleme, telaffuz, dikte, hız refleksi, gramer lab ve hata analizi.</p>
          </div>
          <div class="studyo-sekmeler" role="tablist" aria-label="Stüdyo modülleri">
            ${sekmeler.map(([id, ad]) => `<button type="button" role="tab" aria-selected="${aktifSekme === id}" class="studyo-tab${aktifSekme === id ? ' on' : ''}" data-st-tab="${id}">${ad}</button>`).join('')}
          </div>
        </div>
        <div id="studyo-icerik"></div>
      </div>`;

    $('#studyo-plana-don')?.addEventListener('click', () => globalThis.planStudyoDonusIsle?.({ tamamlandi: true }));
    $('#studyo-plana-bekle')?.addEventListener('click', () => globalThis.planStudyoDonusIsle?.({ tamamlandi: false }));

    document.querySelectorAll('[data-st-tab]').forEach(btn => {
      btn.onclick = () => {
        aktifSekme = btn.dataset.stTab;
        studyoEkran(aktifSekme);
      };
    });
    try { document.querySelector('.studyo-tab.on')?.scrollIntoView?.({ inline: 'center', block: 'nearest' }); } catch {}

    const kutu = $('#studyo-icerik');
    if (aktifSekme === 'konusma') konusmaModuluCiz(kutu);
    else if (aktifSekme === 'okuma') okumaModuluCiz(kutu, secenek?.parcaId || null);
    else if (aktifSekme === 'telaffuz') telaffuzModuluCiz(kutu);
    else if (aktifSekme === 'dikte') dikteModuluCiz(kutu);
    else if (aktifSekme === 'lab') {
      if (globalThis.gramerLab?.baglaPanel) globalThis.gramerLab.baglaPanel(kutu);
      else kutu.innerHTML = '<div class="panel"><p class="muted">Gramer Lab yüklenemedi.</p></div>';
    }
    else if (aktifSekme === 'sprint') sprintModuluCiz(kutu);
    else if (aktifSekme === 'yazma') {
      if (typeof globalThis.yazmaEkran === 'function') globalThis.yazmaEkran(kutu);
      else kutu.innerHTML = '<div class="panel"><p class="muted">Yazma modülü yüklenemedi.</p></div>';
    }
    else dnaKocModuluCiz(kutu);
  }

  const AKICILIK_SURELER = {
    kolay: { ad: 'Başlangıç · Çok Kolay (45→35→25 sn)', turlar: [45, 35, 25] },
    standart: { ad: 'Standart 4/3/2 (90→60→45 sn)', turlar: [90, 60, 45] },
  };

  const AKICILIK_KONULARI = [
    {
      id: 'a1-kendini-tanit',
      seviye: 'A1',
      baslik: 'Kendini tanıt',
      soruTr: 'Adını, nereli olduğunu, nerede yaşadığını, işini ve boş zamanını kısaca anlat.',
      plan: ['Adını ve nereden geldiğini söyle', 'Belgrad/şehirde nerede yaşadığını ekle', 'Ne iş yaptığını veya okuduğunu söyle', 'Boş zamanında ne sevdiğini belirt'],
      baslaticilar: [
        { sr: 'Zdravo, zovem se … i iz … sam.', tr: 'Merhaba, adım … ve …lıyım.' },
        { sr: 'Sada živim u …', tr: 'Şimdi …da yaşıyorum.' },
        { sr: 'Radim kao … / Studiram …', tr: '… olarak çalışıyorum / … okuyorum.' },
        { sr: 'U slobodno vreme rado …', tr: 'Boş zamanımda severek …' },
      ],
      kelimeler: [
        { sr: 'živeti', tr: 'yaşamak' },
        { sr: 'raditi', tr: 'çalışmak' },
        { sr: 'učiti', tr: 'öğrenmek' },
        { sr: 'jezik', tr: 'dil' },
        { sr: 'slobodno vreme', tr: 'boş zaman' },
      ],
      ornek: {
        sr: 'Zdravo, zovem se Enes i dolazim iz Turske. Sada živim u Beogradu i radim kao inženjer. Učim srpski jezik svakog dana po malo. U slobodno vreme volim da šetam pored reke i pijem kafu sa prijateljima.',
        tr: 'Merhaba, adım Enes ve Türkiye’den geliyorum. Şimdi Belgrad’da yaşıyorum ve mühendis olarak çalışıyorum. Her gün biraz Sırpça öğreniyorum. Boş zamanımda nehir kenarında yürümeyi ve arkadaşlarla kahve içmeyi seviyorum.',
      },
    },
    {
      id: 'a1-gunluk-rutin',
      seviye: 'A1',
      baslik: 'Günlük bir günün',
      soruTr: 'Sabah kaçta kalktığını, kahvaltını, iş/okul saatlerini ve akşamını anlat.',
      plan: ['Kalkış saatini söyle', 'Kahvaltı ve kahveden bahset', 'Öğle ve iş düzenini ekle', 'Akşam ne yaptığını anlat'],
      baslaticilar: [
        { sr: 'Obično ustajem u … sati.', tr: 'Genellikle saat …da kalkarım.' },
        { sr: 'Za doručak jedem … i pijem …', tr: 'Kahvaltıda … yerim ve … içerim.' },
        { sr: 'Idem na posao …', tr: 'İşe … ile giderim.' },
        { sr: 'Uveče čitam … ili gledam …', tr: 'Akşamları … okurum veya … izlerim.' },
      ],
      kelimeler: [
        { sr: 'ustati', tr: 'kalkmak' },
        { sr: 'doručak', tr: 'kahvaltı' },
        { sr: 'posao', tr: 'iş' },
        { sr: 'odmarati se', tr: 'dinlenmek' },
        { sr: 'spavati', tr: 'uyumak' },
      ],
      ornek: {
        sr: 'Radnim danima ustajem u sedam sati. Prvo kuvam kafu i jedem sir i hleb za doručak. U osam sati idem na posao tramvajem. Posle posla kuvam večeru, šetam malo i čitam knjigu.',
        tr: 'Hafta içi saat yedide kalkarım. Önce kahve pişirir, kahvaltıda peynir ve ekmek yerim. Saat sekizde tramvayla işe giderim. İşten sonra akşam yemeği pişiririm, biraz yürürüm ve kitap okurum.',
      },
    },
    {
      id: 'a1-kafe-pazar',
      seviye: 'A1',
      baslik: 'Kafe ve pazar siparişi',
      soruTr: 'Bir kafede veya pazarda kibar biçimde ne istediğini, fiyat sormayı ve ödemeyi anlat.',
      plan: ['Selam ver ve masaya otur', 'İçecek veya meyve sipariş et', 'Fiyat sor', 'Nakit mi kartla mı ödeyeceğini söyle'],
      baslaticilar: [
        { sr: 'Dobar dan, želeo bih …', tr: 'İyi günler, … isterdim.' },
        { sr: 'Koliko košta …?', tr: '… ne kadar tutuyor?' },
        { sr: 'Mogu li da platim karticom?', tr: 'Kartla ödeyebilir miyim?' },
        { sr: 'Hvala lepo, prijatno!', tr: 'Çok teşekkürler, iyi günler!' },
      ],
      kelimeler: [
        { sr: 'naručiti', tr: 'sipariş vermek' },
        { sr: 'račun', tr: 'hesap' },
        { sr: 'gotovina', tr: 'nakit' },
        { sr: 'kafa bez šećera', tr: 'şekersiz kahve' },
        { sr: 'svež', tr: 'taze' },
      ],
      ornek: {
        sr: 'Dobar dan, želeo bih jednu domaću kafu bez šećera i čašu vode, molim Vas. Koliko sve zajedno košta? Nemam sitan novac, mogu li da platim karticom? Hvala lepo i prijatan dan!',
        tr: 'İyi günler, lütfen şekersiz bir Türk/Sırp kahvesi ve bir bardak su isterdim. Hepsi toplam ne kadar? Bozuk param yok, kartla ödeyebilir miyim? Çok teşekkürler ve iyi günler!',
      },
    },
    {
      id: 'a2-gecmis-hafta',
      seviye: 'A2',
      baslik: 'Geçen hafta sonu (Perfekat)',
      soruTr: 'Geçen hafta sonu nereye gittiğini, kiminle görüştüğünü ve ne yediğini Perfekat ile anlat.',
      plan: ['Cumartesi sabahı ne yaptığını anlat', 'Kiminle buluştuğunu söyle', 'Hangi şehre/parka gittiğini belirt', 'Nasıl hissettiğini özetle'],
      baslaticilar: [
        { sr: 'Prošlog vikenda sam bio/bila …', tr: 'Geçen hafta sonu …daydım.' },
        { sr: 'Sreo sam se sa …', tr: '… ile buluştum.' },
        { sr: 'Prošetali smo kroz …', tr: '… boyunca yürüdük.' },
        { sr: 'Baš smo se lepo proveli.', tr: 'Gerçekten çok güzel vakit geçirdik.' },
      ],
      kelimeler: [
        { sr: 'prošlog vikenda', tr: 'geçen hafta sonu' },
        { sr: 'vreme', tr: 'hava' },
        { sr: 'tvrđava', tr: 'kale' },
        { sr: 'večera', tr: 'akşam yemeği' },
        { sr: 'zadovoljan', tr: 'memnun' },
      ],
      ornek: {
        sr: 'Prošle subote vreme je bilo sunčano i toplo. Ujutru sam otišao na Kalemegdan sa prijateljem. Popili smo kafu sa pogledom na Dunav, a zatim smo ručali u centru grada. Nedelju sam proveo mirno kod kuće.',
        tr: 'Geçen cumartesi hava güneşli ve ılıktı. Sabah arkadaşımla Kalemegdan’a gittim. Tuna manzaralı kahve içtik, ardından şehir merkezinde öğle yemeği yedik. Pazarı evde sakin geçirdim.',
      },
    },
    {
      id: 'a2-tatil-plan',
      seviye: 'A2',
      baslik: 'Gelecek tatil planı (Futur I)',
      soruTr: 'Bir sonraki tatilde nereye gideceğini, nasıl ulaşacağını ve orada ne yapacağını Futur I ile anlat.',
      plan: ['Nereye ve ne zaman gideceğini söyle', 'Ulaşım aracını belirt', 'Orada yapacağın iki etkinliği say', 'Neden seçtiğini açıkla'],
      baslaticilar: [
        { sr: 'Sledećeg meseca ću putovati u …', tr: 'Gelecek ay …ya seyahat edeceğim.' },
        { sr: 'Ići ćemo vozom / avionom.', tr: 'Trenle / uçakla gideceğiz.' },
        { sr: 'Tamo ćemo posetiti …', tr: 'Orada …yı ziyaret edeceğiz.' },
        { sr: 'Mislim da će biti divno.', tr: 'Harika olacağını düşünüyorum.' },
      ],
      kelimeler: [
        { sr: 'putovati', tr: 'seyahat etmek' },
        { sr: 'rezervisati', tr: 'rezerve etmek' },
        { sr: 'planina', tr: 'dağ' },
        { sr: 'priroda', tr: 'doğa' },
        { sr: 'odmoriti se', tr: 'dinlenmek' },
      ],
      ornek: {
        sr: 'Ovog leta ću otići na planinu Taru na pet dana. Putovaću automobilom sa porodicom i boravićemo u maloj drvenoj kući. Svakog jutra ćemo šetati kroz šumu i disati svež vazduh. Biće to odličan odmor.',
        tr: 'Bu yaz beş günlüğüne Tara Dağı’na gideceğim. Ailemle arabayla yolculuk yapacağım ve küçük bir ahşap evde kalacağız. Her sabah ormanda yürüyüp temiz hava alacağız. Harika bir tatil olacak.',
      },
    },
    {
      id: 'a2-doktor-saglik',
      seviye: 'A2',
      baslik: 'Doktorda şikâyet anlatımı',
      soruTr: 'Doktora ne zamandır kendini iyi hissetmediğini, belirtilerini ve ne istediğini anlat.',
      plan: ['Ne ağrıdığını söyle', 'Kaç gündür sürdüğünü ekle', 'Doktordan tavsiye veya reçete iste'],
      baslaticilar: [
        { sr: 'Ne osećam se dobro već dva dana.', tr: 'İki gündür kendimi iyi hissetmiyorum.' },
        { sr: 'Boli me glava / grlo.', tr: 'Başım / boğazım ağrıyor.' },
        { sr: 'Imam blagu temperaturu i kašalj.', tr: 'Hafif ateşim ve öksürüğüm var.' },
        { sr: 'Šta mi preporučujete?', tr: 'Bana ne tavsiye edersiniz?' },
      ],
      kelimeler: [
        { sr: 'pregled', tr: 'muayene' },
        { sr: 'bol', tr: 'ağrı' },
        { sr: 'apoteka', tr: 'eczane' },
        { sr: 'lek', tr: 'ilaç' },
        { sr: 'odmor / mirovanje / bolovanje', tr: 'istirahat' },
      ],
      ornek: {
        sr: 'Dobar dan, doktore. Od juče me boli grlo i imam temperaturu. Malo i kašljem, pa ne mogu dobro da spavam. Da li treba da uzmem neki lek u apoteci i ostanem kod kuće dva dana?',
        tr: 'İyi günler doktor. Dünden beri boğazım ağrıyor ve ateşim var. Biraz da öksürüyorum, bu yüzden iyi uyuyamıyorum. Eczaneden bir ilaç alıp iki gün evde kalmam gerekir mi?',
      },
    },
    {
      id: 'b1-uzaktan-calisma',
      seviye: 'B1',
      baslik: 'Uzaktan çalışmanın artıları ve eksileri',
      soruTr: 'Evden çalışmanın bir avantajını ve bir dezavantajını B1 bağlaçlarıyla dengeli biçimde tartış.',
      plan: ['Konuyu kısaca tanıt', 'Zaman tasarrufu ve odak avantajını söyle', 'İzolasyon riskini ekle', 'Kişisel tercihini özetle'],
      baslaticilar: [
        { sr: 'S jedne strane, rad od kuće štedi vreme…', tr: 'Bir yandan evden çalışma zaman kazandırır…' },
        { sr: 'S druge strane, nedostaje kontakt sa kolegama.', tr: 'Öte yandan meslektaşlarla temas eksik kalıyor.' },
        { sr: 'Iako je kod kuće mirnije, …', tr: 'Evde daha sakin olmasına rağmen…' },
        { sr: 'Po mom mišljenju, hibridni model je najbolji.', tr: 'Bence hibrit model en iyisidir.' },
      ],
      kelimeler: [
        { sr: 'prednost', tr: 'avantaj' },
        { sr: 'mana', tr: 'dezavantaj' },
        { sr: 'ravnoteža', tr: 'denge' },
        { sr: 'poverenje', tr: 'güven' },
        { sr: 'efikasnost', tr: 'verimlilik' },
      ],
      ornek: {
        sr: 'Danas mnogi ljudi rade od kuće, što donosi i prednosti i izazove. S jedne strane, ne gubimo vreme u saobraćaju i lakše se koncentrišemo. S druge strane, ponekad nedostaje spontan razgovor u timu. Zato smatram da je kombinacija dva dana kod kuće i tri u kancelariji najpraktičnija.',
        tr: 'Bugün pek çok kişi evden çalışıyor; bu hem avantajlar hem zorluklar getiriyor. Bir yandan trafikte vakit kaybetmiyor ve daha kolay odaklanıyoruz. Öte yandan ekipte spontane sohbet bazen eksik kalıyor. Bu yüzden iki gün ev, üç gün ofis kombinasyonunu en pratik çözüm sayıyorum.',
      },
    },
    {
      id: 'b1-sehir-cevre',
      seviye: 'B1',
      baslik: 'Şehirde çevre dostu ulaşım',
      soruTr: 'Toplu taşıma ve bisiklet kullanımının büyük şehirlerde nasıl teşvik edilebileceğini öner.',
      plan: ['Trafik ve hava sorununu belirt', 'Toplu taşıma veya bisiklet yolu öner', 'Bunun yaşam kalitesine etkisini açıkla'],
      baslaticilar: [
        { sr: 'U velikim gradovima saobraćaj stvara buku i zagađenje.', tr: 'Büyük şehirlerde trafik gürültü ve kirlilik yaratıyor.' },
        { sr: 'Bilo bi korisno proširiti biciklističke staze.', tr: 'Bisiklet yollarını genişletmek yararlı olurdu.' },
        { sr: 'Kada je javni prevoz pouzdan, ljudi ređe voze auto.', tr: 'Toplu taşıma güvenilir olduğunda insanlar daha az araba sürer.' },
      ],
      kelimeler: [
        { sr: 'javni prevoz', tr: 'toplu taşıma' },
        { sr: 'zagađenje', tr: 'kirlilik' },
        { sr: 'biciklistička staza', tr: 'bisiklet yolu' },
        { sr: 'kvalitet života', tr: 'yaşam kalitesi' },
        { sr: 'rešenje', tr: 'çözüm' },
      ],
      ornek: {
        sr: 'U velikim gradovima previše automobila stvara gužvu i loš vazduh. Kada bi gradski prevoz bio brži i tačniji, više građana bi ostavilo auto kod kuće. Osim toga, bezbedne staze za bicikle i šire pešačke zone čine grad prijatnijim za sve.',
        tr: 'Büyük şehirlerde aşırı araba yoğunluk ve kötü hava yaratıyor. Şehir içi ulaşım daha hızlı ve dakik olsaydı daha fazla kişi arabasını evde bırakırdı. Ayrıca güvenli bisiklet yolları ve geniş yaya bölgeleri şehri herkes için daha keyifli kılar.',
      },
    },
    {
      id: 'b1-dil-ogrenimi',
      seviye: 'B1',
      baslik: 'Yabancı dil öğrenmenin en iyi yolları',
      soruTr: 'Sırpça gibi yeni bir dil öğrenirken hangi günlük alışkanlıkların en çok işe yaradığını anlat.',
      plan: ['Düzenli kısa çalışmanın önemini söyle', 'Dinleme ve yüksek sesle okumanın katkısını ekle', 'Hata yapmaktan korkmamak gerektiğini vurgula'],
      baslaticilar: [
        { sr: 'Najvažnije je učiti svakog dana po petnaest minuta.', tr: 'En önemlisi her gün on beş dakika çalışmaktır.' },
        { sr: 'Pored gramatike, treba slušati kratke dijaloge.', tr: 'Gramerin yanında kısa diyaloglar dinlemek gerekir.' },
        { sr: 'Čak i kada pravimo greške, napredujemo brže ako pričamo.', tr: 'Hata yapsak bile konuştuğumuzda daha hızlı ilerleriz.' },
      ],
      kelimeler: [
        { sr: 'navika', tr: 'alışkanlık' },
        { sr: 'strpljenje', tr: 'sabır' },
        { sr: 'samopouzdanje', tr: 'özgüven' },
        { sr: 'izgovor', tr: 'telaffuz' },
        { sr: 'napredak', tr: 'ilerleme' },
      ],
      ornek: {
        sr: 'Po mom iskustvu, jezik se najbrže uči kroz male, ali redovne korake. Petnaest minuta ponavljanja svakog jutra daje bolji rezultat nego tri sata samo vikendom. Takođe je korisno čitati kratke priče naglas i razgovarati bez straha od greške.',
        tr: 'Benim deneyimime göre bir dil en hızlı küçük ama düzenli adımlarla öğrenilir. Her sabah on beş dakika tekrar etmek, yalnızca hafta sonu üç saat çalışmaktan daha iyi sonuç verir. Ayrıca kısa hikâyeleri sesli okumak ve hata korkusu olmadan konuşmak yararlıdır.',
      },
    },
  ];

  function akicilikYardimSeviyesi(turNo, manuelTam = false) {
    const n = Number(turNo) || 0;
    const etiket = n === 0 ? 'Hazırlık · Tam Destek'
      : manuelTam ? `${n}. Tur · Tam Yardım Açık`
      : n === 1 ? '1. Tur · Tam Yardım'
      : n === 2 ? '2. Tur · Orta Yardım'
      : '3. Tur · Serbest Akıcılık';
    return {
      plan: true,
      kelimeler: Boolean(manuelTam || n <= 2),
      baslaticilar: Boolean(manuelTam || n <= 1),
      ornek: Boolean(manuelTam || n === 0),
      etiket,
    };
  }

  function akicilikHizHesapla(metin, gecenSn) {
    const kelimeSayisi = String(metin || '').trim().split(/\s+/).filter(Boolean).length;
    const sn = Number(gecenSn) > 0 ? Number(gecenSn) : 0;
    const kelimeDk = sn > 0 ? Math.round((kelimeSayisi * 60) / sn) : 0;
    return { kelimeSayisi, kelimeDk };
  }

  function sesKayitDestegi(ortam = globalThis) {
    return Boolean(ortam?.navigator?.mediaDevices?.getUserMedia && typeof ortam?.MediaRecorder === 'function');
  }

  function sesKayitYoneticiOlustur({ ortam = globalThis, onDurum = null, onDegisti = null } = {}) {
    let recorder = null;
    let stream = null;
    let parcalar = [];
    let kayitUrl = '';
    let oynatici = null;
    let kaydediyor = false;
    let sira = 0;

    const bildir = msg => { try { onDurum?.(msg || ''); } catch {} };
    const degisti = () => { try { onDegisti?.({ kaydediyor, kayitli: Boolean(kayitUrl) }); } catch {} };

    const akisDurdur = () => {
      if (stream) {
        try { stream.getTracks?.().forEach(t => { try { t.stop?.(); } catch {} }); } catch {}
        stream = null;
      }
    };

    const oynatmaDurdur = () => {
      if (oynatici) {
        try { oynatici.onended = null; oynatici.onerror = null; oynatici.pause?.(); } catch {}
        oynatici = null;
      }
    };

    const urlIptal = () => {
      if (kayitUrl) {
        try { ortam?.URL?.revokeObjectURL?.(kayitUrl); } catch {}
        kayitUrl = '';
      }
    };

    const hataMesaji = e => {
      const ad = e?.name || '';
      if (ad === 'NotAllowedError' || ad === 'PermissionDeniedError') {
        return 'Mikrofon izni verilmedi. Tarayıcı ayarlarından izin verip tekrar deneyebilirsin.';
      }
      if (ad === 'NotFoundError' || ad === 'DevicesNotFoundError') {
        return 'Bağlı bir mikrofon bulunamadı.';
      }
      return 'Ses kaydı başlatılamadı.';
    };

    const baslat = async () => {
      if (!sesKayitDestegi(ortam)) {
        bildir('Bu tarayıcı ses kaydını (MediaRecorder) desteklemiyor.');
        return false;
      }
      const aktifSira = ++sira;
      oynatmaDurdur();
      if (recorder && kaydediyor) {
        try { recorder.stop?.(); } catch {}
      }
      akisDurdur();
      urlIptal();
      parcalar = [];
      let yeniAkis = null;
      try {
        yeniAkis = await ortam.navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        if (aktifSira !== sira) return false;
        kaydediyor = false;
        bildir(hataMesaji(e));
        degisti();
        return false;
      }
      if (aktifSira !== sira) {
        try { yeniAkis?.getTracks?.().forEach(t => { try { t.stop?.(); } catch {} }); } catch {}
        return false;
      }
      try {
        const mime = typeof ortam.MediaRecorder?.isTypeSupported === 'function'
          ? (['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(m => ortam.MediaRecorder.isTypeSupported(m)) || '')
          : '';
        const rec = mime ? new ortam.MediaRecorder(yeniAkis, { mimeType: mime }) : new ortam.MediaRecorder(yeniAkis);
        stream = yeniAkis;
        recorder = rec;
        kaydediyor = true;
        rec.ondataavailable = ev => {
          if (aktifSira !== sira) return;
          if (ev?.data && (ev.data.size === undefined || ev.data.size > 0)) parcalar.push(ev.data);
        };
        rec.onstop = () => {
          const kapatan = recorder === rec;
          if (kapatan) recorder = null;
          akisDurdur();
          if (aktifSira !== sira) return;
          kaydediyor = false;
          if (parcalar.length && typeof ortam.Blob === 'function' && typeof ortam.URL?.createObjectURL === 'function') {
            const blob = new ortam.Blob(parcalar, { type: rec.mimeType || mime || 'audio/webm' });
            urlIptal();
            kayitUrl = ortam.URL.createObjectURL(blob);
            bildir('Ses kaydın hazır (yalnız bu cihazda bellekte tutulur).');
          } else {
            bildir('Kayıt alınamadı; biraz daha uzun konuşup tekrar dene.');
          }
          degisti();
        };
        rec.onerror = () => {
          if (aktifSira !== sira) return;
          recorder = null;
          kaydediyor = false;
          akisDurdur();
          bildir('Ses kaydı sırasında bir hata oluştu.');
          degisti();
        };
        rec.start();
        bildir('Kayıt sürüyor… Bitirmek için Kaydı Durdur düğmesine bas.');
        degisti();
        return true;
      } catch (e) {
        try { yeniAkis?.getTracks?.().forEach(t => { try { t.stop?.(); } catch {} }); } catch {}
        recorder = null;
        stream = null;
        kaydediyor = false;
        bildir(hataMesaji(e));
        degisti();
        return false;
      }
    };

    const durdur = () => {
      if (!recorder || !kaydediyor) return false;
      const rec = recorder;
      try {
        rec.stop();
        return true;
      } catch {
        recorder = null;
        kaydediyor = false;
        akisDurdur();
        degisti();
        return false;
      }
    };

    const kendiCal = () => {
      if (!kayitUrl || typeof ortam.Audio !== 'function') return false;
      oynatmaDurdur();
      const a = new ortam.Audio(kayitUrl);
      oynatici = a;
      bildir('Kendi kaydın oynatılıyor…');
      a.onended = () => {
        if (oynatici !== a) return;
        oynatici = null;
        bildir('Kendi kaydın bitti.');
      };
      a.onerror = () => {
        if (oynatici !== a) return;
        oynatici = null;
        bildir('Kayıt oynatılamadı.');
      };
      try {
        const p = a.play();
        if (p && typeof p.catch === 'function') p.catch(() => {
          if (oynatici === a) { oynatici = null; bildir('Kayıt oynatılamadı.'); }
        });
        return true;
      } catch {
        oynatici = null;
        bildir('Kayıt oynatılamadı.');
        return false;
      }
    };

    const yanYanaCal = modelOynatFn => {
      if (!kayitUrl || typeof modelOynatFn !== 'function') return false;
      oynatmaDurdur();
      const aktifSira = ++sira;
      bildir('Önce model ses çalıyor…');
      try {
        modelOynatFn(() => {
          if (aktifSira !== sira || !kayitUrl) return;
          bildir('Şimdi kendi kaydın çalıyor…');
          kendiCal();
        });
        return true;
      } catch {
        bildir('Model ses oynatılamadı.');
        return false;
      }
    };

    const sil = () => {
      sira++;
      oynatmaDurdur();
      if (recorder) {
        const rec = recorder;
        recorder = null;
        try { rec.ondataavailable = null; rec.onstop = null; rec.onerror = null; rec.stop?.(); } catch {}
      }
      akisDurdur();
      parcalar = [];
      kaydediyor = false;
      urlIptal();
      bildir('Kayıt silindi.');
      degisti();
    };

    const temizle = () => {
      sira++;
      oynatmaDurdur();
      if (recorder) {
        const rec = recorder;
        recorder = null;
        try { rec.ondataavailable = null; rec.onstop = null; rec.onerror = null; rec.stop?.(); } catch {}
      }
      akisDurdur();
      parcalar = [];
      kaydediyor = false;
      urlIptal();
    };

    return {
      baslat,
      durdur,
      kendiCal,
      yanYanaCal,
      sil,
      temizle,
      kaydediyorMu: () => kaydediyor,
      kayitliMi: () => Boolean(kayitUrl),
      url: () => kayitUrl,
    };
  }

  function konusmaOlayiSiniflandir({ mod, yuzde, sesTanima, modelGoruldu }) {
    const ok = yuzde >= 70 ? 'dogru' : 'yanlis';
    const kaynak = mod === 'kur' ? 'studyo_konusma_kur' : 'studyo_golgeleme';
    const yardimsizKonusma = Boolean(sesTanima) && !modelGoruldu;
    return {
      beceri: 'konusma_oz',
      ok,
      y: yardimsizKonusma ? 'yok' : 'oz',
      kaynak,
    };
  }

  function konusmaModuluCiz(kutu) {
    const aktifKartlar = D.sira.filter(k => !calisilmazMi(k));
    const mikVar = Boolean(globalThis.calismaYardim?.sesleYazmaDestegi?.());
    const kayitDestek = sesKayitDestegi();
    let mod = 'golgeleme';
    let havuz = konusmaHavuzuSec(aktifKartlar, D.durum, 12, mod);
    let sira = 0, hiz = 1.0, metinGizli = false, kalanSn = 300, sayacAcik = false;
    let skorlar = [];
    const gorulenCumleler = new Set();
    let modelGoruldu = false;
    let aktifRec = null;
    let kayitDurumMetni = '';
    const kayitDurumGuncelle = () => {
      const btn = $('#kon-kayit', kutu);
      const dinleBtn = $('#kon-kayit-dinle', kutu);
      const yanBtn = $('#kon-yan-yana', kutu);
      const silBtn = $('#kon-kayit-sil', kutu);
      const durumEl = $('#kon-kayit-durum', kutu);
      const kay = kayitYon.kaydediyorMu();
      const varMi = kayitYon.kayitliMi();
      if (btn) {
        btn.setAttribute('aria-pressed', kay ? 'true' : 'false');
        btn.textContent = kay ? 'Kaydı Durdur' : 'Sesini Kaydet';
      }
      if (dinleBtn) dinleBtn.disabled = !varMi || kay;
      if (yanBtn) yanBtn.disabled = !varMi || kay;
      if (silBtn) silBtn.disabled = !varMi || kay;
      if (durumEl) durumEl.textContent = kayitDurumMetni;
    };
    const kayitYon = sesKayitYoneticiOlustur({
      onDurum: msg => { kayitDurumMetni = msg; kayitDurumGuncelle(); },
      onDegisti: () => kayitDurumGuncelle(),
    });

    const bitirRec = () => {
      if (aktifRec) {
        const rec = aktifRec;
        aktifRec = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try { if (typeof rec.abort === 'function') rec.abort(); else rec.stop(); } catch {}
      }
    };
    const kayitTemizle = () => {
      kayitYon.temizle();
      kayitDurumMetni = '';
      try { globalThis.sesMotoru?.durdur?.(); } catch {}
    };
    sesDurdurucu = () => { bitirRec(); kayitTemizle(); };

    const turOzetiCiz = (sebep = 'Tamamlandı') => {
      bitirRec();
      kayitTemizle();
      if (aktifZamanlayici) { clearInterval(aktifZamanlayici); aktifZamanlayici = null; }
      const calisilan = Math.max(skorlar.filter(x => typeof x === 'number').length, Math.min(sira, havuz.length));
      const gecerli = skorlar.filter(x => typeof x === 'number');
      const ort = gecerli.length ? Math.round(gecerli.reduce((a, b) => a + b, 0) / gecerli.length) : 0;
      kutu.innerHTML = `<div class="panel bitti">
        <h2>Konuşma &amp; Gölgeleme Turu ${esc(sebep)}</h2>
        <div class="bitti-ozet">
          <div><b>${calisilan}</b><span>cümle çalışıldı</span></div>
          <div><b>%${ort}</b><span>ortalama eşleşme</span></div>
        </div>
        <div class="row" style="justify-content:center">
          <button class="btn primary" type="button" id="kon-yeniden">Yeni 5 dk Tur Başlat</button>
          <button class="btn" type="button" id="kon-b1-defter">Sınav Govor Defterine Kaydet</button>
        </div>
      </div>`;
      $('#kon-yeniden', kutu).onclick = () => konusmaModuluCiz(kutu);
      $('#kon-b1-defter', kutu)?.addEventListener('click', () => ekranGoster('ilerleme', { sinavModul: 'govor' }));
    };

    const ciz = () => {
      bitirRec();
      if (!havuz.length) {
        kutu.innerHTML = `<div class="panel studyo-kart">
          <div class="row spread" style="margin-bottom:12px">
            <div class="row">
              <button type="button" class="btn small${mod === 'golgeleme' ? ' primary' : ''}" data-kon-mod="golgeleme">Gölgeleme (Dinle &amp; Tekrar Et)</button>
              <button type="button" class="btn small${mod === 'kur' ? ' primary' : ''}" data-kon-mod="kur">Konuşarak Kur (TR → SR)</button>
              <button type="button" class="btn small${mod === 'akicilik' ? ' primary' : ''}" data-kon-mod="akicilik">Akıcılık 4/3/2 (Kolay)</button>
            </div>
          </div>
          <p class="muted">Aktif ünitelerde bu konuşma modu için uygun cümle bulunamadı; dilersen <b>Akıcılık 4/3/2 (Kolay)</b> ile hemen konuşmaya başlayabilirsin.</p>
        </div>`;
        kutu.querySelectorAll('[data-kon-mod]').forEach(b => {
          b.onclick = () => {
            if (mod === b.dataset.konMod) return;
            mod = b.dataset.konMod;
            if (mod === 'akicilik') {
              akicilikModuluCiz(kutu, yeniMod => {
                mod = yeniMod;
                havuz = konusmaHavuzuSec(aktifKartlar, D.durum, 12, mod);
                gorulenCumleler.clear();
                sira = 0; kalanSn = 300; sayacAcik = false; skorlar = [];
                ciz();
              });
              return;
            }
            havuz = konusmaHavuzuSec(aktifKartlar, D.durum, 12, mod);
            gorulenCumleler.clear();
            sira = 0; kalanSn = 300; skorlar = [];
            ciz();
          };
        });
        return;
      }
      if (sira >= havuz.length) {
        turOzetiCiz('Tamamlandı');
        return;
      }

      const oge = havuz[sira];
      if (mod === 'golgeleme' && !metinGizli) gorulenCumleler.add(sira);
      modelGoruldu = gorulenCumleler.has(sira);
      const sessizBilgi = globalThis.sessizModMu?.()
        ? `<div class="sessiz-serit" style="margin-bottom:12px" role="status"><span class="small">Sessiz mod açık. Gölgeleme ses ve mikrofon gerektirir; sessiz çalışmak için Okuma, Refleks Hız Turu veya B1 Yazma sekmesini kullanabilir ya da Sesli moda geçebilirsin.</span><button type="button" class="btn small primary-soft" id="kon-sesli-ac">Sesli moda geç</button></div>`
        : '';
      kutu.innerHTML = `<div class="panel studyo-kart">
        ${sessizBilgi}
        <div class="row spread" style="margin-bottom:12px">
          <div class="row">
            <button type="button" class="btn small${mod === 'golgeleme' ? ' primary' : ''}" data-kon-mod="golgeleme">Gölgeleme (Dinle &amp; Tekrar Et)</button>
            <button type="button" class="btn small${mod === 'kur' ? ' primary' : ''}" data-kon-mod="kur">Konuşarak Kur (TR → SR)</button>
            <button type="button" class="btn small${mod === 'akicilik' ? ' primary' : ''}" data-kon-mod="akicilik">Akıcılık 4/3/2 (Kolay)</button>
          </div>
          <span class="chip" id="kon-sure" aria-live="off">${sureFmt(kalanSn)} · ${sira + 1}/${havuz.length}</span>
        </div>

        <div class="kon-sahne">
          <div class="row spread" style="margin-bottom:8px">
            <span class="chip">${esc(uniteEtiketi(oge.kart.unite))}</span>
            <div class="row">
              <button type="button" class="btn small${hiz === 0.7 ? ' primary-soft' : ''}" data-kon-hiz="0.7">0.7x</button>
              <button type="button" class="btn small${hiz === 0.85 ? ' primary-soft' : ''}" data-kon-hiz="0.85">0.85x</button>
              <button type="button" class="btn small${hiz === 1.0 ? ' primary-soft' : ''}" data-kon-hiz="1.0">1.0x</button>
              ${mod === 'golgeleme' ? `<button type="button" class="btn small" id="kon-gizle">${metinGizli ? 'Metni Göster' : 'Kör Dinleme'}</button>` : ''}
            </div>
          </div>
          ${mod === 'golgeleme' ? '<div class="kon-adimlar small muted" aria-label="Gölgeleme adımları">1. Dinle → 2. Sessiz tekrar → 3. Sesli söyle &amp; karşılaştır</div>' : ''}
          ${mod === 'golgeleme'
            ? `<div class="soru kon-cumle${metinGizli ? ' gizli' : ''}" lang="sr">${esc(oge.sr)}</div>
               ${oge.tr ? `<p class="small muted" style="margin:0 0 12px">${esc(oge.tr)}</p>` : ''}`
            : `<div class="soru kon-cumle">${esc(oge.tr)}</div>
               <p class="small muted" id="kon-hedef-gizli" style="margin:0 0 12px" hidden lang="sr">Hedef: <b>${esc(oge.sr)}</b></p>`}
          <div class="row" style="margin-top:10px">
            <button type="button" class="btn primary-soft" id="kon-dinle">${SES_SVG} ${mod === 'golgeleme' ? 'Dinle (Model Ses)' : 'Modeli Dinle'}</button>
            ${mikVar ? '<button type="button" class="btn primary mik-btn" id="kon-mik">Mikrofonla Konuş</button>' : ''}
          </div>
          <div class="kon-kayit-satir" aria-label="Kendi ses kaydı karşılaştırması">
            <button type="button" class="btn small" id="kon-kayit" aria-pressed="false"${kayitDestek ? '' : ' disabled'}>Sesini Kaydet</button>
            <button type="button" class="btn small" id="kon-kayit-dinle" disabled>Kendi Kaydını Dinle</button>
            <button type="button" class="btn small" id="kon-yan-yana" disabled>Model → Kendi Kaydım</button>
            <button type="button" class="btn small" id="kon-kayit-sil" disabled>Kaydı Sil</button>
          </div>
          <p class="small muted" id="kon-kayit-durum" role="status" style="margin:6px 0 0">${kayitDestek ? '' : 'Bu tarayıcı ses kaydını (MediaRecorder) desteklemiyor.'}</p>
          ${!mikVar ? '<p class="small muted" style="margin:10px 0 0">Bu tarayıcıda Web Speech mikrofonu bulunmuyor; cümleyi yüksek sesle söyleyip aşağıya yazarak ya da dinleyerek kontrol edebilirsin.</p>' : ''}
          <div class="row" style="margin-top:12px">
            <input class="giris" id="kon-girdi" style="font-size:16px;padding:10px 12px;flex:1" lang="sr" autocomplete="off" spellcheck="false" placeholder="${mikVar ? 'Mikrofondan gelen metin burada görünür (istersen elle de yazabilirsin)…' : 'Yüksek sesle söyleyip buraya yazabilirsin…'}">
            <button type="button" class="btn" id="kon-karsilastir">Karşılaştır</button>
          </div>
          <div id="kon-sonuc" style="margin-top:12px" aria-live="polite"></div>
        </div>

        <div class="row spread" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">
          <button type="button" class="btn small" id="kon-onceki"${sira === 0 ? ' disabled' : ''}>Önceki</button>
          <button type="button" class="btn primary" id="kon-sonraki">${sira + 1 === havuz.length ? 'Turu Bitir' : 'Sonraki Cümle'}</button>
        </div>
      </div>`;

      if (!sayacAcik) {
        sayacAcik = true;
        aktifZamanlayici = setInterval(() => {
          const el = $('#kon-sure', kutu);
          if (!el?.isConnected) { bitirRec(); kayitTemizle(); clearInterval(aktifZamanlayici); aktifZamanlayici = null; return; }
          kalanSn = Math.max(0, kalanSn - 1);
          el.textContent = `${sureFmt(kalanSn)} · ${sira + 1}/${havuz.length}`;
          if (kalanSn === 0) {
            toast('5 dakikalık konuşma turu süresi doldu!');
            turOzetiCiz('Süresi Doldu');
          }
        }, 1000);
      }

      kutu.querySelectorAll('[data-kon-mod]').forEach(b => {
        b.onclick = () => {
          if (mod === b.dataset.konMod) return;
          bitirRec();
          kayitTemizle();
          if (aktifZamanlayici) { clearInterval(aktifZamanlayici); aktifZamanlayici = null; sayacAcik = false; }
          mod = b.dataset.konMod;
          if (mod === 'akicilik') {
            akicilikModuluCiz(kutu, yeniMod => {
              mod = yeniMod;
              havuz = konusmaHavuzuSec(aktifKartlar, D.durum, 12, mod);
              gorulenCumleler.clear();
              sira = 0; kalanSn = 300; sayacAcik = false; skorlar = [];
              ciz();
            });
            return;
          }
          havuz = konusmaHavuzuSec(aktifKartlar, D.durum, 12, mod);
          gorulenCumleler.clear();
          sira = 0; kalanSn = 300; skorlar = [];
          ciz();
        };
      });
      kutu.querySelectorAll('[data-kon-hiz]').forEach(b => {
        b.onclick = () => { hiz = parseFloat(b.dataset.konHiz); ciz(); };
      });
      $('#kon-sesli-ac', kutu)?.addEventListener('click', () => globalThis.sessizModAyarla?.(false));
      $('#kon-gizle', kutu)?.addEventListener('click', () => {
        metinGizli = !metinGizli;
        if (mod === 'golgeleme' && !metinGizli) {
          gorulenCumleler.add(sira);
          modelGoruldu = true;
        }
        ciz();
      });
      $('#kon-dinle', kutu).onclick = () => {
        if (mod === 'kur') {
          gorulenCumleler.add(sira);
          modelGoruldu = true;
        }
        seslendir(oge.sr, hiz);
      };
      $('#kon-kayit', kutu)?.addEventListener('click', () => {
        if (kayitYon.kaydediyorMu()) kayitYon.durdur();
        else void kayitYon.baslat();
      });
      $('#kon-kayit-dinle', kutu)?.addEventListener('click', () => kayitYon.kendiCal());
      $('#kon-yan-yana', kutu)?.addEventListener('click', () => {
        kayitYon.yanYanaCal(bittiCb => seslendir(oge.sr, hiz, { onBitti: bittiCb }));
      });
      $('#kon-kayit-sil', kutu)?.addEventListener('click', () => kayitYon.sil());
      kayitDurumGuncelle();

      const sonucCiz = (metin, { sesTanima = false } = {}) => {
        const res = konusmaKarsilastir(metin, oge.sr);
        const ilkDeneme = typeof skorlar[sira] !== 'number';
        skorlar[sira] = res.yuzde;
        if (ilkDeneme) {
          const olay = konusmaOlayiSiniflandir({ mod, yuzde: res.yuzde, sesTanima, modelGoruldu });
          globalThis.beceriMotoru?.beceriOlayiKaydet?.(olay);
        }
        gorulenCumleler.add(sira);
        modelGoruldu = true;
        const sinif = res.yuzde >= 85 ? 'ok' : res.yuzde >= 55 ? 'mid' : 'bad';
        const gizliEl = $('#kon-hedef-gizli', kutu);
        if (gizliEl) gizliEl.hidden = false;
        $('#kon-sonuc', kutu).innerHTML = `<div class="sonuc ${sinif}">
          <div class="row spread"><div class="baslik">Konuşma Eşleşmesi: %${res.yuzde}</div><span class="small muted">${res.tamEslesme ? 'Mükemmel akıcılık!' : 'Yeşil: doğru · Kırmızı: eksik · Çizili: fazla'}</span></div>
          <div class="kon-diff" lang="sr">${res.parcalar.map(p => `<span class="kon-parca kon-${p.durum}">${esc(p.metin)}</span>`).join(' ')}</div>
          <div class="small muted" style="margin-top:6px" lang="sr">Hedef: <b>${esc(oge.sr)}</b></div>
        </div>`;
      };

      $('#kon-karsilastir', kutu).onclick = () => {
        const val = $('#kon-girdi', kutu).value.trim();
        if (!val) return toast('Önce konuş ya da metin gir.');
        sonucCiz(val, { sesTanima: false });
      };
      $('#kon-girdi', kutu).addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.repeat) {
          e.preventDefault();
          const val = e.target.value.trim();
          if (val) sonucCiz(val, { sesTanima: false });
        }
      });

      const mikBtn = $('#kon-mik', kutu);
      if (mikBtn) {
        mikBtn.onclick = () => {
          if (aktifRec) { bitirRec(); mikBtn.classList.remove('dinliyor'); mikBtn.textContent = 'Mikrofonla Konuş'; return; }
          const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
          if (!SR) return;
          const rec = new SR();
          aktifRec = rec;
          rec.lang = 'sr-RS';
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          mikBtn.classList.add('dinliyor');
          mikBtn.textContent = 'Dinleniyor… (Durdur)';
          const bitir = () => {
            if (aktifRec !== rec) return;
            aktifRec = null;
            mikBtn.classList.remove('dinliyor');
            mikBtn.textContent = 'Mikrofonla Konuş';
          };
          rec.onresult = ev => {
            if (aktifRec !== rec) return;
            const yazi = latinYapCevir(ev?.results?.[0]?.[0]?.transcript || '');
            if (yazi) {
              const gEl = $('#kon-girdi', kutu);
              if (gEl) gEl.value = yazi;
              sonucCiz(yazi, { sesTanima: true });
            }
          };
          rec.onerror = ev => {
            if (aktifRec !== rec) return;
            bitir();
            if (ev?.error && ev.error !== 'aborted') toast('Mikrofon hatası: ' + ev.error);
          };
          rec.onend = bitir;
          try { rec.start(); } catch { bitir(); toast('Mikrofon başlatılamadı.'); }
        };
      }

      $('#kon-onceki', kutu).onclick = () => { if (sira > 0) { kayitTemizle(); sira--; ciz(); } };
      $('#kon-sonraki', kutu).onclick = () => { kayitTemizle(); sira++; ciz(); };
    };

    ciz();
  }

  function akicilikOlayiOlustur(sonuclar) {
    const liste = Array.isArray(sonuclar) ? sonuclar : [];
    const sonSecilen = [...liste].reverse().find(r => r && typeof r.his === 'string' && r.his.trim())?.his?.trim() || '';
    if (!sonSecilen) return null;
    return {
      beceri: 'konusma_oz',
      ok: sonSecilen === 'Tıkandım' ? 'yanlis' : 'dogru',
      y: 'oz',
      kaynak: 'studyo_akicilik',
    };
  }

  function akicilikModuluCiz(kutu, modaDonFn) {
    const mikVar = Boolean(globalThis.calismaYardim?.sesleYazmaDestegi?.());
    let seviye = 'A1';
    let sureMod = 'kolay';
    let konuIdx = 0;
    let asama = 'hazirlik';
    let turNo = 1;
    let manuelTam = false;
    let ornekAcik = false;
    let kalanSn = AKICILIK_SURELER[sureMod].turlar[0];
    let baslangicSn = kalanSn;
    let turMetin = '';
    let sonuclar = [];
    let aktifRec = null;
    let kayitDurumMetni = '';
    const kayitDestek = sesKayitDestegi();
    const kayitDurumGuncelle = () => {
      const btn = $('#aki-kayit', kutu);
      const dinleBtn = $('#aki-kayit-dinle', kutu);
      const silBtn = $('#aki-kayit-sil', kutu);
      const durumEl = $('#aki-kayit-durum', kutu);
      const kay = kayitYon.kaydediyorMu();
      const varMi = kayitYon.kayitliMi();
      if (btn) {
        btn.setAttribute('aria-pressed', kay ? 'true' : 'false');
        btn.textContent = kay ? 'Kaydı Durdur' : 'Sesini Kaydet';
      }
      if (dinleBtn) dinleBtn.disabled = !varMi || kay;
      if (silBtn) silBtn.disabled = !varMi || kay;
      if (durumEl) durumEl.textContent = kayitDurumMetni;
    };
    const kayitYon = sesKayitYoneticiOlustur({
      onDurum: msg => { kayitDurumMetni = msg; kayitDurumGuncelle(); },
      onDegisti: () => kayitDurumGuncelle(),
    });
    const kayitTemizle = () => {
      kayitYon.temizle();
      kayitDurumMetni = '';
    };

    const bitirRec = () => {
      if (aktifRec) {
        const rec = aktifRec;
        aktifRec = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try { if (typeof rec.abort === 'function') rec.abort(); else rec.stop(); } catch {}
      }
    };
    const sayacDurdur = () => {
      if (aktifZamanlayici) { clearInterval(aktifZamanlayici); aktifZamanlayici = null; }
    };
    sesDurdurucu = () => { bitirRec(); kayitTemizle(); };

    const filtreliKonular = () => seviye === 'tumu'
      ? AKICILIK_KONULARI
      : AKICILIK_KONULARI.filter(k => k.seviye === seviye);

    const aktifKonu = () => {
      const liste = filtreliKonular();
      if (!liste.length) return AKICILIK_KONULARI[0];
      if (konuIdx >= liste.length) konuIdx = 0;
      return liste[konuIdx];
    };

    const ustBarHtml = () => `<div class="row spread" style="margin-bottom:12px">
      <div class="row">
        <button type="button" class="btn small" data-aki-ust="golgeleme">Gölgeleme (Dinle &amp; Tekrar Et)</button>
        <button type="button" class="btn small" data-aki-ust="kur">Konuşarak Kur (TR → SR)</button>
        <button type="button" class="btn small primary" data-aki-ust="akicilik">Akıcılık 4/3/2 (Kolay)</button>
      </div>
      <span class="chip">${AKICILIK_SURELER[sureMod].turlar.join(' → ')} sn</span>
    </div>`;

    const yardimBlokHtml = (konu, yardim) => {
      const bloklar = [];
      if (yardim.plan) {
        bloklar.push(`<div class="aki-kutu">
          <div class="aki-kutu-baslik">1. Ne söyleyeceksin? (Mini Plan)</div>
          <ol class="aki-plan">${konu.plan.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
        </div>`);
      }
      if (yardim.baslaticilar) {
        bloklar.push(`<div class="aki-kutu">
          <div class="aki-kutu-baslik">2. Hazır Cümle Başlatıcıları <span class="small muted">(dinlemek için dokun)</span></div>
          <div class="aki-baslaticilar">${konu.baslaticilar.map(b => `<button type="button" class="aki-kalip-btn" data-aki-ses="${esc(b.sr.replace(/…/g, ''))}"><b lang="sr">${esc(b.sr)}</b><span class="small muted">${esc(b.tr)}</span></button>`).join('')}</div>
        </div>`);
      }
      if (yardim.kelimeler) {
        bloklar.push(`<div class="aki-kutu">
          <div class="aki-kutu-baslik">3. İşine Yarayacak Kelimeler <span class="small muted">(dinlemek için dokun)</span></div>
          <div class="aki-kelimeler">${konu.kelimeler.map(w => `<button type="button" class="aki-kel-btn" data-aki-ses="${esc(w.sr)}"><b lang="sr">${esc(w.sr)}</b> <span>${esc(w.tr)}</span></button>`).join('')}</div>
        </div>`);
      }
      if (yardim.ornek && (asama !== 'hazirlik' || ornekAcik)) {
        bloklar.push(`<div class="aki-kutu aki-ornek">
          <div class="row spread"><span class="aki-kutu-baslik" style="margin:0">Örnek Kısa Konuşma</span><button type="button" class="btn small" id="aki-ornek-dinle">${SES_SVG} Örneği Dinle</button></div>
          <p lang="sr" style="margin:8px 0 4px;line-height:1.55">${esc(konu.ornek.sr)}</p>
          <p class="small muted" style="margin:0">${esc(konu.ornek.tr)}</p>
        </div>`);
      }
      return `<div class="aki-yardim-izgara">${bloklar.join('')}</div>`;
    };

    const ortakBagla = konu => {
      kutu.querySelectorAll('[data-aki-ust]').forEach(b => {
        b.onclick = () => {
          const m = b.dataset.akiUst;
          if (m === 'akicilik') return;
          bitirRec();
          kayitTemizle();
          sayacDurdur();
          modaDonFn(m);
        };
      });
      kutu.querySelectorAll('[data-aki-ses]').forEach(b => {
        b.onclick = () => seslendir(b.dataset.akiSes);
      });
      $('#aki-ornek-dinle', kutu)?.addEventListener('click', () => seslendir(konu.ornek.sr, 0.92));
    };

    const turuBitirVeAra = () => {
      bitirRec();
      kayitTemizle();
      sayacDurdur();
      const inputEl = $('#aki-girdi', kutu);
      if (inputEl) turMetin = inputEl.value.trim();
      const gecenSn = Math.max(1, baslangicSn - kalanSn);
      const { kelimeSayisi, kelimeDk } = akicilikHizHesapla(turMetin, gecenSn);
      sonuclar[turNo - 1] = { turNo, sureSn: baslangicSn, gecenSn, metin: turMetin, kelimeSayisi, kelimeDk, his: '' };
      asama = 'ara';
      ciz();
    };

    const ciz = () => {
      bitirRec();
      sayacDurdur();
      const konular = filtreliKonular();
      const konu = aktifKonu();
      const turlar = AKICILIK_SURELER[sureMod].turlar;

      if (asama === 'hazirlik') {
        const yardim = akicilikYardimSeviyesi(0, true);
        kutu.innerHTML = `<div class="panel studyo-kart">
          ${ustBarHtml()}
          <div class="aki-filtre-satir">
            <div class="row">
              ${['A1', 'A2', 'B1', 'tumu'].map(s => `<button type="button" class="btn small${seviye === s ? ' primary-soft' : ''}" data-aki-sev="${s}">${s === 'tumu' ? 'Tümü' : (s === 'A1' ? 'A1 (Çok Kolay)' : s)}</button>`).join('')}
            </div>
            <div class="row">
              <select id="aki-sure-sec" aria-label="Süre temposu">
                ${Object.entries(AKICILIK_SURELER).map(([k, v]) => `<option value="${k}"${sureMod === k ? ' selected' : ''}>${esc(v.ad)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="aki-konu-secici">
            ${konular.map((k, i) => `<button type="button" class="aki-konu-hap${i === konuIdx ? ' on' : ''}" data-aki-konu="${i}"><span class="chip">${esc(k.seviye)}</span> <b>${esc(k.baslik)}</b></button>`).join('')}
          </div>

          <div class="kon-sahne" style="margin-top:12px">
            <div class="row spread" style="margin-bottom:6px">
              <span class="chip kademe-temel">${esc(konu.seviye)} · ${esc(yardim.etiket)}</span>
              <div class="row">
                <button type="button" class="btn small" id="aki-model-dinle">${SES_SVG} Modeli Dinle</button>
                <button type="button" class="btn small" id="aki-ornek-ac">${ornekAcik ? 'Örnek Metni Gizle' : 'Örnek Metni Göster'}</button>
              </div>
            </div>
            <h2 style="margin:6px 0 4px">${esc(konu.baslik)}</h2>
            <p class="small muted" style="margin:0 0 12px">${esc(konu.soruTr)}</p>
            ${yardimBlokHtml(konu, yardim)}
          </div>

          <div class="row spread" style="margin-top:14px">
            <span class="small muted">Aynı konuyu 3 kısa turda söyleyeceksin: yardım azalır, akıcılık hızlanır.</span>
            <button type="button" class="btn primary" id="aki-basla">1. Tura Başla (${turlar[0]} sn · Tam Yardım)</button>
          </div>
        </div>`;

        ortakBagla(konu);
        kutu.querySelectorAll('[data-aki-sev]').forEach(b => {
          b.onclick = () => { seviye = b.dataset.akiSev; konuIdx = 0; ciz(); };
        });
        kutu.querySelectorAll('[data-aki-konu]').forEach(b => {
          b.onclick = () => { konuIdx = Number(b.dataset.akiKonu) || 0; ciz(); };
        });
        $('#aki-sure-sec', kutu).onchange = e => { sureMod = e.target.value; ciz(); };
        $('#aki-model-dinle', kutu).onclick = () => seslendir(konu.ornek.sr, 0.92);
        $('#aki-ornek-ac', kutu).onclick = () => { ornekAcik = !ornekAcik; ciz(); };
        $('#aki-basla', kutu).onclick = () => {
          turNo = 1; manuelTam = false; sonuclar = [];
          baslangicSn = turlar[0]; kalanSn = baslangicSn; turMetin = ''; asama = 'tur';
          ciz();
        };
        return;
      }

      if (asama === 'tur') {
        const yardim = akicilikYardimSeviyesi(turNo, manuelTam);
        const oran = Math.max(0, Math.min(100, (kalanSn / baslangicSn) * 100));
        kutu.innerHTML = `<div class="panel studyo-kart">
          ${ustBarHtml()}
          <div class="row spread" style="margin-bottom:8px">
            <span class="chip kademe-${turNo === 1 ? 'temel' : turNo === 2 ? 'orta' : 'olgun'}">${esc(yardim.etiket)} · Tur ${turNo}/3</span>
            <div class="row">
              <button type="button" class="btn small" id="aki-yardim-degis">${manuelTam ? 'Yardımı Azalt' : 'Yardımı Göster'}</button>
              <span class="aki-sure-rozet" id="aki-sayac">${sureFmt(kalanSn)}</span>
            </div>
          </div>
          <div class="prog" style="margin-bottom:12px"><i id="aki-prog-ic" style="width:${oran}%;background:var(--acc)"></i></div>
          <div class="kon-sahne">
            <h2 style="margin:0 0 4px">${esc(konu.baslik)}</h2>
            <p class="small muted" style="margin:0 0 10px">${esc(konu.soruTr)}</p>
            ${yardimBlokHtml(konu, yardim)}
            <div class="row" style="margin-top:12px">
              ${mikVar ? '<button type="button" class="btn primary mik-btn" id="aki-mik">Mikrofonla Konuş (Canlı)</button>' : ''}
              <button type="button" class="btn primary-soft" id="aki-tur-bitir">${turNo < 3 ? 'Bu Turu Bitir' : '3. Turu Bitir'}</button>
            </div>
            <div class="kon-kayit-satir" style="margin-top:8px" aria-label="İsteğe bağlı ses kaydı">
              <button type="button" class="btn small" id="aki-kayit" aria-pressed="false"${kayitDestek ? '' : ' disabled'}>Sesini Kaydet</button>
              <button type="button" class="btn small" id="aki-kayit-dinle" disabled>Kaydı Dinle</button>
              <button type="button" class="btn small" id="aki-kayit-sil" disabled>Kaydı Sil</button>
            </div>
            <p class="small muted" id="aki-kayit-durum" role="status" style="margin:4px 0 0"></p>
            <textarea class="giris" id="aki-girdi" rows="2" style="margin-top:10px;font-size:15px" lang="sr" placeholder="${mikVar ? 'Mikrofon açıkken söylediklerin buraya yazılır (istersen mikrofonsuz yüksek sesle konuşup direkt Turu Bitir diyebilirsin)…' : 'Yüksek sesle Sırpça anlat — istersen aklında kalanları buraya da not alabilirsin…'}">${esc(turMetin)}</textarea>
          </div>
          <div class="row spread" style="margin-top:12px">
            <button type="button" class="btn small" id="aki-hazirlik-don">Konuya Dön</button>
            <span class="small muted">Duraksarsan Türkçe kelime karıştırma — basit tut, akmaya devam et.</span>
          </div>
        </div>`;

        ortakBagla(konu);
        $('#aki-kayit', kutu)?.addEventListener('click', () => {
          if (kayitYon.kaydediyorMu()) kayitYon.durdur();
          else void kayitYon.baslat();
        });
        $('#aki-kayit-dinle', kutu)?.addEventListener('click', () => kayitYon.kendiCal());
        $('#aki-kayit-sil', kutu)?.addEventListener('click', () => kayitYon.sil());
        kayitDurumGuncelle();
        aktifZamanlayici = setInterval(() => {
          const sEl = $('#aki-sayac', kutu);
          if (!sEl?.isConnected) { bitirRec(); kayitTemizle(); sayacDurdur(); return; }
          kalanSn = Math.max(0, kalanSn - 1);
          sEl.textContent = sureFmt(kalanSn);
          const pEl = $('#aki-prog-ic', kutu);
          if (pEl) pEl.style.width = `${Math.max(0, Math.min(100, (kalanSn / baslangicSn) * 100))}%`;
          if (kalanSn === 0) {
            toast(`${turNo}. tur süresi doldu!`);
            turuBitirVeAra();
          }
        }, 1000);

        $('#aki-yardim-degis', kutu).onclick = () => {
          turMetin = $('#aki-girdi', kutu)?.value || '';
          manuelTam = !manuelTam;
          ciz();
        };
        $('#aki-tur-bitir', kutu).onclick = turuBitirVeAra;
        $('#aki-hazirlik-don', kutu).onclick = () => { kayitTemizle(); asama = 'hazirlik'; ciz(); };

        const mikBtn = $('#aki-mik', kutu);
        if (mikBtn) {
          let kesinMetin = turMetin ? turMetin + ' ' : '';
          mikBtn.onclick = () => {
            if (aktifRec) { bitirRec(); mikBtn.classList.remove('dinliyor'); mikBtn.textContent = 'Mikrofonla Konuş (Canlı)'; return; }
            const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SR) return;
            const rec = new SR();
            aktifRec = rec;
            rec.lang = 'sr-RS';
            rec.continuous = true;
            rec.interimResults = true;
            mikBtn.classList.add('dinliyor');
            mikBtn.textContent = 'Dinleniyor… (Durdur)';
            const bitir = () => {
              if (aktifRec !== rec) return;
              aktifRec = null;
              mikBtn.classList.remove('dinliyor');
              mikBtn.textContent = 'Mikrofonla Konuş (Canlı)';
            };
            rec.onresult = ev => {
              if (aktifRec !== rec) return;
              let ara = '';
              for (let i = ev.resultIndex; i < ev.results.length; i++) {
                const parca = latinYapCevir(ev.results[i][0]?.transcript || '');
                if (ev.results[i].isFinal) kesinMetin += parca + ' ';
                else ara += parca;
              }
              const birlesik = (kesinMetin + ara).trim();
              turMetin = birlesik;
              const gEl = $('#aki-girdi', kutu);
              if (gEl) gEl.value = birlesik;
            };
            rec.onerror = ev => {
              if (aktifRec !== rec) return;
              bitir();
              if (ev?.error && ev.error !== 'aborted') toast('Mikrofon hatası: ' + ev.error);
            };
            rec.onend = bitir;
            try { rec.start(); } catch { bitir(); toast('Mikrofon başlatılamadı.'); }
          };
        }
        return;
      }

      if (asama === 'ara') {
        const son = sonuclar[turNo - 1] || { gecenSn: baslangicSn, kelimeSayisi: 0, kelimeDk: 0, metin: '' };
        const sonrakiSn = turlar[turNo] || null;
        kutu.innerHTML = `<div class="panel studyo-kart">
          ${ustBarHtml()}
          <h2 style="margin:0 0 6px">${turNo}. Tur Tamamlandı!</h2>
          <p class="small muted" style="margin:0 0 12px">Süre: <b>${son.gecenSn} sn</b>${son.kelimeSayisi ? ` · <b>${son.kelimeSayisi} kelime</b> (~<b>${son.kelimeDk}</b> kelime/dk)` : ''}</p>
          ${son.metin ? `<p class="small" lang="sr" style="background:var(--panel-2);padding:10px 12px;border-radius:var(--radius-sm);border:1px solid var(--line)">${esc(son.metin)}</p>` : ''}
          <p class="small" style="margin:12px 0 8px"><b>Bu tur kendini nasıl hissettin?</b></p>
          <div class="row" style="margin-bottom:14px">
            ${[['tikandim', 'Tıkandım'], ['orta', 'Biraz duraksadım'], ['akici', 'Akıcıydı']].map(([, ad]) => `<button type="button" class="btn small${son.his === ad ? ' primary-soft' : ''}" data-aki-his="${esc(ad)}">${ad}</button>`).join('')}
          </div>
          <div class="row spread">
            <button type="button" class="btn small" id="aki-model-ara">${SES_SVG} Modeli Tekrar Dinle</button>
            ${turNo < 3
              ? `<button type="button" class="btn primary" id="aki-sonraki-tur">${turNo + 1}. Tura Geç (${sonrakiSn} sn — biraz daha hızlı)</button>`
              : `<button type="button" class="btn primary" id="aki-ozet-gor">3 Turun Özetini Gör</button>`}
          </div>
        </div>`;

        ortakBagla(konu);
        $('#aki-model-ara', kutu).onclick = () => seslendir(konu.ornek.sr, 0.92);
        kutu.querySelectorAll('[data-aki-his]').forEach(b => {
          b.onclick = () => { son.his = b.dataset.akiHis; ciz(); };
        });
        $('#aki-sonraki-tur', kutu)?.addEventListener('click', () => {
          kayitTemizle();
          turNo++; manuelTam = false; baslangicSn = turlar[turNo - 1]; kalanSn = baslangicSn; turMetin = ''; asama = 'tur';
          ciz();
        });
        $('#aki-ozet-gor', kutu)?.addEventListener('click', () => {
          kayitTemizle();
          const olay = akicilikOlayiOlustur(sonuclar);
          if (olay) globalThis.beceriMotoru?.beceriOlayiKaydet?.(olay);
          asama = 'ozet'; ciz();
        });
        return;
      }

      const birlesikMetin = sonuclar.map(r => r?.metin).filter(Boolean).join('\n\n');
      kutu.innerHTML = `<div class="panel bitti">
        ${ustBarHtml()}
        <h2>4/3/2 Akıcılık Özeti · ${esc(konu.baslik)}</h2>
        <div class="sp-tablo-kapsam" style="margin:12px 0">
          <table class="sp-tablo">
            <thead><tr><th>Tur</th><th>Hedef / Geçen</th><th>Kelime</th><th>Hız</th><th>His</th></tr></thead>
            <tbody>${sonuclar.map(r => `<tr>
              <td><b>${r.turNo}. Tur</b></td>
              <td>${r.sureSn} sn / ${r.gecenSn} sn</td>
              <td>${r.kelimeSayisi || '—'}</td>
              <td>${r.kelimeDk ? r.kelimeDk + ' kel/dk' : '—'}</td>
              <td>${esc(r.his || '—')}</td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
        <div class="row" style="justify-content:center;margin-top:12px">
          ${birlesikMetin ? '<button type="button" class="btn" id="aki-kopyala">Transkripti Kopyala</button>' : ''}
          <button type="button" class="btn" id="aki-tekrar">Aynı Konuyu Tekrarla</button>
          <button type="button" class="btn primary" id="aki-sonraki-konu">Sonraki Konu</button>
        </div>
      </div>`;

      ortakBagla(konu);
      $('#aki-kopyala', kutu)?.addEventListener('click', async () => {
        try { await navigator.clipboard?.writeText?.(birlesikMetin); toast('Konuşma transkripti panoya kopyalandı'); }
        catch { toast('Panoya kopyalanamadı'); }
      });
      $('#aki-tekrar', kutu).onclick = () => { asama = 'hazirlik'; ciz(); };
      $('#aki-sonraki-konu', kutu).onclick = () => { konuIdx = (konuIdx + 1) % konular.length; asama = 'hazirlik'; ciz(); };
    };

    ciz();
  }

  function okumaOlayiSiniflandir({ metinGizli, metinGoruldu, sesCalindi, dogru }) {
    const ok = dogru >= 2 ? 'dogru' : 'yanlis';
    if (metinGizli && !metinGoruldu && sesCalindi) {
      return { beceri: 'dinleme', ok, y: 'yok', kaynak: 'studyo_dinleme' };
    }
    if (metinGoruldu) {
      return { beceri: 'tanima', ok, y: 'yok', kaynak: 'studyo_okuma' };
    }
    return null;
  }

  function okumaModuluCiz(kutu, baslangicParcaId = null) {
    const lib = globalThis.okumaKutuphanesi;
    if (!lib) { kutu.innerHTML = '<div class="panel"><p class="muted">Okuma kütüphanesi yüklenemedi.</p></div>'; return; }
    const liste = lib.parcalar();
    const varsayilanSev = globalThis.ilerlemeEkran?.yardimci?.siradakiUnite?.()?.sv || 'A1';
    let secili = baslangicParcaId
      ? (liste.find(p => p.id === baslangicParcaId) || liste[0])
      : (liste.find(p => p.seviye === varsayilanSev) || liste[0]);
    let sevFiltre = baslangicParcaId ? (secili?.seviye || 'tumu') : varsayilanSev;
    let hiz = 1.0, metinGizli = false, oynuyor = false, duraklatildi = false, aktifCumleIdx = 0, oynatmaJetonu = 0;
    let beklemeTimer = null, bekciTimer = null;
    let cevaplar = {}, kontrolEdildi = false;
    let metinGoruldu = !metinGizli;
    let sesCalindi = false;
    const gorulenParcalar = new Set(!metinGizli && secili?.id ? [secili.id] : []);
    const denemeSifirla = () => {
      cevaplar = {};
      kontrolEdildi = false;
      if (!metinGizli && secili?.id) gorulenParcalar.add(secili.id);
      metinGoruldu = !metinGizli || Boolean(secili?.id && gorulenParcalar.has(secili.id));
      sesCalindi = false;
    };

    const zamanTemizle = () => {
      if (beklemeTimer) { clearTimeout(beklemeTimer); beklemeTimer = null; }
      if (bekciTimer) { clearTimeout(bekciTimer); bekciTimer = null; }
    };

    const sayacGuncelle = () => {
      const syEl = $('#ok-cumle-sayac', kutu);
      if (syEl) syEl.textContent = `Cümle ${Math.min(aktifCumleIdx + 1, secili.cumleler.length)} / ${secili.cumleler.length}`;
      const drEl = $('#ok-duraklat', kutu);
      if (drEl) {
        drEl.disabled = !oynuyor && !duraklatildi;
        drEl.textContent = duraklatildi ? 'Devam Et' : 'Duraklat';
      }
      const oncEl = $('#ok-onceki', kutu);
      if (oncEl) oncEl.disabled = aktifCumleIdx <= 0;
    };

    const durdur = (indeksiSifirla = true) => {
      oynatmaJetonu++;
      oynuyor = false;
      duraklatildi = false;
      if (indeksiSifirla) aktifCumleIdx = 0;
      zamanTemizle();
      try { globalThis.sesMotoru?.durdur?.(); } catch {}
      try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch {}
      kutu.querySelectorAll('.ok-cumle.aktif').forEach(el => el.classList.remove('aktif'));
      const btn = $('#ok-oynat', kutu);
      if (btn) btn.innerHTML = `${SES_SVG} Sesli Dinle`;
      sayacGuncelle();
    };
    sesDurdurucu = () => durdur(false);

    const cumleCal = (idx, jeton) => {
      zamanTemizle();
      if (jeton !== oynatmaJetonu || idx >= secili.cumleler.length) {
        if (jeton === oynatmaJetonu) durdur(true);
        return;
      }
      aktifCumleIdx = Math.max(0, idx);
      sayacGuncelle();
      kutu.querySelectorAll('.ok-cumle').forEach((el, i) => el.classList.toggle('aktif', i === aktifCumleIdx));
      const metin = secili.cumleler[aktifCumleIdx];
      let ilerledi = false;
      let sesBasarisiz = false;
      const sonrakiyeGec = durum => {
        if (ilerledi || jeton !== oynatmaJetonu) return;
        ilerledi = true;
        zamanTemizle();
        if (durum && durum.ok === false && ['yok', 'sessiz', 'hata', 'bos'].includes(durum.kaynak)) {
          sesBasarisiz = true;
          durdur(false);
          return;
        }
        sesCalindi = true;
        beklemeTimer = setTimeout(() => {
          beklemeTimer = null;
          cumleCal(aktifCumleIdx + 1, jeton);
        }, 320);
      };
      const kelimeSayisi = metin.split(/\s+/).length;
      const emniyetMs = Math.max(9000, Math.round((kelimeSayisi * 950) / hiz) + 5000);
      bekciTimer = setTimeout(() => {
        bekciTimer = null;
        sonrakiyeGec({ ok: true, kaynak: 'zaman' });
      }, emniyetMs);
      try {
        seslendir(metin, hiz, { onBitti: sonrakiyeGec });
        if (!sesBasarisiz && !globalThis.sessizModMu?.()) sesCalindi = true;
      } catch {
        sonrakiyeGec({ ok: false, kaynak: 'hata' });
      }
    };

    const ciz = (indeksiKoru = false) => {
      if (!metinGizli && secili?.id) {
        gorulenParcalar.add(secili.id);
        metinGoruldu = true;
      }
      const korunanIdx = indeksiKoru ? aktifCumleIdx : 0;
      durdur(!indeksiKoru);
      aktifCumleIdx = Math.min(korunanIdx, Math.max(0, secili.cumleler.length - 1));
      const skorlar = lib.skorlariOku();
      const gorunenListe = sevFiltre === 'tumu' ? liste : liste.filter(p => p.seviye === sevFiltre);
      const toplamKelime = secili.cumleler.join(' ').split(/\s+/).length;
      kutu.innerHTML = `<div class="ok-duzen">
        <aside class="panel ok-liste-panel" aria-label="Okuma parçaları">
          <h2 style="margin-bottom:8px">Metinler (${gorunenListe.length})</h2>
          <div class="unite-sekmeler" style="margin-bottom:10px">
            ${[['tumu', 'Tümü'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1']].map(([k, ad]) => `<button type="button" data-ok-sev="${k}" class="${sevFiltre === k ? 'on' : ''}">${ad}</button>`).join('')}
          </div>
          <div class="ok-parca-liste">
            ${gorunenListe.map(p => {
              const sk = skorlar[p.id];
              return `<button type="button" class="ok-parca-btn${p.id === secili.id ? ' on' : ''}" data-ok-id="${esc(p.id)}">
                <span class="row spread" style="width:100%"><span class="sev-rozet sev-${esc(p.seviye)}">${esc(p.seviye)} · Ü${p.uniteAralik[0]}–${p.uniteAralik[1]}</span>${sk ? `<span class="small" style="color:var(--ok);font-weight:600">${sk.enIyi}/${sk.toplam} ✓</span>` : ''}</span>
                <span class="ok-parca-ad">${esc(p.baslik)}</span>
                <span class="small muted">${esc(p.altBaslik)}</span>
              </button>`;
            }).join('')}
          </div>
        </aside>
        <section class="panel ok-okuyucu">
          <div class="row spread" style="margin-bottom:8px">
            <div class="row">
              <span class="sev-rozet sev-${esc(secili.seviye)}">${esc(secili.seviye)}</span>
              <span class="chip">${esc(secili.tur)}</span>
              <span class="chip">${toplamKelime} kelime</span>
            </div>
            <div class="row">
              <button type="button" class="btn small${hiz === 0.85 ? ' primary-soft' : ''}" data-ok-hiz="0.85">0.85x</button>
              <button type="button" class="btn small${hiz === 1.0 ? ' primary-soft' : ''}" data-ok-hiz="1.0">1.0x</button>
              <button type="button" class="btn small${hiz === 1.15 ? ' primary-soft' : ''}" data-ok-hiz="1.15">1.15x</button>
            </div>
          </div>
          <h2 class="ok-baslik" lang="sr">${esc(secili.baslik)}</h2>
          <div class="row" style="margin-bottom:10px;flex-wrap:wrap">
            <button type="button" class="btn primary" id="ok-oynat">${SES_SVG} Sesli Dinle</button>
            <button type="button" class="btn small" id="ok-onceki"${aktifCumleIdx <= 0 ? ' disabled' : ''}>Önceki cümle</button>
            <button type="button" class="btn small" id="ok-duraklat" disabled>Duraklat</button>
            <button type="button" class="btn" id="ok-gizle">${metinGizli ? 'Metni Göster (Čitanje)' : 'Metni Gizle (Slušanje Modu)'}</button>
            <span class="chip" id="ok-cumle-sayac">Cümle ${aktifCumleIdx + 1} / ${secili.cumleler.length}</span>
          </div>
          <div class="ok-metin${metinGizli ? ' gizli' : ''}" lang="sr">
            ${secili.cumleler.map((c, i) => `<span class="ok-cumle${i === aktifCumleIdx && indeksiKoru ? ' aktif' : ''}" data-c-idx="${i}">${esc(c)}</span> `).join('')}
          </div>
          ${secili.kelimeler?.length && !metinGizli ? `<div class="ok-kelimeler">
            <span class="small muted" style="font-weight:600">Anahtar Kelimeler:</span>
            ${secili.kelimeler.map(k => `<span class="ok-kel-hap"><b lang="sr">${esc(k.sr)}</b> <span class="muted">— ${esc(k.tr)}</span></span>`).join('')}
          </div>` : ''}
          <hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
          <h3>Anlama soruları</h3>
          <div class="ok-sorular">
            ${secili.sorular.map((s, qi) => {
              const secim = cevaplar[qi];
              const sira = s.tip === 'rf'
                ? s.secenekler.map((_, i) => i)
                : secenekKaristir(s.secenekler.length, `${secili.id}:${qi}`);
              return `<div class="ok-soru-kart">
                <div class="row spread" style="margin-bottom:6px"><span class="chip">${esc(s.etiket)}</span><span class="small muted">Soru ${qi + 1}/3</span></div>
                <p class="ok-soru-metin" lang="sr"><b>${esc(s.soru)}</b></p>
                <div class="ok-secenekler">
                  ${sira.map(origIdx => {
                    const opt = s.secenekler[origIdx];
                    let cls = 'ok-sec-btn';
                    if (secim === origIdx) cls += ' secili';
                    if (kontrolEdildi) {
                      if (origIdx === s.dogru) cls += ' dogru';
                      else if (secim === origIdx && origIdx !== s.dogru) cls += ' yanlis';
                    }
                    return `<button type="button" class="${cls}" data-q="${qi}" data-o="${origIdx}"${kontrolEdildi ? ' disabled' : ''} lang="sr">${esc(opt)}</button>`;
                  }).join('')}
                </div>
                ${kontrolEdildi ? `<p class="small" style="margin:8px 0 0;color:${secim === s.dogru ? 'var(--ok)' : 'var(--bad)'}"><b>${secim === s.dogru ? 'Doğru!' : 'Yanlış.'}</b> ${esc(s.aciklama)}</p>` : ''}
              </div>`;
            }).join('')}
          </div>
          <div class="row spread" style="margin-top:14px">
            <div class="row">
              <button type="button" class="btn primary" id="ok-kontrol"${kontrolEdildi ? ' hidden' : ''}>Cevapları Kontrol Et</button>
              ${kontrolEdildi ? '<button type="button" class="btn" id="ok-sifirla">Tekrar Çöz</button>' : ''}
              ${kontrolEdildi ? '<button type="button" class="btn" id="ok-b1-defter">Sınav Defterine Aktar</button>' : ''}
            </div>
            <span class="small muted" id="ok-sonuc-ozet" aria-live="polite"></span>
          </div>
        </section>
      </div>`;

      kutu.querySelectorAll('[data-ok-sev]').forEach(btn => {
        btn.onclick = () => {
          sevFiltre = btn.dataset.okSev;
          const ilk = sevFiltre === 'tumu' ? liste[0] : liste.find(p => p.seviye === sevFiltre);
          if (ilk && (sevFiltre !== 'tumu' && secili.seviye !== sevFiltre)) {
            secili = ilk; denemeSifirla();
          }
          ciz(false);
        };
      });
      kutu.querySelectorAll('[data-ok-id]').forEach(btn => {
        btn.onclick = () => {
          const yeni = liste.find(p => p.id === btn.dataset.okId) || liste[0];
          if (yeni.id === secili.id && !kontrolEdildi) return;
          secili = yeni;
          denemeSifirla();
          ciz(false);
        };
      });
      kutu.querySelectorAll('[data-ok-hiz]').forEach(btn => {
        btn.onclick = () => { hiz = parseFloat(btn.dataset.okHiz); ciz(true); };
      });
      $('#ok-gizle', kutu).onclick = () => {
        metinGizli = !metinGizli;
        if (!metinGizli && secili?.id) {
          gorulenParcalar.add(secili.id);
          metinGoruldu = true;
        }
        ciz(true);
      };
      $('#ok-oynat', kutu).onclick = () => {
        if (oynuyor) { durdur(false); return; }
        oynuyor = true;
        duraklatildi = false;
        const jeton = ++oynatmaJetonu;
        $('#ok-oynat', kutu).textContent = 'Durdur';
        cumleCal(aktifCumleIdx, jeton);
      };
      $('#ok-duraklat', kutu)?.addEventListener('click', () => {
        if (oynuyor) {
          oynatmaJetonu++;
          oynuyor = false;
          duraklatildi = true;
          zamanTemizle();
          try { globalThis.sesMotoru?.durdur?.(); } catch {}
          try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch {}
          const btn = $('#ok-oynat', kutu);
          if (btn) btn.innerHTML = `${SES_SVG} Sesli Dinle`;
          sayacGuncelle();
        } else if (duraklatildi) {
          oynuyor = true;
          duraklatildi = false;
          const jeton = ++oynatmaJetonu;
          const btn = $('#ok-oynat', kutu);
          if (btn) btn.textContent = 'Durdur';
          cumleCal(aktifCumleIdx, jeton);
        }
      });
      $('#ok-onceki', kutu)?.addEventListener('click', () => {
        if (aktifCumleIdx <= 0) return;
        const hedef = aktifCumleIdx - 1;
        durdur(false);
        aktifCumleIdx = hedef;
        oynuyor = true;
        const jeton = ++oynatmaJetonu;
        const btn = $('#ok-oynat', kutu);
        if (btn) btn.textContent = 'Durdur';
        cumleCal(aktifCumleIdx, jeton);
      });
      kutu.querySelectorAll('.ok-cumle').forEach(el => {
        el.onclick = () => {
          durdur(false);
          const i = Number(el.dataset.cIdx);
          aktifCumleIdx = i;
          sayacGuncelle();
          const jeton = ++oynatmaJetonu;
          el.classList.add('aktif');
          let sesBasarisiz = false;
          try {
            seslendir(secili.cumleler[i], hiz, {
              onBitti: durum => {
                if (durum && durum.ok === false && ['yok', 'sessiz', 'hata', 'bos'].includes(durum.kaynak)) {
                  sesBasarisiz = true;
                } else if (durum) {
                  sesCalindi = true;
                }
                if (jeton === oynatmaJetonu) el.classList.remove('aktif');
              },
            });
            if (!sesBasarisiz && !globalThis.sessizModMu?.()) sesCalindi = true;
          } catch {
            sesBasarisiz = true;
          }
        };
      });
      kutu.querySelectorAll('[data-q]').forEach(btn => {
        btn.onclick = () => {
          if (kontrolEdildi) return;
          cevaplar[Number(btn.dataset.q)] = Number(btn.dataset.o);
          kutu.querySelectorAll(`[data-q="${btn.dataset.q}"]`).forEach(b => b.classList.toggle('secili', b === btn));
        };
      });
      $('#ok-kontrol', kutu)?.addEventListener('click', () => {
        if (kontrolEdildi) return;
        if (Object.keys(cevaplar).length < secili.sorular.length) {
          return toast('Lütfen 3 sorunun tamamını işaretle.');
        }
        kontrolEdildi = true;
        const dogru = secili.sorular.filter((s, qi) => cevaplar[qi] === s.dogru).length;
        lib.skorKaydet(secili.id, dogru, secili.sorular.length);
        const olay = okumaOlayiSiniflandir({ metinGizli, metinGoruldu, sesCalindi, dogru });
        if (olay) globalThis.beceriMotoru?.beceriOlayiKaydet?.(olay);
        ciz(true);
        const oz = $('#ok-sonuc-ozet', kutu);
        if (oz) {
          oz.textContent = olay
            ? `Sonuç: ${dogru} / ${secili.sorular.length} doğru!`
            : `Sonuç: ${dogru} / ${secili.sorular.length} doğru! (Ses çalınmadığı için dinleme becerisine işlenmedi.)`;
        }
      });
      $('#ok-sifirla', kutu)?.addEventListener('click', () => {
        denemeSifirla(); ciz(false);
      });
      $('#ok-b1-defter', kutu)?.addEventListener('click', () => {
        const akt = globalThis.sinavPerformans?.okumaSkorlariniAktar?.({ okumaKutuphanesi: lib });
        if (akt?.eklenen) toast(`${akt.eklenen} okuma sonucu sınav defterine aktarıldı`);
        ekranGoster('ilerleme', { sinavModul: 'citanje' });
      });
    };

    ciz(false);
  }

  function sprintModuluCiz(kutu) {
    const sessiz = globalThis.sessizModMu?.();
    const aktifKartlar = D.sira.filter(k => !calisilmazMi(k) && (!sessiz || k.tur !== 'dikte'));
    const paket = sprintHavuzuSec(aktifKartlar, D.durum, 35);
    const skorlar = sprintSkorlariOku();

    const girisCiz = () => {
      const kaynakAd = paket.kaynak === 'olgun' ? `${paket.olgunSayisi} olgun karttan`
        : paket.kaynak === 'olgun+genc' ? 'olgun ve genç kartlardan'
        : 'aktif ünite kartlarından';
      kutu.innerHTML = `<div class="panel">
        <div class="row spread" style="margin-bottom:8px">
          <div>
            <h2 style="margin:0 0 4px">3 Dakika Refleks Hız Turu</h2>
            <p class="small muted" style="margin:0">Hedef: <b>3 saniyenin altında</b> otomatik üretim refleksi. Hızlı doğru cevaplar kombo puanı kazandırır. FSRS takvimini değiştirmez.</p>
          </div>
          <span class="chip">${esc(kaynakAd)}</span>
        </div>
        <div class="row" style="margin:14px 0">
          <button type="button" class="btn primary big" id="sp-basla" style="max-width:340px">3 Dakika Sprint Başlat</button>
        </div>
        ${skorlar.length ? `<h3 class="small" style="margin:18px 0 8px">Kişisel Skor Tablosu (En İyi 10)</h3>
          <div class="sp-tablo-kapsam"><table class="sp-tablo"><thead><tr><th>#</th><th>Tarih</th><th>Puan</th><th>Doğru</th><th>&lt;3sn Refleks</th><th>Kombo</th></tr></thead><tbody>
          ${skorlar.map((s, i) => `<tr><td>${i + 1}</td><td>${esc(String(s.tarih || '').slice(0, 10))}</td><td><b>${s.puan}</b></td><td>${s.dogru}/${s.toplam}</td><td>${s.refleks}</td><td>x${s.enIyiKombo}</td></tr>`).join('')}
          </tbody></table></div>` : '<p class="small muted">Henüz tamamlanmış sprint skorun yok. İlk rekorunu şimdi kır!</p>'}
      </div>`;
      $('#sp-basla', kutu).onclick = () => {
        if (!paket.sorular.length) return toast('Aktif ünitelerde sprint sorusu bulunamadı.');
        oyunBaslat();
      };
    };

    const oyunBaslat = () => {
      let kalanSn = 180, sira = 0, puan = 0, dogru = 0, toplam = 0, refleks = 0, kombo = 0, enIyiKombo = 0, toplamMs = 0;
      let kartBasla = Date.now(), sonMesaj = '';

      const bitir = () => {
        if (aktifZamanlayici) { clearInterval(aktifZamanlayici); aktifZamanlayici = null; }
        const ortMs = toplam ? Math.round(toplamMs / toplam) : 0;
        const guncel = sprintSkorKaydet({ puan, dogru, toplam, refleks, enIyiKombo, ortMs });
        kutu.innerHTML = `<div class="panel bitti">
          <h2>Sprint Tamamlandı!</h2>
          <div class="bitti-ozet">
            <div><b>${puan}</b><span>toplam puan</span></div>
            <div><b>${dogru} / ${toplam}</b><span>doğru</span></div>
            <div><b>${refleks}</b><span>&lt;3sn refleks</span></div>
            <div><b>${ortMs ? (ortMs / 1000).toFixed(1) + ' sn' : '—'}</b><span>ort. hız</span></div>
          </div>
          <p class="small muted">En yüksek kombo: <b>x${enIyiKombo}</b> · Skor tablosunda ${guncel.length} kayıt</p>
          <div class="row" style="justify-content:center">
            <button type="button" class="btn primary" id="sp-tekrar">Yeni Sprint</button>
            <button type="button" class="btn" id="sp-tablo-don">Skor Tablosu</button>
          </div>
        </div>`;
        $('#sp-tekrar', kutu).onclick = () => sprintModuluCiz(kutu);
        $('#sp-tablo-don', kutu).onclick = () => sprintModuluCiz(kutu);
      };

      const soruCiz = () => {
        if (kalanSn <= 0 || sira >= paket.sorular.length) return bitir();
        const { kart, oge } = paket.sorular[sira];
        kartBasla = Date.now();
        const kuralBaslik = kart.tur === 'kural' && kart.baslik ? ` · ${kart.baslik}` : '';
        const talimat = kart.talimat || (oge.tip === 'bosluk' ? 'Boşluğa gelen kelimeyi yaz.' : '');
        kutu.innerHTML = `<div class="panel kart sp-kart">
          <div class="row spread" style="margin-bottom:10px">
            <div class="row">
              <span class="chip sp-sure" id="sp-sure">${sureFmt(kalanSn)}</span>
              <span class="chip">Puan: <b id="sp-puan">${puan}</b></span>
              ${kombo >= 2 ? `<span class="chip new">Kombo x${kombo}</span>` : ''}
            </div>
            <button type="button" class="btn small" id="sp-bitir">Bitir</button>
          </div>
          <div class="prog" style="margin-bottom:12px"><i id="sp-refleks-bar" style="width:100%;background:var(--ok);transition:width 3s linear"></i></div>
          <div class="small muted">${esc(uniteEtiketi(kart.unite))} · ${TUR_AD[kart.tur]}${esc(kuralBaslik)}</div>
          ${talimat ? `<p class="talimat" style="margin:4px 0 6px">${esc(talimat)}</p>` : ''}
          <div class="soru"${oge.tip === 'bosluk' ? ' lang="sr"' : ''}>${soruHtml(oge)}</div>
          ${sonMesaj ? `<div class="small" style="margin:-8px 0 10px">${sonMesaj}</div>` : ''}
          <input class="giris" id="sp-giris" lang="sr" autocomplete="off" spellcheck="false" placeholder="Hızlıca Sırpçasını yaz ve Enter…">
          <div class="umlaut" id="sp-umlaut">${['č', 'ć', 'š', 'ž', 'đ'].map(c => `<button tabindex="-1" type="button" data-c="${c}">${c}</button>`).join('')}</div>
          <div class="row spread">
            <button type="button" class="btn small" id="sp-pas">Geç</button>
            <button type="button" class="btn primary" id="sp-kontrol">Gönder <kbd>Enter</kbd></button>
          </div>
        </div>`;

        const bar = $('#sp-refleks-bar', kutu);
        if (bar) {
          void bar.offsetWidth;
          requestAnimationFrame(() => { bar.style.width = '0%'; });
        }

        const giris = $('#sp-giris', kutu);
        giris.focus({ preventScroll: true });
        kutu.querySelectorAll('#sp-umlaut button').forEach(b => {
          b.addEventListener('mousedown', e => e.preventDefault());
          b.onclick = () => {
            const s = giris.selectionStart ?? giris.value.length, e = giris.selectionEnd ?? s;
            giris.value = giris.value.slice(0, s) + b.dataset.c + giris.value.slice(e);
            giris.setSelectionRange(s + 1, s + 1); giris.focus();
          };
        });

        const gonder = val => {
          const ms = Date.now() - kartBasla;
          toplam++; toplamMs += ms;
          const res = denetle(oge, val);
          const gecti = res.kod === 'dogru' || res.kod === 'harf';
          if (gecti) {
            dogru++; kombo++;
            if (kombo > enIyiKombo) enIyiKombo = kombo;
            const hizli = ms <= 3000;
            if (hizli) refleks++;
            const kazanc = (hizli ? 15 : 10) + Math.min(20, kombo * 2);
            puan += kazanc;
            sonMesaj = `<span style="color:var(--ok);font-weight:600">✓ +${kazanc} puan${hizli ? ' · ⚡ <3sn Refleks!' : ''}</span>`;
          } else {
            kombo = 0;
            sonMesaj = `<span style="color:var(--bad)">✗ Doğrusu: <b lang="sr">${esc(res.tam || oge.cevap)}</b></span>`;
          }
          sira++;
          soruCiz();
        };

        $('#sp-kontrol', kutu).onclick = () => gonder(giris.value);
        $('#sp-pas', kutu).onclick = () => gonder('');
        $('#sp-bitir', kutu).onclick = bitir;
        giris.addEventListener('keydown', e => {
          if (e.key === 'Enter' && !e.repeat && !e.isComposing) { e.preventDefault(); gonder(giris.value); }
        });
      };

      aktifZamanlayici = setInterval(() => {
        kalanSn = Math.max(0, kalanSn - 1);
        const el = $('#sp-sure', kutu);
        if (!el?.isConnected) { clearInterval(aktifZamanlayici); aktifZamanlayici = null; return; }
        el.textContent = sureFmt(kalanSn);
        if (kalanSn <= 0) bitir();
      }, 1000);

      soruCiz();
    };

    girisCiz();
  }

  function dnaKocModuluCiz(kutu) {
    const dna = hataDnaAnaliz(D.kayitlar, D.kartlar);
    const koc = koclukAnalizi(D.kayitlar, D.ayar, D.durum);
    const kal = fsrsKalibrasyonAnalizi(D.kayitlar, FSRS, gunNo);
    const oncelikliId = dna.enBuyukKacak?.id || null;
    const siraliDna = dna.kategoriler.slice().sort((a, b) =>
      (b.id === oncelikliId ? 1 : 0) - (a.id === oncelikliId ? 1 : 0) || b.adet - a.adet
    );
    let kayitliKal = null;
    try { kayitliKal = JSON.parse(localStorage.getItem(FSRS_KAL_ANAHTAR) || 'null'); } catch {}
    const kayitliKalMetin = kalibrasyonMetni(kayitliKal);

    kutu.innerHTML = `
      <section class="panel">
        <div class="row spread" style="margin-bottom:8px">
          <div>
            <h2 style="margin:0 0 4px">Son 30 günün hataları</h2>
            <p class="small muted" style="margin:0">Yanlış cevapların tarayıcıda Sırpça dil bilgisi kalıplarına ayrılır. En sık hata yaptığın alana tek tıkla 5 dakikalık hata çalışması başlat.</p>
          </div>
          ${dna.toplamHata ? `<span class="chip">${dna.toplamHata} hata analiz edildi</span>` : ''}
        </div>
        ${siraliDna.length ? `<div class="dna-liste">
          ${siraliDna.map(k => {
            const birincil = k.id === oncelikliId;
            return `<div class="dna-satir${birincil ? ' en-buyuk' : ''}">
            <div class="dna-bilgi">
              <div class="row spread">
                <b>${birincil ? 'En sık hata · ' : ''}${esc(k.ad)}</b>
                <span class="small"><b>${k.adet}</b> <span class="muted">(%${Math.round(k.oran * 100)})</span></span>
              </div>
              <div class="prog" style="margin:6px 0"><i style="width:${Math.max(4, Math.round(k.oran * 100))}%;background:${birincil ? 'var(--bad)' : 'var(--warn)'}"></i></div>
              <p class="small muted" style="margin:0">${esc(k.aciklama)}</p>
              ${k.ornekler.length ? `<div class="dna-ornekler">${k.ornekler.map(o => `<span class="dna-ornek-hap"><del lang="sr">${esc(o.girdi)}</del> → <b lang="sr">${esc(o.beklenen)}</b></span>`).join('')}</div>` : ''}
            </div>
            <button type="button" class="btn ${birincil ? 'primary' : 'small'}" data-sniper="${esc(k.id)}">5 dk hata çalışması</button>
          </div>`;
          }).join('')}
        </div>` : '<p class="small muted">Son 30 günde analiz edilecek hata kaydı yok. Çalıştıkça hata özetin otomatik oluşur.</p>'}
      </section>

      <section class="panel">
        <div class="row spread" style="margin-bottom:8px">
          <h2 style="margin:0">Kişisel Koçluk Önerileri</h2>
          <span class="chip">${koc.son30Oran === null ? 'Veri birikiyor' : `30 gün doğruluk: %${Math.round(koc.son30Oran * 100)}`}</span>
        </div>
        ${koc.oneriler.length ? `<div class="koc-liste">
          ${koc.oneriler.map((o, i) => `<div class="koc-kart koc-${esc(o.oncelik)}">
            <div>
              <b>${esc(o.baslik)}</b>
              <p class="small muted" style="margin:4px 0 0">${esc(o.aciklama)}</p>
            </div>
            ${o.buton ? `<button type="button" class="btn primary-soft small" data-koc-idx="${i}">${esc(o.buton)}</button>` : ''}
          </div>`).join('')}
        </div>` : '<p class="small" style="color:var(--ok)"><b>Harika!</b> Mevcut çalışma ayarların ve tempon verilerinle tam uyumlu.</p>'}
      </section>

      <section class="panel">
        <div class="row spread" style="margin-bottom:8px">
          <div>
            <h2 style="margin:0 0 4px">FSRS-6 Parametre Kalibrasyonu</h2>
            <p class="small muted" style="margin:0">Kişisel FSRS-6 optimizasyonu için hedef eşik 1.000 gerçek tekrardır.</p>
          </div>
          <span class="chip${koc.fsrsIlerleme.hazir ? ' new' : ''}">${koc.fsrsIlerleme.mevcut} / 1.000 tekrar</span>
        </div>
        <div class="prog" style="margin:10px 0"><i style="width:${koc.fsrsIlerleme.yuzde}%;background:${koc.fsrsIlerleme.hazir ? 'var(--ok)' : 'var(--acc)'}"></i></div>
        <div class="ilr-ozet">
          <div><b>${kal.ortTahmin === null ? '—' : '%' + Math.round(kal.ortTahmin * 100)}</b><span class="small muted">FSRS tahmin edilen hatırlama</span></div>
          <div><b>${kal.ortGercek === null ? '—' : '%' + Math.round(kal.ortGercek * 100)}</b><span class="small muted">gerçekleşen hatırlama</span></div>
          <div><b>${kal.logLoss === null ? '—' : kal.logLoss}</b><span class="small muted">Log-Loss (düşük = iyi)</span></div>
          <div><b>${kal.gozlemSayisi}</b><span class="small muted">çok günlü gözlem</span></div>
        </div>
        <p class="small">${esc(kal.yorum)}</p>
        ${kal.kovalar.length ? `<div class="kal-kovalar">
          ${kal.kovalar.map(k => `<div class="kal-kova">
            <span class="small"><b>${esc(k.ad)}</b> (${k.adet} tekrar)</span>
            <span class="small muted">Tahmin %${Math.round(k.tahmin * 100)} · Gerçek <b>%${Math.round(k.gercek * 100)}</b></span>
          </div>`).join('')}
        </div>` : ''}
        <div class="row" style="margin-top:12px">
          <button type="button" class="btn ${kal.hazir ? 'primary' : 'small'}" id="fsrs-opt-btn"${kal.hazir ? '' : ' disabled'}>${kal.hazir ? 'FSRS-6 Kişisel Kalibrasyonu Hesapla' : `Optimizasyon için ${kal.kalanTekrar} tekrar daha gerekli`}</button>
        </div>
        <p class="small muted" id="fsrs-opt-sonuc" role="status">${esc(kayitliKalMetin)}</p>
      </section>`;

    kutu.querySelectorAll('[data-sniper]').forEach(btn => {
      btn.onclick = () => sniperDrillBaslat(btn.dataset.sniper, 'studyo');
    });
    kutu.querySelectorAll('[data-koc-idx]').forEach(btn => {
      btn.onclick = async () => {
        const o = koc.oneriler[Number(btn.dataset.kocIdx)];
        if (!o?.aksiyon) return;
        if (o.aksiyon.girisModu) {
          globalThis.calismaYardim?.girisModuYaz?.(o.aksiyon.girisModu);
          toast('Akıllı Mezuniyet modu etkinleştirildi');
          dnaKocModuluCiz(kutu);
          return;
        }
        const { yenile, ...ayarFark } = o.aksiyon;
        Object.assign(D.ayar, ayarFark);
        ayarKaydet();
        durumuKur();
        toast('Koç önerisi uygulandı');
        if (yenile) { if (await ayarYazimi) location.reload(); return; }
        dnaKocModuluCiz(kutu);
      };
    });
    $('#fsrs-opt-btn', kutu)?.addEventListener('click', async e => {
      const btn = e.currentTarget;
      const out = $('#fsrs-opt-sonuc', kutu);
      if (btn.disabled) return;
      btn.disabled = true;
      if (out) out.textContent = 'Hesaplanıyor…';
      let sonuc;
      try { sonuc = await fsrsOptimizeEt(D.kayitlar, gunNo); } catch { sonuc = { ok: false, neden: 'Hesaplama tamamlanamadı.' }; }
      btn.disabled = false;
      if (!sonuc.ok) { if (out) out.textContent = sonuc.neden; return; }
      const kayit = { tarih: new Date().toISOString(), ok: true, gozlem: sonuc.gozlem, testOnce: sonuc.testOnce, testSonra: sonuc.testSonra, iyilesti: sonuc.iyilesti };
      try { localStorage.setItem(FSRS_KAL_ANAHTAR, JSON.stringify(kayit)); } catch {}
      if (out) out.textContent = kalibrasyonMetni(kayit);
      toast('FSRS-6 kalibrasyon analizi tamamlandı');
    });
  }

  function telaffuzModuluCiz(kutu) {
    const mikVar = Boolean(globalThis.calismaYardim?.sesleYazmaDestegi?.());
    let grup = 'Tümü';
    let quiz = null;
    let quizSonuc = '';
    let quizYanitlandi = false;
    let mikKaydedildi = false;
    let aktifRec = null;

    const bitirRec = () => {
      if (aktifRec) {
        const rec = aktifRec;
        aktifRec = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try { if (typeof rec.abort === 'function') rec.abort(); else rec.stop(); } catch {}
      }
    };
    sesDurdurucu = bitirRec;

    const gruplar = ['Tümü', 'č/ć', 'dž/đ', 'lj/nj', 'Hece r'];
    const yeniQuiz = () => {
      const liste = grup === 'Tümü' ? MINIMAL_CIFTLER : MINIMAL_CIFTLER.filter(x => x.grup === grup);
      const sec = liste[Math.floor(Math.random() * liste.length)] || MINIMAL_CIFTLER[0];
      const hedef = Math.random() < 0.5 ? 'a' : 'b';
      quiz = { sec, hedef, kelime: sec[hedef] };
      quizSonuc = '';
      quizYanitlandi = false;
      mikKaydedildi = false;
    };

    const ciz = () => {
      bitirRec();
      const liste = grup === 'Tümü' ? MINIMAL_CIFTLER : MINIMAL_CIFTLER.filter(x => x.grup === grup);
      if (!quiz) yeniQuiz();
      kutu.innerHTML = `<div class="panel studyo-kart">
        <div class="row spread" style="margin-bottom:10px;flex-wrap:wrap">
          <div>
            <h2 style="margin:0">Ses &amp; Telaffuz Atölyesi</h2>
            <p class="small muted" style="margin:4px 0 0">Türkçe konuşanların en çok karıştırdığı Sırpça ses çiftleri: <b>č/ć</b>, <b>dž/đ</b>, <b>lj/nj</b> ve hece taşıyan <b>r</b>.</p>
          </div>
          <div class="unite-sekmeler">
            ${gruplar.map(g => `<button type="button" class="${grup === g ? 'on' : ''}" data-tel-g="${esc(g)}">${esc(g)}</button>`).join('')}
          </div>
        </div>

        <div class="ses-lab-quiz" id="tel-quiz">
          <div class="row spread" style="flex-wrap:wrap;margin-bottom:8px">
            <b>Kulak Testi</b>
            <div class="row">
              <button type="button" class="btn primary small" id="tel-quiz-dinle">${SES_SVG} Sesi Dinle (0.9x)</button>
              <button type="button" class="btn small" id="tel-quiz-yavas">${SES_SVG} Yavaş (0.7x)</button>
              <button type="button" class="btn small" id="tel-quiz-yeni">Yeni Çift</button>
            </div>
          </div>
          <p class="small muted" style="margin:0 0 8px">Hangi kelimeyi duydun? (${esc(quiz.sec.grup)})</p>
          <div class="row" style="flex-wrap:wrap">
            <button type="button" class="btn" data-tel-cevap="a" lang="sr"${quizYanitlandi ? ' disabled' : ''}>${esc(quiz.sec.a)}</button>
            <button type="button" class="btn" data-tel-cevap="b" lang="sr"${quizYanitlandi ? ' disabled' : ''}>${esc(quiz.sec.b)}</button>
            ${mikVar ? '<button type="button" class="btn small primary-soft mik-btn" id="tel-mik">Söyle &amp; Dene</button>' : ''}
          </div>
          ${quizSonuc ? `<p class="small" style="margin:8px 0 0" aria-live="polite">${esc(quizSonuc)}</p>` : '<p class="small muted" id="tel-mik-sonuc" style="margin:8px 0 0" aria-live="polite"></p>'}
        </div>

        <div class="ses-lab-grid" style="margin-top:14px">
          ${liste.map((c, i) => `<div class="ses-lab-kart">
            <div class="row spread" style="margin-bottom:6px">
              <span class="chip">${esc(c.grup)}</span>
              <button type="button" class="btn small" data-tel-yavas="${i}" lang="sr">0.7x</button>
            </div>
            <div class="row" style="flex-wrap:wrap;margin-bottom:6px">
              <button type="button" class="btn small primary-soft" data-tel-ses="${esc(c.a)}" lang="sr">${SES_SVG} ${esc(c.a)} <span class="small muted">(${esc(c.aTr)})</span></button>
              <button type="button" class="btn small primary-soft" data-tel-ses="${esc(c.b)}" lang="sr">${SES_SVG} ${esc(c.b)} <span class="small muted">(${esc(c.bTr)})</span></button>
            </div>
            <p class="small muted" style="margin:0">${esc(c.not)}</p>
          </div>`).join('')}
        </div>
      </div>`;

      kutu.querySelectorAll('[data-tel-g]').forEach(btn => {
        btn.onclick = () => { grup = btn.dataset.telG; yeniQuiz(); ciz(); };
      });
      kutu.querySelectorAll('[data-tel-ses]').forEach(btn => {
        btn.onclick = () => seslendir(btn.dataset.telSes, 0.9);
      });
      kutu.querySelectorAll('[data-tel-yavas]').forEach(btn => {
        btn.onclick = () => {
          const c = liste[Number(btn.dataset.telYavas)];
          if (!c) return;
          seslendir(`${c.a}. ${c.b}.`, 0.7);
        };
      });
      $('#tel-quiz-dinle', kutu)?.addEventListener('click', () => seslendir(quiz.kelime, 0.9));
      $('#tel-quiz-yavas', kutu)?.addEventListener('click', () => seslendir(quiz.kelime, 0.7));
      $('#tel-quiz-yeni', kutu)?.addEventListener('click', () => { yeniQuiz(); ciz(); seslendir(quiz.kelime, 0.9); });
      kutu.querySelectorAll('[data-tel-cevap]').forEach(btn => {
        btn.onclick = () => {
          if (quizYanitlandi) return;
          quizYanitlandi = true;
          const dogru = btn.dataset.telCevap === quiz.hedef;
          globalThis.beceriMotoru?.beceriOlayiKaydet?.({
            beceri: 'dinleme',
            ok: dogru ? 'dogru' : 'yanlis',
            y: 'yok',
            kaynak: 'studyo_telaffuz',
          });
          quizSonuc = dogru
            ? `Doğru! Duyduğun kelime: ${quiz.kelime} (${quiz.hedef === 'a' ? quiz.sec.aTr : quiz.sec.bTr}).`
            : `Bu kez farklıydı: söylenen kelime “${quiz.kelime}” (${quiz.hedef === 'a' ? quiz.sec.aTr : quiz.sec.bTr}). ${quiz.sec.not}`;
          ciz();
        };
      });
      const mikBtn = $('#tel-mik', kutu);
      if (mikBtn) {
        mikBtn.onclick = () => {
          if (aktifRec) { bitirRec(); mikBtn.textContent = 'Söyle & Dene'; mikBtn.classList.remove('dinliyor'); return; }
          const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
          if (!SR) return;
          const rec = new SR();
          aktifRec = rec;
          rec.lang = 'sr-RS';
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          mikBtn.classList.add('dinliyor');
          mikBtn.textContent = 'Dinleniyor…';
          const bitir = () => {
            if (aktifRec !== rec) return;
            aktifRec = null;
            mikBtn.classList.remove('dinliyor');
            mikBtn.textContent = 'Söyle & Dene';
          };
          rec.onresult = ev => {
            if (aktifRec !== rec) return;
            const yazi = latinYapCevir(ev?.results?.[0]?.[0]?.transcript || '');
            const res = konusmaKarsilastir(yazi, quiz.kelime);
            if (!mikKaydedildi) {
              mikKaydedildi = true;
              globalThis.beceriMotoru?.beceriOlayiKaydet?.({
                beceri: 'konusma_oz',
                ok: res.yuzde >= 70 ? 'dogru' : 'yanlis',
                y: 'oz',
                kaynak: 'studyo_telaffuz',
              });
            }
            const el = $('#tel-mik-sonuc', kutu);
            if (el) el.textContent = `Duyulan: “${yazi}” · Hedef: “${quiz.kelime}” (%${res.yuzde})`;
          };
          rec.onerror = bitir;
          rec.onend = bitir;
          try { rec.start(); } catch { bitir(); }
        };
      }
    };

    ciz();
  }

  function dikteKarsilastir(girdi, hedefCumle) {
    const g = String(girdi || '').trim();
    const h = String(hedefCumle || '').trim();
    if (!g || !h) return 'yanlis';
    if (typeof globalThis.karsilastir === 'function') return globalThis.karsilastir(g, h);
    if (typeof denetle === 'function') return denetle({ tip: 'cift', cevap: h, cevaplar: [h] }, g)?.kod || 'yanlis';
    return g.toLowerCase() === h.toLowerCase() ? 'dogru' : 'yanlis';
  }

  function dikteModuluCiz(kutu) {
    const aktifKartlar = D.sira.filter(k => !calisilmazMi(k));
    const havuz = konusmaHavuzuSec(aktifKartlar, D.durum, 16, 'golgeleme');
    let sira = 0, girdi = '', kontrol = null;
    const ozelHarfler = ['č', 'ć', 'š', 'ž', 'đ', 'Č', 'Ć', 'Š', 'Ž', 'Đ'];

    const ciz = () => {
      if (!havuz.length) {
        kutu.innerHTML = '<div class="panel"><p class="muted">Dikte için aktif kalıp veya cümle bulunamadı.</p></div>';
        return;
      }
      if (sira >= havuz.length) sira = 0;
      const oge = havuz[sira];
      kutu.innerHTML = `<div class="panel studyo-kart">
        <div class="row spread" style="margin-bottom:10px;flex-wrap:wrap">
          <div>
            <h2 style="margin:0">Bağımsız Dikte</h2>
            <p class="small muted" style="margin:4px 0 0">Metni görmeden dinle ve duyduğun Sırpça cümleyi işaretli harflere dikkat ederek yaz.</p>
          </div>
          <span class="chip">${sira + 1} / ${havuz.length} · ${esc(uniteEtiketi(oge.kart.unite))}</span>
        </div>
        <div class="row" style="margin-bottom:10px;flex-wrap:wrap">
          <button type="button" class="btn primary" id="dik-dinle">${SES_SVG} Dinle (0.95x)</button>
          <button type="button" class="btn" id="dik-yavas">${SES_SVG} Yavaş Dinle (0.7x)</button>
        </div>
        <input class="giris" id="dik-girdi" style="font-size:17px;padding:12px 14px;width:100%" lang="sr" autocomplete="off" spellcheck="false" placeholder="Duyduğun cümleyi buraya yaz…" value="${esc(girdi)}">
        <div class="umlaut" style="margin-top:8px" aria-label="Sırpça özel harfler">
          ${ozelHarfler.map(h => `<button type="button" data-dik-harf="${esc(h)}">${esc(h)}</button>`).join('')}
        </div>
        <div class="row" style="margin-top:12px">
          <button type="button" class="btn primary" id="dik-kontrol">Kontrol Et</button>
          <button type="button" class="btn" id="dik-sonraki">Sonraki Cümle</button>
        </div>
        ${kontrol ? `<div class="sonuc ${kontrol.sinif}" style="margin-top:12px" aria-live="polite">
          <div class="baslik">${esc(kontrol.baslik)}</div>
          <div class="small" style="margin-top:4px" lang="sr">Doğru: <b>${esc(oge.sr)}</b></div>
          ${oge.tr ? `<div class="small muted" style="margin-top:2px">${esc(oge.tr)}</div>` : ''}
        </div>` : ''}
      </div>`;

      $('#dik-dinle', kutu).onclick = () => seslendir(oge.sr, 0.95);
      $('#dik-yavas', kutu).onclick = () => seslendir(oge.sr, 0.7);
      const inp = $('#dik-girdi', kutu);
      kutu.querySelectorAll('[data-dik-harf]').forEach(btn => {
        btn.onclick = () => {
          if (!inp) return;
          const pos = inp.selectionStart ?? inp.value.length;
          const son = inp.selectionEnd ?? pos;
          inp.value = inp.value.slice(0, pos) + btn.dataset.dikHarf + inp.value.slice(son);
          girdi = inp.value;
          inp.focus();
          try { inp.setSelectionRange(pos + 1, pos + 1); } catch {}
        };
      });
      const denet = () => {
        girdi = inp?.value?.trim() || '';
        if (!girdi) return toast('Önce duyduğun cümleyi yaz.');
        const kod = dikteKarsilastir(girdi, oge.sr);
        const ok = kod === 'dogru';
        if (!kontrol) {
          globalThis.beceriMotoru?.beceriOlayiKaydet?.({
            beceri: 'dinleme',
            ok: ok ? 'dogru' : 'yanlis',
            y: 'yok',
            kaynak: 'studyo_dikte',
          });
        }
        kontrol = ok
          ? { sinif: 'ok', baslik: 'Tam doğru!' }
          : ['isaret', 'isaretEksik'].includes(kod)
            ? { sinif: 'mid', baslik: 'Neredeyse doğru — işaretli harflere (č/ć/š/ž/đ) dikkat et.' }
            : { sinif: 'bad', baslik: 'Yavaş hızda (0.7x) tekrar dinleyip karşılaştır.' };
        ciz();
      };
      $('#dik-kontrol', kutu).onclick = denet;
      inp?.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); denet(); }
      });
      $('#dik-sonraki', kutu).onclick = () => { sira = (sira + 1) % havuz.length; girdi = ''; kontrol = null; ciz(); };
    };

    ciz();
  }

  function sniperDrillBaslat(katId, donus = 'ana') {
    const aktifKartlar = D.sira.filter(k => !calisilmazMi(k));
    const dna = hataDnaAnaliz(D.kayitlar, D.kartlar);
    const sorular = sniperDrillSorulari(katId, dna, aktifKartlar, 12);
    if (!sorular.length) return toast('Bu hata kategorisi için aktif soru bulunamadı.');
    const katBilgi = DNA_KATEGORILER.find(k => k.id === katId);
    pratikBaslat(sorular, `5 dk hata çalışması · ${katBilgi?.kisa || katId}`, donus);
  }

  return {
    DNA_KATEGORILER,
    SPRINT_SKOR_ANAHTAR,
    FSRS_KAL_ANAHTAR,
    AKICILIK_SURELER,
    AKICILIK_KONULARI,
    MINIMAL_CIFTLER,
    secenekKaristir,
    akicilikYardimSeviyesi,
    akicilikHizHesapla,
    akicilikOlayiOlustur,
    hataSiniflandir,
    hataDnaAnaliz,
    sniperDrillSorulari,
    sniperDrillBaslat,
    konusmaKarsilastir,
    konusmaOlayiSiniflandir,
    dikteKarsilastir,
    okumaOlayiSiniflandir,
    konusmaHavuzuSec,
    sesKayitDestegi,
    sesKayitYoneticiOlustur,
    sprintHavuzuSec,
    sprintSkorlariOku,
    sprintSkorKaydet,
    koclukAnalizi,
    fsrsKalibrasyonAnalizi,
    fsrsOptimizeEt,
    studyoEkran,
    temizle,
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.studyoMotor;
