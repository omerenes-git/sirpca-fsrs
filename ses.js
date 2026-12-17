'use strict';

// Sırpça FSRS — Çift Katmanlı Ses Motoru (Tarayıcı TTS: Sırpça → Hırvatça/Boşnakça yedekli + Çevrimdışı Dahili Piper WASM)
(() => {
  const TERCIH_ANAHTAR = 'sirpca-ses-tercih';
  const CACHE_ADI = 'sirpca-ses-v1';
  const ORT_JS = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/+esm';
  const ORT_WASM_BASE = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/';
  const PIPER_JS = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web@1.0.3/dist/piper-DeOu3H9E.js/+esm';
  const PIPER_WASM = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.wasm';
  const PIPER_DATA = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.data';

  // Piper sr_RS sesi (espeak-ng Sırpça fonemleştirme). Lisans: CC BY-NC-SA 4.0 (kişisel kullanım).
  const MODELLER = {
    serbski: {
      ad: 'Sırpça · serbski_institut (2 konuşmacı)',
      id: 'sr_RS-serbski_institut-medium',
      boyut: '~77 MB',
      toplamBoyut: '~107 MB',
      onnxBayt: 76733615,
      url: 'https://huggingface.co/diffusionstudio/piper-voices/resolve/main/sr/sr_RS/serbski_institut/medium/sr_RS-serbski_institut-medium.onnx',
    },
  };
  const MODLAR = ['otomatik', 'tarayici', 'dahili'];

  const VARSAYILAN_TERCIH = { sesURI: '', hiz: 0.95, mod: 'otomatik', model: 'serbski' };
  const SESSIZ_WAV_URI = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  const MAX_WAV_ONBELLEK = 64;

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
  let dahiliHazir = false;
  let indiriliyor = false;
  let indirmeSozu = null;
  let yuklenenModel = null;
  let piperSession = null;
  let piperPhonemize = null;
  let blobUrller = [];
  let sentezKuyrugu = Promise.resolve();
  const wavLru = new Map();
  let oynatici = null;
  let kilitAcildi = false;
  let dahiliSentezOverride = null;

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
            model: MODELLER[p.model] ? p.model : VARSAYILAN_TERCIH.model,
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
    if (!MODELLER[guncel.model]) guncel.model = VARSAYILAN_TERCIH.model;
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

  function sirpcaSesHazirMi() {
    const mod = tercihOku().mod;
    if (mod === 'dahili') return dahiliHazir;
    if (mod === 'tarayici') return tarayiciHazirMi();
    return tarayiciHazirMi() || dahiliHazir;
  }

  function sesDurumu() {
    const t = tercihOku();
    const dahiliAd = `Dahili çevrimdışı (${modelBilgi(t.model).ad})`;
    if (t.mod === 'dahili') return dahiliHazir ? dahiliAd : 'Dahili ses indirilmedi';
    if (t.mod === 'otomatik' && dahiliHazir && !tarayiciHazirMi()) return dahiliAd;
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

  // ------------------------------------------------------------ dahili (Piper WASM) ses
  function wasmSimdDestekli() {
    try {
      if (typeof WebAssembly === 'undefined' || typeof WebAssembly.validate !== 'function') return false;
      return WebAssembly.validate(new Uint8Array([
        0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0,
        10, 30, 1, 28, 0, 65, 0, 253, 15, 253, 12, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 253, 186, 1, 26, 11,
      ]));
    } catch { return false; }
  }

  function ortWasmDosyaAdi() {
    return wasmSimdDestekli() ? 'ort-wasm-simd.wasm' : 'ort-wasm.wasm';
  }

  function modelBilgi(anahtar) {
    return MODELLER[anahtar] || MODELLER[VARSAYILAN_TERCIH.model];
  }

  function modelDosyalari(anahtar) {
    const m = modelBilgi(anahtar);
    const ortWasm = ortWasmDosyaAdi();
    return [
      { ad: 'ort.js', url: ORT_JS, mime: 'text/javascript', tahmini: 570000 },
      { ad: ortWasm, url: ORT_WASM_BASE + ortWasm, mime: 'application/wasm', tahmini: ortWasm === 'ort-wasm-simd.wasm' ? 10600000 : 9500000 },
      { ad: 'piper.js', url: PIPER_JS, mime: 'text/javascript', tahmini: 120000 },
      { ad: 'piper_phonemize.wasm', url: PIPER_WASM, mime: 'application/wasm', tahmini: 640000 },
      { ad: 'piper_phonemize.data', url: PIPER_DATA, mime: 'application/octet-stream', tahmini: 18100000 },
      { ad: 'model.json', url: m.url + '.json', mime: 'application/json', tahmini: 10000 },
      { ad: 'model.onnx', url: m.url, mime: 'application/octet-stream', tahmini: m.onnxBayt || 50000000 },
    ];
  }

  function pcm2wavBuffer(pcm, sampleRate = 22050) {
    const n = pcm?.length || 0;
    const buf = new ArrayBuffer(44 + n * 2);
    const v = new DataView(buf);
    const yaz = (off, str) => { for (let i = 0; i < str.length; i++) v.setUint8(off + i, str.charCodeAt(i)); };
    yaz(0, 'RIFF');
    v.setUint32(4, 36 + n * 2, true);
    yaz(8, 'WAVE');
    yaz(12, 'fmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    yaz(36, 'data');
    v.setUint32(40, n * 2, true);
    let p = 44;
    for (let i = 0; i < n; i++) {
      const x = Math.max(-1, Math.min(1, pcm[i] || 0));
      v.setInt16(p, x < 0 ? Math.round(x * 0x8000) : Math.round(x * 0x7FFF), true);
      p += 2;
    }
    return buf;
  }

  function pcm2wav(pcm, sampleRate = 22050) {
    const buf = pcm2wavBuffer(pcm, sampleRate);
    if (typeof Blob !== 'undefined') return new Blob([buf], { type: 'audio/wav' });
    return new Uint8Array(buf);
  }

  async function cacheAc() {
    if (typeof caches === 'undefined') return null;
    try { return await caches.open(CACHE_ADI); } catch { return null; }
  }

  async function hazirMi(modelAnahtar) {
    const cache = await cacheAc();
    if (!cache) return false;
    try {
      for (const d of modelDosyalari(modelAnahtar || tercihOku().model)) {
        if (!(await cache.match(d.url))) return false;
      }
      return true;
    } catch { return false; }
  }

  async function akisliIndir(url, mime, onIlerleme) {
    const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const toplam = Number(res.headers?.get?.('content-length')) || 0;
    if (!res.body || typeof res.body.getReader !== 'function') {
      const buf = await res.arrayBuffer();
      onIlerleme?.(buf.byteLength, toplam || buf.byteLength);
      return new Response(buf, { status: 200, headers: { 'Content-Type': mime } });
    }
    const reader = res.body.getReader();
    const parcalar = [];
    let yuklenen = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      parcalar.push(value);
      yuklenen += value.byteLength;
      onIlerleme?.(yuklenen, toplam);
    }
    return new Response(new Blob(parcalar, { type: mime }), { status: 200, headers: { 'Content-Type': mime } });
  }

  async function dahiliIndir(modelAnahtar, ilerlemeCb) {
    if (indirmeSozu) return indirmeSozu;
    const hedefModel = MODELLER[modelAnahtar] ? modelAnahtar : tercihOku().model;
    const cache = await cacheAc();
    if (!cache) throw new Error('Çevrimdışı ses önbelleği yalnız HTTPS veya localhost üzerinde çalışır.');
    indiriliyor = true;
    durumBildir();
    indirmeSozu = (async () => {
      try {
        const dosyalar = modelDosyalari(hedefModel);
        const toplamTahmini = dosyalar.reduce((t, d) => t + d.tahmini, 0);
        let tamamlananTaban = 0;
        for (const d of dosyalar) {
          if (!(await cache.match(d.url))) {
            const resp = await akisliIndir(d.url, d.mime, (yuklenen, gercekToplam) => {
              const dosyaToplam = gercekToplam || d.tahmini;
              const yuzde = Math.min(99, Math.round(100 * (tamamlananTaban + Math.min(yuklenen, dosyaToplam)) / toplamTahmini));
              try { ilerlemeCb?.({ dosya: d.ad, yuklenen, toplam: dosyaToplam, yuzde }); } catch {}
            });
            await cache.put(d.url, resp);
          }
          tamamlananTaban += d.tahmini;
          try { ilerlemeCb?.({ dosya: d.ad, yuklenen: d.tahmini, toplam: d.tahmini, yuzde: Math.min(100, Math.round(100 * tamamlananTaban / toplamTahmini)) }); } catch {}
        }
        oturumuSifirla();
        dahiliHazir = true;
        // Kullanıcı dahili sesi bilerek indirdi: cihaz sesi listede görünse de sessiz kalabildiği için dahiliyi kullan.
        tercihYaz({ model: hedefModel, mod: 'dahili' });
        return true;
      } finally {
        indiriliyor = false;
        indirmeSozu = null;
        durumBildir();
      }
    })();
    return indirmeSozu;
  }

  function wavOnbellegiTemizle() {
    for (const url of wavLru.values()) {
      try { globalThis.URL?.revokeObjectURL?.(url); } catch {}
    }
    wavLru.clear();
  }

  function oturumuSifirla() {
    yuklenenModel = null;
    piperSession = null;
    piperPhonemize = null;
    for (const url of blobUrller) {
      try { globalThis.URL?.revokeObjectURL?.(url); } catch {}
    }
    blobUrller = [];
    wavOnbellegiTemizle();
  }

  async function dahiliSil() {
    oturumuSifirla();
    if (typeof caches !== 'undefined') {
      try { await caches.delete(CACHE_ADI); } catch {}
    }
    dahiliHazir = false;
    if (tercihOku().mod === 'dahili') tercihYaz({ mod: 'otomatik' });
    durumBildir();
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
        p.then(() => { a.pause(); a.muted = false; }).catch(() => { a.muted = false; });
      } else {
        a.muted = false;
      }
    } catch {
      try { a.muted = false; } catch {}
    }
  }

  async function onbellektenBlobUrl(cache, url, mime) {
    const resp = await cache.match(url);
    if (!resp) throw new Error(`Önbellekte eksik ses dosyası: ${url}`);
    const buf = await resp.arrayBuffer();
    const blobUrl = URL.createObjectURL(new Blob([buf], { type: mime }));
    blobUrller.push(blobUrl);
    return blobUrl;
  }

  async function piperOturumHazirla(modelAnahtar) {
    const hedef = MODELLER[modelAnahtar] ? modelAnahtar : VARSAYILAN_TERCIH.model;
    if (piperSession && yuklenenModel === hedef) return piperSession;
    const cache = await cacheAc();
    if (!cache || !(await hazirMi(hedef))) throw new Error('Dahili Sırpça ses dosyaları henüz indirilmedi.');
    oturumuSifirla();
    const m = modelBilgi(hedef);
    const ortWasmAd = ortWasmDosyaAdi();
    const [ortJsUrl, ortWasmUrl, piperJsUrl, piperWasmUrl, piperDataUrl, cfgResp, onnxResp] = await Promise.all([
      onbellektenBlobUrl(cache, ORT_JS, 'text/javascript'),
      onbellektenBlobUrl(cache, ORT_WASM_BASE + ortWasmAd, 'application/wasm'),
      onbellektenBlobUrl(cache, PIPER_JS, 'text/javascript'),
      onbellektenBlobUrl(cache, PIPER_WASM, 'application/wasm'),
      onbellektenBlobUrl(cache, PIPER_DATA, 'application/octet-stream'),
      cache.match(m.url + '.json'),
      cache.match(m.url),
    ]);
    const modelConfig = await cfgResp.json();
    const modelBuf = await onnxResp.arrayBuffer();
    const [ortMod, piperMod] = await Promise.all([import(ortJsUrl), import(piperJsUrl)]);
    const ort = ortMod.default || ortMod;
    if (ort.env) {
      if ('allowLocalModels' in ort.env) ort.env.allowLocalModels = false;
      if (ort.env.wasm) {
        ort.env.wasm.numThreads = 1;
        ort.env.wasm.simd = wasmSimdDestekli();
        ort.env.wasm.wasmPaths = { [ortWasmAd]: ortWasmUrl };
      }
    }
    piperPhonemize = piperMod.createPiperPhonemize;
    const ortSession = await ort.InferenceSession.create(modelBuf, { executionProviders: ['wasm'] });
    piperSession = { ort, ortSession, modelConfig, piperWasmUrl, piperDataUrl };
    yuklenenModel = hedef;
    return piperSession;
  }

  async function dahiliSentezle(metin, modelAnahtar, sira) {
    if (sira !== undefined && sira !== konusmaSira) return null;
    if (typeof dahiliSentezOverride === 'function') return dahiliSentezOverride(metin, modelAnahtar, sira);
    const lruAnahtar = `${modelAnahtar}|${metin}`;
    if (wavLru.has(lruAnahtar)) {
      const url = wavLru.get(lruAnahtar);
      wavLru.delete(lruAnahtar);
      wavLru.set(lruAnahtar, url);
      return url;
    }
    const job = sentezKuyrugu.then(async () => {
      if (sira !== undefined && sira !== konusmaSira) return null;
      if (wavLru.has(lruAnahtar)) return wavLru.get(lruAnahtar);
      const { ort, ortSession, modelConfig, piperWasmUrl, piperDataUrl } = await piperOturumHazirla(modelAnahtar);
      const giris = JSON.stringify([{ text: metin.trim() }]);
      const phonemeIds = await new Promise((resolve, reject) => {
        Promise.resolve(piperPhonemize({
          print: out => {
            try { resolve(JSON.parse(out).phoneme_ids); } catch (e) { reject(e); }
          },
          printErr: err => reject(new Error(String(err))),
          locateFile: yol => (yol.endsWith('.wasm') ? piperWasmUrl : yol.endsWith('.data') ? piperDataUrl : yol),
        })).then(mod => {
          mod.callMain(['-l', modelConfig.espeak?.voice || 'sr', '--input', giris, '--espeak_data', '/espeak-ng-data']);
        }).catch(reject);
      });
      const feeds = {
        input: new ort.Tensor('int64', BigInt64Array.from(phonemeIds, x => BigInt(x)), [1, phonemeIds.length]),
        input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(phonemeIds.length)]), [1]),
        scales: new ort.Tensor('float32', new Float32Array([
          modelConfig.inference?.noise_scale ?? 0.667,
          modelConfig.inference?.length_scale ?? 1,
          modelConfig.inference?.noise_w ?? 0.8,
        ]), [3]),
      };
      if (modelConfig.speaker_id_map && Object.keys(modelConfig.speaker_id_map).length) {
        feeds.sid = new ort.Tensor('int64', BigInt64Array.from([0n]), [1]);
      }
      const out = await ortSession.run(feeds);
      const pcm = out.output?.data || new Float32Array(0);
      const wavUrl = URL.createObjectURL(pcm2wav(pcm, modelConfig.audio?.sample_rate || 22050));
      if (wavLru.size >= MAX_WAV_ONBELLEK) {
        const ilk = wavLru.keys().next().value;
        try { URL.revokeObjectURL(wavLru.get(ilk)); } catch {}
        wavLru.delete(ilk);
      }
      wavLru.set(lruAnahtar, wavUrl);
      return wavUrl;
    });
    sentezKuyrugu = job.catch(() => {});
    return job;
  }

  async function dahiliCal(metin, hiz, secenek = {}) {
    const modelAnahtar = tercihOku().model;
    const sira = secenek.sira ?? konusmaSira;
    const t0 = Date.now();
    const iz = (olay, ek) => { try { secenek.izle?.({ olay, ek: ek || '', ms: Date.now() - t0, adim: 'D', lang: 'sr', ses: 'Dahili Piper' }); } catch {} };
    try {
      iz('sentezleniyor');
      const wavUrl = await dahiliSentezle(metin, modelAnahtar, sira);
      if (!wavUrl || sira !== konusmaSira) return;
      const a = oynaticiAl();
      if (!a) { iz('hata', 'Audio yok'); bitisBildir(secenek, { ok: false, kaynak: 'dahili' }); return; }
      a.onended = null;
      a.onerror = null;
      a.pause();
      a.muted = false;
      a.src = wavUrl;
      a.playbackRate = clamp(Number(hiz) || 0.95, 0.5, 2.0);
      if ('preservesPitch' in a) a.preservesPitch = true;
      a.onended = () => {
        a.onended = null;
        a.onerror = null;
        iz('bitti');
        bitisBildir(secenek, { ok: true, kaynak: 'dahili' });
      };
      a.onerror = () => {
        a.onended = null;
        a.onerror = null;
        iz('hata', `medya ${a.error?.code ?? '?'}`);
        bitisBildir(secenek, { ok: false, kaynak: 'dahili' });
      };
      await a.play();
      iz('başladı');
    } catch (e) {
      iz('hata', `${e?.name || ''} ${e?.message || ''}`.trim());
      if (!secenek.oto && e?.name === 'NotAllowedError') {
        toastBildir('Ses oynatmak için ekrana dokun');
      } else if (!secenek.oto && e?.name !== 'AbortError') {
        toastBildir(`Dahili ses oynatılamadı: ${e?.message || 'hata'}`, 3600);
      }
      if (e?.name !== 'AbortError') bitisBildir(secenek, { ok: false, kaynak: 'dahili' });
    }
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
    try {
      if (oynatici) {
        oynatici.onended = null;
        oynatici.onerror = null;
        if (!oynatici.paused) {
          oynatici.pause();
          oynatici.currentTime = 0;
        }
      }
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
      if (dahiliHazir && !secenek.dahiliYedekYok) {
        void dahiliCal(metin, hiz, secenek);
        return;
      }
      if (neden === 'not-allowed') {
        if (!secenek.oto) toastBildir('Ses için ekrana dokun veya cihaz sesini aç');
        bitisBildir(secenek, { ok: false, kaynak: 'tarayici' });
        return;
      }
      tarayiciBasarisiz = true;
      durumBildir();
      if (!secenek.oto) toastBildir('Cihazda Sırpça ses çalışmadı. Ayarlar → Seslendirme’den dahili çevrimdışı Sırpça sesi indirebilirsin.', 3800);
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
    if (!sec.oto) oynaticiKilitAc();
    const t = tercihOku();
    const etkinHiz = hiz !== undefined && hiz !== null ? hiz : t.hiz;
    const tarayiciVar = 'speechSynthesis' in globalThis && typeof globalThis.SpeechSynthesisUtterance === 'function';

    if (t.mod === 'dahili' && dahiliHazir) return void dahiliCal(s, etkinHiz, sec);
    if (t.mod === 'otomatik' && dahiliHazir) {
      sesSec();
      if (!tarayiciVar || !tarayiciHazirMi()) return void dahiliCal(s, etkinHiz, sec);
    }
    if (!tarayiciVar) {
      if (!sec.oto) toastBildir(t.mod === 'tarayici' ? 'Tarayıcı seslendirmeyi desteklemiyor' : 'Tarayıcı seslendirmeyi desteklemiyor — Ayarlar’dan dahili Sırpça sesi indirebilirsin.', 3400);
      bitisBildir(sec, { ok: false, kaynak: 'yok' });
      return;
    }
    if (t.mod === 'dahili' && !sec.oto) toastBildir('Dahili Sırpça ses henüz indirilmedi; tarayıcı sesi deneniyor.', 2600);
    if (t.mod === 'tarayici') sec.dahiliYedekYok = true; // yalnız tarayıcı: dahili yedeğe geçme
    tarayiciCal(s, etkinHiz, sec);
  }

  function sesVar() {
    return Boolean(('speechSynthesis' in globalThis && typeof globalThis.SpeechSynthesisUtterance === 'function') || dahiliHazir);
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
    const m = modelBilgi(t.model);
    const cacheDestek = typeof caches !== 'undefined';
    const durumBilgi = !cacheDestek
      ? 'Not: Dahili ses indirmek için uygulamayı https:// veya localhost üzerinden aç.'
      : sirpcaSesHazirMi()
        ? `Etkin ses: ${esc(sesDurumu())}.`
        : 'Cihazında çalışan bir Sırpça ses yok. Dahili çevrimdışı Sırpça sesi indirebilir ya da Android/Windows dil paketlerinden Sırpça veya Hırvatça ekleyebilirsin.';
    return `<div id="ses-ayar-bolum" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
      <label class="ayar"><span>Ses motoru<br><span class="small muted">Telefonda cihaz sesi listede görünüp ses çıkarmıyorsa <b>Dahili (çevrimdışı)</b> seç.</span></span>
        <select id="ses-mod">
          <option value="otomatik" ${t.mod === 'otomatik' ? 'selected' : ''}>Otomatik (tarayıcı → dahili)</option>
          <option value="tarayici" ${t.mod === 'tarayici' ? 'selected' : ''}>Yalnız tarayıcı sesi</option>
          <option value="dahili" ${t.mod === 'dahili' ? 'selected' : ''}>Dahili çevrimdışı Sırpça ses (Piper)</option>
        </select></label>
      <div class="row" style="margin-top:8px">
        <button class="btn" id="ses-indir" type="button" ${indiriliyor || !cacheDestek ? 'disabled' : ''}>${dahiliHazir ? 'Dahili Sırpça ses hazır ✓' : `Dahili Sırpça sesi indir (${esc(m.toplamBoyut)}, bir kez)`}</button>
        ${dahiliHazir ? '<button class="btn" id="ses-sil" type="button">Dahili sesi sil</button>' : ''}
      </div>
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
    const modEl = doc?.getElementById?.('ses-mod');
    const indirBtn = doc?.getElementById?.('ses-indir');
    const silBtn = doc?.getElementById?.('ses-sil');
    if (modEl) {
      modEl.onchange = () => {
        tercihYaz({ mod: modEl.value });
        yenidenCiz?.();
      };
    }
    if (indirBtn) {
      indirBtn.onclick = async () => {
        const durumEl = doc?.getElementById?.('ses-indir-durum');
        indirBtn.disabled = true;
        if (durumEl) durumEl.textContent = 'İndiriliyor… %0';
        try {
          await dahiliIndir(tercihOku().model, p => {
            if (durumEl) durumEl.textContent = `İndiriliyor (${p.dosya})… %${p.yuzde}`;
          });
          toastBildir('Dahili Sırpça ses hazır!');
          yenidenCiz?.();
        } catch (e) {
          if (durumEl) durumEl.textContent = `İndirilemedi: ${e?.message || 'bağlantı hatası'}`;
          indirBtn.disabled = false;
        }
      };
    }
    if (silBtn) {
      silBtn.onclick = async () => {
        await dahiliSil();
        toastBildir('Dahili ses silindi');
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
    if (testBtn) {
      testBtn.onclick = () => {
        const durumEl = doc?.getElementById?.('ses-indir-durum');
        const satirlar = [`mod: ${tercihOku().mod}, dahili: ${dahiliHazir ? 'hazır' : 'yok'}, ses sayısı: ${tumSesler.length}, uygun: ${uygunSesler.length}, çevrimiçi: ${globalThis.navigator?.onLine}`];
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
    dahiliHazir = await hazirMi(tercihOku().model);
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
        oynaticiKilitAc();
      };
      doc.addEventListener('pointerdown', ilkKilit, { once: true, capture: true, passive: true });
      doc.addEventListener('keydown', ilkKilit, { once: true, capture: true, passive: true });
    }
  }

  const sesMotoru = {
    MODELLER,
    baslat,
    hazirMi,
    dahiliIndir,
    dahiliSil,
    dahiliHazirMi: () => dahiliHazir,
    pcm2wav,
    pcm2wavBuffer,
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
      modelDosyalari,
      ortWasmDosyaAdi,
      durumSifirla: () => {
        tumSesler = []; uygunSesler = []; seciliSirpcaSes = null; yerelSirpcaSes = null;
        tarayiciBasarisiz = false; aktifKonusma = null;
        dahiliHazir = false; dahiliSentezOverride = null; oynatici = null; kilitAcildi = false;
        zamanlayicilariTemizle();
      },
      tarayiciBasarisizAyarla: v => { tarayiciBasarisiz = Boolean(v); },
      dahiliHazirAyarla: v => { dahiliHazir = Boolean(v); },
      oynaticiAyarla: a => { oynatici = a; kilitAcildi = true; },
      dahiliSentezleAyarla: fn => { dahiliSentezOverride = fn; },
    },
  };

  globalThis.sesMotoru = sesMotoru;
  if (typeof module !== 'undefined' && module.exports) module.exports = sesMotoru;
})();
