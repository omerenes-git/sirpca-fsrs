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

  function ilkKlitik(girdi) {
    return sozcukler(girdi).find(w => KLITIKLER.has(w)) || 'sam';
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

    const gKlitik = [];
    let gIlk = -1;
    for (let i = 0; i < g.length; i++) {
      if (KLITIKLER.has(g[i])) {
        if (gIlk === -1) gIlk = i;
        gKlitik.push(g[i]);
      }
    }

    for (const h of anagramlar) {
      const hKlitik = [];
      let hIlk = -1;
      for (let i = 0; i < h.length; i++) {
        if (KLITIKLER.has(h[i])) {
          if (hIlk === -1) hIlk = i;
          hKlitik.push(h[i]);
        }
      }
      if (!hKlitik.length) return 'sira';
      if (ayniDizi(gKlitik, hKlitik) && (gIlk === 1 || gIlk === hIlk)) return 'sira';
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

  return { siraNotu, ilkKlitik, sozcukler, esanlamBul };
})();
