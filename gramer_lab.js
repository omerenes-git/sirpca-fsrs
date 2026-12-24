'use strict';
/* İnteraktif Sırpça Gramer Laboratuvarları (animasyon.js < 150 KB sınırını korur).
   5 bağımsız SVG/DOM aracı: klitik_rayi, padez_lab, ses_lab, vid_zaman, sayi_uyum. */
globalThis.gramerLab = (() => {
  const esc = s => (globalThis.ortak?.esc ? globalThis.ortak.esc(s) : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const sesOynat = (metin, hiz = 0.95) => {
    try { globalThis.sesMotoru?.seslendir?.(metin, hiz); } catch {}
  };
  const SES_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>';

  const UNITE_LAB = {
    'unite-00': ['ses_lab'],
    'unite-01': ['klitik_rayi', 'ses_lab'],
    'unite-02': ['sayi_uyum'],
    'unite-03': ['sayi_uyum'],
    'unite-04': ['klitik_rayi'],
    'unite-05': ['padez_lab'],
    'unite-06': ['padez_lab'],
    'unite-07': ['padez_lab'],
    'unite-08': ['sayi_uyum'],
    'unite-09': ['padez_lab'],
    'unite-10': ['padez_lab'],
    'unite-13': ['vid_zaman'],
    'unite-14': ['klitik_rayi', 'vid_zaman'],
    'unite-15': ['sayi_uyum'],
    'unite-16': ['padez_lab'],
    'unite-17': ['klitik_rayi'],
    'unite-18': ['padez_lab'],
    'unite-20': ['klitik_rayi', 'vid_zaman'],
    'unite-21': ['klitik_rayi', 'vid_zaman'],
    'unite-24': ['padez_lab'],
    'unite-25': ['vid_zaman'],
    'unite-31': ['vid_zaman'],
    'unite-32': ['vid_zaman', 'sayi_uyum'],
    'unite-36': ['klitik_rayi'],
  };

  const LAB_LISTE = [
    { id: 'klitik_rayi', ad: 'Klitik Mıknatıs Rayı', alt: 'Wackernagel 2. konum sırası' },
    { id: 'padez_lab', ad: '7 Hâl & Hareket Lab', alt: 'u/na/iz/kod/sa/bez + konum/yön' },
    { id: 'ses_lab', ad: 'Ses & Telaffuz Lab', alt: 'č/ć, dž/đ, lj/nj, hecesel r' },
    { id: 'vid_zaman', ad: 'Vid Zaman Makinesi', alt: 'nesvršeni ↔ svršeni görünüş' },
    { id: 'sayi_uyum', ad: 'Sayı & Uyum Çarkı', alt: '1 / 2–4 / 5+ × cinsiyet' },
  ];

  // 1. Klitik Mıknatıs Rayı
  const KLITIK_SENARYO = [
    {
      ad: 'Geçmiş zaman (sam)',
      basi: ['Juče', 'Ja', 'U Beogradu', 'Kupio'],
      klitik: 'sam',
      kalan: ['kupio', 'kafu'],
      not: '“sam” mıknatıs gibi 2. konuma çekilir. “Ja sam juče...” veya “Juče sam...” doğrudur; “Sam juče...” yanlıştır.',
      cumleKur: b => {
        if (b === 'Kupio') return ['Kupio', 'sam', 'juče', 'kafu.'];
        if (b === 'Ja') return ['Ja', 'sam', 'juče', 'kupio', 'kafu.'];
        return [b, 'sam', 'juče', 'kupio', 'kafu.'].filter((x, i, a) => !(b === 'Juče' && x === 'juče' && i > 0));
      },
    },
    {
      ad: 'Gelecek + Zamir (ću mu)',
      basi: ['Sutra', 'Ja', 'Ujutru', 'Daću'],
      klitik: 'ću mu',
      kalan: ['dati', 'knjigu'],
      not: 'Klitik bloğu sırası sabittir: [li] → [sam/ćeš/ću] → [mi/ti/mu] → [me/te/ga] → [se] → [je]. “ću” her zaman “mu”dan önce gelir.',
      cumleKur: b => (b === 'Daću' ? ['Daću', 'mu', 'sutra', 'knjigu.'] : [b, 'ću mu', (b === 'Sutra' || b === 'Ujutru') ? 'dati' : 'sutra dati', 'knjigu.']),
    },
    {
      ad: 'Dönüşlü + Geçmiş (sam se)',
      basi: ['Danas', 'Ja', 'Rano ujutru', 'Odmorio'],
      klitik: 'sam se',
      kalan: ['odmorio', 'kod kuće'],
      not: '“se” dönüşlü klitik yardımcı fiilden (sam/si/smo) sonra, “je”den önce gelir: “Odmorio sam se”, “Odmorio se je” değil “Odmorio se”.',
      cumleKur: b => (b === 'Odmorio' ? ['Odmorio', 'sam se', 'danas', 'kod kuće.'] : [b, 'sam se', (b === 'Danas' || b === 'Rano ujutru') ? 'odmorio' : 'danas odmorio', 'kod kuće.']),
    },
  ];

  // 2. 7 Hâl & Hareket/Konum/Çıkış Lab
  const PADEZ_HAVUZ = {
    u_yer: {
      Beograd: { cins: 'eril', nom: 'Beograd', lok: 'Beogradu', aku: 'Beograd', gen: 'Beograda' },
      kafić: { cins: 'eril', nom: 'kafić', lok: 'kafiću', aku: 'kafić', gen: 'kafića' },
      restoran: { cins: 'eril', nom: 'restoran', lok: 'restoranu', aku: 'restoran', gen: 'restorana' },
      soba: { cins: 'dişil', nom: 'soba', lok: 'sobi', aku: 'sobu', gen: 'sobe' },
      pozorište: { cins: 'nötr', nom: 'pozorište', lok: 'pozorištu', aku: 'pozorište', gen: 'pozorišta' },
    },
    na_yer: {
      pijaca: { cins: 'dişil', nom: 'pijaca', lok: 'pijaci', aku: 'pijacu' },
      more: { cins: 'nötr', nom: 'more', lok: 'moru', aku: 'more' },
      stanica: { cins: 'dişil', nom: 'stanica', lok: 'stanici', aku: 'stanicu' },
      koncert: { cins: 'eril', nom: 'koncert', lok: 'koncertu', aku: 'koncert' },
      trg: { cins: 'eril', nom: 'trg', lok: 'trgu', aku: 'trg' },
    },
    kod_yer: {
      lekar: { cins: 'eril', nom: 'lekar', gen: 'lekara' },
      prijatelj: { cins: 'eril', nom: 'prijatelj', gen: 'prijatelja' },
      sestra: { cins: 'dişil', nom: 'sestra', gen: 'sestre' },
      kuća: { cins: 'dişil', nom: 'kuća', gen: 'kuće' },
    },
    nesne: {
      prijatelj: { cins: 'eril', nom: 'prijatelj', ins: 'prijateljem', gen: 'prijatelja' },
      sestra: { cins: 'dişil', nom: 'sestra', ins: 'sestrom', gen: 'sestre' },
      mleko: { cins: 'nötr', nom: 'mleko', ins: 'mlekom', gen: 'mleka' },
      šećer: { cins: 'eril', nom: 'šećer', ins: 'šećerom', gen: 'šećera' },
    },
  };
  const PADEZ_EDATLAR = {
    u_konum: { etiket: 'u (konum: -da)', fiil: 'Ja sam', edat: 'u', hal: 'lok', ok: 'static', havuz: 'u_yer', acik: 'Durum/konum → u + Lokativ (nerede?)' },
    u_yon: { etiket: 'u (yön: -e/-a)', fiil: 'Idem', edat: 'u', hal: 'aku', ok: 'in', havuz: 'u_yer', acik: 'Hareket/yönelme → u + Akuzativ (nereye?)' },
    na_konum: { etiket: 'na (konum: yüzey)', fiil: 'Ja sam', edat: 'na', hal: 'lok', ok: 'static', havuz: 'na_yer', acik: 'Açık alan/etkinlikte konum → na + Lokativ' },
    na_yon: { etiket: 'na (yön: açık alan)', fiil: 'Idem', edat: 'na', hal: 'aku', ok: 'in', havuz: 'na_yer', acik: 'Açık alan/etkinliğe hareket → na + Akuzativ' },
    iz: { etiket: 'iz (çıkış: -den)', fiil: 'Dolazim', edat: 'iz', hal: 'gen', ok: 'out', havuz: 'u_yer', acik: 'Çıkış/kaynak → iz + Genitiv (nereden?)' },
    kod: { etiket: 'kod (yanında)', fiil: 'Ja sam', edat: 'kod', hal: 'gen', ok: 'static', havuz: 'kod_yer', acik: 'Biri/bir yer yanında → kod + Genitiv' },
    sa: { etiket: 'sa (ile: birliktelik)', fiil: 'Razgovaram', edat: 'sa', hal: 'ins', ok: 'with', havuz: 'nesne', acik: 'Birliktelik → sa + Instrumental (araçla “sa” kullanılmaz!)' },
    bez: { etiket: 'bez (-siz)', fiil: 'Pijem kafu', edat: 'bez', hal: 'gen', ok: 'out', havuz: 'nesne', acik: 'Yoksunluk → bez + Genitiv' },
  };

  // 3. Ses & Telaffuz Lab
  const SES_CIFT = [
    { grup: 'č / ć', a: 'čaša', b: 'ćao', not: 'č sert (diş eti arkası, Türkçe ç’den kalın); ć yumuşak (dil sırtı damağa yakın).' },
    { grup: 'č / ć', a: 'kuče', b: 'kuće', not: 'kuče = yavru köpek · kuća/kuće = ev/evler. Tek işaret anlamı değiştirir!' },
    { grup: 'dž / đ', a: 'džep', b: 'đak', not: 'dž sert (c gibi ama geride); đ yumuşak (dil sırtı damağa değerek).' },
    { grup: 'dž / đ', a: 'džem', b: 'đubre', not: 'džem = reçel · đubre = çöp. Yazımda dj yerine tek harf đ kullan.' },
    { grup: 'lj / nj', a: 'bolje', b: 'konj', not: 'lj/nj tek ünsüzdür: Türkçe “ly/ny” değil, yumuşak damaksı tek ses.' },
    { grup: 'hecesel r', a: 'trg', b: 'prst', not: 'Sırpçada r ünlü gibi hece kurar: trg (meydan), prst (parmak), brz (hızlı).' },
  ];

  // 4. Vid Zaman Makinesi
  const VID_CIFTLER = [
    { nes: 'učiti', svr: 'naučiti', tr: 'çalışmak ↔ öğrenmek', nesOrnek: { pre: 'Učim srpski svaki dan.', per: 'Učio sam dva sata.', fut: 'Učiću sutra.' }, svrOrnek: { pre: 'Hoću da naučim ovu reč.', per: 'Naučio sam padeže.', fut: 'Naučiću brzo.' } },
    { nes: 'pisati', svr: 'napisati', tr: 'yazıyor olmak ↔ yazıp bitirmek', nesOrnek: { pre: 'Pišem mejl šefu.', per: 'Pisao sam celo jutro.', fut: 'Pisaću kasnije.' }, svrOrnek: { pre: 'Želim da napišem poruku.', per: 'Napisao sam izveštaj.', fut: 'Napisaću večeras.' } },
    { nes: 'kupovati', svr: 'kupiti', tr: 'alışveriş yapmak ↔ satın almak', nesOrnek: { pre: 'Kupujem hleb ovde.', per: 'Kupovao sam voće.', fut: 'Kupovaću na pijaci.' }, svrOrnek: { pre: 'Moram da kupim kartu.', per: 'Kupio sam jaknu.', fut: 'Kupiću sutra.' } },
    { nes: 'čitati', svr: 'pročitati', tr: 'okumak (süreç) ↔ okuyup bitirmek', nesOrnek: { pre: 'Čitam knjigu uveče.', per: 'Čitao sam sat vremena.', fut: 'Čitaću u vozu.' }, svrOrnek: { pre: 'Volim da pročitam vest.', per: 'Pročitao sam ceo tekst.', fut: 'Pročitaću do petka.' } },
    { nes: 'raditi', svr: 'uraditi', tr: 'yapmak/çalışmak ↔ tamamlayıp bitirmek', nesOrnek: { pre: 'Radim od kuće.', per: 'Radio sam ceo dan.', fut: 'Radiću sutra.' }, svrOrnek: { pre: 'Treba da uradim zadatak.', per: 'Uradio sam sve vežbe.', fut: 'Uradiću odmah.' } },
  ];

  // 5. Sayı & Uyum Çarkı
  const SAYI_ISIM = {
    eril: { ad: 'eril', bir: 'jedan sat', iki: 'dva sata', bes: 'pet sati', sifat: ['nov', 'nova', 'novih'] },
    disil: { ad: 'dişil', bir: 'jedna kafa', iki: 'dve kafe', bes: 'pet kafa', sifat: ['topla', 'tople', 'toplih'] },
    notr: { ad: 'nötr', bir: 'jedno selo', iki: 'dva sela', bes: 'pet sela', sifat: ['malo', 'mala', 'malih'] },
  };
  const SAYI_SOZ = {
    1: { eril: 'jedan', disil: 'jedna', notr: 'jedno' },
    2: { eril: 'dva', disil: 'dve', notr: 'dva' },
    3: { eril: 'tri', disil: 'tri', notr: 'tri' },
    4: { eril: 'četiri', disil: 'četiri', notr: 'četiri' },
    5: { eril: 'pet', disil: 'pet', notr: 'pet' },
    10: { eril: 'deset', disil: 'deset', notr: 'deset' },
  };

  function padezSvg(okTip) {
    if (okTip === 'in') {
      return '<svg viewBox="0 0 180 54" width="180" height="54" aria-hidden="true"><rect x="116" y="10" width="48" height="34" rx="8" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="2"/><line x1="20" y1="27" x2="108" y2="27" stroke="var(--acc)" stroke-width="3"/><polygon points="106,20 120,27 106,34" fill="var(--acc)"/><circle cx="24" cy="27" r="5" fill="var(--ok)"/></svg>';
    }
    if (okTip === 'out') {
      return '<svg viewBox="0 0 180 54" width="180" height="54" aria-hidden="true"><rect x="16" y="10" width="48" height="34" rx="8" fill="var(--bad-bg)" stroke="var(--bad)" stroke-width="2"/><line x1="68" y1="27" x2="152" y2="27" stroke="var(--bad)" stroke-width="3"/><polygon points="150,20 164,27 150,34" fill="var(--bad)"/></svg>';
    }
    if (okTip === 'with') {
      return '<svg viewBox="0 0 180 54" width="180" height="54" aria-hidden="true"><circle cx="68" cy="27" r="14" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="2"/><circle cx="112" cy="27" r="14" fill="var(--ok-bg)" stroke="var(--ok)" stroke-width="2"/><text x="90" y="32" text-anchor="middle" font-size="18" fill="currentColor">+</text></svg>';
    }
    return '<svg viewBox="0 0 180 54" width="180" height="54" aria-hidden="true"><rect x="64" y="8" width="52" height="38" rx="9" fill="var(--ok-bg)" stroke="var(--ok)" stroke-width="2"/><circle cx="90" cy="27" r="7" fill="var(--ok)"/></svg>';
  }

  function renderLab(kok, labId) {
    if (!kok) return;
    if (labId === 'klitik_rayi') {
      let si = 0, bi = 0;
      const ciz = () => {
        const s = KLITIK_SENARYO[si];
        const basi = s.basi[bi];
        const parcalar = s.cumleKur(basi);
        kok.innerHTML = `<div class="glab-ic">
          <div class="row" style="margin-bottom:8px;flex-wrap:wrap">${KLITIK_SENARYO.map((x, idx) => `<button type="button" class="btn small${idx === si ? ' primary-soft' : ''}" data-kr-s="${idx}">${esc(x.ad)}</button>`).join('')}</div>
          <p class="small muted" style="margin:0 0 8px">İlk ögeyi seç — klitik daima <b>2. raya</b> mıknatıs gibi oturur:</p>
          <div class="row" style="margin-bottom:10px;flex-wrap:wrap">${s.basi.map((b, idx) => `<button type="button" class="btn small${idx === bi ? ' primary' : ''}" data-kr-b="${idx}" lang="sr">${esc(b)}</button>`).join('')}</div>
          <div class="glab-ray" lang="sr">${parcalar.map((p, idx) => `<span class="glab-blok${idx === 1 ? ' klitik' : ''}"><b>${idx + 1}.</b> ${esc(p)}</span>`).join('')}</div>
          <div class="row spread" style="margin-top:8px"><span class="small muted">${esc(s.not)}</span><button type="button" class="btn small" data-glab-ses="${esc(parcalar.join(' '))}">${SES_SVG} Dinle</button></div>
        </div>`;
        kok.querySelectorAll('[data-kr-s]').forEach(b => (b.onclick = () => { si = Number(b.dataset.krS); bi = 0; ciz(); }));
        kok.querySelectorAll('[data-kr-b]').forEach(b => (b.onclick = () => { bi = Number(b.dataset.krB); ciz(); }));
        kok.querySelector('[data-glab-ses]')?.addEventListener('click', e => sesOynat(e.currentTarget.dataset.glabSes));
      };
      ciz();
      return;
    }

    if (labId === 'padez_lab') {
      let ed = 'u_konum', isim = 'Beograd';
      const ciz = () => {
        const eBilgi = PADEZ_EDATLAR[ed];
        const havuz = PADEZ_HAVUZ[eBilgi.havuz];
        if (!havuz[isim]) {
          isim = Object.keys(havuz)[0];
        }
        const iBilgi = havuz[isim];
        const cekim = iBilgi[eBilgi.hal];
        const fiil = ed === 'u_konum' && isim === 'Beograd' ? 'Živim'
          : ed === 'sa' && (isim === 'mleko' || isim === 'šećer') ? 'Pijem kafu'
          : ed === 'bez' && (isim === 'prijatelj' || isim === 'sestra') ? 'Putujem'
          : eBilgi.fiil;
        const cumle = `${fiil} ${eBilgi.edat} ${cekim}.`;
        kok.innerHTML = `<div class="glab-ic">
          <div class="row" style="margin-bottom:8px;flex-wrap:wrap">${Object.entries(PADEZ_EDATLAR).map(([k, v]) => `<button type="button" class="btn small${k === ed ? ' primary' : ''}" data-pl-e="${k}">${esc(v.etiket)}</button>`).join('')}</div>
          <div class="row" style="margin-bottom:10px;flex-wrap:wrap">${Object.entries(havuz).map(([k, v]) => `<button type="button" class="btn small${k === isim ? ' primary-soft' : ''}" data-pl-i="${k}" lang="sr">${esc(k)} <span class="small muted">(${esc(v.cins)})</span></button>`).join('')}</div>
          <div class="glab-padez-kart">
            <div>${padezSvg(eBilgi.ok)}</div>
            <div>
              <div class="glab-cumle" lang="sr">${esc(fiil)} <b>${esc(eBilgi.edat)} ${esc(cekim)}</b>.</div>
              <p class="small muted" style="margin:4px 0 6px">${esc(eBilgi.acik)} · Nominativ: <b lang="sr">${esc(iBilgi.nom)}</b> → <b lang="sr">${esc(cekim)}</b></p>
              <button type="button" class="btn small" data-glab-ses="${esc(cumle)}">${SES_SVG} Dinle</button>
            </div>
          </div>
        </div>`;
        kok.querySelectorAll('[data-pl-e]').forEach(b => (b.onclick = () => { ed = b.dataset.plE; ciz(); }));
        kok.querySelectorAll('[data-pl-i]').forEach(b => (b.onclick = () => { isim = b.dataset.plI; ciz(); }));
        kok.querySelector('[data-glab-ses]')?.addEventListener('click', e => sesOynat(e.currentTarget.dataset.glabSes));
      };
      ciz();
      return;
    }

    if (labId === 'ses_lab') {
      let idx = 0;
      const ciz = () => {
        const c = SES_CIFT[idx];
        const yumusak = c.grup === 'č / ć' || c.grup === 'dž / đ';
        kok.innerHTML = `<div class="glab-ic">
          <div class="row" style="margin-bottom:10px;flex-wrap:wrap">${SES_CIFT.map((x, i) => `<button type="button" class="btn small${i === idx ? ' primary' : ''}" data-sl-i="${i}" lang="sr">${esc(x.a)} / ${esc(x.b)}</button>`).join('')}</div>
          <div class="glab-padez-kart">
            <svg viewBox="0 0 180 68" width="180" height="68" aria-hidden="true">
              <path d="M18 48 Q75 6 162 20" fill="none" stroke="var(--line-strong)" stroke-width="3"/>
              <path d="M22 50 Q78 ${yumusak ? '18' : '32'} 120 46" fill="none" stroke="var(--acc)" stroke-width="4" stroke-linecap="round"/>
              <circle cx="${yumusak ? '86' : '56'}" cy="${yumusak ? '22' : '28'}" r="6" fill="var(--ok)"/>
              <text x="16" y="64" font-size="11" fill="var(--muted)">diş · damak (${esc(c.grup)})</text>
            </svg>
            <div>
              <div class="row" style="margin-bottom:6px;flex-wrap:wrap">
                <button type="button" class="btn small primary-soft" data-glab-ses="${esc(c.a)}" lang="sr">${SES_SVG} ${esc(c.a)}</button>
                <button type="button" class="btn small primary-soft" data-glab-ses="${esc(c.b)}" lang="sr">${SES_SVG} ${esc(c.b)}</button>
              </div>
              <p class="small muted" style="margin:0">${esc(c.not)}</p>
            </div>
          </div>
        </div>`;
        kok.querySelectorAll('[data-sl-i]').forEach(b => (b.onclick = () => { idx = Number(b.dataset.slI); ciz(); }));
        kok.querySelectorAll('[data-glab-ses]').forEach(b => (b.onclick = () => sesOynat(b.dataset.glabSes, 0.85)));
      };
      ciz();
      return;
    }

    if (labId === 'vid_zaman') {
      let fi = 0, zaman = 'per', tip = 'nes';
      const ciz = () => {
        const f = VID_CIFTLER[fi];
        const cumle = (tip === 'nes' ? f.nesOrnek : f.svrOrnek)[zaman];
        kok.innerHTML = `<div class="glab-ic">
          <div class="row" style="margin-bottom:8px;flex-wrap:wrap">${VID_CIFTLER.map((x, i) => `<button type="button" class="btn small${i === fi ? ' primary-soft' : ''}" data-vz-f="${i}" lang="sr">${esc(x.nes)} ↔ ${esc(x.svr)}</button>`).join('')}</div>
          <div class="row" style="margin-bottom:8px;flex-wrap:wrap">
            <button type="button" class="btn small${tip === 'nes' ? ' primary' : ''}" data-vz-t="nes">Nesvršeni (süreç)</button>
            <button type="button" class="btn small${tip === 'svr' ? ' primary' : ''}" data-vz-t="svr">Svršeni (tamamlanmış)</button>
            <span class="muted">·</span>
            ${[['pre', 'Prezent'], ['per', 'Perfekat'], ['fut', 'Futur I']].map(([k, ad]) => `<button type="button" class="btn small${zaman === k ? ' primary-soft' : ''}" data-vz-z="${k}">${ad}</button>`).join('')}
          </div>
          <div class="glab-padez-kart">
            <svg viewBox="0 0 180 48" width="180" height="48" aria-hidden="true">
              <line x1="12" y1="24" x2="168" y2="24" stroke="var(--line-strong)" stroke-width="3"/>
              ${tip === 'nes'
                ? '<rect x="34" y="14" width="104" height="20" rx="10" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="2"/><text x="86" y="28" text-anchor="middle" font-size="11" fill="currentColor">süreç ━━━</text>'
                : '<circle cx="96" cy="24" r="12" fill="var(--ok)"/><text x="96" y="28" text-anchor="middle" font-size="12" fill="var(--ok-ink, #fff)">✓</text>'}
            </svg>
            <div>
              <div class="glab-cumle" lang="sr">${esc(cumle)}</div>
              <p class="small muted" style="margin:4px 0 6px">${esc(f.tr)} · ${tip === 'svr' && zaman === 'pre' ? 'Svršeni fiil tek başına şimdiki zaman yapmaz; “da + prezent” / koşulla kullanılır.' : tip === 'nes' ? 'Devam eden veya alışkanlık olan eylem.' : 'Sonucu tamamlanmış tek seferlik eylem.'}</p>
              <button type="button" class="btn small" data-glab-ses="${esc(cumle)}">${SES_SVG} Dinle</button>
            </div>
          </div>
        </div>`;
        kok.querySelectorAll('[data-vz-f]').forEach(b => (b.onclick = () => { fi = Number(b.dataset.vzF); ciz(); }));
        kok.querySelectorAll('[data-vz-t]').forEach(b => (b.onclick = () => { tip = b.dataset.vzT; ciz(); }));
        kok.querySelectorAll('[data-vz-z]').forEach(b => (b.onclick = () => { zaman = b.dataset.vzZ; ciz(); }));
        kok.querySelector('[data-glab-ses]')?.addEventListener('click', e => sesOynat(e.currentTarget.dataset.glabSes));
      };
      ciz();
      return;
    }

    // sayi_uyum
    let n = 1, cins = 'eril';
    const ciz = () => {
      const s = SAYI_ISIM[cins];
      const ifade = n === 1 ? s.bir : n <= 4 ? s.iki : s.bes;
      const sifat = n === 1 ? s.sifat[0] : n <= 4 ? s.sifat[1] : s.sifat[2];
      const kural = n === 1 ? '1 → Nominativ tekil' : n <= 4 ? '2, 3, 4 → Genitiv tekil (paukal)' : '5+ → Genitiv çoğul';
      const isimSoz = ifade.split(' ').slice(1).join(' ');
      const sayiKelime = SAYI_SOZ[n][cins];
      const tam = `${sayiKelime} ${sifat} ${isimSoz}`;
      kok.innerHTML = `<div class="glab-ic">
        <div class="row" style="margin-bottom:8px;flex-wrap:wrap">
          ${[1, 2, 3, 4, 5, 10].map(x => `<button type="button" class="btn small${n === x ? ' primary' : ''}" data-su-n="${x}">${x}</button>`).join('')}
          <span class="muted">·</span>
          ${Object.entries(SAYI_ISIM).map(([k, v]) => `<button type="button" class="btn small${cins === k ? ' primary-soft' : ''}" data-su-c="${k}">${esc(v.ad)}</button>`).join('')}
        </div>
        <div class="glab-cumle" lang="sr">${esc(sayiKelime)} <b>${esc(sifat)} ${esc(isimSoz)}</b></div>
        <div class="row spread" style="margin-top:6px"><span class="small muted">${esc(kural)}</span><button type="button" class="btn small" data-glab-ses="${esc(tam)}">${SES_SVG} Dinle</button></div>
      </div>`;
      kok.querySelectorAll('[data-su-n]').forEach(b => (b.onclick = () => { n = Number(b.dataset.suN); ciz(); }));
      kok.querySelectorAll('[data-su-c]').forEach(b => (b.onclick = () => { cins = b.dataset.suC; ciz(); }));
      kok.querySelector('[data-glab-ses]')?.addEventListener('click', e => sesOynat(e.currentTarget.dataset.glabSes));
    };
    ciz();
  }

  function uniteLablari(uniteId) {
    return UNITE_LAB[uniteId] || [];
  }

  function konuIcinHtml(uniteId) {
    const ids = uniteLablari(uniteId);
    if (!ids.length) return '';
    return `<details class="glab-kutu" data-glab-liste="${esc(ids.join(','))}">
      <summary>İnteraktif Gramer Lab (${ids.map(id => esc(LAB_LISTE.find(l => l.id === id)?.ad || id)).join(' · ')})</summary>
      <div class="glab-govde"></div>
    </details>`;
  }

  function konuBagla(kapsayici) {
    if (!kapsayici) return;
    kapsayici.querySelectorAll?.('.glab-kutu').forEach(det => {
      const ids = String(det.dataset.glabListe || '').split(',').filter(Boolean);
      const govde = det.querySelector('.glab-govde');
      if (!ids.length || !govde) return;
      let kuruldu = false;
      const kur = () => {
        if (kuruldu) return;
        kuruldu = true;
        baglaPanel(govde, ids[0], ids);
      };
      det.addEventListener('toggle', () => { if (det.open) kur(); });
      if (det.open) kur();
    });
  }

  function baglaPanel(kapsayici, baslangicId = 'klitik_rayi', gosterIdler = null) {
    if (!kapsayici) return;
    const liste = gosterIdler?.length ? LAB_LISTE.filter(l => gosterIdler.includes(l.id)) : LAB_LISTE;
    let aktif = liste.some(l => l.id === baslangicId) ? baslangicId : liste[0].id;
    const ciz = () => {
      kapsayici.innerHTML = `<div class="glab-panel">
        <div class="row" style="margin-bottom:10px;flex-wrap:wrap">${liste.map(l => `<button type="button" class="btn small${l.id === aktif ? ' primary' : ''}" data-glab-tab="${esc(l.id)}">${esc(l.ad)}</button>`).join('')}</div>
        <div class="glab-sahne"></div>
      </div>`;
      kapsayici.querySelectorAll('[data-glab-tab]').forEach(b => (b.onclick = () => { aktif = b.dataset.glabTab; ciz(); }));
      renderLab(kapsayici.querySelector('.glab-sahne'), aktif);
    };
    ciz();
  }

  return {
    LAB_LISTE,
    KLITIK_SENARYO,
    PADEZ_HAVUZ,
    PADEZ_EDATLAR,
    SES_CIFT,
    VID_CIFTLER,
    SAYI_ISIM,
    uniteLablari,
    konuIcinHtml,
    konuBagla,
    baglaPanel,
    renderLab,
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.gramerLab;
