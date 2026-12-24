'use strict';

// Sırpça FSRS — Ses Motoru: önceden üretilmiş sinir ağı Sırpça sesleri (MP3, <audio>) → yedek olarak tarayıcı TTS (Sırpça → Hırvatça/Boşnakça)
(() => {
  const ORTAK = globalThis.ortak || (typeof require === 'function' ? require('./ortak.js') : null);
  const TERCIH_ANAHTAR = 'sirpca-ses-tercih';
  // Eski sürümün indirdiği Piper modeli (~107 MB); artık kullanılmıyor, açılışta silinir.
  const ESKI_PIPER_CACHE = 'sirpca-ses-v1';
  const MODLAR = ['otomatik', 'tarayici'];

  const VARSAYILAN_TERCIH = { sesURI: '', hiz: 0.95, mod: 'otomatik' };
  const SESSIZ_WAV_URI = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  // Hazır seslerin yeri: ses.js'nin yanındaki medya/kart/ (gunluk/ders.html gibi alt sayfalarda da doğru çözülsün).
  const HAZIR_TABAN = (() => {
    try {
      const src = globalThis.document?.currentScript?.src;
      if (src) return new URL('medya/kart/', src).href;
    } catch {}
    return 'medya/kart/';
  })();

  const esc = ORTAK.esc;
  const clamp = ORTAK.clamp;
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
  let hazirDizin = null;
  let oynatici = null;
  let kilitAcildi = false;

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
            mod: MODLAR.includes(p.mod) ? p.mod : VARSAYILAN_TERCIH.mod,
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
    if (!MODLAR.includes(guncel.mod)) guncel.mod = VARSAYILAN_TERCIH.mod;
    delete guncel.model;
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

  function tarayiciHazirMi() {
    return Boolean(seciliSirpcaSes && !tarayiciBasarisiz);
  }

  function hazirKullanilir() {
    return Boolean(hazirDizin) && tercihOku().mod !== 'tarayici';
  }

  function sirpcaSesHazirMi() {
    return hazirKullanilir() || tarayiciHazirMi();
  }

  function sesDurumu() {
    if (hazirKullanilir()) {
      const yedek = seciliSirpcaSes && !tarayiciBasarisiz ? ` · yedek: ${seciliSirpcaSes.name || 'tarayıcı'}` : '';
      return `Hazır Sırpça ses (${hazirDizin.tam.size} kayıt)${yedek}`;
    }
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

  // ------------------------------------------------------------ hazır (önceden üretilmiş) sesler
  // Kart/kelime/cümle sesleri sr-RS sinir ağı sesiyle önceden MP3 olarak üretilir (scripts/kart_sesleri_uret.py).
  // <audio> ile çalınır: konu anlatımı videoları gibi telefonda cihaz TTS'ine bağlı kalmadan güvenilir çalar.
  const anahtarTam = s => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
  const anahtarGevsek = s => anahtarTam(s).toLocaleLowerCase('sr-Latn')
    .replace(/[.,!?;:…"'„“”«»()\[\]–—-]+/g, ' ').replace(/\s+/g, ' ').trim();

  function hazirDizinKur(veri) {
    const dosyalar = veri && typeof veri === 'object' ? (veri.dosyalar || {}) : {};
    const tam = new Map();
    const gevsek = new Map();
    for (const [metin, ad] of Object.entries(dosyalar)) {
      if (typeof ad !== 'string' || !/^[0-9a-f]{6,40}$/.test(ad)) continue;
      tam.set(anahtarTam(metin), ad);
      const g = anahtarGevsek(metin);
      if (g && !gevsek.has(g)) gevsek.set(g, ad);
    }
    hazirDizin = tam.size ? { tam, gevsek, ses: String(veri?.ses || '') } : null;
    durumBildir();
  }

  function hazirSesBul(metin) {
    if (!hazirDizin) return null;
    const ad = hazirDizin.tam.get(anahtarTam(metin)) || hazirDizin.gevsek.get(anahtarGevsek(metin));
    return ad ? HAZIR_TABAN + ad + '.mp3' : null;
  }

  async function hazirDizinYukle() {
    if (hazirDizin || typeof fetch !== 'function') return;
    try {
      const r = await fetch(HAZIR_TABAN + 'dizin.json');
      if (r.ok) hazirDizinKur(await r.json());
    } catch {}
  }

  function oynaticiAl() {
    if (!oynatici && typeof Audio !== 'undefined') {
      oynatici = new Audio();
      oynatici.preload = 'auto';
    }
    return oynatici;
  }

  // Mobilde ses ancak kullanıcı dokunuşuyla açılır: ilk dokunuşta sessiz bir WAV çalıp oynatıcının kilidini aç.
  function oynaticiKilitAc() {
    if (kilitAcildi) return;
    const a = oynaticiAl();
    if (!a) return;
    kilitAcildi = true;
    try {
      a.muted = true;
      a.src = SESSIZ_WAV_URI;
      const p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(() => { if (a.src === SESSIZ_WAV_URI) a.pause(); a.muted = false; }).catch(() => { a.muted = false; });
      } else {
        a.muted = false;
      }
    } catch {
      try { a.muted = false; } catch {}
    }
  }

  // Service worker ses dosyalarını medya önbelleğine alır; burada yalnız hepsini sırayla istiyoruz.
  async function hepsiniIndir(ilerleme) {
    await hazirDizinYukle();
    if (!hazirDizin || typeof fetch !== 'function') return { toplam: 0, biten: 0, hata: 0 };
    const adlar = [...new Set(hazirDizin.tam.values())];
    const durum = { toplam: adlar.length, biten: 0, hata: 0 };
    let i = 0;
    const isci = async () => {
      while (i < adlar.length) {
        const ad = adlar[i++];
        try { const r = await fetch(HAZIR_TABAN + ad + '.mp3'); if (!r.ok) durum.hata++; else await r.arrayBuffer(); } catch { durum.hata++; }
        durum.biten++;
        if (durum.biten % 25 === 0 || durum.biten === durum.toplam) try { ilerleme?.({ ...durum }); } catch {}
      }
    };
    await Promise.all(Array.from({ length: 6 }, isci));
    return durum;
  }

  function hazirCal(metin, url, hiz, secenek = {}) {
    const sira = secenek.sira ?? konusmaSira;
    const t0 = Date.now();
    const iz = (olay, ek) => { try { secenek.izle?.({ olay, ek: ek || '', ms: Date.now() - t0, adim: 'H', lang: 'sr', ses: 'Hazır ses' }); } catch {} };
    const a = oynaticiAl();
    if (!a) return false;
    konusmaSustur();
    let yedekte = false;
    const yedegeGec = (neden) => {
      if (yedekte || sira !== konusmaSira || secenek._bittiBildirildi) return;
      yedekte = true;
      a.onended = null; a.onerror = null;
      iz('hata', neden);
      // Hazır ses çalınamadı (ör. çevrimdışı ve önbellekte yok): cihaz sesini dene.
      tarayiciCal(metin, hiz, secenek);
    };
    try {
      a.onended = null; a.onerror = null;
      a.pause();
      a.muted = false;
      a.src = url;
      a.playbackRate = clamp((Number(hiz) || 0.95) / 0.95, 0.5, 2.0);
      if ('preservesPitch' in a) a.preservesPitch = true;
      a.onended = () => {
        a.onended = null; a.onerror = null;
        iz('bitti');
        bitisBildir(secenek, { ok: true, kaynak: 'hazir' });
      };
      a.onerror = () => yedegeGec(`medya ${a.error?.code ?? '?'}`);
      iz('yükleniyor');
      const p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(() => iz('başladı')).catch(e => {
          if (e?.name === 'AbortError' || sira !== konusmaSira) return;
          if (e?.name === 'NotAllowedError') {
            iz('hata', 'NotAllowedError');
            if (!secenek.oto) toastBildir('Ses için ekrana bir kez dokun');
            bitisBildir(secenek, { ok: false, kaynak: 'hazir' });
            return;
          }
          yedegeGec(`${e?.name || ''} ${e?.message || ''}`.trim());
        });
      }
    } catch (e) {
      yedegeGec(e?.message || 'oynatıcı');
    }
    return true;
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

  // Yeni istek gelince çalan kaydı hemen sustur; tarayıcı konuşmasını tarayiciCal kendi sırasıyla iptal eder.
  function oynaticiSustur() {
    try {
      if (!oynatici) return;
      oynatici.onended = null;
      oynatici.onerror = null;
      if (!oynatici.paused) {
        oynatici.pause();
        oynatici.currentTime = 0;
      }
    } catch {}
  }

  function konusmaSustur() {
    zamanlayicilariTemizle();
    aktifKonusma = null;
    try {
      const synth = globalThis.speechSynthesis;
      if (synth && (synth.speaking || synth.pending)) synth.cancel();
    } catch {}
  }

  function durdur() {
    konusmaSira++;
    konusmaSustur();
    oynaticiSustur();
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
      // Son denemede de iptal et: başarısız bildirilen metin sonradan okunmasın.
      try { synth.cancel(); } catch {}
      if (!sonAdimMi) {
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
      if (!secenek.oto) toastBildir('Bu metin için hazır ses yok ve cihazdaki Sırpça ses çalışmadı.', 3400);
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
    const sira = ++konusmaSira;
    const sec = { ...secenek, sira, _bittiBildirildi: false };
    oynaticiSustur();
    if (!sec.oto) oynaticiKilitAc();
    const t = tercihOku();
    const etkinHiz = hiz !== undefined && hiz !== null ? hiz : t.hiz;
    const tarayiciVar = 'speechSynthesis' in globalThis && typeof globalThis.SpeechSynthesisUtterance === 'function';

    if (t.mod !== 'tarayici') {
      const url = hazirSesBul(s);
      if (url && hazirCal(s, url, etkinHiz, sec)) return;
    }
    if (!tarayiciVar) {
      if (!sec.oto) toastBildir('Bu metin için hazır ses yok ve tarayıcı seslendirmeyi desteklemiyor.', 3400);
      bitisBildir(sec, { ok: false, kaynak: 'yok' });
      return;
    }
    tarayiciCal(s, etkinHiz, sec);
  }

  function sesVar() {
    return Boolean(('speechSynthesis' in globalThis && typeof globalThis.SpeechSynthesisUtterance === 'function') || hazirKullanilir());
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
    const durumBilgi = hazirKullanilir()
      ? `Etkin ses: ${esc(sesDurumu())}. Kart, kelime ve cümleler hazır kayıtlarla çalınır; kaydı olmayan metinlerde cihaz sesi denenir.`
      : sirpcaSesHazirMi()
        ? `Etkin ses: ${esc(sesDurumu())}.`
        : 'Hazır ses listesi yüklenemedi ve cihazında çalışan bir Sırpça ses yok. İnternete bağlanıp uygulamayı yeniden aç.';
    return `<div id="ses-ayar-bolum" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
      <label class="ayar"><span>Ses kaynağı<br><span class="small muted">Hazır ses: doğal Sırpça kayıtlar (önerilen). Dinlenen kayıtlar çevrimdışı için saklanır.</span></span>
        <select id="ses-mod">
          <option value="otomatik" ${t.mod === 'otomatik' ? 'selected' : ''}>Hazır Sırpça ses (yedek: cihaz sesi)</option>
          <option value="tarayici" ${t.mod === 'tarayici' ? 'selected' : ''}>Yalnız cihaz / tarayıcı sesi</option>
        </select></label>
      <label class="ayar"><span>Tarayıcı sesi<br><span class="small muted">Öncelik: sr-Latn-RS → sr-RS → hr-HR → bs-BA (Doğal/Çevrimiçi sesler önce).</span></span>
        <select id="ses-secim">${secenekler}</select></label>
      <label class="ayar"><span>Konuşma hızı (<b id="ses-hiz-etiket">${Number(t.hiz).toFixed(2)}×</b>)<br><span class="small muted">Kart ve dinleme parçalarında kullanılacak temel hız.</span></span>
        <input id="ses-hiz" type="range" min="0.65" max="1.25" step="0.05" value="${Number(t.hiz).toFixed(2)}"></label>
      <div class="row" style="margin-top:8px">
        <button class="btn primary" id="ses-test" type="button">Sesi test et</button>
        ${hazirKullanilir() && typeof caches !== 'undefined' ? '<button class="btn" id="ses-hepsini-indir" type="button">Tüm sesleri çevrimdışı için indir (~55 MB)</button>' : ''}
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
    const modEl = doc?.getElementById?.('ses-mod');
    if (modEl) {
      modEl.onchange = () => {
        tercihYaz({ mod: modEl.value });
        yenidenCiz?.();
      };
    }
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
    const indirBtn = doc?.getElementById?.('ses-hepsini-indir');
    if (indirBtn) {
      indirBtn.onclick = async () => {
        const durumEl = doc?.getElementById?.('ses-indir-durum');
        indirBtn.disabled = true;
        try {
          const sonuc = await hepsiniIndir(p => { if (durumEl) durumEl.textContent = `İndiriliyor… ${p.biten}/${p.toplam}`; });
          if (durumEl) durumEl.textContent = sonuc.hata ? `${sonuc.biten - sonuc.hata}/${sonuc.toplam} ses indirildi; ${sonuc.hata} tanesi indirilemedi (tekrar deneyebilirsin).` : `Tüm sesler (${sonuc.toplam}) çevrimdışı kullanıma hazır.`;
        } finally { indirBtn.disabled = false; }
      };
    }
    if (testBtn) {
      testBtn.onclick = () => {
        const durumEl = doc?.getElementById?.('ses-indir-durum');
        const satirlar = [`mod: ${tercihOku().mod}, hazır: ${hazirDizin ? hazirDizin.tam.size : 'yok'}, ses sayısı: ${tumSesler.length}, uygun: ${uygunSesler.length}, çevrimiçi: ${globalThis.navigator?.onLine}`];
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
    await hazirDizinYukle();
    durumBildir();
    if (baslatildi) return;
    baslatildi = true;
    // Eski sürümün indirdiği Piper modelini (~107 MB) ve tercihini temizle.
    try { if (typeof caches !== 'undefined') void caches.delete(ESKI_PIPER_CACHE).catch(() => {}); } catch {}
    try {
      const ham = JSON.parse(globalThis.localStorage?.getItem(TERCIH_ANAHTAR) || 'null');
      if (ham && (ham.mod === 'dahili' || 'model' in ham)) tercihYaz({ mod: ham.mod === 'dahili' ? 'otomatik' : tercihOku().mod });
    } catch {}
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
        oynaticiKilitAc();
      };
      doc.addEventListener('pointerdown', ilkKilit, { once: true, capture: true, passive: true });
      doc.addEventListener('keydown', ilkKilit, { once: true, capture: true, passive: true });
    }
  }

  const sesMotoru = {
    baslat,
    hazirSesBul,
    hepsiniIndir,
    sesVar,
    sirpcaSesHazirMi,
    tarayiciSesi: () => seciliSirpcaSes,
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
        hazirDizin = null; oynatici = null; kilitAcildi = false;
        zamanlayicilariTemizle();
      },
      hazirDizinKur,
      oynaticiAyarla: a => { oynatici = a; kilitAcildi = true; },
    },
  };

  globalThis.sesMotoru = sesMotoru;
  if (typeof module !== 'undefined' && module.exports) module.exports = sesMotoru;
})();
