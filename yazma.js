'use strict';

/* B1 Yazma Stüdyosu (Sırpça).
   Görevler icerik/*.md içindeki "## yazma" bölümlerinden gelir (### başlık = bir görev).
   - 30 dakikalık sınav sayacı (başlat / duraklat / sıfırla)
   - Canlı kelime hedef göstergesi ve ilerleme çubuğu
   - Sırpça ifade kalıplarını metinde yazdıkça otomatik yeşil tikleyen kontrol listesi
   - Bilgisayarda yazilar/ klasörüne kayıt (/api/yazi), çevrimdışı PWA'da .md indirme + kopyalama. */
const gorevAnahtari = g => g.unite.id + '|' + g.baslik;
function taslakGorevIndeksi(gorevler, taslak) {
  const k = taslak && taslak.gorev;
  if (!k) return -1;
  const i = gorevler.findIndex(g => gorevAnahtari(g) === k);
  if (i >= 0) return i;
  if (/^\d+$/.test(String(k)) && gorevler[+k]) return +k;
  return -1;
}

const REDEMITTEL_GRUPLARI = [
  {
    id: 'giris',
    ad: 'Giriş & Konu Çerçevesi',
    ornek: 'U ovom tekstu želim da govorim o temi … / Poštovani, obraćam Vam se…',
    ekle: 'U ovom tekstu želim da govorim o temi',
    desen: /\b(u ovom tekstu|danas se sve češće|u poslednje vreme|poštovan[ia]|obraćam vam se|pišem vam|zdravo|dragi)\b/i,
  },
  {
    id: 'gorus',
    ad: 'Görüş Bildirme',
    ornek: 'Po mom mišljenju, … / Smatram da … / Mislim da …',
    ekle: 'Po mom mišljenju, ',
    desen: /\b(po mom mišljenju|smatram da|mislim da|verujem da|iz mog ugla|ubeđen sam da|čini mi se da)\b/i,
  },
  {
    id: 'gerekce',
    ad: 'Gerekçelendirme',
    ornek: 'Važan razlog za to je što … / Zato što … / Pošto …',
    ekle: 'Važan razlog za to je što ',
    desen: /\b(zato što|jer\s+[a-zčćšžđ]|pošto|budući da|važan razlog|glavni razlog|zbog toga)\b/i,
  },
  {
    id: 'karsi',
    ad: 'Karşıtlık & Ek Bilgi',
    ornek: 'S jedne strane …, s druge strane … / Iako …, ipak … / Međutim, …',
    ekle: 'Međutim, ',
    desen: /\b(s jedne strane[\s\S]{1,160}s druge strane|međutim|iako|mada|ipak|uprkos tome|ali\s+[a-zčćšžđ]|nasuprot tome)\b/i,
  },
  {
    id: 'ornek',
    ad: 'Örnek Verme',
    ornek: 'Na primer, … / Kao primer može se navesti …',
    ekle: 'Na primer, ',
    desen: /\b(na primer|kao primer|recimo|pogotovo|naročito|posebno u)\b/i,
  },
  {
    id: 'siralama',
    ad: 'Sıralama & Bağlantı',
    ornek: 'Prvo …, zatim …, na kraju … / Osim toga, … / Pored toga, …',
    ekle: 'Osim toga, ',
    desen: /\b(prvo|zatim|nakon toga|osim toga|pored toga|takođe|na kraju|istovremeno)\b/i,
  },
  {
    id: 'sonuc',
    ad: 'Sonuç & Öneri',
    ornek: 'Ukratko rečeno, … / Bilo bi korisno da … / Srdačan pozdrav',
    ekle: 'Ukratko rečeno, ',
    desen: /\b(ukratko rečeno|zaključno|sve u svemu|bilo bi korisno|predlažem da|trebalo bi da|srdačan pozdrav|unapred hvala)\b/i,
  },
];

function redemittelKontrol(metin) {
  const s = String(metin || '');
  const sonuclar = REDEMITTEL_GRUPLARI.map(g => ({
    ...g,
    tamam: g.desen.test(s),
  }));
  const tamamSayisi = sonuclar.filter(x => x.tamam).length;
  return { sonuclar, tamamSayisi, toplam: sonuclar.length };
}

