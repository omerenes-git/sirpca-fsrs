'use strict';

// Sırpça FSRS — Web Speech API Ses Motoru (Sırpça öncelikli, Hırvatça/Boşnakça yedekli)
(() => {
  const TERCIH_ANAHTAR = 'sirpca-ses-tercih';
  const VARSAYILAN_TERCIH = { sesURI: '', hiz: 0.95 };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const toastBildir = (msg, ms) => { try { globalThis.toast?.(msg, ms); } catch {} };

  let tumSesler = [];
  let uygunSesler = [];
  let seciliSirpcaSes = null;
  let yerelSirpcaSes = null;
  let tarayiciBasarisiz = false;
  let aktifKonusma = null;
  let konusmaZamanlayici = null;
  let bekciZamanlayici = null;
  let durumDegistiCb = null;
  let konusmaSira = 0;

  function tercihOku() {
    try {
      const ham = globalThis.localStorage?.getItem(TERCIH_ANAHTAR);
      if (ham) {
        const p = JSON.parse(ham);
        if (p && typeof p === 'object') {
          const hiz = Number(p.hiz);
          return {
            sesURI: typeof p.sesURI === 'string' ? p.sesURI : '',
            hiz: Number.isFinite(hiz) ? clamp(hiz, 0.5, 2.0) : VARSAYILAN_TERCIH.hiz,
          };
        }
      }
    } catch {}
    return { ...VARSAYILAN_TERCIH };
  }

  function tercihYaz(kismi) {
    const guncel = { ...tercihOku(), ...(kismi || {}) };
    guncel.sesURI = typeof guncel.sesURI === 'string' ? guncel.sesURI : '';
    const hiz = Number(guncel.hiz);
    guncel.hiz = Number.isFinite(hiz) ? clamp(hiz, 0.5, 2.0) : VARSAYILAN_TERCIH.hiz;
    try { globalThis.localStorage?.setItem(TERCIH_ANAHTAR, JSON.stringify(guncel)); } catch {}
    sesSec();
    durumBildir();
    return guncel;
  }

  function dilPuani(lang, name, localService, cevrimdisi) {
    const l = String(lang || '').toLowerCase();
    const ad = String(name || '');
    let puan = 0;
    if (/^sr[-_]latn([-_]|$)/.test(l)) puan = 500;
    else if (/^sr([-_]rs)?$/.test(l) || /^sr[-_]cyrl/.test(l) || /^sr([-_]|$)/.test(l)) puan = 450;
    else if (/^hr([-_]|$)/.test(l)) puan = 300;
    else if (/^bs([-_]|$)/.test(l)) puan = 250;
    else return -1;

    const dogal = /natural|neural|online/i.test(ad);
    if (cevrimdisi) {
      if (localService !== false) puan += 80;
      if (dogal && localService === false) puan -= 40;
    } else {
      if (dogal) puan += 80;
      if (localService !== false) puan += 15;
    }
    return puan;
  }

  function sesSec() {
    const synth = globalThis.speechSynthesis;
    if (!synth || typeof synth.getVoices !== 'function') {
      tumSesler = [];
      uygunSesler = [];
      seciliSirpcaSes = null;
      yerelSirpcaSes = null;
      return null;
    }
    try { tumSesler = synth.getVoices() || []; } catch { tumSesler = []; }
    const cevrimdisi = globalThis.navigator?.onLine === false;
    const sirali = [];
    for (const v of tumSesler) {
      const p = dilPuani(v?.lang, v?.name, v?.localService, cevrimdisi);
      if (p >= 0) sirali.push({ v, p });
    }
    sirali.sort((a, b) => b.p - a.p);
    uygunSesler = sirali.map(x => x.v);

    const yerel = uygunSesler.filter(v => v.localService !== false);
    yerelSirpcaSes = yerel[0] || null;

    const tercih = tercihOku();
    let secilen = null;
    if (tercih.sesURI) {
      secilen = uygunSesler.find(v => (v.voiceURI || v.name) === tercih.sesURI) || null;
    }
    if (!secilen) {
      secilen = cevrimdisi ? (yerelSirpcaSes || uygunSesler[0] || null) : (uygunSesler[0] || null);
    }
    seciliSirpcaSes = secilen;
    if (seciliSirpcaSes) tarayiciBasarisiz = false;
    durumElGuncelle();
    return seciliSirpcaSes;
  }

  function sirpcaSesHazirMi() {
    return Boolean(seciliSirpcaSes && !tarayiciBasarisiz);
  }

  function sesDurumu() {
    if (!('speechSynthesis' in globalThis) || typeof globalThis.SpeechSynthesisUtterance !== 'function') {
      return 'Tarayıcı seslendirmeyi desteklemiyor';
    }
    if (seciliSirpcaSes && !tarayiciBasarisiz) {
      const lang = seciliSirpcaSes.lang ? ` (${seciliSirpcaSes.lang})` : '';
      return `${seciliSirpcaSes.name || 'Tarayıcı Sırpça'}${lang}`;
    }
    if (tarayiciBasarisiz) return 'Tarayıcı sesi yanıt vermedi';
    return 'Sırpça ses bulunamadı';
  }

  function durumElGuncelle() {
    const doc = globalThis.document;
    const el = doc?.getElementById?.('ses-durum-yazi');
    if (el) el.textContent = `Ses: ${sesDurumu()}`;
    const uyari = doc?.getElementById?.('dikte-ses-uyari');
    if (uyari) uyari.hidden = sirpcaSesHazirMi();
  }

  function durumBildir() {
    durumElGuncelle();
    try { durumDegistiCb?.(sesDurumu()); } catch {}
  }

  function zamanlayicilariTemizle() {
    if (konusmaZamanlayici) { clearTimeout(konusmaZamanlayici); konusmaZamanlayici = null; }
    if (bekciZamanlayici) { clearTimeout(bekciZamanlayici); bekciZamanlayici = null; }
  }

  function bitisBildir(secenek, sonuc) {
    if (typeof secenek?.onBitti !== 'function') return;
    if (secenek.sira !== undefined && secenek.sira !== konusmaSira) return;
    if (secenek._bittiBildirildi) return;
    secenek._bittiBildirildi = true;
    try { secenek.onBitti(sonuc); } catch {}
  }

  function durdur() {
    konusmaSira++;
    zamanlayicilariTemizle();
    aktifKonusma = null;
    try {
      const synth = globalThis.speechSynthesis;
      if (synth && (synth.speaking || synth.pending)) synth.cancel();
    } catch {}
  }

  // Deneme sırası: seçilen ses → yerel Sırpça ses → hr-HR → sr-RS (sesi sistem seçsin) → dil belirtmeden.
  function denemeAdimlari() {
    const liste = [];
    const gorulen = new Set();
    const ekle = (ses, lang) => {
      const anahtar = `${ses ? (ses.voiceURI || ses.name || '') : ''}|${lang}`;
      if (gorulen.has(anahtar)) return;
      gorulen.add(anahtar);
      liste.push({ ses, lang });
    };
    if (seciliSirpcaSes) ekle(seciliSirpcaSes, seciliSirpcaSes.lang || 'sr-RS');
    if (yerelSirpcaSes) ekle(yerelSirpcaSes, yerelSirpcaSes.lang || 'sr-RS');
    ekle(null, 'sr-RS');
    ekle(null, 'hr-HR');
    ekle(null, '');
    return liste.slice(0, 4);
  }

  function tarayiciCal(metin, hiz, secenek = {}) {
    const synth = globalThis.speechSynthesis;
    const Utterance = globalThis.SpeechSynthesisUtterance;
    if (!synth || typeof Utterance !== 'function') {
      if (!secenek.oto) toastBildir('Tarayıcı seslendirmeyi desteklemiyor');
      bitisBildir(secenek, { ok: false, kaynak: 'tarayici' });
      return;
    }
    sesSec();
    zamanlayicilariTemizle();
    const adimlar = denemeAdimlari();
    const adim = Math.min(secenek.adim || 0, adimlar.length - 1);
    const hedef = adimlar[adim];
    const sonAdimMi = adim >= adimlar.length - 1;
    const u = new Utterance(metin);
    if (hedef.lang) u.lang = hedef.lang;
    if (hedef.ses) u.voice = hedef.ses;
    u.rate = clamp(Number(hiz) || tercihOku().hiz || 0.95, 0.5, 2.0);

    let basladi = false;
    let bitti = false;
    aktifKonusma = u;
    const t0 = Date.now();
    const iz = (olay, ek) => {
      try { secenek.izle?.({ olay, ek: ek || '', ms: Date.now() - t0, adim, lang: hedef.lang, ses: hedef.ses ? `${hedef.ses.name} (${hedef.ses.localService === false ? 'ağ' : 'yerel'})` : 'sistem varsayılanı' }); } catch {}
    };

    const bekciTemizle = () => {
      if (bekciZamanlayici) { clearTimeout(bekciZamanlayici); bekciZamanlayici = null; }
    };
    const gecerliMi = () => !(secenek.sira !== undefined && secenek.sira !== konusmaSira);

    // Bu deneme çalışmadı: sıradaki sese geç; hepsi tükendiyse başarısızlığı bildir.
    const sonrakiniDene = (neden) => {
      if (!gecerliMi()) return;
      if (!sonAdimMi) {
        try { synth.cancel(); } catch {}
        secenek.adim = adim + 1;
        const t = setTimeout(() => {
          konusmaZamanlayici = null;
          if (gecerliMi()) tarayiciCal(metin, hiz, secenek);
        }, 80);
        t?.unref?.();
        konusmaZamanlayici = t;
        return;
      }
      if (neden === 'not-allowed') {
        if (!secenek.oto) toastBildir('Ses için ekrana dokun veya cihaz sesini aç');
        bitisBildir(secenek, { ok: false, kaynak: 'tarayici' });
        return;
      }
      tarayiciBasarisiz = true;
      durumBildir();
      if (!secenek.oto) toastBildir('Cihazda Sırpça ses çalışmadı. Sistem ayarlarından Sırpça veya Hırvatça TTS paketi kurabilirsin.', 3800);
      bitisBildir(secenek, { ok: false, kaynak: 'tarayici' });
    };

    u.onstart = () => {
      iz('başladı');
      if (aktifKonusma !== u) return;
      basladi = true;
      tarayiciBasarisiz = false;
      bekciTemizle();
      durumBildir();
    };

    u.onend = () => {
      iz('bitti');
      if (bitti) return;
      bitti = true;
      bekciTemizle();
      if (aktifKonusma === u) aktifKonusma = null;
      bitisBildir(secenek, { ok: true, kaynak: 'tarayici' });
    };

    u.onerror = ev => {
      iz('hata', ev?.error || '?');
      if (bitti) return;
      bitti = true;
      bekciTemizle();
      if (aktifKonusma === u) aktifKonusma = null;
      const err = ev?.error || '';
      if (err === 'canceled' || err === 'interrupted') return;
      if (!gecerliMi()) return;
      sonrakiniDene(err);
    };

    const gonder = () => {
      if (aktifKonusma !== u || !gecerliMi()) return;
      try {
        if (synth.paused && typeof synth.resume === 'function') synth.resume();
        synth.speak(u);
        iz('gönderildi', `speaking=${synth.speaking} pending=${synth.pending} paused=${synth.paused}`);
      } catch {
        bitti = true;
        aktifKonusma = null;
        sonrakiniDene('speak');
        return;
      }
      // Ağ sesleri / ilk açılış telefonda saniyelerce gecikebilir; konuşma sürüyorsa asla iptal etme.
      const bekleMs = hedef.ses && hedef.ses.localService === false ? 6000 : 3500;
      const t = setTimeout(() => {
        if (aktifKonusma !== u || basladi || bitti || !gecerliMi()) return;
        let suruyor = false;
        try { suruyor = Boolean(synth.speaking); } catch {}
        if (suruyor) return;
        bitti = true;
        aktifKonusma = null;
        iz('zaman aşımı', `speaking=${(() => { try { return synth.speaking; } catch { return '?'; } })()}`);
        sonrakiniDene('timeout');
      }, bekleMs);
      t?.unref?.();
      bekciZamanlayici = t;
    };

    const mesgul = Boolean(synth.speaking || synth.pending);
    if (mesgul) {
      try { synth.cancel(); } catch {}
      const kt = setTimeout(() => { konusmaZamanlayici = null; gonder(); }, 60);
      kt?.unref?.();
      konusmaZamanlayici = kt;
    } else {
      gonder();
    }
  }

  function seslendir(metin, hiz, secenek = {}) {
    const s = String(metin ?? '').trim();
    if (!s) {
      if (typeof secenek?.onBitti === 'function') try { secenek.onBitti({ ok: false, kaynak: 'bos' }); } catch {}
      return;
    }
    if (globalThis.sessizModMu?.() && !secenek?.zorla) {
      if (!secenek?.oto) toastBildir('Sessiz mod açık — dinlemek için üstteki hoparlör simgesine tıkla.', 2800);
      if (typeof secenek?.onBitti === 'function') try { secenek.onBitti({ ok: false, kaynak: 'sessiz' }); } catch {}
      return;
    }
    if (!('speechSynthesis' in globalThis) || typeof globalThis.SpeechSynthesisUtterance !== 'function') {
      if (!secenek?.oto) toastBildir('Tarayıcı seslendirmeyi desteklemiyor');
      if (typeof secenek?.onBitti === 'function') try { secenek.onBitti({ ok: false, kaynak: 'yok' }); } catch {}
      return;
    }
    const sira = ++konusmaSira;
    const sec = { ...secenek, sira, _bittiBildirildi: false };
    const etkinHiz = hiz !== undefined && hiz !== null ? hiz : tercihOku().hiz;
    tarayiciCal(s, etkinHiz, sec);
  }

  function sesVar() {
    return Boolean('speechSynthesis' in globalThis && typeof globalThis.SpeechSynthesisUtterance === 'function');
  }

  function ayarPaneliHtml() {
    const t = tercihOku();
    sesSec();
    const secenekler = [
      `<option value="" ${!t.sesURI ? 'selected' : ''}>Otomatik (en iyi Sırpça / Hırvatça / Boşnakça)</option>`,
      ...uygunSesler.map(v => {
        const uri = v.voiceURI || v.name || '';
        const secili = t.sesURI && t.sesURI === uri ? 'selected' : '';
        const etiket = `${v.name || 'Ses'} (${v.lang || 'sr'})`;
        return `<option value="${esc(uri)}" ${secili}>${esc(etiket)}</option>`;
      }),
    ].join('');
    const durumBilgi = sirpcaSesHazirMi()
      ? `Etkin ses: ${esc(sesDurumu())}.`
      : 'Cihazında Sırpça sistem sesi görünmüyor. Windows/Android dil paketlerinden Sırpça (sr-Latn-RS / sr-RS) veya Hırvatça (hr-HR) ekleyebilirsin; dikte olmadan tüm çalışma akışları eksiksiz çalışır.';
    return `<div id="ses-ayar-bolum" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
      <label class="ayar"><span>Tarayıcı sesi<br><span class="small muted">Öncelik: sr-Latn-RS → sr-RS → hr-HR → bs-BA (Doğal/Çevrimiçi sesler önce).</span></span>
        <select id="ses-secim">${secenekler}</select></label>
      <label class="ayar"><span>Konuşma hızı (<b id="ses-hiz-etiket">${Number(t.hiz).toFixed(2)}×</b>)<br><span class="small muted">Kart ve dinleme parçalarında kullanılacak temel hız.</span></span>
        <input id="ses-hiz" type="range" min="0.65" max="1.25" step="0.05" value="${Number(t.hiz).toFixed(2)}"></label>
      <div class="row" style="margin-top:8px">
        <button class="btn primary" id="ses-test" type="button">Sesi test et</button>
      </div>
      <p id="ses-indir-durum" class="small muted" role="status" style="margin-top:6px">${durumBilgi}</p>
    </div>`;
  }

  function ayarPaneliBagla(yenidenCiz) {
    const doc = globalThis.document;
    const secEl = doc?.getElementById?.('ses-secim');
    const hizEl = doc?.getElementById?.('ses-hiz');
    const hizEtiket = doc?.getElementById?.('ses-hiz-etiket');
    const testBtn = doc?.getElementById?.('ses-test');
    if (secEl) {
      secEl.onchange = () => {
        tercihYaz({ sesURI: secEl.value });
        yenidenCiz?.();
      };
    }
    if (hizEl) {
      hizEl.oninput = () => {
        if (hizEtiket) hizEtiket.textContent = `${Number(hizEl.value).toFixed(2)}×`;
      };
      hizEl.onchange = () => {
        tercihYaz({ hiz: Number(hizEl.value) });
        if (hizEtiket) hizEtiket.textContent = `${tercihOku().hiz.toFixed(2)}×`;
      };
    }
    if (testBtn) {
      testBtn.onclick = () => {
        const durumEl = doc?.getElementById?.('ses-indir-durum');
        const satirlar = [`Ses sayısı: ${tumSesler.length}, uygun: ${uygunSesler.length}, çevrimiçi: ${globalThis.navigator?.onLine}`];
        const yaz = () => { if (durumEl) durumEl.textContent = 'Tanı: ' + satirlar.join(' | '); };
        yaz();
        seslendir('Dobar dan! Kako ste danas?', tercihOku().hiz, {
          oto: false,
          izle: o => { satirlar.push(`#${o.adim} ${o.ses} ${o.lang || '-'}: ${o.olay}${o.ek ? ' ' + o.ek : ''} @${o.ms}ms`); yaz(); },
          onBitti: r => { satirlar.push(`sonuç: ${r?.ok ? 'ok' : 'başarısız'}`); yaz(); },
        });
      };
    }
  }

  let baslatildi = false;
  async function baslat(cb) {
    if (cb) durumDegistiCb = cb;
    sesSec();
    durumBildir();
    if (baslatildi) return;
    baslatildi = true;
    const synth = globalThis.speechSynthesis;
    if (synth) {
      try {
        if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', () => { sesSec(); durumBildir(); });
        else synth.onvoiceschanged = () => { sesSec(); durumBildir(); };
      } catch {}
      for (const ms of [300, 1500]) {
        const t = setTimeout(() => {
          if (tumSesler.length === 0) { sesSec(); durumBildir(); }
        }, ms);
        t?.unref?.();
      }
    }
    const doc = globalThis.document;
    if (doc?.addEventListener) {
      doc.addEventListener('visibilitychange', () => {
        if (doc.hidden) durdur();
      });
      const ilkKilit = () => {
        try { globalThis.speechSynthesis?.getVoices?.(); } catch {}
      };
      doc.addEventListener('pointerdown', ilkKilit, { once: true, capture: true, passive: true });
      doc.addEventListener('keydown', ilkKilit, { once: true, capture: true, passive: true });
    }
  }

  const sesMotoru = {
    baslat,
    sesVar,
    sirpcaSesHazirMi,
    tarayiciSesi: () => seciliSirpcaSes,
    uygunSesleriAl: () => uygunSesler.slice(),
    sesDurumu,
    seslendir,
    durdur,
    tercihOku,
    tercihYaz,
    ayarPaneliHtml,
    ayarPaneliBagla,
    _ic: {
      sesSec,
      dilPuani,
      durumSifirla: () => {
        tumSesler = []; uygunSesler = []; seciliSirpcaSes = null; yerelSirpcaSes = null;
        tarayiciBasarisiz = false; aktifKonusma = null;
        zamanlayicilariTemizle();
      },
      tarayiciBasarisizAyarla: v => { tarayiciBasarisiz = Boolean(v); },
    },
  };

  globalThis.sesMotoru = sesMotoru;
  if (typeof module !== 'undefined' && module.exports) module.exports = sesMotoru;
})();
