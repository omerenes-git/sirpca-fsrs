'use strict';
// Ortak saf yardımcı işlevler — birden çok modülün paylaştığı kararlar burada tutulur.
globalThis.ortak = (() => {
  const BASARILI_KODLAR = new Set(['dogru', 'harf', 'biliyorum', 'oge_biliyorum']);

  function basariliMi(kayit) {
    if (!kayit || typeof kayit !== 'object') return false;
    const ok = kayit.ok;
    if (BASARILI_KODLAR.has(ok)) return true;
    if (ok === 'bos') return false;
    const r = Number(kayit.r);
    if (ok === 'yanlis' || ok === 'isaretEksik') return r >= 3;
    return r >= 2;
  }

  return {
    basariliMi,
  };
})();