const yazmaEkran = (() => {
  const TASLAK = 'sirpca-yazi-taslak';
  const SINAV_SN = 30 * 60;
  const kelimeSay = s => (String(s || '').match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu) || []).length;
  const yaziImzasi = metin => String(metin || '').replace(/\s+/g, ' ').trim();
  function yaziOlayiHazirla(metin, oncekiImza = '') {
    const imza = yaziImzasi(metin);
    if (kelimeSay(imza) < 20 || !imza || imza === oncekiImza) return null;
    return {
      imza,
      olay: { beceri: 'yazili_uretim', ok: 'oz', y: 'oz', konuId: null, kaynak: 'yazma_studyo' },
    };
  }
  const taslakOku = () => { try { return JSON.parse(localStorage.getItem(TASLAK) || 'null'); } catch { return null; } };
  const taslakYaz = v => { try { v ? localStorage.setItem(TASLAK, JSON.stringify(v)) : localStorage.removeItem(TASLAK); } catch {} };
  const sureBicim = sn => `${String(Math.floor(sn / 60)).padStart(2, '0')}:${String(sn % 60).padStart(2, '0')}`;
  let sayacInterval = null;

  function sayacDurdur() {
    if (sayacInterval) {
      clearInterval(sayacInterval);
      sayacInterval = null;
    }
  }

  function yaziBilgisi(y) {
    const satirlar = y.metin.split(/\r?\n/);
    const baslik = (satirlar[0] || '').replace(/^#\s*/, '') || y.ad;
    const tarih = y.ad.slice(0, 10);
    return { ...y, baslik, tarih, govde: satirlar.slice(1).join('\n'), duzeltildi: /^###\s+Düzeltme/m.test(y.metin) };
  }

  function mdBelgeUret(baslik, gorev, uniteId, metin) {
    const n = kelimeSay(metin);
    const simdi = new Date();
    const tarihStr = `${simdi.getFullYear()}-${String(simdi.getMonth() + 1).padStart(2, '0')}-${String(simdi.getDate()).padStart(2, '0')} ${String(simdi.getHours()).padStart(2, '0')}:${String(simdi.getMinutes()).padStart(2, '0')}`;
    const parcalar = [
      `# ${baslik}`,
      '',
      `tarih: ${tarihStr} · kelime: ${n}${uniteId ? ` · ünite: ${uniteId}` : ''}`,
      '',
    ];
    if (gorev && gorev.trim()) parcalar.push('### Görev', gorev.trim(), '');
    parcalar.push('### Metin', metin.trim(), '');
    return parcalar.join('\n');
  }

  async function listeyiGoster(kapsayici) {
    const kutu = $('#yz-liste', kapsayici);
    if (!kutu) return;
    if (globalThis.senkron?.pwaModu?.()) {
      kutu.innerHTML = '<p class="small muted">Çevrimdışı PWA modunda metnini <b>.md indir</b> düğmesiyle indirip bilgisayardaki <code>yazilar/</code> klasörüne bırakabilirsin.</p>';
      return;
    }
    let yazilar;
    try { yazilar = (await api('/api/yazilar')).map(yaziBilgisi); }
    catch { kutu.textContent = 'Yazılar okunamadı.'; return; }
    if (!$('#yz-liste', kapsayici)) return;
    if (!yazilar.length) { kutu.innerHTML = '<p class="small muted">Henüz kaydedilmiş yazın yok.</p>'; return; }
    kutu.innerHTML = `<ul class="yz-liste">${yazilar.map((y, i) => `<li>
      <span><b>${esc(y.baslik)}</b> <span class="small muted">· ${esc(y.tarih)}</span></span>
      <span class="row"><span class="ilr-durum ${y.duzeltildi ? 'd-pekisti' : 'd-devam'}">${y.duzeltildi ? 'Düzeltildi' : 'Düzeltme bekliyor'}</span>
      <button class="btn small" type="button" data-yazi="${i}">Aç</button></span></li>`).join('')}</ul>`;
    kutu.onclick = e => {
      const b = e.target.closest('[data-yazi]'); if (!b) return;
      const y = yazilar[+b.dataset.yazi];
      modalAc(y.baslik, md(y.govde));
    };
  }

  const f = function yazmaEkran(hedefEl = null) {
    sayacDurdur();
    const kapsayici = hedefEl || $('#app');
    const gorevler = D.uniteler.flatMap(u => (u.yazmaGorevleri || []).map(g => ({ ...g, unite: u })));
    const taslak = taslakOku() || {};
    const pwa = Boolean(globalThis.senkron?.pwaModu?.());

    kapsayici.innerHTML = `<div class="panel yz-studyo-panel">
      <div class="row spread" style="margin-bottom:10px">
        <div>
          <h2 style="margin:0 0 4px">Sırpça Yazma Stüdyosu</h2>
          <p class="small muted" style="margin:0">30 dk sınav sayacı, canlı kelime hedefi ve Sırpça ifade kalıpları kontrol listesi.</p>
        </div>
        <div class="yz-sayac-kutu" id="yz-timer-kutu">
          <span class="yz-timer-rakam" id="yz-timer" aria-live="off">30:00</span>
          <button class="btn small" type="button" id="yz-timer-btn">Başlat</button>
          <button class="btn small" type="button" id="yz-timer-sifirla" aria-label="Sayacı sıfırla" title="Sayacı sıfırla">Sıfırla</button>
        </div>
      </div>
      <div class="pratik-secim">
        <label>Görev <select id="yz-gorev"><option value="">Serbest B1 Konusu</option>${gorevler.map((g, i) =>
          `<option value="${i}">${esc(uniteEtiketi(g.unite))} · ${esc(g.baslik)}</option>`).join('')}</select></label>
        <label id="yz-serbest-etiket">Konu başlığı <input id="yz-serbest" class="giris" style="font-size:15px;padding:9px 12px" maxlength="120" placeholder="Örn. Rad od kuće: prednosti i mane…"></label>
      </div>
      <div id="yz-metin" class="konu yz-gorev"></div>
      <div class="yz-izgara">
        <div class="yz-editor-sutun">
          <div class="row spread" style="margin-bottom:6px">
            <label class="yz-etiket" for="yz-yazi">Metnin (Sırpça Latin)</label>
            <span class="yz-kelime-rozet" id="yz-sayac" aria-live="polite">0 / 120 kelime</span>
          </div>
          <div class="prog" style="margin-bottom:10px" role="progressbar" aria-label="Kelime hedefi" aria-valuemin="0" aria-valuemax="120" aria-valuenow="0" id="yz-prog"><i id="yz-prog-i" style="width:0%;background:var(--acc)"></i></div>
          <textarea id="yz-yazi" class="giris yz-alan" rows="11" lang="sr" spellcheck="false" autocapitalize="sentences" placeholder="U ovom tekstu želim da govorim o temi…"></textarea>
          <div class="umlaut" id="yz-umlaut">${['č', 'ć', 'š', 'ž', 'đ', 'Č', 'Ć', 'Š', 'Ž', 'Đ'].map(c => `<button tabindex="-1" type="button" data-c="${c}">${c}</button>`).join('')}</div>
          <p class="small warn-txt" id="yz-tr-uyari" role="status" hidden></p>
          <div class="row spread">
            <div class="row" style="flex-wrap:wrap">
              <button class="btn small" type="button" id="yz-dinle">${typeof SES_SVG === 'string' ? SES_SVG : ''} Dinle</button>
              <button class="btn small" type="button" id="yz-koc">Koçla değerlendir</button>
              <button class="btn small" type="button" id="yz-indir">.md indir</button>
              <button class="btn small" type="button" id="yz-kopyala">Kopyala</button>
              <button class="btn small" type="button" id="yz-b1-defter">Sınav Defterine Git</button>
            </div>
            ${pwa ? '' : '<button class="btn primary" type="button" id="yz-kaydet">yazilar/ klasörüne kaydet</button>'}
          </div>
          <p class="small muted" id="yz-durum" role="status"></p>
        </div>
        <aside class="yz-redemittel" aria-label="Sırpça İfade Kalıpları Kontrol Listesi">
          <div class="row spread" style="margin-bottom:8px">
            <b class="small">İfade Kalıpları (Söylem)</b>
            <span class="chip" id="yz-rm-skor">0 / ${REDEMITTEL_GRUPLARI.length}</span>
          </div>
          <p class="small muted" style="margin:0 0 10px">Metinde kullandıkça otomatik yeşil tiklenir. Tıklayarak kalıp ekle:</p>
          <ul class="yz-rm-liste" id="yz-rm-liste"></ul>
        </aside>
      </div>
    </div>
    <div class="panel"><h2>Yazılarım</h2><div id="yz-liste"><p class="small muted">Yükleniyor…</p></div></div>`;

    const secim = $('#yz-gorev', kapsayici), alan = $('#yz-yazi', kapsayici), serbest = $('#yz-serbest', kapsayici);
    const sayac = $('#yz-sayac', kapsayici), durum = $('#yz-durum', kapsayici);
    const trUyari = $('#yz-tr-uyari', kapsayici);
    const progEl = $('#yz-prog', kapsayici), progI = $('#yz-prog-i', kapsayici);
    const rmListe = $('#yz-rm-liste', kapsayici), rmSkor = $('#yz-rm-skor', kapsayici);
    const timerEl = $('#yz-timer', kapsayici), timerBtn = $('#yz-timer-btn', kapsayici), timerKutu = $('#yz-timer-kutu', kapsayici);

    let kalanSn = SINAV_SN, calisiyor = false;
    const timerGuncelle = () => {
      if (!timerEl?.isConnected) { sayacDurdur(); return; }
      timerEl.textContent = sureBicim(kalanSn);
      timerKutu?.classList?.toggle('uyari', kalanSn <= 300 && kalanSn > 60);
      timerKutu?.classList?.toggle('kritik', kalanSn <= 60);
    };
    timerBtn.onclick = () => {
      if (calisiyor) {
        calisiyor = false; sayacDurdur(); timerBtn.textContent = 'Devam';
      } else {
        if (kalanSn <= 0) kalanSn = SINAV_SN;
        calisiyor = true; timerBtn.textContent = 'Duraklat';
        sayacInterval = setInterval(() => {
          if (!timerEl?.isConnected) { sayacDurdur(); return; }
          kalanSn = Math.max(0, kalanSn - 1);
          timerGuncelle();
          if (kalanSn === 0) {
            calisiyor = false; sayacDurdur(); timerBtn.textContent = 'Süre doldu';
            toast('30 dakikalık yazma süresi tamamlandı!');
          }
        }, 1000);
      }
    };
    $('#yz-timer-sifirla', kapsayici).onclick = () => {
      calisiyor = false; sayacDurdur(); kalanSn = SINAV_SN; timerBtn.textContent = 'Başlat'; timerGuncelle();
    };

    const hedefKelimeBul = () => {
      const g = gorevler[secim.value];
      const m = g?.metin.match(/(\d{2,3})\s*(?:kelime|reči)/i)?.[1];
      if (m) return Math.max(30, Number(m));
      const sev = g?.unite ? (typeof uniteSeviyesi === 'function' ? uniteSeviyesi(g.unite) : 'B1') : 'B1';
      return sev === 'A1' ? 40 : sev === 'A2' ? 80 : 120;
    };

    const gorevGoster = () => {
      const g = gorevler[secim.value];
      const metinEl = $('#yz-metin', kapsayici);
      metinEl.innerHTML = g ? md(g.metin) : '';
      metinEl.hidden = !g;
      $('#yz-serbest-etiket', kapsayici).hidden = !!g;
    };

    const redemittelKur = () => {
      rmListe.innerHTML = REDEMITTEL_GRUPLARI.map(r => `<li data-rm-id="${esc(r.id)}">
        <button type="button" class="yz-rm-btn" data-ekle="${esc(r.ekle || r.ornek.split(' / ')[0].replace(/\s*…\s*/g, ' ').replace(/\s+,/g, ',').trim())}">
          <span class="yz-rm-tik" aria-hidden="true">○</span>
          <span class="yz-rm-icerik"><b>${esc(r.ad)}</b><span class="small muted" lang="sr">${esc(r.ornek)}</span></span>
        </button>
      </li>`).join('');
      rmListe.querySelectorAll('[data-ekle]').forEach(btn => {
        btn.onclick = () => {
          const parca = btn.dataset.ekle.trim() + ' ';
          const s = alan.selectionStart ?? alan.value.length, e = alan.selectionEnd ?? s;
          const on = alan.value.slice(0, s);
          const bosluk = on && !/\s$/.test(on) ? ' ' : '';
          alan.value = on + bosluk + parca + alan.value.slice(e);
          const pos = (on + bosluk + parca).length;
          alan.setSelectionRange?.(pos, pos);
          alan.focus();
          sayacGuncelle();
          taslakKaydet();
        };
      });
    };

    const redemittelGuncelle = () => {
      const kontrol = redemittelKontrol(alan.value);
      rmSkor.textContent = `${kontrol.tamamSayisi} / ${kontrol.toplam}`;
      rmSkor.classList?.toggle('tamam', kontrol.tamamSayisi === kontrol.toplam);
      for (const r of kontrol.sonuclar) {
        const li = rmListe.querySelector?.(`[data-rm-id="${r.id}"]`);
        if (!li) continue;
        li.classList?.toggle('ok', r.tamam);
        const tik = li.querySelector?.('.yz-rm-tik');
        if (tik) tik.textContent = r.tamam ? '✓' : '○';
      }
    };

    const sayacGuncelle = () => {
      const n = kelimeSay(alan.value), hedef = hedefKelimeBul();
      const yuzde = Math.min(100, Math.round(100 * n / hedef));
      sayac.textContent = `${n} / ${hedef}+ kelime${n >= hedef ? ' ✓' : ''}`;
      sayac.classList?.toggle('tamam', n >= hedef);
      if (progEl) { progEl.setAttribute('aria-valuemax', String(hedef)); progEl.setAttribute('aria-valuenow', String(n)); }
      if (progI) { progI.style.width = yuzde + '%'; progI.style.background = n >= hedef ? 'var(--ok)' : 'var(--acc)'; }
      if (trUyari) {
        const trHarfler = [...new Set(alan.value.match(/[ıİğĞşŞöÖüÜ]/g) || [])];
        trUyari.hidden = trHarfler.length === 0;
        if (trHarfler.length) {
          trUyari.textContent = `Türkçe harf algılandı (${trHarfler.join(', ')}). Sırpça Latin için č, ć, š, ž, đ kullan.`;
        }
      }
      redemittelGuncelle();
    };

    const taslakKaydet = () => taslakYaz({
      gorev: gorevler[secim.value] ? gorevAnahtari(gorevler[secim.value]) : '',
      serbest: serbest.value,
      metin: alan.value,
    });

    const ti = taslakGorevIndeksi(gorevler, taslak);
    if (ti >= 0) secim.value = String(ti);
    serbest.value = taslak.serbest || '';
    alan.value = taslak.metin || '';
    redemittelKur();
    gorevGoster(); sayacGuncelle(); timerGuncelle();

    secim.onchange = () => { gorevGoster(); sayacGuncelle(); taslakKaydet(); };
    serbest.oninput = taslakKaydet;
    alan.oninput = () => { sayacGuncelle(); taslakKaydet(); };

    kapsayici.querySelectorAll('#yz-umlaut button').forEach(b => {
      b.addEventListener('mousedown', e => e.preventDefault());
      b.onclick = () => {
        const s = alan.selectionStart ?? alan.value.length, e = alan.selectionEnd ?? s;
        alan.value = alan.value.slice(0, s) + b.dataset.c + alan.value.slice(e);
        alan.setSelectionRange?.(s + 1, s + 1); alan.focus(); sayacGuncelle(); taslakKaydet();
      };
    });

    $('#yz-dinle', kapsayici)?.addEventListener('click', () => {
      const metin = alan.value.trim();
      if (!metin) return toast('Önce metnini yaz.');
      globalThis.sesMotoru?.seslendir?.(metin, 0.92);
    });

    $('#yz-koc', kapsayici)?.addEventListener('click', () => {
      const metin = alan.value.trim();
      if (kelimeSay(metin) < 5) return toast('Değerlendirme için en az 5 kelime yaz.');
      const g = gorevler[secim.value];
      const baslik = g ? g.baslik : (serbest.value.trim() || 'Serbest yazı');
      const istek = `Aşağıdaki Sırpça yazımı (${baslik}) değerlendir: gramer, klitik sırası, hâller ve doğallık açısından düzelt.\n\n${metin.slice(0, 750)}`;
      if (globalThis.kocMotoru?.ac) globalThis.kocMotoru.ac(istek);
      else toast('Koç modülü yüklenemedi.');
    });

    $('#yz-kopyala', kapsayici).onclick = async () => {
      const metin = alan.value.trim();
      if (!metin) return toast('Önce metnini yaz.');
      try {
        await navigator.clipboard?.writeText?.(metin);
        toast('Metin panoya kopyalandı');
      } catch {
        toast('Panoya kopyalanamadı');
      }
    };

    $('#yz-b1-defter', kapsayici)?.addEventListener('click', () => {
      globalThis.ekranGoster?.('ilerleme', { sinavModul: 'pisanje' });
    });

    let sonOlayImza = '';
    $('#yz-indir', kapsayici).onclick = () => {
      const metin = alan.value.trim();
      const kSay = kelimeSay(metin);
      if (kSay < 5) { durum.textContent = 'İndirmek için en az 5 kelime yaz.'; return; }
      const g = gorevler[secim.value];
      const baslik = g ? g.baslik : (serbest.value.trim() || 'Serbest B1 Yazısı');
      const belge = mdBelgeUret(baslik, g ? g.metin : '', g ? g.unite.id : '', metin);
      const url = URL.createObjectURL(new Blob([belge], { type: 'text/markdown;charset=utf-8' }));
      const a = document.createElement('a');
      const tarih = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
      a.href = url;
      a.download = `${tarih}-yazi.md`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      const kayit = yaziOlayiHazirla(metin, sonOlayImza);
      if (kayit) {
        sonOlayImza = kayit.imza;
        globalThis.beceriMotoru?.beceriOlayiKaydet?.(kayit.olay);
      }
      durum.textContent = 'Markdown dosyası indirildi. Düzeltme için yazilar/ klasörüne ekleyebilirsin.';
    };

    const kaydetBtn = $('#yz-kaydet', kapsayici);
    if (kaydetBtn) {
      kaydetBtn.onclick = async () => {
        const metin = alan.value.trim();
        const kSay = kelimeSay(metin);
        if (kSay < 5) { durum.textContent = 'Kaydetmek için en az 5 kelime yaz.'; return; }
        const g = gorevler[secim.value];
        const govde = {
          baslik: g ? g.baslik : (serbest.value.trim() || 'Serbest yazı'),
          gorev: g ? g.metin : '',
          unite: g ? g.unite.id : '',
          metin,
        };
        kaydetBtn.disabled = true;
        durum.textContent = 'Kaydediliyor…';
        try {
          const r = await api('/api/yazi', govde);
          const kayit = yaziOlayiHazirla(metin, sonOlayImza);
          if (kayit) {
            sonOlayImza = kayit.imza;
            globalThis.beceriMotoru?.beceriOlayiKaydet?.(kayit.olay);
          }
          taslakYaz(null);
          alan.value = ''; sayacGuncelle();
          durum.innerHTML = `Kaydedildi: <code>yazilar/${esc(r.ad)}</code>. Düzeltme için ajanına “yazılarımı düzelt” diyebilirsin.`;
          listeyiGoster(kapsayici);
        } catch (e) {
          durum.textContent = `Kaydedilemedi. ${e.message}`;
        } finally { kaydetBtn.disabled = false; }
      };
    }

    listeyiGoster(kapsayici);
  };

  f.sayacDurdur = sayacDurdur;
  f.kelimeSay = kelimeSay;
  f.yaziOlayiHazirla = yaziOlayiHazirla;
  f.redemittelKontrol = redemittelKontrol;
  f.REDEMITTEL_GRUPLARI = REDEMITTEL_GRUPLARI;
  return f;
})();
globalThis.yazmaEkran = yazmaEkran;
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { yazmaEkran, gorevAnahtari, taslakGorevIndeksi, redemittelKontrol, REDEMITTEL_GRUPLARI, yaziOlayiHazirla: yazmaEkran.yaziOlayiHazirla };
}
