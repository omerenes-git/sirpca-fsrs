'use strict';

// Sırpça FSRS — Konu Anlatımı Animasyon Motoru v3 (Lazy JSON + FLIP Kinetik + Duraklat-Bekle + Kendin Dene)
(() => {
  const MEDYA_CACHE = 'sirpca-medya-v1';
  const EFEKT_ANAHTAR = 'sirpca-anim-efekt';
  const GITHUB_PAGES_SINIR_MB = 1000;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const ANIMASYONLAR = {
    'unite-00': [{
      id: 'u00-alfabe-sesler',
      unite: 'unite-00',
      baslik: 'Sırp Alfabesi (30 Harf), Özel Sesler, Vurgu ve Yardım Kalıpları',
      altBaslik: 'Latin 30 harf · j/c/ž/č/ć/đ tuzakları · ünsüz r · vurgu & yardım soruları',
      sureMs: 121035,
      mp3: './medya/u00-alfabe-sesler.mp3',
      timelineUrl: './medya/u00-alfabe-sesler-timeline.json',
      veriUrl: './medya/u00-alfabe-sesler-sahne.json',
      mp3Bayt: 968877,
      bolumler: [
        { id: 'alfabe_tablo', baslik: '1. 30 Harf', startMs: 220, endMs: 23323, ornekSr: 'Ovo je nova reč.' },
        { id: 'digraf_sandvic', baslik: '2. Digraflar', startMs: 23323, endMs: 51304, ornekSr: 'ljubav · konj · džep' },
        { id: 'harf_tahmin', baslik: '3. Tahmin', startMs: 51304, endMs: 81913, ornekSr: 'Učim srpski.' },
        { id: 'vurgu_kopru', baslik: '4. Vurgu & Ritim', startMs: 81913, endMs: 100376, ornekSr: 'Dobro sam.' },
        { id: 'yardim_ozet', baslik: '5. Yardım Kalıpları', startMs: 100376, endMs: 121035, ornekSr: 'Možete li da ponovite?' },
      ],
    }],
    'unite-01': [{
      id: 'u01-tanisma',
      unite: 'unite-01',
      baslik: 'Tanışma ve Selamlaşma: biti, Wackernagel Klitikleri ve iz + Genitiv',
      altBaslik: 'biti çekimi · Wackernagel 2. konum · nisam · ti/vi & iz + Genitiv',
      sureMs: 129178,
      mp3: './medya/u01-tanisma.mp3',
      timelineUrl: './medya/u01-tanisma-timeline.json',
      veriUrl: './medya/u01-tanisma-sahne.json',
      mp3Bayt: 1033965,
      bolumler: [
        { id: 'biti_tablo', baslik: '1. biti Çekimi', startMs: 220, endMs: 25159, ornekSr: 'Ja sam student.' },
        { id: 'wackernagel_donusum', baslik: '2. Klitik 2. Konum', startMs: 25159, endMs: 51186, ornekSr: 'Zovem se Enes.' },
        { id: 'klitik_tahmin', baslik: '3. Tahmin', startMs: 51186, endMs: 78552, ornekSr: 'Student sam.' },
        { id: 'iz_genitiv_sandvic', baslik: '4. iz + Genitiv', startMs: 78552, endMs: 101795, ornekSr: 'Iz Turske sam.' },
        { id: 'soru_ne_ozet', baslik: '5. Soru & ne', startMs: 101795, endMs: 129178, ornekSr: 'Ne govorim brzo.' },
      ],
    }],
    'unite-02': [{
      id: 'u02-aile-sahiplik',
      unite: 'unite-02',
      baslik: 'Aile, Arkadaşlar ve İnsanlar: imati, Cinsiyet İstisnaları, İyelik ve Akuzativ',
      altBaslik: 'imati / nemam · -a eril istisnaları · njegov / njen · Akuzativ -a/-u · sıfat uyumu',
      sureMs: 128967,
      mp3: './medya/u02-aile-sahiplik.mp3',
      timelineUrl: './medya/u02-aile-sahiplik-timeline.json',
      veriUrl: './medya/u02-aile-sahiplik-sahne.json',
      mp3Bayt: 1032237,
      bolumler: [
        { id: 'imati_tablo', baslik: '1. imati & nemati', startMs: 220, endMs: 27223, ornekSr: 'Imam sestru, nemam brata.' },
        { id: 'cinsiyet_iyelik_donusum', baslik: '2. Cinsiyet & İyelik', startMs: 27223, endMs: 54100, ornekSr: 'Ovo je moj tata.' },
        { id: 'njegov_njen_tahmin', baslik: '3. Tahmin', startMs: 54100, endMs: 83005, ornekSr: 'Njen brat je student.' },
        { id: 'akuzativ_sandvic', baslik: '4. Akuzativ Nesne', startMs: 83005, endMs: 104952, ornekSr: 'Imam brata i sestru.' },
        { id: 'sifat_cogul_ozet', baslik: '5. Sıfat & Çoğul', startMs: 104952, endMs: 128967, ornekSr: 'Moja sestra je mlađa od mene.' },
      ],
    }],
    'unite-03': [{
      id: 'u03-sayilar-saat-takvim',
      unite: 'unite-03',
      baslik: "Sayılar, Saat ve Takvim: 1 / 2–4 / 5+ Uyumu, Saatler ve Gün-Ay Kullanımı",
      altBaslik: "0–1000 & šesnaest · 1 / 2–4 / 5+ ve 11–14 istisnası · i po · u sredu / u maju",
      sureMs: 129766,
      mp3: './medya/u03-sayilar-saat-takvim.mp3',
      timelineUrl: './medya/u03-sayilar-saat-takvim-timeline.json',
      veriUrl: './medya/u03-sayilar-saat-takvim-sahne.json',
      mp3Bayt: 1038573,
      bolumler: [
        { id: 'sayilar_sandvic', baslik: "1. Sayılar 0–1000", startMs: 220, endMs: 28790, ornekSr: "dvadeset jedan · šesnaest · dvesta" },
        { id: 'uyum_donusum', baslik: "2. Sayı–İsim Uyumu", startMs: 28790, endMs: 51860, ornekSr: "dve sestre · pet sati · dvanaest godina" },
        { id: 'oniki_tahmin', baslik: "3. Tahmin", startMs: 51860, endMs: 83906, ornekSr: "Sada je dvanaest sati." },
        { id: 'saat_zaman', baslik: "4. Saat Sorma", startMs: 83906, endMs: 102346, ornekSr: "Termin je u sedam i po." },
        { id: 'takvim_ozet', baslik: "5. Gün, Ay & Özet", startMs: 102346, endMs: 129766, ornekSr: "Vidimo se u sredu u maju." },
      ],
    }],
    'unite-04': [{
      id: 'u04-gunluk-rutin',
      unite: 'unite-04',
      baslik: "Günlük Rutin, İş ve Okul: Prezent (-am/-im/-em), se Klitik Sırası ve Çift Olumsuzluk",
      altBaslik: "-am/-aju · -im/-e · -em/-u · klitik se 2. konumda · nikad ne · od…do… · kući",
      sureMs: 118860,
      mp3: './medya/u04-gunluk-rutin.mp3',
      timelineUrl: './medya/u04-gunluk-rutin-timeline.json',
      veriUrl: './medya/u04-gunluk-rutin-sahne.json',
      mp3Bayt: 951405,
      bolumler: [
        { id: 'prezent_tablo', baslik: "1. Prezent 3 Grup", startMs: 220, endMs: 21580, ornekSr: "čitam / čitaju · radim / rade · pišem / pišu" },
        { id: 'se_klitik_donusum', baslik: "2. Dönüşlü se", startMs: 21580, endMs: 42350, ornekSr: "Ujutro se tuširam. · Mi se tuširamo." },
        { id: 'nikad_tahmin', baslik: "3. Tahmin", startMs: 42350, endMs: 73470, ornekSr: "Nikad ne pijem kafu." },
        { id: 'rutin_zaman', baslik: "4. Vakit & Yön", startMs: 73470, endMs: 96450, ornekSr: "Radim od devet do pet." },
        { id: 'baglac_ozet', baslik: "5. Bağlaç & Özet", startMs: 96450, endMs: 118860, ornekSr: "Učim srpski zato što živim u Beogradu." },
      ],
    }],
    'unite-05': [{
      id: 'u05-ev-lokativ-cevre',
      unite: 'unite-05',
      baslik: "Ev, Yaşam Alanı ve Yakın Çevre: Lokativ (-u/-i), u vs na ve Genitiv Yer Edatları",
      altBaslik: "kupatilo · vrata (çoğul) · Lokativ -u/-i & k→c · na poslu/fakultetu · edat & nema + Genitiv",
      sureMs: 116493,
      mp3: './medya/u05-ev-lokativ-cevre.mp3',
      timelineUrl: './medya/u05-ev-lokativ-cevre-timeline.json',
      veriUrl: './medya/u05-ev-lokativ-cevre-sahne.json',
      mp3Bayt: 932397,
      bolumler: [
        { id: 'ev_odalar_kopru', baslik: "1. Ev, Odalar & İstisna", startMs: 220, endMs: 23260, ornekSr: "Vrata su velika. · Kupatilo je pored kuhinje." },
        { id: 'lokativ_sandvic', baslik: "2. Lokativ (-u / -i)", startMs: 23260, endMs: 48253, ornekSr: "u stanu · na stolu · u kući · u apoteci" },
        { id: 'u_na_tahmin', baslik: "3. Tahmin", startMs: 48253, endMs: 76443, ornekSr: "Na poslu sam." },
        { id: 'genitiv_donusum', baslik: "4. Yer Edatı + Genitiv", startMs: 76443, endMs: 97323, ornekSr: "Ključ je ispod stola. · U sobi nema stola." },
        { id: 'ev_cevre_ozet', baslik: "5. Çevre & Özet", startMs: 97323, endMs: 116493, ornekSr: "Apoteka je levo, a prodavnica blizu kuće." },
      ],
    }],
    'unite-06': [{
      id: 'u06-tekrar-sentez',
      unite: 'unite-06',
      baslik: "Ünite 1–5 Tekrar Sentezi: Çekimler, Hâller, Klitikler ve 7 Kritik Türk Hatası",
      altBaslik: "biti/imati · cinsiyet & 1/2–4/5+ · prezent/se/nikad ne · u/na & Genitiv · 7 kritik hata",
      sureMs: 117907,
      mp3: './medya/u06-tekrar-sentez.mp3',
      timelineUrl: './medya/u06-tekrar-sentez-timeline.json',
      veriUrl: './medya/u06-tekrar-sentez-sahne.json',
      mp3Bayt: 943725,
      bolumler: [
        { id: 'biti_imati_donusum', baslik: "1. biti & imati", startMs: 220, endMs: 20360, ornekSr: "Student sam, ali nemam brata." },
        { id: 'cinsiyet_sayi_sandvic', baslik: "2. Cinsiyet & Sayı", startMs: 20360, endMs: 45427, ornekSr: "Moj tata ima dvadeset dve godine." },
        { id: 'yedi_hata_tahmin', baslik: "3. Tahmin", startMs: 45427, endMs: 74067, ornekSr: "Imam dvadeset osam godina i na poslu sam." },
        { id: 'prezent_yer_zaman', baslik: "4. Rutin & Yer", startMs: 74067, endMs: 95947, ornekSr: "Živim u Beogradu i radim od devet do pet." },
        { id: 'sentez_ozet', baslik: "5. Sentez Özeti", startMs: 95947, endMs: 117907, ornekSr: "Zovem se Enes, iz Turske sam i učim srpski svaki dan." },
      ],
    }],
    'unite-07': [{
      id: 'u07-yiyecek-siparis',
      unite: 'unite-07',
      baslik: "Yiyecek, İçecek ve Sipariş: Akuzativ, Kibar Sipariş (Hteo bih) ve Miktar Genitivi",
      altBaslik: "Akuzativ -u/Ø · jesti/piti/voleti/hteti (neću) · Hteo/Htela bih · čaša vode · sa/bez · gladan/a",
      sureMs: 112092,
      mp3: './medya/u07-yiyecek-siparis.mp3',
      timelineUrl: './medya/u07-yiyecek-siparis-timeline.json',
      veriUrl: './medya/u07-yiyecek-siparis-sahne.json',
      mp3Bayt: 897261,
      bolumler: [
        { id: 'akuzativ_donusum', baslik: "1. Akuzativ Nesne", startMs: 220, endMs: 23730, ornekSr: "Jedem hleb i pijem vodu." },
        { id: 'fiiller_tablo', baslik: "2. Yeme İçme Fiilleri", startMs: 23730, endMs: 43808, ornekSr: "Jedem ribu. · Neću sok. · Hteo bih kafu." },
        { id: 'siparis_tahmin', baslik: "3. Tahmin", startMs: 43808, endMs: 73690, ornekSr: "Hteo bih jednu čašu vode." },
        { id: 'miktar_sandvic', baslik: "4. Miktar & Tercih", startMs: 73690, endMs: 88959, ornekSr: "Kafa sa mlekom, bez šećera." },
        { id: 'aclik_ozet', baslik: "5. Açlık & Özet", startMs: 88959, endMs: 112092, ornekSr: "Gladna sam, supa je ukusna." },
      ],
    }],
    'unite-08': [{
      id: "u08-alisveris-fiyat",
      unite: "unite-08",
      baslik: "Alışveriş, Fiyat ve Ödeme: košta/koštaju, İşaret Sıfatları, moći ve Araç Hâli",
      altBaslik: "košta/koštaju · dinara/hiljadu · ovaj/ova/ovo → ovu · moći da · karticom/gotovinom · sendviče",
      sureMs: 174580,
      mp3: './medya/u08-alisveris-fiyat.mp3',
      timelineUrl: './medya/u08-alisveris-fiyat-timeline.json',
      veriUrl: './medya/u08-alisveris-fiyat-sahne.json',
      mp3Bayt: 1397229,
      bolumler: [
        { id: "fiyat_ve_isaret_donusum", baslik: "1. Fiyat & İşaret Uyumu", startMs: 220, endMs: 37660, ornekSr: "Koliko košta ova crvena majica? Kupujem ovu crvenu majicu." },
        { id: "moci_sandvic", baslik: "2. İzin & Yeterlik", startMs: 37660, endMs: 70640, ornekSr: "Mogu li da probam ovu jaknu?" },
        { id: "odeme_tahmin", baslik: "3. Ödeme Aracı Tuzağı", startMs: 70640, endMs: 115200, ornekSr: "Plaćam karticom." },
        { id: "cogul_nesne_kopru", baslik: "4. Çoğul Nesne & Sayı", startMs: 115200, endMs: 143400, ornekSr: "Kupujem sveže sendviče i dve jabuke." },
        { id: "u08_ozet", baslik: "5. Ünite 8 Özeti", startMs: 143400, endMs: 174580, ornekSr: "Imate li ovo u plavoj boji? Uzimam je, plaćam karticom." },
      ],
    }],
    'unite-09': [{
      id: "u09-ulasim-yon",
      unite: "unite-09",
      baslik: "Ulaşım ve Yön: Araç Hâli, Yön/Konum (kuda vs gde), Hareket Fiilleri ve Emir",
      altBaslik: "autobusom / peške · u/na + Akuzativ vs Lokativ · dolazim vs dođem · Idite / Skrenite",
      sureMs: 163996,
      mp3: './medya/u09-ulasim-yon.mp3',
      timelineUrl: './medya/u09-ulasim-yon-timeline.json',
      veriUrl: './medya/u09-ulasim-yon-sahne.json',
      mp3Bayt: 1312557,
      bolumler: [
        { id: "gorunus_kopru", baslik: "1. Hareket & Görünüş", startMs: 220, endMs: 29850, ornekSr: "Dolazim autobusom. · Mogu da dođem u pet." },
        { id: "yon_konum_donusum", baslik: "2. Nerede / Nereye / Nereden", startMs: 29850, endMs: 63886, ornekSr: "Idem u Beograd. · U Beogradu sam. · Dolazim iz Beograda." },
        { id: "arac_tahmin", baslik: "3. Araç Hâli Tuzağı", startMs: 63886, endMs: 108216, ornekSr: "Idem na posao autobusom." },
        { id: "emir_sandvic", baslik: "4. Yol Tarifi & Emir", startMs: 108216, endMs: 136956, ornekSr: "Idite pravo, pa skrenite levo na semaforu." },
        { id: "u09_ozet", baslik: "5. Ünite 9 Özeti", startMs: 136956, endMs: 163996, ornekSr: "Idem u centar autobusom, a vraćam se peške." },
      ],
    }],
    'unite-10': [{
      id: "u10-saglik-ihtiyac-yardim",
      unite: "unite-10",
      baslik: "Sağlık, İhtiyaç ve Yardım: Boli me, Treba mi, morati/treba da ve Emir Kipi",
      altBaslik: "Boli/Bole me · Treba/Trebaju mi + Nominativ · morati da / treba da · bolestan/a · Pijte!",
      sureMs: 190389,
      mp3: './medya/u10-saglik-ihtiyac-yardim.mp3',
      timelineUrl: './medya/u10-saglik-ihtiyac-yardim-timeline.json',
      veriUrl: './medya/u10-saglik-ihtiyac-yardim-sahne.json',
      mp3Bayt: 1523565,
      bolumler: [
        { id: "boli_treba_kopru", baslik: "1. Boli me & Treba mi Mantığı", startMs: 220, endMs: 36588, ornekSr: "Boli me glava i treba mi odmor." },
        { id: "zorunluluk_donusum", baslik: "2. morati da vs treba da", startMs: 36588, endMs: 71398, ornekSr: "Moram da pijem vodu i treba da se odmaram." },
        { id: "ihtiyac_tahmin", baslik: "3. Klitik & Hâl Tuzağı", startMs: 71398, endMs: 118538, ornekSr: "Bole me leđa i treba mi voda." },
        { id: "durum_araya_sikis", baslik: "4. Belirti, Sıfat & Emir", startMs: 118538, endMs: 155228, ornekSr: "Bolesna sam i osećam se loše." },
        { id: "u10_ozet", baslik: "5. Ünite 10 Özeti", startMs: 155228, endMs: 190389, ornekSr: "Bole me zubi i treba mi lekar." },
      ],
    }],
    'unite-11': [{
      id: "u11-hava-mevsim-giyim",
      unite: "unite-11",
      baslik: "Hava Durumu, Mevsimler ve Giyim: Pada kiša, Mevsimler, topao/topla ve nositi",
      altBaslik: "Pada kiša/sneg · Vreme je lepo (nötr) · leti/zimi/u proleće/u jesen · toplije nego · nosim jaknu",
      sureMs: 185520,
      mp3: './medya/u11-hava-mevsim-giyim.mp3',
      timelineUrl: './medya/u11-hava-mevsim-giyim-timeline.json',
      veriUrl: './medya/u11-hava-mevsim-giyim-sahne.json',
      mp3Bayt: 1484589,
      bolumler: [
        { id: "hava_donusum", baslik: "1. Hava Olayları & Sıfat", startMs: 220, endMs: 36770, ornekSr: "Pada kiša i hladno je, ali sutra je toplije nego danas." },
        { id: "mevsim_zaman_cizgisi", baslik: "2. Mevsimler & Aylar", startMs: 36770, endMs: 68170, ornekSr: "Leti je vruće, a zimi često pada sneg." },
        { id: "karsilastirma_tahmin", baslik: "3. Karşılaştırma Tuzağı", startMs: 68170, endMs: 117580, ornekSr: "Danas je toplije nego juče." },
        { id: "giyim_sandvic", baslik: "4. Giyim & Hava Gerekçesi", startMs: 117580, endMs: 149860, ornekSr: "Pada kiša, zato nosim toplu jaknu i kišobran." },
        { id: "u11_ozet", baslik: "5. Ünite 11 Özeti", startMs: 149860, endMs: 185520, ornekSr: "Zimi je hladno i pada sneg, zato nosim topao kaput." },
      ],
    }],
    'unite-12': [{
      id: "u12-a1-genel-tekrar",
      unite: "unite-12",
      baslik: "A1 Genel Tekrar (Ünite 1–11): Tüm Hâller, Klitikler, 10 Klasik Hata ve Sentez",
      altBaslik: "klitik 2. sıra · nemam / nikad ne · 4 hâl (Lok/Aku/Gen/Inst) · Boli me / Treba mi · modal + da",
      sureMs: 175700,
      mp3: './medya/u12-a1-genel-tekrar.mp3',
      timelineUrl: './medya/u12-a1-genel-tekrar-timeline.json',
      veriUrl: './medya/u12-a1-genel-tekrar-sahne.json',
      mp3Bayt: 1406061,
      bolumler: [
        { id: "a1_harita_tablo", baslik: "1. A1 Gramer Haritası", startMs: 220, endMs: 32090, ornekSr: "Ujutru sam umoran, ali moram da idem na posao autobusom." },
        { id: "a1_haller_donusum", baslik: "2. Dört Hâl Sentezi", startMs: 32090, endMs: 67360, ornekSr: "Na poslu sam. · Idem u Beograd. · Čaša vode. · Plaćam karticom." },
        { id: "a1_on_hata_tahmin", baslik: "3. Kritik Hata Tahmini", startMs: 67360, endMs: 114290, ornekSr: "Imam dvadeset osam godina i na poslu sam." },
        { id: "a1_butunleme_kopru", baslik: "4. Bütünleme Çerçeveleri", startMs: 114290, endMs: 148260, ornekSr: "Boli me glava i treba mi lek, pa moram da se odmaram." },
        { id: "u12_ozet", baslik: "5. A1 Final Özeti", startMs: 148260, endMs: 175700, ornekSr: "Zovem se Enes, iz Turske sam, živim u Beogradu i učim srpski svaki dan." },
      ],
    }],
    'unite-13': [{
      id: "u13-is-ve-meslek",
      unite: "unite-13",
      baslik: "İş ve Meslek (A2): Meslek Cinsiyeti, kao / Bavim se, Perfekat ve Modal + da + Prezent",
      altBaslik: "programer/ka · Radim kao · Bavim se + Inst · Perfekat (radio/radila sam · nisam) · na poslu/sastanku",
      sureMs: 172848,
      mp3: './medya/u13-is-ve-meslek.mp3',
      timelineUrl: './medya/u13-is-ve-meslek-timeline.json',
      veriUrl: './medya/u13-is-ve-meslek-sahne.json',
      mp3Bayt: 1383213,
      bolumler: [
        { id: "meslek_donusum", baslik: "1. Meslek Cinsiyeti & Kalıplar", startMs: 220, endMs: 37440, ornekSr: "Radim kao programer i bavim se programiranjem." },
        { id: "perfekat_zaman_cizgisi", baslik: "2. Perfekat (Geçmiş Zaman)", startMs: 37440, endMs: 69650, ornekSr: "Juče sam završio projekat, a Ana je pripremila prezentaciju." },
        { id: "perfekat_tahmin", baslik: "3. Klitik & Karma Çoğul Tuzağı", startMs: 69650, endMs: 109088, ornekSr: "Mi smo vodili projekat." },
        { id: "modal_araya_sikis", baslik: "4. Modal + da + Prezent & İş Yeri", startMs: 109088, endMs: 137118, ornekSr: "Moram da idem na sastanak, pa sam u kancelariji." },
        { id: "u13_ozet", baslik: "5. Ünite 13 Özeti", startMs: 137118, endMs: 172848, ornekSr: "Radim kao inženjerka i juče sam napisala izveštaj." },
      ],
    }],
    'unite-14': [{
      id: "u14-hobiler-sosyal-yasam",
      unite: "unite-14",
      baslik: "Hobiler ve Sosyal Yaşam: Volim da, Bavim se, Tercih (više volim nego) ve Pre/Sad",
      altBaslik: "Volim da trčim · Bavim se sportom · dva puta nedeljno · više volim X nego Y · sviđa/sviđaju mi se · Pre/Sad",
      sureMs: 149069,
      mp3: './medya/u14-hobiler-sosyal-yasam.mp3',
      timelineUrl: './medya/u14-hobiler-sosyal-yasam-timeline.json',
      veriUrl: './medya/u14-hobiler-sosyal-yasam-sahne.json',
      mp3Bayt: 1193133,
      bolumler: [
        { id: "hobi_kopru", baslik: "1. Volim + İsim vs Volim da", startMs: 220, endMs: 25836, ornekSr: "Volim da trčim i bavim se sportom." },
        { id: "tercih_donusum", baslik: "2. Sıklık & Tercih & Beğeni", startMs: 25836, endMs: 56266, ornekSr: "Više volim da čitam nego da gledam TV. · Sviđaju mi se filmovi." },
        { id: "hobi_siklik_tahmin", baslik: "3. Sıklık & Beğeni Tuzağı", startMs: 56266, endMs: 91381, ornekSr: "Trčim tri puta nedeljno i sviđaju mi se ovi filmovi." },
        { id: "eski_yeni_zaman_cizgisi", baslik: "4. Eski vs Yeni & Davet", startMs: 91381, endMs: 120548, ornekSr: "Pre sam svirao klavir, a sad idem u teretanu." },
        { id: "u14_ozet", baslik: "5. Ünite 14 Özeti", startMs: 120548, endMs: 149069, ornekSr: "Bavim se fotografijom i više volim da čitam nego da gledam TV." },
      ],
    }],
    'unite-15': [{
      id: 'u15-seyahat-tatil-otel',
      unite: "unite-15",
      baslik: "Seyahat, Tatil ve Otel: Perfekat, Yön/Yer, Süre ve Topluluk Sayıları",
      altBaslik: "putovao/putovala sam · u Beograd vs u Beogradu · dve noći / pet dana · dvoje/oboje",
      sureMs: 110847,
      mp3: './medya/u15-seyahat-tatil-otel.mp3',
      timelineUrl: './medya/u15-seyahat-tatil-otel-timeline.json',
      veriUrl: './medya/u15-seyahat-tatil-otel-sahne.json',
      mp3Bayt: 887277,
      bolumler: [
        { id: "u15_perfekat_kopru", baslik: "1. Seyahat Perfekatı", startMs: 220, endMs: 20694, ornekSr: "Prošlog leta sam putovao u Novi Sad i vratio se vozom." },
        { id: "u15_yon_yer_donusum", baslik: "2. Yön vs Yer & Araç", startMs: 20694, endMs: 42229, ornekSr: "Putovao sam vozom u Suboticu, a bio sam u centru." },
        { id: "u15_yon_tahmin", baslik: "3. Yön & Lokativ Tuzağı", startMs: 42229, endMs: 71095, ornekSr: "Putujem u Beograd na tri dana." },
        { id: "u15_sure_zaman", baslik: "4. Süre & Topluluk Sayıları", startMs: 71095, endMs: 92208, ornekSr: "Ostali smo dve noći, a putovalo je nas dvoje." },
        { id: "u15_ozet", baslik: "5. Ünite 15 Özeti", startMs: 92208, endMs: 110847, ornekSr: "Imam rezervaciju na dve noći za dvoje odraslih." },
      ],
    }],
    'unite-16': [{
      id: 'u16-restoran-siparis-odeme',
      unite: "unite-16",
      baslik: "Restoranda Sipariş, İstek ve Ödeme: Futur I, sa/bez, Sayılar ve Şikâyet",
      altBaslik: "uzeću/daću/piću · sa mlekom / bez šećera · dve kafe / pet ćevapa · Ima nas troje",
      sureMs: 93000,
      mp3: './medya/u16-restoran-siparis-odeme.mp3',
      timelineUrl: './medya/u16-restoran-siparis-odeme-timeline.json',
      veriUrl: './medya/u16-restoran-siparis-odeme-sahne.json',
      mp3Bayt: 744621,
      bolumler: [
        { id: "u16_futur_kopru", baslik: "1. Siparişte Futur I", startMs: 220, endMs: 17664, ornekSr: "Uzeću teleću čorbu i piću mineralnu vodu." },
        { id: "u16_sa_bez_donusum", baslik: "2. sa (Inst) vs bez (Gen)", startMs: 17664, endMs: 34538, ornekSr: "Želim kafu sa mlekom, ali bez šećera." },
        { id: "u16_bez_tahmin", baslik: "3. bez + Genitiv & Smo Tuzağı", startMs: 34538, endMs: 61787, ornekSr: "Želim kafu bez šećera." },
        { id: "u16_sayilar_zaman", baslik: "4. Sayılar & Akuzativ", startMs: 61787, endMs: 78656, ornekSr: "Donesite nam dve kafe i pet ćevapa." },
        { id: "u16_ozet", baslik: "5. Ünite 16 Özeti", startMs: 78656, endMs: 93000, ornekSr: "Izvinite, čorba je hladna. · Ima nas troje." },
      ],
    }],
    'unite-17': [{
      id: 'u17-telefon-mesaj-zamirler',
      unite: "unite-17",
      baslik: "Telefon, Mesajlar ve Randevu: Ovde…, Kısa ve Vurgulu Zamirler",
      altBaslik: "Ovde Marko · pozvaću te vs javiću ti se · edat sonrası tam zamir (za mene / kod nje)",
      sureMs: 91863,
      mp3: './medya/u17-telefon-mesaj-zamirler.mp3',
      timelineUrl: './medya/u17-telefon-mesaj-zamirler-timeline.json',
      veriUrl: './medya/u17-telefon-mesaj-zamirler-sahne.json',
      mp3Bayt: 735405,
      bolumler: [
        { id: "u17_acilis_kopru", baslik: "1. Telefon Açılışı", startMs: 220, endMs: 16360, ornekSr: "Dobar dan, ovde Marko. Mogu li da dobijem gospodina Petrovića?" },
        { id: "u17_zamir_donusum", baslik: "2. te vs ti & Tam Zamir", startMs: 16360, endMs: 35055, ornekSr: "Pozvaću te sutra, a ovo je za tebe." },
        { id: "u17_edat_tahmin", baslik: "3. Edat & Zamir Tuzağı", startMs: 35055, endMs: 61921, ornekSr: "Ovo je poruka za mene." },
        { id: "u17_randevu_zaman", baslik: "4. Randevu & Sayılar", startMs: 61921, endMs: 75604, ornekSr: "Moj broj je nula šest četiri. Možemo li da se vidimo uživo?" },
        { id: "u17_ozet", baslik: "5. Ünite 17 Özeti", startMs: 75604, endMs: 91863, ornekSr: "Javiću vam se čim proverim kod njega." },
      ],
    }],
    'unite-18': [{
      id: 'u18-a2-ara-tekrar',
      unite: "unite-18",
      baslik: "A2 Ara Tekrar (13–17): Perfekat, Futur I, Hâller ve 7 Kritik Hata",
      altBaslik: "Radio sam · Uzeću / Doći ću · u Beograd vs u Beogradu · bavim se / bez / pozvati te",
      sureMs: 93797,
      mp3: './medya/u18-a2-ara-tekrar.mp3',
      timelineUrl: './medya/u18-a2-ara-tekrar-timeline.json',
      veriUrl: './medya/u18-a2-ara-tekrar-sahne.json',
      mp3Bayt: 750957,
      bolumler: [
        { id: "u18_harita_kopru", baslik: "1. 5 Ünite Köprüsü", startMs: 220, endMs: 17285, ornekSr: "Juče sam radio, a sutra ću putovati u Niš i javiću ti se." },
        { id: "u18_zaman_donusum", baslik: "2. Perfekat ↔ Futur I", startMs: 17285, endMs: 34212, ornekSr: "Juče sam uzeo kafu, sutra ću doći u pet." },
        { id: "u18_hata_tahmin", baslik: "3. 7 Kritik Hata Tuzağı", startMs: 34212, endMs: 65220, ornekSr: "Volim da čitam i pozvaću te." },
        { id: "u18_hal_zaman", baslik: "4. Dört Hâl Çizgisi", startMs: 65220, endMs: 81484, ornekSr: "Bavim se sportom u Beogradu i putujem u Novi Sad." },
        { id: "u18_ozet", baslik: "5. Ünite 18 Özeti", startMs: 81484, endMs: 93797, ornekSr: "Ovde Marko. Neću da kasnim, doći ću u pet." },
      ],
    }],
    'unite-19': [{
      id: 'u19-duygular-zamirler-sebep',
      unite: "unite-19",
      baslik: "Duygular ve İfade Etme: Sıfat/Zarf, mi je vs me je, Bojim se ve Belgisiz Zamirler",
      altBaslik: "srećan/srećna · osećam se dobro · drago mi je vs stid me je · bojim se + Gen · niko ne",
      sureMs: 89267,
      mp3: './medya/u19-duygular-zamirler-sebep.mp3',
      timelineUrl: './medya/u19-duygular-zamirler-sebep-timeline.json',
      veriUrl: './medya/u19-duygular-zamirler-sebep-sahne.json',
      mp3Bayt: 714669,
      bolumler: [
        { id: "u19_sifat_kopru", baslik: "1. biti vs osećati se", startMs: 220, endMs: 19350, ornekSr: "Srećna sam i osećam se veoma dobro danas." },
        { id: "u19_kisisiz_donusum", baslik: "2. mi je vs me je", startMs: 19350, endMs: 37912, ornekSr: "Žao mi je, ali stid me je i bojim se mraka." },
        { id: "u19_niko_tahmin", baslik: "3. Çift Olumsuzluk Tuzağı", startMs: 37912, endMs: 63870, ornekSr: "Niko ne zna i ne vidim nikoga." },
        { id: "u19_sebep_zaman", baslik: "4. zato što vs jer", startMs: 63870, endMs: 77316, ornekSr: "Zato što sam umorna, ostajem kući jer mi nedostaje odmor." },
        { id: "u19_ozet", baslik: "5. Ünite 19 Özeti", startMs: 77316, endMs: 89267, ornekSr: "Ne pričam ni sa kim zato što sam tužna." },
      ],
    }],
    'unite-20': [{
      id: 'u20-perfekat-hayat-hikayesi',
      unite: "unite-20",
      baslik: "Geçmiş Zaman (Perfekat) ve Hayat Hikâyesi: Düzensiz Ortaç, se, Pre/Posle ve Dok",
      altBaslik: "išao/došao/rekao · nisam + se · pre/posle + Genitiv · dok + Perfekat · već/tek/upravo",
      sureMs: 94961,
      mp3: './medya/u20-perfekat-hayat-hikayesi.mp3',
      timelineUrl: './medya/u20-perfekat-hayat-hikayesi-timeline.json',
      veriUrl: './medya/u20-perfekat-hayat-hikayesi-sahne.json',
      mp3Bayt: 760173,
      bolumler: [
        { id: "u20_ortac_kopru", baslik: "1. Düzenli & Düzensiz Perfekat", startMs: 220, endMs: 18673, ornekSr: "Juče sam došao rano i rekao sam sve." },
        { id: "u20_olumsuz_donusum", baslik: "2. Soru, Olumsuz & se", startMs: 18673, endMs: 35918, ornekSr: "Nisam se javio juče, ali Marko se javio." },
        { id: "u20_pre_tahmin", baslik: "3. Pre / Posle Tuzağı", startMs: 35918, endMs: 63583, ornekSr: "Preselio sam se pre dve godine." },
        { id: "u20_dok_zaman", baslik: "4. Dok & Sıralama", startMs: 63583, endMs: 79434, ornekSr: "Dok sam studirao, živeo sam u domu; upravo sam diplomirao." },
        { id: "u20_ozet", baslik: "5. Ünite 20 Özeti", startMs: 79434, endMs: 94961, ornekSr: "Pre tri godine sam došao u Beograd i već govorim srpski." },
      ],
    }],
    'unite-21': [{
      id: 'u21-futur-planlar-sart',
      unite: "unite-21",
      baslik: "Gelecek Zaman (Futur I) ve Planlar: -ti/-ći, neću, Plan ve Ako budem",
      altBaslik: "radiću vs ići ću · neću / Hoćeš li…? · da + prezent · Ako budem… (Futur II)",
      sureMs: 89784,
      mp3: './medya/u21-futur-planlar-sart.mp3',
      timelineUrl: './medya/u21-futur-planlar-sart-timeline.json',
      veriUrl: './medya/u21-futur-planlar-sart-sahne.json',
      mp3Bayt: 718701,
      bolumler: [
        { id: "u21_yazim_kopru", baslik: "1. -ti Bitişik vs -ći Ayrı", startMs: 220, endMs: 17155, ornekSr: "Sutra ću raditi, ali u petak radiću od kuće i ići ću u park." },
        { id: "u21_olumsuz_donusum", baslik: "2. Olumsuz & Soru", startMs: 17155, endMs: 32401, ornekSr: "Hoćeš li doći sutra? Ne, neću moći." },
        { id: "u21_ako_tahmin", baslik: "3. Ako budem Tuzağı", startMs: 32401, endMs: 64306, ornekSr: "Ako budem imao vremena, doći ću." },
        { id: "u21_plan_zaman", baslik: "4. Plan & Olasılık", startMs: 64306, endMs: 79558, ornekSr: "Planiram da učim i možda ću putovati." },
        { id: "u21_ozet", baslik: "5. Ünite 21 Özeti", startMs: 79558, endMs: 89784, ornekSr: "Sigurno ću učiti, a ako budem imao vremena, doći ću." },
      ],
    }],
    'unite-22': [{
      id: 'u22-sikayet-sorun-cozum',
      unite: "unite-22",
      baslik: "Şikâyet ve Sorun Bildirme: problem sa, žalim se na, Bozuk Eşya ve Çözüm",
      altBaslik: "Imam problem sa + Inst · Žalim se na + Akz · ne radi / ne rade · povrat novca",
      sureMs: 80504,
      mp3: './medya/u22-sikayet-sorun-cozum.mp3',
      timelineUrl: './medya/u22-sikayet-sorun-cozum-timeline.json',
      veriUrl: './medya/u22-sikayet-sorun-cozum-sahne.json',
      mp3Bayt: 644589,
      bolumler: [
        { id: "u22_problem_kopru", baslik: "1. Imam problem sa", startMs: 220, endMs: 14757, ornekSr: "Imam problem sa internetom i sa grejanjem." },
        { id: "u22_zalim_donusum", baslik: "2. žalim se na + Akz", startMs: 14757, endMs: 28772, ornekSr: "Žalim se na lošu uslugu i na visoku cenu." },
        { id: "u22_tahmin", baslik: "3. Edat & Hâl Tuzağı", startMs: 28772, endMs: 53654, ornekSr: "Žalim se na uslugu." },
        { id: "u22_bozuk_zaman", baslik: "4. Bozuk Eşya & Fiil", startMs: 53654, endMs: 66644, ornekSr: "Klima ne radi, a vrata su slomljena." },
        { id: "u22_ozet", baslik: "5. Ünite 22 Özeti", startMs: 66644, endMs: 80504, ornekSr: "Ovo je u garanciji, tražim povrat novca." },
      ],
    }],
    'unite-23': [{
      id: 'u23-tavsiye-ve-oneri',
      unite: "unite-23",
      baslik: "Tavsiye ve Öneri: Treba da, Bolje je da, Imperativ, Nemoj da ve Potencijal",
      altBaslik: "Trebalo bi da · Bolje je da · Probaj! / Nemoj da · Da sam ja na tvom mestu · Preporučujem ti",
      sureMs: 103508,
      mp3: './medya/u23-tavsiye-ve-oneri.mp3',
      timelineUrl: './medya/u23-tavsiye-ve-oneri-timeline.json',
      veriUrl: './medya/u23-tavsiye-ve-oneri-sahne.json',
      mp3Bayt: 828525,
      bolumler: [
        { id: "u23_treba_kopru", baslik: "1. Tavsiye Dereceleri", startMs: 220, endMs: 18212, ornekSr: "Trebalo bi da odmoriš i bolje je da sačekaš do sutra." },
        { id: "u23_imperativ_donusum", baslik: "2. Emir Kipi & Nemoj da", startMs: 18212, endMs: 39537, ornekSr: "Odmori se malo i nemoj da brineš za sutra." },
        { id: "u23_potencijal_tahmin", baslik: "3. na tvom mestu & bih Tuzağı", startMs: 39537, endMs: 73395, ornekSr: "Da sam ja na tvom mestu, prihvatio bih." },
        { id: "u23_dativ_zaman", baslik: "4. Preporučujem & do sutra", startMs: 73395, endMs: 88629, ornekSr: "Po mom iskustvu, preporučujem ti da sačekaš do sutra." },
        { id: "u23_ozet", baslik: "5. Ünite 23 Özeti", startMs: 88629, endMs: 103508, ornekSr: "Nemoj da žuriš; najbolje je da razmisliš do sutra." },
      ],
    }],
    'unite-24': [{
      id: 'u24-a2-genel-tekrar',
      unite: "unite-24",
      baslik: "A2 Genel Tekrar (19–23): Zamanlar, Hâller ve 12 Kritik Tuzak",
      altBaslik: "Perfekat · Futur I · Potencijal · 5 Padež · Klitik · da + prezent · B1 Köprüsü",
      sureMs: 91666,
      mp3: './medya/u24-a2-genel-tekrar.mp3',
      timelineUrl: './medya/u24-a2-genel-tekrar-timeline.json',
      veriUrl: './medya/u24-a2-genel-tekrar-sahne.json',
      mp3Bayt: 733869,
      bolumler: [
        { id: "u24_zaman_kopru", baslik: "1. A2 Zamanlar Sentezi", startMs: 220, endMs: 18538, ornekSr: "Juče sam učio, sutra ću ići na kurs i rado bih pričao srpski." },
        { id: "u24_padez_donusum", baslik: "2. 5 Hâl (Padež) Haritası", startMs: 18538, endMs: 38036, ornekSr: "Bojim se aviona, idem u Beograd i bavim se sportom." },
        { id: "u24_klitik_tahmin", baslik: "3. 12 Tuzaktan Kritik Kontrol", startMs: 38036, endMs: 66415, ornekSr: "Ana se odmorila i sad joj je dobro." },
        { id: "u24_b1_zaman", baslik: "4. B1'e Geçiş Kontrolü", startMs: 66415, endMs: 80248, ornekSr: "Po mom iskustvu, ako budem učio redovno, govoriću tečno." },
        { id: "u24_ozet", baslik: "5. A2 Final Özeti", startMs: 80248, endMs: 91666, ornekSr: "Sada govorim mnogo bolje i jedva čekam B1 nivo!" },
      ],
    }],
    'unite-25': [{
      id: 'u25-is-hayati-pasif-gorunus',
      unite: "unite-25",
      baslik: "İş Hayatı (B1): Fiil Görünüşü, Pasif, Amaç ve Bağlaçlar",
      altBaslik: "svršeni/nesvršeni · trpni pridev (-n/-t) · da bih · trebalo bi da se · iako/pošto",
      sureMs: 95710,
      mp3: './medya/u25-is-hayati-pasif-gorunus.mp3',
      timelineUrl: './medya/u25-is-hayati-pasif-gorunus-timeline.json',
      veriUrl: './medya/u25-is-hayati-pasif-gorunus-sahne.json',
      mp3Bayt: 766317,
      bolumler: [
        { id: "u25_vid_kopru", baslik: "1. Fiil Görünüşü (Vid)", startMs: 220, endMs: 20914, ornekSr: "Svaki dan pišem mejlove, ali danas sam napisao važan izveštaj." },
        { id: "u25_pasif_donusum", baslik: "2. Edilgen Yapı (Pasif)", startMs: 20914, endMs: 36416, ornekSr: "Ugovor je potpisan juče i izveštaj je poslat na vreme." },
        { id: "u25_amac_tahmin", baslik: "3. da bih ve Bağlaç Tuzağı", startMs: 36416, endMs: 65091, ornekSr: "Učim srpski da bih našao bolji posao u Beogradu." },
        { id: "u25_baglac_zaman", baslik: "4. B1 Bağlaç Haritası", startMs: 65091, endMs: 81527, ornekSr: "Iako je kasno, pošto imamo rok, završićemo izveštaj." },
        { id: "u25_ozet", baslik: "5. Ünite 25 Özeti", startMs: 81527, endMs: 95710, ornekSr: "Izveštaj je napisan na vreme da bismo dobili ugovor." },
      ],
    }],
    'unite-26': [{
      id: 'u26-medya-relativ-dolayli',
      unite: "unite-26",
      baslik: "Medya (B1): İlgi Zamiri, Bilgi Kaynağı, Anonim Pasif ve Dolaylı Anlatım",
      altBaslik: "koji/koja/koje · prema + Dativ · po + Lokativ · smatra se · rekao je da",
      sureMs: 78805,
      mp3: './medya/u26-medya-relativ-dolayli.mp3',
      timelineUrl: './medya/u26-medya-relativ-dolayli-timeline.json',
      veriUrl: './medya/u26-medya-relativ-dolayli-sahne.json',
      mp3Bayt: 630957,
      bolumler: [
        { id: "u26_relativ_kopru", baslik: "1. İlgi Zamiri (koji/koja/koje)", startMs: 220, endMs: 13448, ornekSr: "Članak koji čitam je veoma važan." },
        { id: "u26_kaynak_donusum", baslik: "2. Bilgi Kaynağı ve Anonim Pasif", startMs: 13448, endMs: 28258, ornekSr: "Prema rečima stručnjaka, smatra se da je vest tačna." },
        { id: "u26_dolayli_tahmin", baslik: "3. Dolaylı Anlatım Tuzağı", startMs: 28258, endMs: 52614, ornekSr: "Novinar je rekao da piše novi članak." },
        { id: "u26_yapi_zaman", baslik: "4. Haber Cümlesi Hattı", startMs: 52614, endMs: 67009, ornekSr: "Prema medijima, govori se da je film koji gledamo nagrađen." },
        { id: "u26_ozet", baslik: "5. Ünite 26 Özeti", startMs: 67009, endMs: 78805, ornekSr: "Ministar je izjavio da će nova mera važiti od ponedeljka." },
      ],
    }],
    'unite-27': [{
      id: 'u27-cevre-kondicional-sebep',
      unite: "unite-27",
      baslik: "Çevre (B1): II. Tip Şart, Orantı, Ahlaki Yükümlülük ve Sebep Yapıları",
      altBaslik: "Da…, bih/bismo · sve više · što više…, to… · moralo bi se · zbog/zahvaljujući/usled",
      sureMs: 84063,
      mp3: './medya/u27-cevre-kondicional-sebep.mp3',
      timelineUrl: './medya/u27-cevre-kondicional-sebep-timeline.json',
      veriUrl: './medya/u27-cevre-kondicional-sebep-sahne.json',
      mp3Bayt: 673005,
      bolumler: [
        { id: "u27_sart_kopru", baslik: "1. II. Tip Şart (Kondicional)", startMs: 220, endMs: 15593, ornekSr: "Da imamo više parkova, grad bi bio čistiji." },
        { id: "u27_oran_donusum", baslik: "2. sve više ve što više…, to…", startMs: 15593, endMs: 28049, ornekSr: "Što više recikliramo, to manje otpada imamo." },
        { id: "u27_sebep_tahmin", baslik: "3. zbog vs zahvaljujući Tuzağı", startMs: 28049, endMs: 58008, ornekSr: "Zahvaljujući reciklaži, grad je čistiji." },
        { id: "u27_ahlak_zaman", baslik: "4. Ahlaki Yükümlülük", startMs: 58008, endMs: 70183, ornekSr: "Moralo bi se više štedeti i ne bi smelo da se zagađuje." },
        { id: "u27_ozet", baslik: "5. Ünite 27 Özeti", startMs: 70183, endMs: 84063, ornekSr: "Da čuvamo prirodu, život bi bio zdraviji." },
      ],
    }],
    'unite-28': [{
      id: 'u28-saglik-sistemi-kurallar',
      unite: "unite-28",
      baslik: "Sağlık Sistemi (B1): Kişisiz Kurallar, Karşıtlık, Što se tiče ve Acil Durumlar",
      altBaslik: "trebalo bi da se · mora se · Mada/Iako…, ipak… · Što se tiče + Gen · Šta učiniti ako…?",
      sureMs: 81435,
      mp3: './medya/u28-saglik-sistemi-kurallar.mp3',
      timelineUrl: './medya/u28-saglik-sistemi-kurallar-timeline.json',
      veriUrl: './medya/u28-saglik-sistemi-kurallar-sahne.json',
      mp3Bayt: 652077,
      bolumler: [
        { id: "u28_kural_kopru", baslik: "1. Kişisiz Sağlık Kuralları", startMs: 220, endMs: 16631, ornekSr: "Zdravstvena knjižica mora se overiti pre pregleda." },
        { id: "u28_karsit_donusum", baslik: "2. Karşıtlık: Mada/Iako…, ipak…", startMs: 16631, endMs: 29317, ornekSr: "Iako je pregled kratak, ipak je veoma važan." },
        { id: "u28_tice_tahmin", baslik: "3. Što se tiče + Genitiv Tuzağı", startMs: 29317, endMs: 55932, ornekSr: "Što se tiče terapije, osećam se mnogo bolje." },
        { id: "u28_ako_zaman", baslik: "4. Šta učiniti ako…? Kalıbı", startMs: 55932, endMs: 68790, ornekSr: "Šta učiniti ako se stanje naglo pogorša?" },
        { id: "u28_ozet", baslik: "5. Ünite 28 Özeti", startMs: 68790, endMs: 81435, ornekSr: "Što se tiče pregleda, uput mora se doneti ujutru." },
      ],
    }],
    'unite-29': [{
      id: 'u29-kultur-karmasik-relativ',
      unite: "unite-29",
      baslik: "Kültür (B1): Karmaşık İlgi Zamirleri, to što, naviknuti se na ve toliko…, da…",
      altBaslik: "u kojoj / sa kojom / od kojeg · Sviđa mi se to što · Naviknuti se na · toliko…, da…",
      sureMs: 76242,
      mp3: './medya/u29-kultur-karmasik-relativ.mp3',
      timelineUrl: './medya/u29-kultur-karmasik-relativ-timeline.json',
      veriUrl: './medya/u29-kultur-karmasik-relativ-sahne.json',
      mp3Bayt: 610413,
      bolumler: [
        { id: "u29_rel_kopru", baslik: "1. Edatlı İlgi Zamirleri", startMs: 220, endMs: 16386, ornekSr: "Grad u kojem živim poznat je po festivalima." },
        { id: "u29_tosto_donusum", baslik: "2. to što ve toliko…, da…", startMs: 16386, endMs: 27905, ornekSr: "Sviđa mi se to što su ljudi toliko topli da se lako navikneš." },
        { id: "u29_navik_tahmin", baslik: "3. naviknuti se na + Akuzativ", startMs: 27905, endMs: 52097, ornekSr: "Navikao sam se na domaću kafu." },
        { id: "u29_kiyas_zaman", baslik: "4. Kültür Karşılaştırması", startMs: 52097, endMs: 64413, ornekSr: "U Srbiji je doručak drugačiji nego u Turskoj." },
        { id: "u29_ozet", baslik: "5. Ünite 29 Özeti", startMs: 64413, endMs: 76242, ornekSr: "Uživam u kulturi na koju sam se brzo navikao." },
      ],
    }],
    'unite-30': [{
      id: 'u30-b1-ara-tekrar',
      unite: "unite-30",
      baslik: "B1 Ara Tekrar (25–29): Karma Dönüşüm, 7 Tuzak ve Yarıyıl Sentezi",
      altBaslik: "pasif · II. şart · da bih · relatif · dolaylı anlatım · iako/pošto · što se tiče",
      sureMs: 75281,
      mp3: './medya/u30-b1-ara-tekrar.mp3',
      timelineUrl: './medya/u30-b1-ara-tekrar-timeline.json',
      veriUrl: './medya/u30-b1-ara-tekrar-sahne.json',
      mp3Bayt: 602733,
      bolumler: [
        { id: "u30_harita_kopru", baslik: "1. B1 İlk Yarı Haritası", startMs: 220, endMs: 12619, ornekSr: "Iako je kasno, radim da bih završio projekat." },
        { id: "u30_donusum", baslik: "2. Karma Yapı Dönüşümü", startMs: 12619, endMs: 25990, ornekSr: "Izveštaj je poslat, a direktor je rekao da će doći." },
        { id: "u30_hata_tahmin", baslik: "3. 7 B1 Hatasından Kritik Test", startMs: 25990, endMs: 50572, ornekSr: "Učim srpski da bih govorio tečno." },
        { id: "u30_akıs_zaman", baslik: "4. Söylem Akışı (u25–29)", startMs: 50572, endMs: 62230, ornekSr: "Što se tiče kursa, pošto redovno učim, ipak napredujem." },
        { id: "u30_ozet", baslik: "5. B1 Yarıyıl Özeti", startMs: 62230, endMs: 75281, ornekSr: "Da redovno vežbam, govorio bih još bolje." },
      ],
    }],
    'unite-31': [{
      id: 'u31-egitim-gorunus-amac',
      unite: "unite-31",
      baslik: "Eğitim ve Öğrenme (B1): Görünüş Çiftleri, Lokativ, Amaç ve İlgi Zamirleri",
      altBaslik: "učiti/naučiti · u/na + Lokativ · da bi se · sve dok · bez obzira na to što · koji/a/e",
      sureMs: 82284,
      mp3: './medya/u31-egitim-gorunus-amac.mp3',
      timelineUrl: './medya/u31-egitim-gorunus-amac-timeline.json',
      veriUrl: './medya/u31-egitim-gorunus-amac-sahne.json',
      mp3Bayt: 658797,
      bolumler: [
        { id: "u31_vid_kopru", baslik: "1. Eğitimde Görünüş (Vid)", startMs: 220, endMs: 14921, ornekSr: "Učim srpski svaki dan da bih položio ispit." },
        { id: "u31_lok_donusum", baslik: "2. Eğitimde Lokativ (u / na)", startMs: 14921, endMs: 28464, ornekSr: "Studiram na fakultetu, a brat ide u osnovnu školu." },
        { id: "u31_amac_tahmin", baslik: "3. u vs na Tuzağı", startMs: 28464, endMs: 53597, ornekSr: "Učim na fakultetu i idem na kurs." },
        { id: "u31_baglac_zaman", baslik: "4. Amaç, Şart ve İlgi", startMs: 53597, endMs: 69010, ornekSr: "Da bi se dobro naučilo, treba vežbati bez obzira na to što je teško." },
        { id: "u31_ozet", baslik: "5. Ünite 31 Özeti", startMs: 69010, endMs: 82284, ornekSr: "Položio sam ispit koji je bio veoma težak." },
      ],
    }],
    'unite-32': [{
      id: 'u32-para-bankacilik-pasif',
      unite: "unite-32",
      baslik: "Para ve Bankacılık (B1): Görünüş, Pasif, Orantı ve Büyük Sayılar (Genitiv)",
      altBaslik: "štedeti/uštedeti · kredit je odobren · što više…, to… · 5 dinara / miliona",
      sureMs: 77540,
      mp3: './medya/u32-para-bankacilik-pasif.mp3',
      timelineUrl: './medya/u32-para-bankacilik-pasif-timeline.json',
      veriUrl: './medya/u32-para-bankacilik-pasif-sahne.json',
      mp3Bayt: 620781,
      bolumler: [
        { id: "u32_vid_kopru", baslik: "1. Para Fiillerinde Görünüş", startMs: 220, endMs: 15106, ornekSr: "Svaki mesec štedim i uspeo sam da uštedim za put." },
        { id: "u32_pasif_donusum", baslik: "2. Bankacılıkta Pasif", startMs: 15106, endMs: 27917, ornekSr: "Kredit je odobren, a rata je uplaćena na vreme." },
        { id: "u32_gen_tahmin", baslik: "3. Para ve Büyük Sayılar", startMs: 27917, endMs: 50945, ornekSr: "Kredit iznosi pet hiljada evra." },
        { id: "u32_oran_zaman", baslik: "4. Orantı ve Sorun Kalıbı", startMs: 50945, endMs: 63541, ornekSr: "Imam problema sa karticom, ali što više štedim, to sam mirniji." },
        { id: "u32_ozet", baslik: "5. Ünite 32 Özeti", startMs: 63541, endMs: 77540, ornekSr: "Uplata od sto evra je primljena." },
      ],
    }],
    'unite-33': [{
      id: 'u33-toplum-sosyal-adalet',
      unite: "unite-33",
      baslik: "Toplum ve Sosyal Adalet (B1): pripadati, Soyut İsimler, Değişim ve Anonim Görüş",
      altBaslik: "pripadati + Dativ · -ost/-stvo uyumu · sve veći broj + Gen · smatra se/veruje se da",
      sureMs: 75382,
      mp3: './medya/u33-toplum-sosyal-adalet.mp3',
      timelineUrl: './medya/u33-toplum-sosyal-adalet-timeline.json',
      veriUrl: './medya/u33-toplum-sosyal-adalet-sahne.json',
      mp3Bayt: 603501,
      bolumler: [
        { id: "u33_prip_kopru", baslik: "1. pripadati + Dativ", startMs: 220, endMs: 12413, ornekSr: "Pripadam srednjoj klasi i lokalnoj zajednici." },
        { id: "u33_soyut_donusum", baslik: "2. Soyut İsim Cinsiyetleri", startMs: 12413, endMs: 26829, ornekSr: "Velika jednakost i duboko poverenje grade mirno društvo." },
        { id: "u33_ost_tahmin", baslik: "3. -ost Dişil Uyumu Tuzağı", startMs: 26829, endMs: 51755, ornekSr: "Ravnopravnost je veoma važna za društvo." },
        { id: "u33_degisim_zaman", baslik: "4. Toplumsal Değişim & Görüş", startMs: 51755, endMs: 64258, ornekSr: "Smatra se da sve veći broj mladih traži bolji posao." },
        { id: "u33_ozet", baslik: "5. Ünite 33 Özeti", startMs: 64258, endMs: 75382, ornekSr: "Veruje se da solidarnost jača zajednicu." },
      ],
    }],
    'unite-34': [{
      id: 'u34-tartisma-ve-ikna',
      unite: "unite-34",
      baslik: "Tartışma ve İkna (B1): Argüman Sıralama, Kibar İtiraz ve Akuzativ Kalıplar",
      altBaslik: "kao prvo · štaviše · sve u svemu · slažem se sa + Ins · uzeti u obzir · ignorisati",
      sureMs: 75989,
      mp3: './medya/u34-tartisma-ve-ikna.mp3',
      timelineUrl: './medya/u34-tartisma-ve-ikna-timeline.json',
      veriUrl: './medya/u34-tartisma-ve-ikna-sahne.json',
      mp3Bayt: 608493,
      bolumler: [
        { id: "u34_arg_kopru", baslik: "1. Argüman Sıralama", startMs: 220, endMs: 12863, ornekSr: "Kao prvo, štedimo vreme; štaviše, rad je fleksibilniji." },
        { id: "u34_itiraz_donusum", baslik: "2. Katılma ve Kibar İtiraz", startMs: 12863, endMs: 27390, ornekSr: "Slažem se sa tvojim predlogom, ali imam jedan kontraargument." },
        { id: "u34_sa_tahmin", baslik: "3. slažem se sa + Ins Tuzağı", startMs: 27390, endMs: 50907, ornekSr: "Slažem se sa tvojim mišljenjem." },
        { id: "u34_obzir_zaman", baslik: "4. Akuzativ Tartışma Kalıpları", startMs: 50907, endMs: 63065, ornekSr: "Treba uzeti u obzir cenu i nemoguće je ignorisati kvalitet." },
        { id: "u34_ozet", baslik: "5. Ünite 34 Özeti", startMs: 63065, endMs: 75989, ornekSr: "Sve u svemu, treba uzeti u obzir oba argumenta." },
      ],
    }],
    'unite-35': [{
      id: 'u35-hikaye-pluskvamperfekat',
      unite: "unite-35",
      baslik: "Hikâye Anlatma (B1): Pluskvamperfekat, Dolaylı Aktarım ve Atmosfer Zarfları",
      altBaslik: "bio sam + ortaç · rekao/pitao je da · tada/odjednom/iznenada/konačno",
      sureMs: 75236,
      mp3: './medya/u35-hikaye-pluskvamperfekat.mp3',
      timelineUrl: './medya/u35-hikaye-pluskvamperfekat-timeline.json',
      veriUrl: './medya/u35-hikaye-pluskvamperfekat-sahne.json',
      mp3Bayt: 602349,
      bolumler: [
        { id: "u35_plus_kopru", baslik: "1. Pluskvamperfekat (Uzak Geçmiş)", startMs: 220, endMs: 13310, ornekSr: "Kad smo stigli, voz je već bio otišao." },
        { id: "u35_aktar_donusum", baslik: "2. Hikâyede Dolaylı Aktarım", startMs: 13310, endMs: 25135, ornekSr: "Pitao me je gde sam bio i rekao je da žuri." },
        { id: "u35_plus_tahmin", baslik: "3. Pluskvamperfekat Çift Ortaç", startMs: 25135, endMs: 48711, ornekSr: "Ana je već bila otišla kad sam došao." },
        { id: "u35_akıs_zaman", baslik: "4. Atmosfer ve Dönemeç Zarfları", startMs: 48711, endMs: 63973, ornekSr: "Odjednom je počela oluja, ali konačno smo stigli mirno." },
        { id: "u35_ozet", baslik: "5. Ünite 35 Özeti", startMs: 63973, endMs: 75236, ornekSr: "Srećom, sve se konačno završilo dobro." },
      ],
    }],
    'unite-36': [{
      id: 'u36-b1-genel-tekrar',
      unite: "unite-36",
      baslik: "B1 Genel Tekrar ve Bütünleme (31–35): Zaman, Pasif, Padež ve Final Filtresi",
      altBaslik: "Pluskvamperfekat · II. şart · da bi se · koji/a/e · Pasif · 15 kritik B1 hatası",
      sureMs: 80892,
      mp3: './medya/u36-b1-genel-tekrar.mp3',
      timelineUrl: './medya/u36-b1-genel-tekrar-timeline.json',
      veriUrl: './medya/u36-b1-genel-tekrar-sahne.json',
      mp3Bayt: 647661,
      bolumler: [
        { id: "u36_zaman_kopru", baslik: "1. A1→A2→B1 Büyük Harita", startMs: 220, endMs: 16583, ornekSr: "Da sam ranije počeo, već bih bio položio B1 ispit." },
        { id: "u36_pasif_donusum", baslik: "2. İlgi Zamiri ve Pasif Sentezi", startMs: 16583, endMs: 28463, ornekSr: "Smatra se da je ispit koji smo položili otvorio nova vrata." },
        { id: "u36_hata_tahmin", baslik: "3. 15 Kritik B1 Hatasından Final", startMs: 28463, endMs: 55266, ornekSr: "Odjednom se pojavio problem sa kojim smo se suočili." },
        { id: "u36_final_zaman", baslik: "4. B2 Önizlemesi & 4 Kontrol", startMs: 55266, endMs: 69406, ornekSr: "Sve u svemu, ponosan sam na svoj napredak u srpskom jeziku!" },
        { id: "u36_ozet", baslik: "5. A1→B1 Büyük Final Özeti", startMs: 69406, endMs: 80892, ornekSr: "Završio sam ceo B1 kurs i nastavljam dalje!" },
      ],
    }],
  };

  const ALT_KATALOG_URL = './alt-konular.json';
  const VERI_ONBELLEK = new Map();
  const AKTIF_OTURUMLAR = new WeakMap();
  let altKatalog = null;
  let altKatalogIstek = null;
  let sesCtx = null;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normTr = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerp01 = (t, t0, t1) => (t1 <= t0 ? (t >= t1 ? 1 : 0) : clamp((t - t0) / (t1 - t0), 0, 1));
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const sureBicimle = ms => {
    const sn = Math.max(0, Math.round(ms / 1000));
    return `${Math.floor(sn / 60)}:${sn % 60 < 10 ? '0' : ''}${sn % 60}`;
  };
  const boyutBicimle = bayt => {
    if (!Number.isFinite(bayt) || bayt <= 0) return '—';
    if (bayt < 1024 * 1024) return `${Math.round(bayt / 1024)} KB`;
    return `${(bayt / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
  };
  const azaltilmisHareket = () => Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

  // ------------------------------------------------------------ 0 KB Web Audio API mikro-SFX
  function efektAcikMi() {
    if (globalThis.sessizModMu?.()) return false;
    try { return globalThis.localStorage?.getItem(EFEKT_ANAHTAR) !== '0'; } catch { return true; }
  }
  function efektAyarla(acik) {
    try { globalThis.localStorage?.setItem(EFEKT_ANAHTAR, acik ? '1' : '0'); } catch {}
  }
  function sesEfekti(tip) {
    if (!efektAcikMi()) return;
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (typeof AC !== 'function') return;
    try {
      if (!sesCtx) sesCtx = new AC();
      if (sesCtx.state === 'suspended') sesCtx.resume?.().catch?.(() => {});
      const simdi = sesCtx.currentTime;
      const nota = (frek, bas, sure, kazanc = 0.045, tur = 'sine') => {
        const osc = sesCtx.createOscillator();
        const g = sesCtx.createGain();
        osc.type = tur;
        osc.frequency.setValueAtTime(frek, bas);
        g.gain.setValueAtTime(0.0001, bas);
        g.gain.exponentialRampToValueAtTime(kazanc, bas + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, bas + sure);
        osc.connect(g);
        g.connect(sesCtx.destination);
        osc.start(bas);
        osc.stop(bas + sure + 0.02);
      };
      if (tip === 'tik') nota(680, simdi, 0.035, 0.03);
      else if (tip === 'degis') nota(520, simdi, 0.055, 0.035, 'triangle');
      else if (tip === 'dogru') {
        nota(523.25, simdi, 0.11, 0.05);
        nota(659.25, simdi + 0.075, 0.16, 0.05);
      } else if (tip === 'yanlis') {
        nota(210, simdi, 0.14, 0.045, 'triangle');
      }
    } catch {}
  }

  function sirpcaOku(metin) {
    const temiz = String(metin || '').trim();
    if (!temiz) return;
    if (typeof globalThis.sesMotoru?.seslendir === 'function') globalThis.sesMotoru.seslendir(temiz, 0.95, { zorla: true });
    else if (typeof globalThis.seslendir === 'function') globalThis.seslendir(temiz, 0.95, { zorla: true });
  }

  function seslenebilirYap(el, srMetin, etiket) {
    if (!el || !srMetin) return el;
    const temiz = String(srMetin).replace(/^[✓✗\s]+/, '').trim();
    if (!temiz || temiz === '—') return el;
    el.dataset.sr = temiz;
    el.setAttribute?.('lang', 'sr');
    el.classList?.add('an-seslenebilir');
    if (el.tagName !== 'BUTTON') {
      el.setAttribute?.('role', 'button');
      el.setAttribute?.('tabindex', '0');
    }
    el.setAttribute?.('title', etiket || `Sırpça dinle: ${temiz}`);
    return el;
  }

  // ------------------------------------------------------------ FLIP fiziksel yer değişim motoru
  function flipUygula(elemanlar, mutasyonFn, sureMs = 440) {
    const liste = Array.from(elemanlar || []).filter(el => el && typeof el.getBoundingClientRect === 'function');
    if (azaltilmisHareket() || !liste.length) {
      mutasyonFn();
      return;
    }
    const ilk = new Map();
    for (const el of liste) {
      const r = el.getBoundingClientRect();
      if (r.width || r.height) ilk.set(el, r);
    }
    mutasyonFn();
    const oynayan = [];
    for (const el of liste) {
      const a = ilk.get(el);
      if (!a) continue;
      const b = el.getBoundingClientRect();
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        el.style.transition = 'none';
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        oynayan.push(el);
      }
    }
    if (!oynayan.length) return;
    const raf = globalThis.requestAnimationFrame || (fn => setTimeout(fn, 16));
    raf(() => {
      for (const el of oynayan) {
        void el.offsetWidth;
        el.style.transition = `transform ${sureMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
        el.style.transform = 'translate3d(0, 0, 0)';
      }
    });
  }

  // ------------------------------------------------------------ Katalog ve Lazy JSON yükleyici
  async function altKatalogHazirla() {
    if (altKatalog) return altKatalog;
    if (typeof globalThis.fetch !== 'function') return null;
    if (!altKatalogIstek) {
      const url = new URL(ALT_KATALOG_URL, globalThis.location?.href || 'http://localhost/').href;
      altKatalogIstek = globalThis.fetch(url)
        .then(res => {
          if (!res || !res.ok) throw new Error(`HTTP ${res?.status || '?'}`);
          return res.json();
        })
        .then(json => {
          altKatalog = json && typeof json === 'object' ? json : null;
          return altKatalog;
        })
        .catch(() => {
          altKatalogIstek = null;
          return null;
        });
    }
    return altKatalogIstek;
  }
  function altKatalogEnjekteEt(veri) {
    altKatalog = veri || null;
    altKatalogIstek = null;
  }
  function altKonular(uniteId) {
    const liste = altKatalog?.uniteler?.[uniteId];
    return Array.isArray(liste) ? liste.slice().sort((a, b) => (a.sira || 0) - (b.sira || 0)) : [];
  }
  function uniteIcinKayitlar(uniteId) {
    return ANIMASYONLAR[uniteId] || [];
  }
  function tumDersler(uniteId) {
    const ozet = uniteIcinKayitlar(uniteId)[0];
    const sonuc = [];
    if (ozet) sonuc.push({ ...ozet, tur: 'ozet' });
    for (const a of altKonular(uniteId)) sonuc.push({ ...a, tur: 'alt' });
    return sonuc;
  }
  function kayitBul(idVeyaUnite) {
    if (!idVeyaUnite) return null;
    if (ANIMASYONLAR[idVeyaUnite]?.[0]) return { ...ANIMASYONLAR[idVeyaUnite][0], tur: 'ozet' };
    for (const liste of Object.values(ANIMASYONLAR)) {
      const hit = liste.find(k => k.id === idVeyaUnite);
      if (hit) return { ...hit, tur: 'ozet' };
    }
    for (const liste of Object.values(altKatalog?.uniteler || {})) {
      if (!Array.isArray(liste)) continue;
      const hit = liste.find(k => k.id === idVeyaUnite);
      if (hit) return { ...hit, tur: 'alt' };
    }
    return null;
  }
  function ogeDesenEslesir(kayit, ogeMetin) {
    if (!kayit?.ogeDesen || !ogeMetin) return false;
    try { return new RegExp(kayit.ogeDesen, 'iu').test(ogeMetin); } catch { return false; }
  }
  function altKonuBul(uniteId, secenek = {}) {
    const liste = altKonular(uniteId);
    if (!liste.length) return null;
    if (secenek?.altKonuId) {
      const dogrudan = liste.find(a => a.id === secenek.altKonuId);
      if (dogrudan) return dogrudan;
    }
    const oge = secenek?.oge;
    const ogeMetin = oge ? [oge.soru, oge.cevap, oge.not].filter(Boolean).join(' ') : '';
    const normKural = secenek?.kuralBaslik ? normTr(secenek.kuralBaslik) : '';
    if (normKural) {
      const kuralEslesen = liste.filter(a => Array.isArray(a.kuralEs) && a.kuralEs.some(k => normKural.includes(normTr(k))));
      if (kuralEslesen.length) {
        if (kuralEslesen.length > 1 && ogeMetin) {
          const ogeIle = kuralEslesen.find(a => ogeDesenEslesir(a, ogeMetin));
          if (ogeIle) return ogeIle;
        }
        return kuralEslesen[0];
      }
    }
    if (ogeMetin) {
      const sirali = liste.slice().sort((a, b) => (b.ogeOncelik || 0) - (a.ogeOncelik || 0) || (a.sira || 0) - (b.sira || 0));
      const ogeUyan = sirali.find(a => ogeDesenEslesir(a, ogeMetin));
      if (ogeUyan) return ogeUyan;
    }
    if (normKural) {
      const yedek = liste.find(a => Array.isArray(a.kuralYedekEs) && a.kuralYedekEs.some(k => normKural.includes(normTr(k))));
      if (yedek) return yedek;
    }
    return null;
  }
  function konuBaslikEslesmesi(uniteId, baslikMetni) {
    const normBaslik = normTr(baslikMetni);
    if (!normBaslik) return null;
    return altKonular(uniteId).find(a => Array.isArray(a.konuBaslikEs) && a.konuBaslikEs.some(k => normBaslik.includes(normTr(k)))) || null;
  }
  function uniteIcinVar(uniteId) {
    return uniteIcinKayitlar(uniteId).length > 0 || altKonular(uniteId).length > 0;
  }
  function veriOnbellekten(idVeyaUnite) {
    if (VERI_ONBELLEK.has(idVeyaUnite)) return VERI_ONBELLEK.get(idVeyaUnite);
    const kayit = kayitBul(idVeyaUnite);
    return kayit ? (VERI_ONBELLEK.get(kayit.id) || null) : null;
  }
  function veriEnjekteEt(idVeyaUnite, veri) {
    if (!veri) return;
    const kayit = kayitBul(idVeyaUnite);
    const anahtar = kayit ? kayit.id : idVeyaUnite;
    VERI_ONBELLEK.set(anahtar, veri);
  }
  async function veriGetir(kayit) {
    if (!kayit) return null;
    if (VERI_ONBELLEK.has(kayit.id)) return VERI_ONBELLEK.get(kayit.id);
    if (kayit.sahneler && kayit.segmentler) {
      VERI_ONBELLEK.set(kayit.id, kayit);
      return kayit;
    }
    if (!kayit.veriUrl || typeof globalThis.fetch !== 'function') return null;
    const url = new URL(kayit.veriUrl, globalThis.location?.href || 'http://localhost/').href;
    const res = await globalThis.fetch(url);
    if (!res || !res.ok) throw new Error(`HTTP ${res?.status || '?'}`);
    const json = await res.json();
    VERI_ONBELLEK.set(kayit.id, json);
    return json;
  }

  function sahneBul(zamanMs, sahneler) {
    if (!Array.isArray(sahneler) || !sahneler.length) return null;
    const t = Math.max(0, Number(zamanMs) || 0);
    for (let i = 0; i < sahneler.length; i++) {
      if (t < sahneler[i].endMs) return { sahne: sahneler[i], indeks: i };
    }
    return { sahne: sahneler[sahneler.length - 1], indeks: sahneler.length - 1 };
  }
  function altyaziBul(zamanMs, segmentler) {
    if (!Array.isArray(segmentler) || !segmentler.length) return null;
    const t = Number(zamanMs) || 0;
    for (let i = 0; i < segmentler.length; i++) {
      if (t >= segmentler[i].startMs && t <= segmentler[i].endMs) return segmentler[i];
    }
    return null;
  }
  function boyutProjeksiyonu(mp4Bayt, mp3Bayt, adet = 120) {
    const n = Math.max(1, Number(adet) || 120);
    const mp4Mb = ((Number(mp4Bayt) || 0) * n) / (1024 * 1024);
    const mp3Mb = ((Number(mp3Bayt) || 0) * n) / (1024 * 1024);
    return {
      adet: n,
      sinirMb: GITHUB_PAGES_SINIR_MB,
      mp4ToplamMb: Number(mp4Mb.toFixed(1)),
      mp3ToplamMb: Number(mp3Mb.toFixed(1)),
      mp4Yuzde: Number(((mp4Mb / GITHUB_PAGES_SINIR_MB) * 100).toFixed(1)),
      mp3Yuzde: Number(((mp3Mb / GITHUB_PAGES_SINIR_MB) * 100).toFixed(1)),
      mp4SinirIci: mp4Mb < GITHUB_PAGES_SINIR_MB,
      mp3SinirIci: mp3Mb < GITHUB_PAGES_SINIR_MB,
    };
  }

  // Her sahnenin kritik zaman noktalarından sessiz "Adım Adım" listesi çıkarır
  function adimlariCikar(sahneler) {
    if (!Array.isArray(sahneler) || !sahneler.length) return [];
    const ham = [];
    const ekle = (ms, sahneIdx, sahneBaslik) => {
      if (typeof ms === 'number' && Number.isFinite(ms)) ham.push({ ms: Math.max(0, Math.round(ms)), sahneIdx, sahneBaslik });
    };
    sahneler.forEach((s, idx) => {
      const bas = s.startMs ?? 0;
      ekle(bas + 300, idx, s.baslik);
      const v = s.veri || {};
      (v.slotlar || []).forEach(sl => ekle(sl.gosterMs, idx, s.baslik));
      if (v.parantezBasMs) ekle(v.parantezBasMs + 400, idx, s.baslik);
      (v.parcalar || []).forEach(p => ekle(p.gosterMs, idx, s.baslik));
      if (v.sonuc?.gosterMs) ekle(v.sonuc.gosterMs, idx, s.baslik);
      if (v.istisna?.gosterMs) ekle(v.istisna.gosterMs, idx, s.baslik);
      (v.kartlar || []).forEach(k => ekle(k.gosterMs, idx, s.baslik));
      if (v.soru?.soruBasMs) ekle(v.soru.soruBasMs, idx, s.baslik);
      if (v.soru?.cevapBasMs) ekle(v.soru.cevapBasMs, idx, s.baslik);
      if (v.ayrilmaMs) ekle(v.ayrilmaMs + 150, idx, s.baslik);
      if (v.ornekGosterMs) ekle(v.ornekGosterMs, idx, s.baslik);
      if (v.cumleGosterMs) ekle(v.cumleGosterMs, idx, s.baslik);
      if (v.ozetGosterMs) ekle(v.ozetGosterMs, idx, s.baslik);
      (v.satirlar || []).forEach(sat => ekle(sat.gosterMs, idx, s.baslik));
      if (v.altNot?.gosterMs) ekle(v.altNot.gosterMs, idx, s.baslik);
      (v.durumlar || []).forEach(d => ekle(d.ms, idx, s.baslik));
      (v.noktalar || []).forEach(n => ekle(n.gosterMs, idx, s.baslik));
    });
    ham.sort((a, b) => a.ms - b.ms);
    const sonuc = [];
    for (const adim of ham) {
      const son = sonuc[sonuc.length - 1];
      if (!son || adim.sahneIdx !== son.sahneIdx || adim.ms - son.ms >= 700) sonuc.push(adim);
    }
    return sonuc;
  }

  function svgEl(tag, attrs = {}, metin) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    if (metin !== undefined) el.textContent = metin;
    return el;
  }

  // ------------------------------------------------------------ Veri-odaklı Kinetik Şablon Motoru v3 (8 Şablon)
  function htmlEl(tag, cls, metin) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (metin !== undefined) el.textContent = metin;
    return el;
  }

  const CINS_SINIF = { eril: 'art-der', disil: 'art-die', notr: 'art-das' };

  function parcaSpanleriEkle(ebeveyn, parcalar) {
    for (const p of parcalar) {
      const sp = document.createElement('span');
      const siniflar = [];
      if (p.cins && CINS_SINIF[p.cins]) siniflar.push('an-art', CINS_SINIF[p.cins]);
      if (p.rol && p.rol !== 'notr') siniflar.push(`an-r-${p.rol}`);
      if (p.altCizgi) siniflar.push('an-alti');
      if (siniflar.length) sp.className = siniflar.join(' ');
      sp.textContent = p.metin;
      if (p.cins || (p.rol && ['acc', 'ok', 'warn'].includes(p.rol))) {
        const aday = String(p.metin || '').trim();
        if (aday && !/[ıİğĞşŞçÇöÖüÜ]/.test(aday) && aday.length > 1) seslenebilirYap(sp, aday);
      }
      ebeveyn.appendChild(sp);
    }
  }

  function durumSinifiUygula(el, durum, ucusSinifi) {
    if (!el) return;
    const oncedenGizli = el.classList.contains('an-gizli');
    el.classList.remove('an-gizli', 'an-acik', 'an-odak');
    el.classList.add(durum);
    if (ucusSinifi && oncedenGizli && durum !== 'an-gizli') {
      el.classList.remove(ucusSinifi);
      void el.offsetWidth;
      el.classList.add(ucusSinifi);
    }
  }

  const SABLONLAR = {
    kopru: {
      kur(sahne) {
        const v = sahne.veri;
        const kok = htmlEl('div', 'an-sahne an-kopru');
        const ust = htmlEl('div', 'an-ust');
        ust.append(htmlEl('span', 'an-ust-bas', v.ustBaslik), htmlEl('span', 'an-ust-et', v.etiket));
        kok.appendChild(ust);

        const trSatir = htmlEl('div', 'an-tr-satir');
        trSatir.appendChild(htmlEl('span', 'an-tr-parca', v.trParca));
        const trFiil = htmlEl('div', 'an-kart an-r-warn an-tr-fiil');
        trFiil.append(htmlEl('span', '', v.trFiil), htmlEl('span', 'an-makas', '✂'));
        trSatir.appendChild(trFiil);
        kok.appendChild(trSatir);

        const yuvaWrap = htmlEl('div', 'an-yuva-wrap');
        const yuvaGrid = htmlEl('div', 'an-yuva-grid');
        const slotEls = v.slotlar.map(s => {
          const kart = htmlEl('div', `an-kart an-r-${s.rol} an-slot an-gizli`);
          kart.append(htmlEl('div', 'an-slot-ana', s.metin), htmlEl('div', 'an-slot-alt', s.alt));
          seslenebilirYap(kart, String(s.metin || '').replace(/…$/, ''));
          yuvaGrid.appendChild(kart);
          return kart;
        });
        yuvaWrap.appendChild(yuvaGrid);

        const yaySvg = svgEl('svg', { viewBox: '0 0 400 36', class: 'an-yay-svg', 'aria-hidden': 'true' });
        const yayPath = svgEl('path', { d: 'M 150 2 L 150 20 L 350 20 L 350 2', fill: 'none', class: 'an-yay-yol', 'stroke-dasharray': '260', 'stroke-dashoffset': '260' });
        const yayLbl = svgEl('text', { x: 250, y: 34, 'text-anchor': 'middle', class: 'an-yay-lbl', opacity: '0' }, v.parantezBaslik);
        yaySvg.append(yayPath, yayLbl);
        const yayMobil = htmlEl('div', 'an-yay-mobil an-gizli', `🔗 ${v.parantezBaslik}`);
        if (sahne.ornekSr) seslenebilirYap(yayMobil, sahne.ornekSr);
        yuvaWrap.append(yaySvg, yayMobil);
        kok.appendChild(yuvaWrap);

        return { kok, refs: { trFiil, slotEls, yayPath, yayLbl, yayMobil } };
      },
      guncelle(aktif, ms) {
        const v = aktif.sahne.veri;
        const { trFiil, slotEls, yayPath, yayLbl, yayMobil } = aktif.refs;
        const ilkSlotMs = v.slotlar[0]?.gosterMs ?? ms;
        const bolundu = ms >= ilkSlotMs;
        durumSinifiUygula(trFiil, bolundu ? 'an-acik' : 'an-odak');
        trFiil.classList.toggle('an-bolundu', bolundu);

        v.slotlar.forEach((s, i) => {
          if (ms < s.gosterMs) durumSinifiUygula(slotEls[i], 'an-gizli');
          else if (s.odakBitMs && ms < s.odakBitMs) durumSinifiUygula(slotEls[i], 'an-odak', 'an-ucus-gir');
          else durumSinifiUygula(slotEls[i], 'an-acik', 'an-ucus-gir');
        });

        const arcP = easeOutCubic(lerp01(ms, v.parantezBasMs, v.parantezBitMs));
        yayPath.setAttribute('stroke-dashoffset', (260 * (1 - arcP)).toFixed(1));
        yayLbl.setAttribute('opacity', arcP > 0.65 ? '1' : '0');
        durumSinifiUygula(yayMobil, arcP > 0.4 ? 'an-acik' : 'an-gizli');
      },
    },

    formul_sandvic: {
      kur(sahne) {
        const v = sahne.veri;
        const kok = htmlEl('div', 'an-sahne an-sandvic');
        const ust = htmlEl('div', 'an-ust');
        ust.append(htmlEl('span', 'an-ust-bas', v.ustBaslik), htmlEl('span', 'an-ust-et an-txt-warn', v.etiket));
        kok.appendChild(ust);

        const formul = htmlEl('div', 'an-formul-satir');
        const parcaEls = v.parcalar.map((p, idx) => {
          if (idx > 0) formul.appendChild(htmlEl('span', 'an-op', '+'));
          const kart = htmlEl('div', `an-kart an-r-${p.rol} an-parca an-gizli`);
          kart.append(htmlEl('div', 'an-parca-ana', p.metin), htmlEl('div', 'an-slot-alt', p.alt));
          formul.appendChild(kart);
          return kart;
        });
        formul.appendChild(htmlEl('span', 'an-op', '→'));
        const sonucEl = htmlEl('div', 'an-kart an-r-ok an-parca an-gizli');
        sonucEl.append(htmlEl('div', 'an-parca-ana', v.sonuc.metin), htmlEl('div', 'an-slot-alt', v.sonuc.alt));
        seslenebilirYap(sonucEl, v.sonuc.metin);
        formul.appendChild(sonucEl);
        kok.appendChild(formul);

        const ornekSatir = htmlEl('div', 'an-ornek-satir');
        const ornekEls = v.ornekler.map(o => {
          const chip = htmlEl('span', 'an-chip an-gizli');
          chip.append(document.createTextNode(o.on), htmlEl('b', 'an-r-ok', o.vurgulu));
          seslenebilirYap(chip, `${String(o.on || '').replace(/^[^:→]*[:→]\s*/, '')}${o.vurgulu}`);
          ornekSatir.appendChild(chip);
          return chip;
        });
        kok.appendChild(ornekSatir);

        const istisnaEl = htmlEl('div', 'an-kart an-r-warn an-istisna an-gizli');
        const istSol = htmlEl('div', 'an-istisna-sol');
        istSol.append(htmlEl('b', 'an-r-warn', v.istisna.kural), document.createTextNode(v.istisna.aciklama));
        const istSag = htmlEl('div', 'an-istisna-sag an-r-ok', v.istisna.ornekler);
        seslenebilirYap(istSag, String(v.istisna.ornekler || '').replace(/·/g, ','));
        istisnaEl.append(istSol, istSag);
        kok.appendChild(istisnaEl);

        return { kok, refs: { parcaEls, sonucEl, ornekEls, istisnaEl } };
      },
      guncelle(aktif, ms) {
        const v = aktif.sahne.veri;
        const { parcaEls, sonucEl, ornekEls, istisnaEl } = aktif.refs;
        v.parcalar.forEach((p, i) => durumSinifiUygula(parcaEls[i], ms >= p.gosterMs ? 'an-acik' : 'an-gizli', 'an-ucus-gir'));
        durumSinifiUygula(sonucEl, ms >= v.sonuc.gosterMs ? 'an-odak' : 'an-gizli', 'an-kilit-parla');
        v.ornekler.forEach((o, i) => durumSinifiUygula(ornekEls[i], ms >= o.gosterMs ? 'an-acik' : 'an-gizli', 'an-ucus-gir'));
        durumSinifiUygula(istisnaEl, ms >= v.istisna.gosterMs ? 'an-odak' : 'an-gizli', 'an-ucus-gir');
      },
    },

    tuzak_tahmin: {
      kur(sahne, onSecim, onPas) {
        const v = sahne.veri;
        const kok = htmlEl('div', 'an-sahne an-tuzak');

        const kartGrid = htmlEl('div', 'an-iki-grid');
        const kuralKartEls = v.kartlar.map(k => {
          const kart = htmlEl('div', `an-kart an-r-${k.rol} an-kural-kart an-gizli`);
          kart.appendChild(htmlEl('div', `an-kural-bas an-r-${k.rol}`, k.baslik));
          const ornek = htmlEl('div', 'an-kural-orn');
          if (Array.isArray(k.parcalar)) parcaSpanleriEkle(ornek, k.parcalar);
          else {
            ornek.append(document.createTextNode(k.on), htmlEl('b', '', k.vurgulu));
            seslenebilirYap(ornek, k.vurgulu);
          }
          kart.appendChild(ornek);
          kartGrid.appendChild(kart);
          return kart;
        });
        kok.appendChild(kartGrid);

        const tahminKutu = htmlEl('div', 'an-kart an-r-notr an-tahmin-kutu an-gizli');
        const tUst = htmlEl('div', 'an-ust');
        const tSoru = htmlEl('span', 'an-ust-bas', v.soru.baslik);
        const tDurum = htmlEl('span', 'an-ust-et an-r-warn', 'Düşün…');
        tUst.append(tSoru, tDurum);
        tahminKutu.appendChild(tUst);

        const secenekGrid = htmlEl('div', 'an-iki-grid');
        const secenekBtnler = {};
        v.soru.secenekler.forEach(s => {
          const btn = htmlEl('button', 'an-secenek-btn', s.metin);
          btn.type = 'button';
          btn.dataset.anSecenek = s.id;
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            onSecim?.(s.id);
          });
          secenekBtnler[s.id] = btn;
          secenekGrid.appendChild(btn);
        });
        tahminKutu.appendChild(secenekGrid);

        const sayacSar = htmlEl('div', 'an-sayac-sar');
        const sayacDolgu = htmlEl('div', 'an-sayac-dolgu');
        sayacSar.appendChild(sayacDolgu);
        tahminKutu.appendChild(sayacSar);

        const altSatir = htmlEl('div', 'an-tahmin-alt');
        const geriBildirim = htmlEl('div', 'an-tahmin-gb', v.soru.bekleAlt);
        const pasBtn = htmlEl('button', 'btn small an-pas-btn', 'Cevabı göster →');
        pasBtn.type = 'button';
        pasBtn.dataset.anPas = '1';
        pasBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          onPas?.();
        });
        altSatir.append(geriBildirim, pasBtn);
        tahminKutu.appendChild(altSatir);
        kok.appendChild(tahminKutu);

        return { kok, refs: { kuralKartEls, tahminKutu, tDurum, secenekBtnler, sayacDolgu, geriBildirim, pasBtn } };
      },
      guncelle(aktif, ms) {
        const v = aktif.sahne.veri;
        const q = v.soru;
        const { kuralKartEls, tahminKutu, tDurum, secenekBtnler, sayacDolgu, geriBildirim, pasBtn } = aktif.refs;

        v.kartlar.forEach((k, i) => durumSinifiUygula(kuralKartEls[i], ms >= k.gosterMs ? 'an-acik' : 'an-gizli', 'an-ucus-gir'));
        durumSinifiUygula(tahminKutu, ms >= q.soruBasMs ? 'an-acik' : 'an-gizli', 'an-ucus-gir');

        if (ms < q.soruBasMs && (aktif.kullaniciSecim || aktif.tahminGecildi)) {
          aktif.kullaniciSecim = null;
          aktif.tahminGecildi = false;
        }

        const cd = clamp((ms - q.geriSayimBasMs) / Math.max(1, q.geriSayimBitMs - q.geriSayimBasMs), 0, 1);
        const kilitli = ms >= q.cevapBasMs || Boolean(aktif.tahminGecildi);
        const durakli = Boolean(aktif.tahminDuraklatildi) && !aktif.kullaniciSecim && !kilitli;
        sayacDolgu.style.width = `${aktif.kullaniciSecim || kilitli ? 0 : (durakli ? 100 : Math.round((1 - cd) * 100))}%`;

        for (const s of q.secenekler) {
          const btn = secenekBtnler[s.id];
          btn.classList.remove('an-r-ok', 'an-r-bad');
          btn.textContent = s.metin;
        }

        if (aktif.kullaniciSecim === q.dogruId) {
          const dog = secenekBtnler[q.dogruId];
          dog.classList.add('an-r-ok');
          dog.textContent = `✓ ${q.secenekler.find(s => s.id === q.dogruId).metin}`;
          tDurum.className = 'an-ust-et an-r-ok';
          tDurum.textContent = q.dogruDurum;
          geriBildirim.className = 'an-tahmin-gb an-r-ok';
          geriBildirim.textContent = q.dogruMesaj;
          if (pasBtn) pasBtn.hidden = true;
        } else if (aktif.kullaniciSecim) {
          const sec = secenekBtnler[aktif.kullaniciSecim];
          const dog = secenekBtnler[q.dogruId];
          const secMetin = q.secenekler.find(s => s.id === aktif.kullaniciSecim)?.metin || '';
          const dogMetin = q.secenekler.find(s => s.id === q.dogruId)?.metin || '';
          if (sec) { sec.classList.add('an-r-bad'); sec.textContent = `✗ ${secMetin}`; }
          if (dog) { dog.classList.add('an-r-ok'); dog.textContent = `✓ ${dogMetin}`; }
          tDurum.className = 'an-ust-et an-r-bad';
          tDurum.textContent = q.yanlisDurum;
          geriBildirim.className = 'an-tahmin-gb an-r-bad';
          geriBildirim.textContent = q.yanlisMesaj;
          if (pasBtn) pasBtn.hidden = true;
        } else if (kilitli) {
          for (const s of q.secenekler) {
            const btn = secenekBtnler[s.id];
            if (s.id === q.dogruId) { btn.classList.add('an-r-ok'); btn.textContent = `✓ ${s.metin}`; }
            else { btn.classList.add('an-r-bad'); btn.textContent = `✗ ${s.metin}`; }
          }
          tDurum.className = 'an-ust-et an-r-ok';
          tDurum.textContent = q.kilitDurum;
          geriBildirim.className = 'an-tahmin-gb an-r-ok';
          geriBildirim.textContent = q.kilitMesaj;
          if (pasBtn) pasBtn.hidden = true;
        } else {
          tDurum.className = `an-ust-et an-r-warn${durakli ? ' an-tahmin-durak' : ''}`;
          tDurum.textContent = durakli ? 'Duraklatıldı · Cevabını seç' : 'Düşün…';
          geriBildirim.className = 'an-tahmin-gb';
          geriBildirim.textContent = q.bekleAlt;
          if (pasBtn) pasBtn.hidden = false;
        }
      },
    },

    araya_sikis: {
      kur(sahne) {
        const v = sahne.veri;
        const kok = htmlEl('div', 'an-sahne an-sikis');
        const ust = htmlEl('div', 'an-ust');
        const ustBas = htmlEl('span', 'an-ust-bas');
        ustBas.append(document.createTextNode(v.ustBaslik), htmlEl('span', 'an-r-acc', v.ustOnEk), document.createTextNode(v.ustGovde));
        ust.append(ustBas, htmlEl('span', 'an-ust-et an-r-warn', v.etiket));
        kok.appendChild(ust);

        const blokSatir = htmlEl('div', 'an-formul-satir an-sikis-satir an-bitisik');
        const onEl = htmlEl('div', 'an-kart an-r-acc an-parca');
        onEl.append(htmlEl('div', 'an-parca-ana', v.onEk.metin), htmlEl('div', 'an-slot-alt', v.onEk.alt));
        const ortaEl = htmlEl('div', 'an-kart an-r-warn an-parca an-gizli');
        ortaEl.append(htmlEl('div', 'an-parca-ana', v.ortaEk.metin), htmlEl('div', 'an-slot-alt', v.ortaEk.alt));
        const govdeEl = htmlEl('div', 'an-kart an-r-ok an-parca');
        govdeEl.append(htmlEl('div', 'an-parca-ana', v.govdeEk.metin), htmlEl('div', 'an-slot-alt', v.govdeEk.alt));
        blokSatir.append(onEl, ortaEl, govdeEl);
        kok.appendChild(blokSatir);

        const ornekSatir = htmlEl('div', 'an-ornek-satir an-gizli');
        const sonucChip = htmlEl('span', 'an-kart an-r-ok an-sonuc-chip', v.sonuc);
        seslenebilirYap(sonucChip, v.sonuc);
        ornekSatir.appendChild(sonucChip);
        v.ornekler.forEach(o => {
          const chip = htmlEl('span', 'an-chip');
          chip.append(document.createTextNode(o.bas), htmlEl('b', 'an-r-warn', o.orta), document.createTextNode(o.son));
          seslenebilirYap(chip, `${o.bas}${o.orta}${o.son}`);
          ornekSatir.appendChild(chip);
        });
        kok.appendChild(ornekSatir);

        const cumleEl = htmlEl('div', 'an-cumle-satir an-gizli');
        parcaSpanleriEkle(cumleEl, v.cumleParcalari);
        seslenebilirYap(cumleEl, v.cumleParcalari.map(p => p.metin).join(''));
        kok.appendChild(cumleEl);

        return { kok, refs: { blokSatir, onEl, ortaEl, govdeEl, ornekSatir, cumleEl } };
      },
      guncelle(aktif, ms) {
        const v = aktif.sahne.veri;
        const { blokSatir, ortaEl, ornekSatir, cumleEl } = aktif.refs;
        const acik = ms >= v.ayrilmaMs;
        blokSatir.classList.toggle('an-bitisik', !acik);
        durumSinifiUygula(ortaEl, acik ? 'an-odak' : 'an-gizli', 'an-dus-gir');
        durumSinifiUygula(ornekSatir, ms >= v.ornekGosterMs ? 'an-acik' : 'an-gizli', 'an-ucus-gir');
        durumSinifiUygula(cumleEl, ms >= v.cumleGosterMs ? 'an-acik' : 'an-gizli', 'an-ucus-gir');
      },
    },

    soru_ozet: {
      kur(sahne) {
        const v = sahne.veri;
        const kok = htmlEl('div', 'an-sahne an-ozet');
        const grid = htmlEl('div', 'an-iki-grid');
        const kartEls = v.kartlar.map(k => {
          const kart = htmlEl('div', `an-kart an-r-${k.rol} an-ozet-kart an-gizli`);
          kart.appendChild(htmlEl('div', `an-kural-bas an-r-${k.rol}`, k.baslik));
          const metin = htmlEl('div', 'an-ozet-cumle');
          parcaSpanleriEkle(metin, k.parcalar);
          kart.appendChild(metin);
          grid.appendChild(kart);
          return kart;
        });
        kok.appendChild(grid);

        const ozetKart = htmlEl('div', 'an-kart an-r-ok an-altin-ozet an-gizli');
        ozetKart.appendChild(htmlEl('div', 'an-kural-bas an-r-ok', v.ozetBaslik));
        const ozetMetin = htmlEl('div', 'an-ozet-cumle');
        parcaSpanleriEkle(ozetMetin, v.ozetParcalar);
        ozetKart.appendChild(ozetMetin);
        kok.appendChild(ozetKart);
        return { kok, refs: { kartEls, ozetKart } };
      },
      guncelle(aktif, ms) {
        const v = aktif.sahne.veri;
        const { kartEls, ozetKart } = aktif.refs;
        v.kartlar.forEach((k, i) => durumSinifiUygula(kartEls[i], ms >= k.gosterMs ? 'an-acik' : 'an-gizli', 'an-ucus-gir'));
        durumSinifiUygula(ozetKart, ms >= v.ozetGosterMs ? 'an-odak' : 'an-gizli', 'an-kilit-parla');
      },
    },

    tablo_vurgu: {
      kur(sahne) {
        const v = sahne.veri;
        const kok = htmlEl('div', 'an-sahne an-tablo-sahne');
        const ust = htmlEl('div', 'an-ust');
        ust.append(htmlEl('span', 'an-ust-bas', v.ustBaslik), htmlEl('span', 'an-ust-et', v.etiket));
        kok.appendChild(ust);

        const tablo = htmlEl('div', 'an-tablo');
        const cols = (v.sutunlar && v.sutunlar.length) || 3;
        tablo.style.setProperty('--an-cols', String(cols));
        const basSatir = htmlEl('div', 'an-tablo-satir an-tablo-bas');
        (v.sutunlar || []).forEach(s => basSatir.appendChild(htmlEl('div', 'an-tablo-h', s)));
        tablo.appendChild(basSatir);

        const satirEls = (v.satirlar || []).map(sat => {
          const rolSinif = sat.rol && sat.rol !== 'notr' ? ` an-tr-${sat.rol}` : '';
          const row = htmlEl('div', `an-tablo-satir an-tablo-veri${rolSinif} an-gizli`);
          const hucreler = sat.hucreler || [];
          hucreler.forEach((h, hIdx) => {
            const hucre = htmlEl('div', 'an-tablo-h');
            let hamMetin = '';
            if (typeof h === 'string') {
              hucre.textContent = h;
              hamMetin = h;
            } else if (h && Array.isArray(h.parcalar)) {
              parcaSpanleriEkle(hucre, h.parcalar);
              hamMetin = h.parcalar.map(p => p.metin).join('');
            } else if (h && typeof h === 'object') {
              parcaSpanleriEkle(hucre, [h]);
              hamMetin = h.metin || '';
            }
            if (hIdx === hucreler.length - 1 && hamMetin && !/[ıİğĞşŞçÇöÖüÜ]/.test(hamMetin) && !hamMetin.startsWith('—')) {
              const temiz = hamMetin.split('·')[0].replace(/\([^)]*\)/g, '').trim();
              if (temiz.length >= 2) seslenebilirYap(hucre, temiz);
            }
            row.appendChild(hucre);
          });
          tablo.appendChild(row);
          return row;
        });
        kok.appendChild(tablo);

        let altNotEl = null;
        if (v.altNot) {
          const rol = v.altNot.rol || 'warn';
          altNotEl = htmlEl('div', `an-kart an-r-${rol} an-tablo-not an-gizli`);
          if (Array.isArray(v.altNot.parcalar)) parcaSpanleriEkle(altNotEl, v.altNot.parcalar);
          else if (v.altNot.metin) altNotEl.textContent = v.altNot.metin;
          kok.appendChild(altNotEl);
        }
        return { kok, refs: { satirEls, altNotEl } };
      },
      guncelle(aktif, ms) {
        const v = aktif.sahne.veri;
        const { satirEls, altNotEl } = aktif.refs;
        let herhangiOdak = false;
        const durumlar = (v.satirlar || []).map(sat => {
          if (ms < sat.gosterMs) return 'an-gizli';
          if (sat.odakBasMs !== undefined && ms >= sat.odakBasMs && (sat.odakBitMs === undefined || ms < sat.odakBitMs)) {
            herhangiOdak = true;
            return 'an-odak';
          }
          return 'an-acik';
        });
        durumlar.forEach((d, i) => {
          durumSinifiUygula(satirEls[i], d, 'an-ucus-gir');
          satirEls[i].classList.toggle('an-pasif-satir', herhangiOdak && d === 'an-acik');
        });
        if (altNotEl && v.altNot) {
          durumSinifiUygula(altNotEl, ms >= v.altNot.gosterMs ? 'an-odak' : 'an-gizli', 'an-ucus-gir');
        }
      },
    },

    // FLIP ile öğeleri zaman çizelgesi boyunca fiziksel olarak uçuran dönüşüm şablonu
    donusum: {
      kur(sahne) {
        const v = sahne.veri;
        const kok = htmlEl('div', 'an-sahne an-donusum');
        const ust = htmlEl('div', 'an-ust');
        const bas = htmlEl('span', 'an-ust-bas', v.ustBaslik || '');
        const et = htmlEl('span', 'an-ust-et an-r-acc', '');
        ust.append(bas, et);
        kok.appendChild(ust);
        const ray = htmlEl('div', 'an-flip-ray');
        const notEl = htmlEl('div', 'an-kart an-r-notr an-tablo-not', '');
        kok.append(ray, notEl);
        const kartMap = new Map();
        const ilkDurum = (v.durumlar || [])[0];
        if (ilkDurum) {
          ilkDurum.parcalar.forEach(p => {
            const k = htmlEl('div', `an-kart an-r-${p.rol || 'notr'} an-slot`);
            k.dataset.flipId = p.id;
            k.append(htmlEl('div', 'an-slot-ana', p.metin), htmlEl('div', 'an-slot-alt', p.alt || ''));
            seslenebilirYap(k, p.metin);
            kartMap.set(p.id, k);
            ray.appendChild(k);
          });
        }
        return { kok, refs: { et, ray, notEl, kartMap, sonDurumIdx: -1 } };
      },
      guncelle(aktif, ms) {
        const durumlar = aktif.sahne.veri.durumlar || [];
        if (!durumlar.length) return;
        let idx = 0;
        for (let i = 0; i < durumlar.length; i++) {
          if (ms >= (durumlar[i].ms ?? 0)) idx = i;
        }
        const { et, ray, notEl, kartMap, sonDurumIdx } = aktif.refs;
        if (idx === sonDurumIdx) return;
        aktif.refs.sonDurumIdx = idx;
        const d = durumlar[idx];
        et.textContent = d.etiket || '';
        notEl.textContent = d.aciklama || '';
        flipUygula([...kartMap.values()], () => {
          const aktifIdler = new Set();
          d.parcalar.forEach(p => {
            aktifIdler.add(p.id);
            let k = kartMap.get(p.id);
            if (!k) {
              k = htmlEl('div', 'an-kart an-slot');
              k.dataset.flipId = p.id;
              k.append(htmlEl('div', 'an-slot-ana'), htmlEl('div', 'an-slot-alt'));
              kartMap.set(p.id, k);
            }
            k.className = `an-kart an-r-${p.rol || 'notr'} an-slot`;
            k.children[0].textContent = p.metin;
            k.children[1].textContent = p.alt || '';
            seslenebilirYap(k, p.metin);
            ray.appendChild(k);
          });
          for (const [id, el] of kartMap.entries()) {
            if (!aktifIdler.has(id)) el.remove();
          }
        });
      },
    },

    // Yatay zaman çizgisi şablonu (Perfekat / Futur I / zaman vurgusu için)
    zaman_cizgisi: {
      kur(sahne) {
        const v = sahne.veri;
        const kok = htmlEl('div', 'an-sahne an-zaman');
        const ust = htmlEl('div', 'an-ust');
        ust.append(htmlEl('span', 'an-ust-bas', v.ustBaslik || ''), htmlEl('span', 'an-ust-et', v.etiket || ''));
        kok.appendChild(ust);

        const cizgiSar = htmlEl('div', 'an-zaman-sar');
        const cizgiYol = htmlEl('div', 'an-zaman-yol');
        cizgiSar.appendChild(cizgiYol);
        const noktaEls = (v.noktalar || []).map(n => {
          const kutu = htmlEl('div', `an-kart an-r-${n.rol || 'acc'} an-zaman-nokta an-gizli`);
          kutu.style.left = `${clamp(n.konumYuzde ?? 50, 8, 92)}%`;
          const ornekMetin = n.ornekSr || '';
          kutu.append(htmlEl('div', 'an-kural-bas', n.etiket || ''), htmlEl('div', 'an-slot-ana', ornekMetin));
          seslenebilirYap(kutu, ornekMetin);
          cizgiSar.appendChild(kutu);
          return kutu;
        });
        kok.appendChild(cizgiSar);
        return { kok, refs: { noktaEls } };
      },
      guncelle(aktif, ms) {
        const noktalar = aktif.sahne.veri.noktalar || [];
        aktif.refs.noktaEls.forEach((el, i) => {
          const n = noktalar[i];
          durumSinifiUygula(el, ms >= (n.gosterMs ?? 0) ? 'an-odak' : 'an-gizli', 'an-ucus-gir');
        });
      },
    },
  };

  function sablonSahneKur(sahne, onSecim, onPas) {
    const sablon = SABLONLAR[sahne?.sablon];
    if (!sablon) return null;
    const kurulan = sablon.kur(sahne, onSecim, onPas);
    return {
      tip: 'sablon',
      sahneId: sahne.id,
      sablon: sahne.sablon,
      sahne,
      kok: kurulan.kok,
      refs: kurulan.refs,
      kullaniciSecim: null,
      tahminDuraklatildi: false,
      tahminGecildi: false,
    };
  }
  function sablonSahneGuncelle(aktif, ms) {
    SABLONLAR[aktif?.sablon]?.guncelle(aktif, ms);
  }

  // ------------------------------------------------------------ "Kendin Dene" Etkileşimli Oyuncak Motoru
  function karistir(dizi) {
    const kopya = [...dizi];
    for (let i = kopya.length - 1; i > 0; i--) {
      const j = (i * 7 + 3) % (i + 1);
      [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
    }
    if (kopya.every((x, i) => x === dizi[i]) && kopya.length > 1) {
      [kopya[0], kopya[kopya.length - 1]] = [kopya[kopya.length - 1], kopya[0]];
    }
    return kopya;
  }

  const OYUNCAKLAR = {
    soz_dizimi(oyuncak) {
      const wrap = htmlEl('div', 'an-oyuncak-bolum');
      const durumBar = htmlEl('div', 'an-oyuncak-seciciler');
      const ray = htmlEl('div', 'an-flip-ray');
      const bilgi = htmlEl('div', 'an-oyuncak-bilgi');
      const kuralEl = htmlEl('div', 'an-oyuncak-kural');
      const dinleBtn = htmlEl('button', 'btn small', '🔊 Dinle');
      dinleBtn.type = 'button';
      bilgi.append(kuralEl, dinleBtn);
      wrap.append(durumBar, ray, bilgi);

      const kartMap = new Map();
      let aktifCumle = '';
      const durumSec = (d, ilk = false) => {
        durumBar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.oyDurum === d.id));
        const mutasyon = () => {
          const aktifIdler = new Set();
          d.parcalar.forEach(p => {
            aktifIdler.add(p.id);
            let k = kartMap.get(p.id);
            if (!k) {
              k = htmlEl('div', 'an-kart an-slot');
              k.dataset.flipId = p.id;
              k.append(htmlEl('div', 'an-slot-ana'), htmlEl('div', 'an-slot-alt'));
              kartMap.set(p.id, k);
            }
            k.className = `an-kart an-r-${p.rol || 'notr'} an-slot`;
            k.children[0].textContent = p.metin;
            k.children[1].textContent = p.alt || '';
            seslenebilirYap(k, p.metin);
            ray.appendChild(k);
          });
          for (const [id, el] of kartMap.entries()) {
            if (!aktifIdler.has(id)) el.remove();
          }
        };
        if (ilk) mutasyon();
        else {
          flipUygula([...kartMap.values()], mutasyon, 460);
          sesEfekti('degis');
        }
        kuralEl.textContent = d.kural;
        aktifCumle = d.parcalar.map(p => p.metin).join(' ');
      };

      (oyuncak.durumlar || []).forEach((d, idx) => {
        const b = htmlEl('button', `anim-hap${idx === 0 ? ' on' : ''}`, d.etiket);
        b.type = 'button';
        b.dataset.oyDurum = d.id;
        b.addEventListener('click', (e) => { e.stopPropagation(); durumSec(d, false); });
        durumBar.appendChild(b);
      });
      dinleBtn.addEventListener('click', (e) => { e.stopPropagation(); sesEfekti('tik'); sirpcaOku(aktifCumle); });
      if (oyuncak.durumlar?.length) durumSec(oyuncak.durumlar[0], true);
      return wrap;
    },

    donusturucu(oyuncak) {
      const wrap = htmlEl('div', 'an-oyuncak-bolum');
      const seciciler = htmlEl('div', 'an-oyuncak-gruplar');
      const sonucKutu = htmlEl('div', 'an-kart an-r-acc an-donus-sonuc');
      const srEl = htmlEl('div', 'an-donus-de');
      const trEl = htmlEl('div', 'an-donus-tr');
      const kuralEl = htmlEl('div', 'an-oyuncak-kural');
      const alt = htmlEl('div', 'an-oyuncak-bilgi');
      const dinleBtn = htmlEl('button', 'btn small', '🔊 Dinle');
      dinleBtn.type = 'button';
      alt.append(kuralEl, dinleBtn);
      sonucKutu.append(srEl, trEl);
      wrap.append(seciciler, sonucKutu, alt);

      const secimler = (oyuncak.gruplar || []).map(g => g.secenekler[0]?.id || '');
      let aktifSr = '';
      const guncelle = (sesli = false) => {
        const anahtar = secimler.join('|');
        const kayit = oyuncak.sonuclar?.[anahtar] || Object.values(oyuncak.sonuclar || {})[0];
        if (!kayit) return;
        const metin = kayit.sr || '';
        aktifSr = metin;
        srEl.innerHTML = '';
        if (kayit.cins && CINS_SINIF[kayit.cins]) {
          const cinsRozet = htmlEl('span', `an-art ${CINS_SINIF[kayit.cins]}`, kayit.cins);
          srEl.append(cinsRozet, document.createTextNode(' '));
        }
        if (kayit.vurgu && metin.includes(kayit.vurgu)) {
          const i = metin.indexOf(kayit.vurgu);
          srEl.append(
            document.createTextNode(metin.slice(0, i)),
            htmlEl('span', 'an-r-warn an-alti', kayit.vurgu),
            document.createTextNode(metin.slice(i + kayit.vurgu.length)),
          );
        } else {
          srEl.appendChild(document.createTextNode(metin));
        }
        seslenebilirYap(sonucKutu, metin.split('·')[0].trim());
        trEl.textContent = kayit.tr || '';
        kuralEl.textContent = kayit.kural || '';
        if (sesli) {
          sonucKutu.classList.remove('an-kilit-parla');
          void sonucKutu.offsetWidth;
          sonucKutu.classList.add('an-kilit-parla');
          sesEfekti('degis');
        }
      };

      (oyuncak.gruplar || []).forEach((g, gIdx) => {
        const satir = htmlEl('div', 'an-oyuncak-grup');
        satir.appendChild(htmlEl('span', 'an-oyuncak-etiket', `${g.etiket}:`));
        const haplar = htmlEl('div', 'an-oyuncak-seciciler');
        g.secenekler.forEach((s, sIdx) => {
          const b = htmlEl('button', `anim-hap${sIdx === 0 ? ' on' : ''}`, s.etiket);
          b.type = 'button';
          b.dataset.oyGrup = String(gIdx);
          b.dataset.oySec = s.id;
          b.addEventListener('click', (e) => {
            e.stopPropagation();
            secimler[gIdx] = s.id;
            haplar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
            guncelle(true);
          });
          haplar.appendChild(b);
        });
        satir.appendChild(haplar);
        seciciler.appendChild(satir);
      });
      dinleBtn.addEventListener('click', (e) => { e.stopPropagation(); sesEfekti('tik'); sirpcaOku(aktifSr.split('·')[0].trim()); });
      guncelle(false);
      return wrap;
    },

    cumle_kur(liste) {
      const sorular = Array.isArray(liste) ? liste : [];
      const wrap = htmlEl('div', 'an-oyuncak-bolum an-cumle-kur');
      if (!sorular.length) return wrap;

      let sIdx = 0;
      let kurulan = [];
      let havuz = [];

      const ust = htmlEl('div', 'an-ust');
      const bas = htmlEl('span', 'an-ust-bas', 'Cümle Kur');
      const sayac = htmlEl('span', 'an-ust-et', '');
      ust.append(bas, sayac);

      const ipucu = htmlEl('div', 'an-cumle-tr', '');
      const hedefAlan = htmlEl('div', 'an-kart an-r-notr an-cumle-hedef');
      const bankaAlan = htmlEl('div', 'an-cumle-banka');
      const gbEl = htmlEl('div', 'an-tahmin-gb', '');
      const butonlar = htmlEl('div', 'an-cumle-eylem');
      const kontrolBtn = htmlEl('button', 'btn small primary', 'Kontrol et');
      const sifirlaBtn = htmlEl('button', 'btn small', 'Sıfırla');
      const dinleBtn = htmlEl('button', 'btn small', '🔊 Dinle');
      const sonrakiBtn = htmlEl('button', 'btn small', 'Sonraki ›');
      [kontrolBtn, sifirlaBtn, dinleBtn, sonrakiBtn].forEach(b => { b.type = 'button'; });
      kontrolBtn.dataset.oyKontrol = '1';
      sifirlaBtn.dataset.oySifirla = '1';
      sonrakiBtn.dataset.oySonraki = '1';
      butonlar.append(kontrolBtn, sifirlaBtn, dinleBtn, sonrakiBtn);
      wrap.append(ust, ipucu, hedefAlan, bankaAlan, gbEl, butonlar);

      const ciz = () => {
        const s = sorular[sIdx];
        sayac.textContent = `${sIdx + 1} / ${sorular.length}`;
        ipucu.textContent = `🇹🇷 ${s.tr}`;
        hedefAlan.innerHTML = '';
        if (!kurulan.length) {
          hedefAlan.appendChild(htmlEl('span', 'small muted', 'Aşağıdaki kelimelere dokunarak cümleyi kur…'));
        } else {
          kurulan.forEach((o, i) => {
            const chip = htmlEl('button', 'an-chip an-kelime-chip', o.kelime);
            chip.type = 'button';
            chip.addEventListener('click', (e) => {
              e.stopPropagation();
              const [cikan] = kurulan.splice(i, 1);
              havuz[cikan.kaynakIdx].kullanildi = false;
              sesEfekti('tik');
              ciz();
            });
            hedefAlan.appendChild(chip);
          });
        }
        bankaAlan.innerHTML = '';
        havuz.forEach((h, hIdx) => {
          const chip = htmlEl('button', 'an-chip an-kelime-chip', h.kelime);
          chip.type = 'button';
          chip.disabled = h.kullanildi;
          chip.dataset.oyKelime = h.kelime;
          chip.addEventListener('click', (e) => {
            e.stopPropagation();
            if (h.kullanildi) return;
            h.kullanildi = true;
            kurulan.push({ kelime: h.kelime, kaynakIdx: hIdx });
            sesEfekti('tik');
            ciz();
          });
          bankaAlan.appendChild(chip);
        });
        kontrolBtn.disabled = kurulan.length !== s.kelimeler.length;
        sonrakiBtn.hidden = sorular.length < 2;
      };

      const yukleSoru = (yeniIdx) => {
        sIdx = (yeniIdx + sorular.length) % sorular.length;
        const s = sorular[sIdx];
        kurulan = [];
        havuz = karistir(s.kelimeler).map(kelime => ({ kelime, kullanildi: false }));
        hedefAlan.className = 'an-kart an-r-notr an-cumle-hedef';
        gbEl.className = 'an-tahmin-gb';
        gbEl.textContent = 'Kelime ve klitik sırasına dikkat et.';
        ciz();
      };

      kontrolBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const s = sorular[sIdx];
        const kurulanStr = kurulan.map(k => k.kelime).join(' ');
        const kabulListesi = [s.kelimeler.join(' '), ...(Array.isArray(s.alternatifler) ? s.alternatifler : [])];
        if (kabulListesi.includes(kurulanStr)) {
          hedefAlan.className = 'an-kart an-r-ok an-cumle-hedef';
          gbEl.className = 'an-tahmin-gb an-r-ok';
          gbEl.textContent = `✓ Harika! ${s.kural}`;
          sesEfekti('dogru');
        } else {
          hedefAlan.className = 'an-kart an-r-bad an-cumle-hedef';
          gbEl.className = 'an-tahmin-gb an-r-bad';
          gbEl.textContent = `✗ Tekrar dene (${kurulanStr}). İpucu: ${s.kural}`;
          sesEfekti('yanlis');
        }
      });
      sifirlaBtn.addEventListener('click', (e) => { e.stopPropagation(); yukleSoru(sIdx); });
      dinleBtn.addEventListener('click', (e) => { e.stopPropagation(); sirpcaOku(sorular[sIdx].kelimeler.join(' ')); });
      sonrakiBtn.addEventListener('click', (e) => { e.stopPropagation(); yukleSoru(sIdx + 1); });

      yukleSoru(0);
      return wrap;
    },
  };

  function oyuncakKur(oyuncak) {
    const kok = htmlEl('div', 'an-oyuncak');
    if (!oyuncak) {
      kok.appendChild(htmlEl('p', 'small muted', 'Bu ünite için etkileşimli laboratuvar henüz eklenmedi.'));
      return kok;
    }
    const baslik = htmlEl('div', 'an-ust');
    baslik.append(htmlEl('span', 'an-ust-bas', oyuncak.baslik || 'Kendin Dene'), htmlEl('span', 'an-ust-et an-r-acc', 'ETKİLEŞİMLİ LABORATUVAR'));
    const aciklama = htmlEl('div', 'small muted', oyuncak.aciklama || '');
    kok.append(baslik, aciklama);
    if (oyuncak.tip && OYUNCAKLAR[oyuncak.tip]) kok.appendChild(OYUNCAKLAR[oyuncak.tip](oyuncak));
    if (Array.isArray(oyuncak.cumleKur) && oyuncak.cumleKur.length) {
      kok.appendChild(OYUNCAKLAR.cumle_kur(oyuncak.cumleKur));
    }
    return kok;
  }

  // ------------------------------------------------------------ HTML Üretici & DOM Bağlama
  function konuIcinHtml(uniteId, secenek = {}) {
    const dersler = tumDersler(uniteId);
    if (!dersler.length) return '';
    const seciliAlt = !secenek?.aktifKayitId ? altKonuBul(uniteId, secenek) : null;
    const k = (secenek?.aktifKayitId && dersler.find(d => d.id === secenek.aktifKayitId))
      || (seciliAlt && dersler.find(d => d.id === seciliAlt.id))
      || dersler[0];
    const mp3Etiket = boyutBicimle(k.mp3Bayt);
    const bolumler = k.bolumler || [];
    const ilkOrnek = bolumler[0]?.ornekSr || '';
    const rozetMetin = k.tur === 'alt'
      ? 'ALT KONU ANLATIMI · GEMİNİ 2.5 TTS + CANLI SAHNE'
      : 'SESLİ KONU ANLATIMI · GEMİNİ 2.5 TTS + CANLI SAHNE';

    return `<section class="anim-kutu" data-anim-id="${esc(k.id)}" data-unite="${esc(uniteId)}">
      ${dersler.length > 1 ? `<div class="anim-ders-secici" role="tablist" aria-label="Konu dersleri">
        ${dersler.map(d => `<button type="button" class="anim-ders-hap${d.id === k.id ? ' on' : ''}" data-ders-sec="${esc(d.id)}" role="tab" aria-selected="${d.id === k.id ? 'true' : 'false'}">${esc(d.tur === 'ozet' ? 'Ünite Özeti' : (d.kisaBaslik || d.baslik))}</button>`).join('')}
      </div>` : ''}
      <div class="anim-ust">
        <div>
          <div class="anim-rozet">${rozetMetin}</div>
          <h3 class="anim-baslik">${esc(k.baslik)}</h3>
          <div class="small muted">${esc(k.altBaslik)} · ${sureBicimle(k.sureMs)} · ${esc(mp3Etiket)}</div>
        </div>
      </div>

      <div class="anim-panel" data-anim-panel="svg">
        <div class="anim-mod-cubuk">
          <div class="anim-sekmeler" role="tablist" aria-label="Çalışma modu">
            <button type="button" class="anim-sekme on" data-calisma-mod="sesli" role="tab" aria-selected="true">▶ Sesli Anlatım</button>
            <button type="button" class="anim-sekme" data-calisma-mod="adim" role="tab" aria-selected="false">👣 Adım Adım</button>
            <button type="button" class="anim-sekme" data-calisma-mod="oyuncak" role="tab" aria-selected="false">🎛 Kendin Dene</button>
          </div>
          <span class="small muted anim-ipucu-ses">${globalThis.sessizModMu?.() ? 'Sessiz mod · Adım Adım ve altyazı etkin' : 'Sırpça bloklara dokunup dinleyebilirsin'}</span>
        </div>

        <div class="anim-sahne-sar">
          <div class="anim-sahne" data-svg-tuval title="Oynatmak veya duraklatmak için dokun"></div>
          <div class="anim-oyuncak-sar" data-oyuncak-tuval hidden></div>
          <div class="anim-altyazi-bant" data-svg-altyazi hidden></div>
        </div>

        <div class="anim-scrubber" data-scrubber-bar>
          <button type="button" class="btn small" data-s-onceki title="Önceki bölüm" aria-label="Önceki bölüm">‹ Önceki</button>
          <button type="button" class="btn small primary" data-s-oynat>▶ Oynat</button>
          <button type="button" class="btn small" data-s-sonraki title="Sonraki bölüm" aria-label="Sonraki bölüm">Sonraki ›</button>
          <input type="range" min="0" max="${k.sureMs}" value="0" step="20" data-s-zaman aria-label="Zaman çubuğu">
          <span class="small muted mono" data-s-sure>0:00 / ${sureBicimle(k.sureMs)}</span>
        </div>

        <div class="anim-bolumler" data-bolum-bar>
          ${bolumler.map((s, idx) => `<button type="button" class="anim-hap${idx === 0 ? ' on' : ''}" data-s-git="${s.startMs}">${esc(s.baslik)}</button>`).join('')}
          ${ilkOrnek ? `<button type="button" class="btn small anim-ornek-btn" data-s-ornek-dinle data-ornek="${esc(ilkOrnek)}">🔊 ${esc(ilkOrnek)}</button>` : ''}
        </div>

        <div class="anim-kontroller">
          <div class="row" data-hiz-bar>
            <span class="small muted">Hız:</span>
            <button type="button" class="btn small" data-s-hiz="0.75">0.75×</button>
            <button type="button" class="btn small primary-soft" data-s-hiz="1">1×</button>
            <button type="button" class="btn small" data-s-hiz="1.25">1.25×</button>
          </div>
          <div class="row">
            <button type="button" class="btn small" data-s-efekt="1">🔔 Efekt: ${efektAcikMi() ? 'Açık' : 'Kapalı'}</button>
            <button type="button" class="btn small" data-s-altyazi="1">Altyazı: Açık</button>
            <button type="button" class="btn small" data-anim-indir="svg">Çevrimdışı kaydet</button>
            <span class="small muted" data-anim-durum="svg"></span>
          </div>
        </div>
        <audio preload="metadata" src="${esc(k.mp3)}"></audio>
      </div>
    </section>`;
  }

  async function cevrimdisiKaydet(kayit, mod, durumEl, btn) {
    if (!globalThis.caches || typeof globalThis.fetch !== 'function') {
      if (durumEl) durumEl.textContent = 'Bu tarayıcıda önbellek yok';
      return;
    }
    const dosyalar = [kayit.mp3, kayit.timelineUrl, kayit.veriUrl];
    if (btn) btn.disabled = true;
    if (durumEl) durumEl.textContent = 'Kaydediliyor…';
    try {
      const cache = await globalThis.caches.open(MEDYA_CACHE);
      for (const yol of dosyalar) {
        if (!yol) continue;
        const mutlak = new URL(yol, globalThis.location?.href || 'http://localhost/').href;
        const yanit = await globalThis.fetch(mutlak);
        if (!yanit || !yanit.ok) throw new Error(`HTTP ${yanit?.status || '?'}`);
        await cache.put(mutlak, yanit.clone());
      }
      if (durumEl) durumEl.textContent = 'Çevrimdışı hazır ✓';
      if (btn) btn.textContent = 'Çevrimdışı hazır ✓';
    } catch {
      if (durumEl) durumEl.textContent = 'Kayıt başarısız';
      if (btn) btn.disabled = false;
    }
  }

  async function onbellekDurumunuGuncelle(kapsayici, kayit) {
    if (!globalThis.caches || !kayit?.mp3) return;
    try {
      const cache = await globalThis.caches.open(MEDYA_CACHE);
      const mutlak = new URL(kayit.mp3, globalThis.location?.href || 'http://localhost/').href;
      if (await cache.match(mutlak)) {
        const d = kapsayici.querySelector('[data-anim-durum="svg"]');
        const b = kapsayici.querySelector('[data-anim-indir="svg"]');
        if (d) d.textContent = 'Çevrimdışı hazır ✓';
        if (b) b.textContent = 'Çevrimdışı hazır ✓';
      }
    } catch {}
  }

  function bagla(kapsayici, uniteId, secenek = {}) {
    const kok = kapsayici?.querySelector?.('[data-anim-id]');
    const hedefId = secenek?.aktifKayitId || kok?.dataset?.animId || altKonuBul(uniteId, secenek)?.id || uniteIcinKayitlar(uniteId)[0]?.id;
    const kayit = kayitBul(hedefId);
    if (!kayit || !kok) return null;

    temizle(kapsayici);

    const audio = kok.querySelector('audio');
    const calismaBtnler = [...kok.querySelectorAll('[data-calisma-mod]')];
    const tuval = kok.querySelector('[data-svg-tuval]');
    const oyuncakTuval = kok.querySelector('[data-oyuncak-tuval]');
    const altBant = kok.querySelector('[data-svg-altyazi]');
    const scrubberBar = kok.querySelector('[data-scrubber-bar]');
    const bolumBar = kok.querySelector('[data-bolum-bar]');
    const hizBar = kok.querySelector('[data-hiz-bar]');
    const oynatBtn = kok.querySelector('[data-s-oynat]');
    const oncekiBtn = kok.querySelector('[data-s-onceki]');
    const sonrakiBtn = kok.querySelector('[data-s-sonraki]');
    const ornekBtn = kok.querySelector('[data-s-ornek-dinle]');
    const zamanInput = kok.querySelector('[data-s-zaman]');
    const sureYazi = kok.querySelector('[data-s-sure]');
    const haplar = [...kok.querySelectorAll('[data-s-git]')];
    const efektBtn = kok.querySelector('[data-s-efekt]');

    let rafId = 0;
    let devamTimer = 0;
    let svgAltyaziAcik = true;
    let calismaModu = 'sesli'; // 'sesli' | 'adim' | 'oyuncak'
    let aktifRefs = null;
    let aktifSahneIdx = 0;
    let adimIdx = 0;
    let sonAudioMs = 0;
    let oynatIstendi = false;
    let akisTimer = 0;
    let blobDenendi = false;
    let blobUrl = '';
    let sonPerfMs = 0;
    let sahneler = [];
    let segmentler = [];
    let adimlar = [];
    let oyuncakVeri = null;
    let oyuncakKuruldu = false;
    let yokEdildi = false;
    // Aynı DOM yeniden bağlanabilir (details toggle); eski oturumun dinleyicileri DOM'da kalır. Sonlanmış oturum işlem yapmasın.
    const dinle = (hedef, tip, fn, secenek) => hedef?.addEventListener?.(tip, (e) => (yokEdildi ? undefined : fn(e)), secenek);
    const sessizAcilis = Boolean(globalThis.sessizModMu?.());
    let ilkSessizAdim = sessizAcilis;
    if (sessizAcilis && audio) audio.muted = true;

    const aktifZamanMs = () => (calismaModu === 'adim' && adimlar[adimIdx])
      ? adimlar[adimIdx].ms
      : ((audio?.currentTime || 0) * 1000);

    const saatSifirla = (ms) => {
      sonAudioMs = ms;
      sonPerfMs = globalThis.performance?.now?.() || Date.now();
    };

    const svgDurdur = () => {
      if (rafId && globalThis.cancelAnimationFrame) globalThis.cancelAnimationFrame(rafId);
      rafId = 0;
      if (devamTimer) { clearTimeout(devamTimer); devamTimer = 0; }
      if (akisTimer) { clearTimeout(akisTimer); akisTimer = 0; }
      if (audio && !audio.paused) audio.pause?.();
      if (oynatBtn) oynatBtn.textContent = '▶ Oynat';
    };

    const guncelleTahminDurumu = () => {
      if (!aktifRefs) return;
      sablonSahneGuncelle(aktifRefs, aktifZamanMs());
    };

    const secimYap = (secimId) => {
      if (!aktifRefs) return;
      const durakliydi = Boolean(aktifRefs.tahminDuraklatildi);
      aktifRefs.kullaniciSecim = secimId;
      aktifRefs.tahminDuraklatildi = false;
      const dogruId = aktifRefs.sahne?.veri?.soru?.dogruId || 'dogru';
      sesEfekti(secimId === dogruId ? 'dogru' : 'yanlis');
      guncelleTahminDurumu();
      if (calismaModu === 'sesli' && durakliydi) {
        const hedefMs = aktifRefs.sahne?.veri?.soru?.cevapBasMs ?? 55156;
        devamTimer = setTimeout(() => {
          if (yokEdildi || calismaModu !== 'sesli') return;
          konumaGit(hedefMs);
          oynatBaslat();
        }, 650);
      }
    };

    const tahminPas = () => {
      if (!aktifRefs) return;
      const durakliydi = Boolean(aktifRefs.tahminDuraklatildi);
      aktifRefs.tahminGecildi = true;
      aktifRefs.tahminDuraklatildi = false;
      sesEfekti('degis');
      const hedefMs = aktifRefs.sahne?.veri?.soru?.cevapBasMs ?? 55156;
      if (calismaModu === 'sesli') {
        konumaGit(hedefMs);
        if (durakliydi) oynatBaslat();
      } else {
        guncelleTahminDurumu();
      }
    };

    const svgCiz = (ms) => {
      if (!sahneler.length) return;
      const bulunan = sahneBul(ms, sahneler);
      if (!bulunan) return;
      aktifSahneIdx = bulunan.indeks;
      const alt = altyaziBul(ms, segmentler);
      if (tuval && typeof document?.createElementNS === 'function' && bulunan.sahne.sablon) {
        tuval.classList?.add('an-mod');
        if (!aktifRefs || aktifRefs.sahneId !== bulunan.sahne.id) {
          tuval.innerHTML = '';
          aktifRefs = sablonSahneKur(bulunan.sahne, secimYap, tahminPas);
          if (aktifRefs?.kok) tuval.appendChild(aktifRefs.kok);
        }
        sablonSahneGuncelle(aktifRefs, ms);
      }
      haplar.forEach((h, i) => h.classList.toggle('on', i === bulunan.indeks));
      if (calismaModu === 'adim') {
        if (oncekiBtn) oncekiBtn.disabled = adimIdx <= 0;
        if (sonrakiBtn) sonrakiBtn.disabled = adimIdx >= adimlar.length - 1;
        if (sureYazi) sureYazi.textContent = `Adım ${adimIdx + 1} / ${Math.max(1, adimlar.length)}`;
      } else {
        if (oncekiBtn) oncekiBtn.disabled = bulunan.indeks <= 0;
        if (sonrakiBtn) sonrakiBtn.disabled = bulunan.indeks >= sahneler.length - 1;
        if (sureYazi) sureYazi.textContent = `${sureBicimle(ms)} / ${sureBicimle(kayit.sureMs)}`;
      }
      if (ornekBtn && bulunan.sahne.ornekSr) {
        ornekBtn.dataset.ornek = bulunan.sahne.ornekSr;
        ornekBtn.textContent = `🔊 ${bulunan.sahne.ornekSr}`;
      }
      if (altBant) {
        if (svgAltyaziAcik && alt) {
          altBant.hidden = false;
          altBant.textContent = alt.text;
        } else {
          altBant.hidden = true;
        }
      }
      if (zamanInput) zamanInput.value = String(Math.round(ms));
    };

    const konumaGit = (ms) => {
      const hedef = clamp(Number(ms) || 0, 0, kayit.sureMs);
      if (audio) audio.currentTime = hedef / 1000;
      if (aktifRefs) aktifRefs.tahminDuraklatildi = false;
      saatSifirla(hedef);
      svgCiz(hedef);
    };

    const adimaGit = (yeniIdx) => {
      if (!adimlar.length) return;
      adimIdx = clamp(yeniIdx, 0, adimlar.length - 1);
      sesEfekti('tik');
      svgCiz(adimlar[adimIdx].ms);
    };

    const tahminDurakKontrol = (akiciMs) => {
      if (calismaModu !== 'sesli' || !aktifRefs || aktifRefs.kullaniciSecim || aktifRefs.tahminGecildi) return false;
      const q = aktifRefs.sahne?.veri?.soru;
      const basMs = q ? q.geriSayimBasMs : null;
      const bitMs = q ? q.cevapBasMs : null;
      if (basMs !== null && bitMs !== null && akiciMs >= basMs && akiciMs < bitMs) {
        aktifRefs.tahminDuraklatildi = true;
        svgDurdur();
        svgCiz(basMs + 80);
        return true;
      }
      return false;
    };

    const dongu = () => {
      if (!audio || audio.paused || audio.ended || calismaModu !== 'sesli') { rafId = 0; return; }
      const simdiPerf = globalThis.performance?.now?.() || Date.now();
      const gercekMs = (audio.currentTime || 0) * 1000;
      const hiz = audio.playbackRate || 1;
      if (Math.abs(gercekMs - sonAudioMs) > 2) {
        const tahminMs = sonAudioMs + (simdiPerf - sonPerfMs) * hiz;
        sonAudioMs = Math.abs(gercekMs - tahminMs) > 70 ? gercekMs : lerp(tahminMs, gercekMs, 0.35);
        sonPerfMs = simdiPerf;
      }
      const akiciMs = clamp(sonAudioMs + (simdiPerf - sonPerfMs) * hiz, 0, kayit.sureMs);
      svgCiz(akiciMs);
      if (tahminDurakKontrol(akiciMs)) return;
      rafId = globalThis.requestAnimationFrame?.(dongu) || 0;
    };

    function oynatBaslat() {
      if (!audio || calismaModu !== 'sesli') return;
      // Sesli Anlatım'da Oynat'a basmak açık bir dinleme isteğidir: sessiz mod yalnız otomatik sesi engeller.
      audio.muted = false;
      oynatIstendi = true;
      // Ön yükleme kopmuşsa öğe hata durumunda takılı kalır; yeniden yükleyip bir kez daha dene.
      if (audio.error) { try { audio.load?.(); } catch {} }
      saatSifirla((audio.currentTime || 0) * 1000);
      const p = audio.play?.();
      if (p && typeof p.catch === 'function') p.catch((hata) => {
        if (yokEdildi || hata?.name === 'AbortError') return;
        svgDurdur();
        const kod = audio.error?.code ? ` · medya hatası ${audio.error.code}` : '';
        globalThis.toast?.(`Ses başlatılamadı (${hata?.name || 'bilinmiyor'}${kod}). Bağlantıyı kontrol edip yeniden dene.`, 4200);
      });
      if (oynatBtn) oynatBtn.textContent = '⏸ Duraklat';
      if (!rafId && globalThis.requestAnimationFrame) rafId = globalThis.requestAnimationFrame(dongu);
      akisIzle();
    }

    // Animasyon saati ses öğesinden gelir; bazı cihazlarda ses hata vermeden hiç ilerlemez (animasyon da donar).
    // İlerlemezse bir kez dosyayı tam indirip bellekten (blob) çalmayı dener; o da olmazsa durumu ekranda gösterir.
    function akisIzle() {
      if (akisTimer) clearTimeout(akisTimer);
      const baslangic = audio.currentTime || 0;
      akisTimer = setTimeout(() => {
        akisTimer = 0;
        if (yokEdildi || audio.paused || audio.ended || calismaModu !== 'sesli') return;
        if ((audio.currentTime || 0) > baslangic + 0.05) return;
        if (!blobDenendi) { blobDenendi = true; void blobYedegi(baslangic); return; }
        svgDurdur();
        const hata = audio.error?.code ? `, hata ${audio.error.code}` : '';
        globalThis.toast?.(`Ses başlamadı (hazır ${audio.readyState}, ağ ${audio.networkState}${hata}). Bu bilgiyi geliştiriciye ilet.`, 6000);
      }, 2200);
    }

    async function blobYedegi(konumSn) {
      try {
        const yanit = await globalThis.fetch(audio.getAttribute?.('src') || kayit.mp3);
        if (!yanit.ok) throw new Error('HTTP ' + yanit.status);
        const tampon = await yanit.arrayBuffer();
        if (yokEdildi) return;
        if (blobUrl) globalThis.URL.revokeObjectURL(blobUrl);
        blobUrl = globalThis.URL.createObjectURL(new globalThis.Blob([tampon], { type: 'audio/mpeg' }));
        const hiz = audio.playbackRate || 1;
        audio.addEventListener('loadedmetadata', () => {
          try { audio.currentTime = konumSn; } catch {}
          audio.playbackRate = hiz;
        }, { once: true });
        audio.src = blobUrl;
        audio.load?.();
        audio.muted = false;
        saatSifirla(konumSn * 1000);
        const p = audio.play?.();
        if (p && typeof p.catch === 'function') p.catch((hata) => {
          if (yokEdildi || hata?.name === 'AbortError') return;
          svgDurdur();
          globalThis.toast?.(`Ses başlatılamadı (${hata?.name || 'bilinmiyor'}). Cihazın sesini kontrol et.`, 4200);
        });
        akisIzle();
      } catch (hata) {
        if (yokEdildi) return;
        svgDurdur();
        globalThis.toast?.(`Ses dosyası indirilemedi (${hata?.message || 'bilinmiyor'}). Bağlantıyı kontrol edip yeniden dene.`, 4200);
      }
    }

    const oynatDuraklat = () => {
      if (calismaModu === 'adim') {
        adimaGit(adimIdx + 1);
        return;
      }
      if (calismaModu !== 'sesli' || !audio) return;
      if (audio.paused) oynatBaslat();
      else svgDurdur();
    };

    const calismaModuSec = (mod) => {
      calismaModu = mod;
      calismaBtnler.forEach(b => {
        const on = b.dataset.calismaMod === mod;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (mod !== 'sesli') svgDurdur();
      if (tuval) tuval.hidden = mod === 'oyuncak';
      if (oyuncakTuval) oyuncakTuval.hidden = mod !== 'oyuncak';
      if (altBant) altBant.hidden = mod === 'oyuncak' || !svgAltyaziAcik;
      if (scrubberBar) scrubberBar.hidden = mod === 'oyuncak';
      if (bolumBar) bolumBar.hidden = mod === 'oyuncak';
      if (hizBar) hizBar.hidden = mod !== 'sesli';
      if (oynatBtn) oynatBtn.hidden = mod === 'adim';
      if (zamanInput) zamanInput.hidden = mod === 'adim';
      if (oncekiBtn) oncekiBtn.textContent = mod === 'adim' ? '‹ Önceki adım' : '‹ Önceki';
      if (sonrakiBtn) sonrakiBtn.textContent = mod === 'adim' ? 'Sonraki adım ›' : 'Sonraki ›';

      if (mod === 'oyuncak') {
        if (!oyuncakKuruldu && oyuncakTuval && oyuncakVeri) {
          oyuncakTuval.innerHTML = '';
          oyuncakTuval.appendChild(oyuncakKur(oyuncakVeri));
          oyuncakKuruldu = true;
        }
      } else if (mod === 'adim') {
        const mevcutMs = (audio?.currentTime || 0) * 1000;
        let enYakin = 0;
        adimlar.forEach((a, i) => { if (a.ms <= mevcutMs + 200) enYakin = i; });
        adimIdx = enYakin;
        if (adimlar[adimIdx]) svgCiz(adimlar[adimIdx].ms);
      } else {
        svgCiz((audio?.currentTime || 0) * 1000);
      }
      sesEfekti('tik');
    };

    // Sahne içinde Sırpça bloklara tıklama -> duraklat + Sırpça seslendir
    const sirpcaTikla = (e) => {
      const hedef = e.target?.closest?.('[data-sr]');
      if (!hedef) return;
      e.stopPropagation();
      const metin = hedef.dataset.sr || '';
      if (!metin) return;
      svgDurdur();
      sesEfekti('tik');
      hedef.classList?.remove('an-ses-caliyor');
      void hedef.offsetWidth;
      hedef.classList?.add('an-ses-caliyor');
      sirpcaOku(metin);
    };
    dinle(tuval, 'click', sirpcaTikla);
    dinle(oyuncakTuval, 'click', sirpcaTikla);
    const klavyeSes = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const hedef = e.target?.closest?.('[data-sr]');
        if (hedef && hedef.tagName !== 'BUTTON') {
          e.preventDefault();
          sirpcaTikla(e);
        }
      }
    };
    dinle(tuval, 'keydown', klavyeSes);
    dinle(oyuncakTuval, 'keydown', klavyeSes);

    calismaBtnler.forEach(b => dinle(b, 'click', () => calismaModuSec(b.dataset.calismaMod)));

    kok.querySelectorAll('[data-s-hiz]').forEach(btn => {
      dinle(btn, 'click', () => {
        if (audio) audio.playbackRate = Number(btn.dataset.sHiz) || 1;
        kok.querySelectorAll('[data-s-hiz]').forEach(b => b.classList.toggle('primary-soft', b === btn));
      });
    });
    const sAltBtn = kok.querySelector('[data-s-altyazi]');
    dinle(sAltBtn, 'click', () => {
      svgAltyaziAcik = !svgAltyaziAcik;
      sAltBtn.textContent = `Altyazı: ${svgAltyaziAcik ? 'Açık' : 'Kapalı'}`;
      svgCiz(aktifZamanMs());
    });
    dinle(efektBtn, 'click', () => {
      const yeni = !efektAcikMi();
      efektAyarla(yeni);
      efektBtn.textContent = `🔔 Efekt: ${yeni ? 'Açık' : 'Kapalı'}`;
      if (yeni) sesEfekti('tik');
    });

    dinle(oynatBtn, 'click', oynatDuraklat);
    dinle(tuval, 'click', (e) => {
      if (e.target?.closest?.('[data-sr], [data-an-secenek], [data-an-pas], button')) return;
      if (calismaModu === 'sesli') oynatDuraklat();
      else if (calismaModu === 'adim' && adimIdx < adimlar.length - 1) adimaGit(adimIdx + 1);
    });
    dinle(oncekiBtn, 'click', () => {
      if (calismaModu === 'adim') adimaGit(adimIdx - 1);
      else if (sahneler.length) konumaGit(sahneler[Math.max(0, aktifSahneIdx - 1)].startMs);
    });
    dinle(sonrakiBtn, 'click', () => {
      if (calismaModu === 'adim') adimaGit(adimIdx + 1);
      else if (sahneler.length) konumaGit(sahneler[Math.min(sahneler.length - 1, aktifSahneIdx + 1)].startMs);
    });
    dinle(ornekBtn, 'click', () => {
      const metin = ornekBtn.dataset.ornek || '';
      if (!metin) return;
      svgDurdur();
      sesEfekti('tik');
      sirpcaOku(metin);
    });
    dinle(zamanInput, 'input', () => konumaGit(zamanInput.value));
    haplar.forEach(h => dinle(h, 'click', () => {
      if (calismaModu === 'adim') {
        const hedefMs = Number(h.dataset.sGit) || 0;
        const idx = adimlar.findIndex(a => a.ms >= hedefMs);
        adimaGit(idx >= 0 ? idx : 0);
      } else {
        konumaGit(h.dataset.sGit);
      }
    }));

    const klavyeOk = (e) => {
      if (calismaModu !== 'adim' || !document.body?.contains?.(kok)) return;
      const t = e.target?.tagName;
      if (t === 'INPUT' || t === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); adimaGit(adimIdx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); adimaGit(adimIdx - 1); }
    };
    document.addEventListener?.('keydown', klavyeOk);

    // Medya yüklenemezse (ağ/çözümleme) sessizce takılmak yerine hata kodunu göster. <source> hataları kabarmaz, bu yüzden yakalama aşaması.
    audio?.addEventListener('error', () => {
      if (yokEdildi || !oynatIstendi) return;
      svgDurdur();
      globalThis.toast?.(`Ses dosyası yüklenemedi (medya hatası ${audio.error?.code ?? '?'}). Bağlantıyı kontrol edip yeniden dene.`, 4200);
    }, true);

    dinle(audio, 'ended', () => {
      svgDurdur();
      saatSifirla(kayit.sureMs);
      svgCiz(kayit.sureMs);
    });

    kok.querySelectorAll('[data-anim-indir]').forEach(btn => {
      dinle(btn, 'click', () => {
        const mod = btn.dataset.animIndir;
        void cevrimdisiKaydet(kayit, mod, kok.querySelector(`[data-anim-durum="${mod}"]`), btn);
      });
    });

    const veriyiUygula = (veri) => {
      if (yokEdildi || !veri) return;
      sahneler = veri.sahneler || [];
      segmentler = veri.segmentler || [];
      oyuncakVeri = veri.oyuncak || null;
      adimlar = adimlariCikar(sahneler);
      if (ilkSessizAdim && adimlar.length) {
        ilkSessizAdim = false;
        calismaModuSec('adim');
        return;
      }
      saatSifirla(0);
      svgCiz(0);
      if (calismaModu === 'oyuncak' && !oyuncakKuruldu && oyuncakTuval && oyuncakVeri) {
        oyuncakTuval.innerHTML = '';
        oyuncakTuval.appendChild(oyuncakKur(oyuncakVeri));
        oyuncakKuruldu = true;
      }
    };

    const hazir = veriOnbellekten(kayit.id);
    if (hazir) {
      veriyiUygula(hazir);
    } else {
      if (tuval) {
        tuval.classList?.add('an-mod');
        tuval.innerHTML = '<div class="small muted">Konu sahnesi yükleniyor…</div>';
      }
      void veriGetir(kayit).then(veriyiUygula).catch(() => {
        if (!yokEdildi && tuval) {
          tuval.innerHTML = '<div class="small muted">Sahne verisi yüklenemedi; sayfayı yenileyip tekrar dene.</div>';
        }
      });
    }
    void onbellekDurumunuGuncelle(kok, kayit);

    const dersDegisTikla = (e) => {
      const secBtn = e.target?.closest?.('[data-ders-sec]');
      const altBtn = e.target?.closest?.('[data-alt-konu-ac]');
      const yeniId = secBtn?.dataset?.dersSec || altBtn?.dataset?.altKonuAc;
      if (!yeniId || !kayitBul(yeniId)) return;
      e.preventDefault();
      if (yeniId === kayit.id) {
        if (altBtn) kok.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
        return;
      }
      const yeniSecenek = { ...secenek, aktifKayitId: yeniId };
      const yeniHtml = konuIcinHtml(uniteId, yeniSecenek);
      if (!yeniHtml) return;
      temizle(kapsayici);
      const gecici = document.createElement('div');
      gecici.innerHTML = yeniHtml;
      const yeniKok = gecici.firstElementChild;
      if (!yeniKok) return;
      if (typeof kok.replaceWith === 'function') kok.replaceWith(yeniKok);
      else kok.parentNode?.replaceChild?.(yeniKok, kok);
      bagla(kapsayici, uniteId, yeniSecenek);
      if (altBtn) yeniKok.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
    };
    kapsayici?.addEventListener?.('click', dersDegisTikla);

    if (!altKatalog && typeof globalThis.fetch === 'function') {
      void altKatalogHazirla().then(kat => {
        if (yokEdildi || !kat || !document.body?.contains?.(kok)) return;
        if (audio && (!audio.paused || (audio.currentTime || 0) > 0)) return;
        if (!altKonular(uniteId).length) return;
        const hedef = secenek?.aktifKayitId || altKonuBul(uniteId, secenek)?.id || kayit.id;
        const yeniSecenek = { ...secenek, aktifKayitId: hedef };
        const yeniHtml = konuIcinHtml(uniteId, yeniSecenek);
        if (!yeniHtml) return;
        temizle(kapsayici);
        const gecici = document.createElement('div');
        gecici.innerHTML = yeniHtml;
        const yeniKok = gecici.firstElementChild;
        if (!yeniKok) return;
        if (typeof kok.replaceWith === 'function') kok.replaceWith(yeniKok);
        else kok.parentNode?.replaceChild?.(yeniKok, kok);
        bagla(kapsayici, uniteId, yeniSecenek);
      });
    }

    const kontrol = {
      temizle: () => {
        yokEdildi = true;
        kapsayici?.removeEventListener?.('click', dersDegisTikla);
        document.removeEventListener?.('keydown', klavyeOk);
        svgDurdur();
        if (blobUrl) { try { globalThis.URL.revokeObjectURL(blobUrl); } catch {} blobUrl = ''; }
      },
      konumaGit,
    };
    AKTIF_OTURUMLAR.set(kapsayici, kontrol);
    return kontrol;
  }

  function temizle(kapsayici) {
    const mevcut = kapsayici && AKTIF_OTURUMLAR.get(kapsayici);
    if (mevcut) {
      mevcut.temizle();
      AKTIF_OTURUMLAR.delete(kapsayici);
    }
    kapsayici?.querySelectorAll?.('video, audio').forEach(m => {
      try { m.pause?.(); } catch {}
    });
  }

  globalThis.animasyonOynatici = {
    ANIMASYONLAR,
    MEDYA_CACHE,
    SABLONLAR,
    OYUNCAKLAR,
    altKatalogHazirla,
    altKatalogEnjekteEt,
    altKonular,
    tumDersler,
    altKonuBul,
    konuBaslikEslesmesi,
    uniteIcinKayitlar,
    uniteIcinVar,
    veriOnbellekten,
    veriEnjekteEt,
    veriGetir,
    adimlariCikar,
    oyuncakKur,
    sahneBul,
    altyaziBul,
    boyutProjeksiyonu,
    konuIcinHtml,
    bagla,
    temizle,
  };
})();
