'use strict';
// Cevap analizi yardımcıları: sözcük sırası / klitik notu (puanı değiştirmez) ve eş anlamlı kontrolü.
globalThis.cevapYardim = (() => {
  const KLITIKLER = new Set([
    'sam', 'si', 'je', 'smo', 'ste', 'su',
    'bih', 'bi', 'bismo', 'biste',
    'ću', 'ćeš', 'će', 'ćemo', 'ćete',
    'se', 'me', 'te', 'ga', 'mi', 'ti', 'mu', 'joj', 'nam', 'vam', 'im', 'ih', 'ju', 'li',
  ]);

  function sozcukler(metin) {
    // Sırpça I→i dönüşümü için toLowerCase() (tr-TR I→ı yapmamalı).
    return String(metin || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }

  function ayniDizi(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  const EDATLAR = new Set([
    'u', 'na', 'iz', 'od', 'do', 'sa', 's', 'za', 'po', 'o', 'pri', 'pred', 'pod', 'nad',
    'kod', 'bez', 'kroz', 'uz', 'niz', 'preko', 'oko', 'pored', 'blizu', 'ispred', 'iza',
    'pre', 'posle', 'tokom', 'zbog', 'umesto', 'ispod', 'iznad', 'između', 'ka', 'k', 'prema',
  ]);
  const BELIRLEYICILER = new Set([
    'moj', 'moja', 'moje', 'mog', 'mom', 'moju', 'mojoj', 'moji',
    'tvoj', 'tvoja', 'tvoje', 'tvog', 'tvom', 'tvoju', 'tvojoj', 'tvoji',
    'njegov', 'njegova', 'njegovo', 'njen', 'njena', 'njeno',
    'naš', 'naša', 'naše', 'vaš', 'vaša', 'vaše', 'njihov', 'njihova', 'njihovo',
    'ovaj', 'ova', 'ovo', 'ovog', 'ovom', 'ovu', 'taj', 'ta', 'to', 'tog', 'tom', 'tu',
    'onaj', 'ona', 'ono', 'svaki', 'svaka', 'svako', 'svoj', 'svoja', 'svoje',
  ]);
  const MI_FIIL_KUME = new Set(['smo', 'nismo', 'ćemo', 'nećemo', 'bismo', 'se', 'me', 'te', 'ga', 'joj', 'im', 'ih']);
  const TI_FIIL_KUME = new Set(['si', 'nisi', 'ćeš', 'nećeš', 'bi', 'se', 'me', 'ga', 'mu', 'joj', 'nam', 'im', 'ih']);
  const DATIV_YAPILARI = new Set(['treba', 'trebaju', 'sviđa', 'sviđaju', 'daj', 'kaži', 'reci', 'pomozi', 'piši', 'javi', 'odgovori']);

  function klitikMiPoz(sozler, idx, hedefSozler = null) {
    const w = sozler?.[idx];
    if (!w || !KLITIKLER.has(w)) return false;
    if (idx === 0 && (w === 'mi' || w === 'ti')) {
      const sonraki = sozler[1] || '';
      if (w === 'mi' && MI_FIIL_KUME.has(sonraki)) return false;
      if (w === 'ti' && TI_FIIL_KUME.has(sonraki)) return false;
      if (hedefSozler && hedefSozler[0] === w) return false;
      if (!DATIV_YAPILARI.has(sonraki) && sonraki && !['je', 'su', 'nisam', 'nije', 'nisu'].includes(sonraki)) return false;
    }
    return true;
  }

  function ilkBirimSonu(sozler) {
    if (!Array.isArray(sozler) || sozler.length < 2) return 1;
    const ilk = sozler[0];
    if ((EDATLAR.has(ilk) || BELIRLEYICILER.has(ilk)) && !KLITIKLER.has(sozler[1])) {
      return 2;
    }
    return 1;
  }

  function ilkKlitik(girdi) {
    const s = sozcukler(girdi);
    for (let i = 0; i < s.length; i++) if (klitikMiPoz(s, i)) return s[i];
    return 'sam';
  }

  function siraNotu(girdi, hedefler) {
    const g = sozcukler(girdi);
    if (g.length < 3) return null;
    const gSirali = [...g].sort();
    const hedefList = Array.isArray(hedefler) ? hedefler : [hedefler];
    const anagramlar = [];

    for (const hMetin of hedefList) {
      const h = sozcukler(hMetin);
      if (ayniDizi(g, h)) return null;
      if (g.length === h.length && ayniDizi(gSirali, [...h].sort())) {
        anagramlar.push(h);
      }
    }
    if (!anagramlar.length) return null;

    const gIlkBirim = ilkBirimSonu(g);
    for (const h of anagramlar) {
      const gKlitik = [];
      let gIlk = -1;
      for (let i = 0; i < g.length; i++) {
        if (klitikMiPoz(g, i, h)) {
          if (gIlk === -1) gIlk = i;
          gKlitik.push(g[i]);
        }
      }
      const hKlitik = [];
      let hIlk = -1;
      for (let i = 0; i < h.length; i++) {
        if (klitikMiPoz(h, i, h)) {
          if (hIlk === -1) hIlk = i;
          hKlitik.push(h[i]);
        }
      }
      if (!hKlitik.length) return 'sira';
      if (ayniDizi(gKlitik, hKlitik) && (gIlk === gIlkBirim || gIlk === hIlk)) return 'sira';
    }
    return 'klitik';
  }

  function anlamParcalari(metin) {
    return String(metin || '')
      .replace(/\([^()]*\)/g, '')
      .split(/\s+\/\s+/)
      .map(p => p.trim().toLocaleLowerCase('tr-TR').replace(/[.!?]+$/g, '').trim())
      .filter(Boolean);
  }

  function esanlamBul(girdi, kart, kartlar, karsilastir) {
    if (!girdi || !kart || kart.tur !== 'kelime' || typeof karsilastir !== 'function') return null;
    const oge = kart.ogeler?.[0];
    if (!oge || String(oge.soru || '').includes('(')) return null;
    const hedefParcalar = new Set(anlamParcalari(oge.soru));
    if (!hedefParcalar.size) return null;
    for (const diger of kartlar || []) {
      if (!diger || diger === kart || diger.id === kart.id || diger.tur !== 'kelime') continue;
      const dOge = diger.ogeler?.[0];
      if (!dOge) continue;
      const ortak = anlamParcalari(dOge.soru).find(p => hedefParcalar.has(p));
      if (!ortak) continue;
      const cevaplar = dOge.cevaplar || [dOge.cevap];
      for (const c of cevaplar) {
        if (karsilastir(girdi, c) === 'dogru') return { cevap: c, anlam: ortak };
      }
    }
    return null;
  }

  return { siraNotu, ilkKlitik, sozcukler, esanlamBul, klitikMiPoz, ilkBirimSonu };
})();
