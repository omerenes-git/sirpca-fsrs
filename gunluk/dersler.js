'use strict';
// Her dersin sırası, yerel defterin kalıcı kimliğidir. Yeni dersleri sona ekle.
const dersler = [
  {
    hedef: 'Ana’ya sabah kahveni nasıl içtiğini söyle.',
    ad: 'Sabah kahvesi',
    seviye: 'A1',
    kisi: 'Ana',
    konu: 'biti & zaman zarfı sırası',
    yer: 'Vračar',
    dinle: [
      'Dobro jutro! Kako si danas? Piješ li kafu kod kuće?',
      'Ana ne soruyor?',
      'Nasıl olduğumu ve evde kahve içip içmediğimi',
      'Saat kaçta işe gittiğimi',
      'Markete ne zaman gideceğimi',
    ],
    oku: [
      'Svako jutro pijem crnu kafu bez šećera na terasi.',
      'Kahveyi nasıl içiyor?',
      'Şekersiz sade kahve',
      'Sütlü ve şekerli',
      'Öğleden sonra çay',
    ],
    adlik: 'moja kafa',
    soyle: 'Ana’ya sabahları evde kahve içtiğini söyle.',
    konusma: 'Svako jutro pijem kafu kod kuće.',
    yaz: 'Sabahları evde kahve içerim. (svako jutro, piti)',
    ek: 'Sabahları çay içerim. (ujutru, čaj)|Ujutru pijem čaj.|Pijem čaj ujutru.',
    yanit: [
      'Svako jutro pijem kafu kod kuće.|Ujutru pijem kafu kod kuće.|Pijem kafu kod kuće svako jutro.|Pijem kafu svako jutro kod kuće.',
      'Akşamları evde su içerim. (uveče, voda)|Uveče pijem vodu kod kuće.|Pijem vodu kod kuće uveče.|Pijem vodu uveče kod kuće.',
      'Ben şimdi yorgun değilim. (umoran)|Nisam sada umoran.|Ja sada nisam umoran.|Sada nisam umoran.|Nisam sada umorna.|Ja sada nisam umorna.|Sada nisam umorna.',
    ],
    kural: 'Özne zamiri "ja" zorunlu değildir; fiil çekimi (pijem) kişiyi gösterir. Zaman ve yer zarfları cümle başında vurguyu değiştirir.',
    ornek: [
      ['svako jutro', 'kod kuće', 'pijem', 'crnu kafu'],
      ['kod kuće', 'svako jutro', 'pijem', 'crnu kafu'],
    ],
    vurgu: [0, 2],
  },
  {
    hedef: 'Pazarda taze meyve ve ekmek istediğini söyle.',
    ad: 'Kalenić pazarı',
    seviye: 'A1',
    kisi: 'Marko',
    konu: 'Akuzativ · nesne hâli',
    yer: 'Kalenić',
    dinle: [
      'Dobar dan! Izvolite, šta želite danas sa pijace?',
      'Satıcı ne soruyor?',
      'Pazardan bugün ne istediğimi',
      'Pazarın saat kaçta kapandığını',
      'Kiminle alışveriş yaptığımı',
    ],
    oku: [
      'Kupujem svež hleb i crvene jabuke za doručak.',
      'Kahvaltı için ne alıyor?',
      'Taze ekmek ve kırmızı elma',
      'Sadece peynir ve süt',
      'Akşam yemeği için balık',
    ],
    adlik: 'moj hleb',
    soyle: 'Satıcıya bir kilo elma ve taze ekmek istediğini söyle.',
    konusma: 'Želim jedan kilogram jabuka i svež hleb, molim.',
    yaz: 'Taze ekmek ve elma alıyorum. (kupovati, svež hleb)',
    ek: 'Soğuk su içiyorum. (piti, hladna voda)|Pijem hladnu vodu.|Ja pijem hladnu vodu.',
    yanit: [
      'Kupujem svež hleb i jabuke.|Ja kupujem svež hleb i jabuke.',
      'Şimdi siyah kahve istiyorum. (želeti, crna kafa)|Sada želim crnu kafu.|Želim crnu kafu sada.',
      'Sabah sıcak çorba yiyorum. (jesti, topla supa)|Ujutru jedem toplu supu.|Jedem toplu supu ujutru.',
    ],
    kural: 'Dişil isim ve sıfatlar (-a) belirtili nesne (Akuzativ) olduğunda -u ekini alır: crna kafa → crnu kafu, topla supa → toplu supu. Cansız eril isimler (svež hleb) değişmez.',
    ornek: [
      ['danas', 'na pijaci', 'kupujem', 'svež hleb'],
      ['na pijaci', 'danas', 'kupujem', 'svež hleb'],
    ],
    vurgu: [2, 3],
  },
  {
    hedef: 'Belgrad’a trenle nasıl geldiğini anlat.',
    ad: 'Belgrad yolculuğu',
    seviye: 'A2',
    kisi: 'Jovan',
    konu: 'Perfekt · klitik sırası',
    yer: 'Železnička stanica',
    dinle: [
      'Zdravo! Kada si stigao u Beograd? Voz je kasnio?',
      'Jovan neyi merak ediyor?',
      'Belgrad’a ne zaman vardığımı ve trenin gecikip gecikmediğini',
      'Biletin fiyatının ne kadar olduğunu',
      'Otele nasıl yürüyeceğimi',
    ],
    oku: [
      'Juče sam putovao vozom iz Novog Sada i odmah sam uzeo taksi.',
      'İstasyona varınca ne yapmış?',
      'Hemen taksiye binmiş',
      'Arkadaşını beklemiş',
      'Yürüyerek gitmiş',
    ],
    adlik: 'moj voz',
    soyle: 'Dün Novi Sad’dan trenle geldiğini anlat.',
    konusma: 'Juče sam doputovao vozom iz Novog Sada.',
    yaz: 'Dün trenle Belgrad’a geldim. (juče, vozom, doći)',
    ek: 'Sabah kahve içtim. (jutros, popiti)|Jutros sam popio kafu.|Jutros sam popila kafu.|Popio sam kafu jutros.|Popila sam kafu jutros.',
    yanit: [
      'Juče sam došao u Beograd vozom.|Juče sam došla u Beograd vozom.|Juče sam vozom došao u Beograd.|Juče sam vozom došla u Beograd.|Došao sam juče u Beograd vozom.|Došla sam juče u Beograd vozom.',
      'Dün eve erken döndük. (vratiti se, rano)|Juče smo se rano vratili kući.|Vratili smo se juče rano kući.|Juče smo se vratili rano kući.',
      'Bugün müzeyi gezdik. (posetiti, muzej)|Danas smo posetili muzej.|Posetili smo danas muzej.|Posetili smo muzej danas.',
    ],
    kural: 'Geçmiş zamanda kısa biti biçimi (sam, si, je, smo) Wackernagel kuralına göre cümlenin ikinci konumundadır; asla ilk sözcük olamaz.',
    ornek: [
      ['juče', 'sam', 'vozom', 'stigao', 'u Beograd'],
      ['u Beograd', 'sam', 'juče', 'vozom', 'stigao'],
    ],
    vurgu: [1, 3],
  },
  {
    hedef: 'Garsondan menü ve su iste.',
    ad: 'Skadarlija’da akşam yemeği',
    seviye: 'A2',
    kisi: 'Jelena',
    konu: 'Kibar rica · možete li',
    yer: 'Skadarlija',
    dinle: [
      'Dobro veče! Imamo slobodan sto u bašti, izvolite.',
      'Garson ne söylüyor?',
      'Bahçede boş masa olduğunu',
      'Restoranın tamamen dolu olduğunu',
      'Mutfağın kapandığını',
    ],
    oku: [
      'Možete li da nam donesete jelovnik i dve čaše vode?',
      'Müşteriler ne istiyor?',
      'Menü ve iki bardak su',
      'Hesabı ve tatlıyı',
      'Kahve ve gazete',
    ],
    adlik: 'moj jelovnik',
    soyle: 'Garsondan kibarca menüyü getirmesini iste.',
    konusma: 'Izvinite, možete li da nam donesete jelovnik?',
    yaz: 'Bize menüyü getirebilir misiniz? (možete li, doneti)',
    ek: 'Hesabı alabilir miyim lütfen? (mogu li, račun)|Mogu li da dobijem račun, molim vas?|Molim vas, mogu li da dobijem račun?|Mogu li da dobijem račun?',
    yanit: [
      'Možete li da nam donesete jelovnik?|Možete li nam doneti jelovnik?',
      'Bir bardak su rica edebilir miyim? (mogu li, čaša vode)|Mogu li da dobijem čašu vode?|Molim vas, mogu li da dobijem čašu vode?',
      'Burada oturabilir miyim? (mogu li, sesti)|Mogu li da sednem ovde?|Izvinite, mogu li da sednem ovde?',
    ],
    kural: 'Kibar ricada "Možete li da + prezent" veya "Mogu li da + prezent" kalıbı kullanılır; "li" soru edatı ikinci sırada durur.',
    ornek: [
      ['izvinite,', 'možete li', 'da donesete', 'jelovnik', 'sada'],
      ['izvinite,', 'možete li', 'sada', 'da donesete', 'jelovnik'],
    ],
    vurgu: [1, 2],
  },
  {
    hedef: 'Klinikten perşembe için uygun bir saat iste.',
    ad: 'Doktor randevusu',
    seviye: 'A2',
    kisi: 'Dr. Petrović',
    konu: 'Lokativ · u / kod',
    yer: 'Stari Grad',
    dinle: [
      'Dom zdravlja Stari Grad. U četvrtak ujutru imamo slobodan termin u deset.',
      'Doktor ne zaman müsait?',
      'Perşembe sabahı saat onda',
      'Salı akşamı saat altıda',
      'Cuma öğleden sonra',
    ],
    oku: [
      'Ponesite zdravstvenu knjižicu i dođite deset minuta ranije.',
      'Yanında ne getirmeli?',
      'Sağlık kartını',
      'Pasaportunu',
      'Sadece kimliğini',
    ],
    adlik: 'moj pregled',
    soyle: 'Klinikten perşembe sabahı için randevu istediğini söyle.',
    konusma: 'Želeo bih da zakažem pregled za četvrtak ujutru.',
    yaz: 'Perşembe için bir muayene randevusu almak istiyorum. (želim, zakazati)',
    ek: 'Bugün doktorun yanındayım. (kod lekara)|Danas sam kod lekara.|Kod lekara sam danas.',
    yanit: [
      'Želim da zakažem pregled za četvrtak.|Želeo bih da zakažem pregled za četvrtak.|Želela bih da zakažem pregled za četvrtak.',
      'Yarın hastanede olacağım. (biti, bolnica)|Sutra ću biti u bolnici.|Biću sutra u bolnici.',
      'Eczane köşenin arkasında. (apoteka, iza ugla)|Apoteka je iza ugla.|Iza ugla je apoteka.',
    ],
    kural: 'Bulunma durumunda (Lokativ) dişil -a eki -i olur: bolnica → u bolnici. "kod + Genitiv" (kod lekara) birinin yanında/muayenehanesinde demektir.',
    ornek: [
      ['u četvrtak', 'imam', 'pregled', 'u bolnici'],
      ['u bolnici', 'imam', 'pregled', 'u četvrtak'],
    ],
    vurgu: [0, 3],
  },
  {
    hedef: 'Ev sahibine daireyi hafta sonu görmek istediğini yaz.',
    ad: 'Dorćol’da kiralık daire',
    seviye: 'B1',
    kisi: 'Milan',
    konu: 'Koşul kipi · bih + da',
    yer: 'Dorćol',
    dinle: [
      'Stan ima dve sobe, grejanje je centralno i kirija iznosi petsto evra.',
      'Kira ne kadar?',
      'Beş yüz avro',
      'Beş bin avro',
      'Yüz elli avro',
    ],
    oku: [
      'Stan možemo da pogledamo u subotu pre podne, ako vam odgovara.',
      'Daireyi ne zaman görebilirsin?',
      'Cumartesi öğleden önce',
      'Pazar gecesi',
      'Çarşamba sabahı',
    ],
    adlik: 'moj stan',
    soyle: 'Ev sahibine daireyi cumartesi görmek istediğini söyle.',
    konusma: 'Voleo bih da pogledam stan u subotu ako je moguće.',
    yaz: 'Cumartesi daireyi görmek isterim. (bih, pogledati, u subotu)',
    ek: 'Merkezde sessiz bir daire tutmak isterim. (iznajmiti, tih stan)|Želeo bih da iznajmim tih stan u centru.|Želela bih da iznajmim tih stan u centru.|Voleo bih da iznajmim tih stan u centru.|Volela bih da iznajmim tih stan u centru.',
    yanit: [
      'Želeo bih da pogledam stan u subotu.|Želela bih da pogledam stan u subotu.|Voleo bih da pogledam stan u subotu.|Volela bih da pogledam stan u subotu.',
      'Yarın sözleşmeyi imzalamak isterim. (potpisati, ugovor)|Želeo bih da potpišem ugovor sutra.|Želela bih da potpišem ugovor sutra.|Sutra bih želeo da potpišem ugovor.|Sutra bih želela da potpišem ugovor.',
      'Balkonun güneşli olmasını isterim. (da balkon bude sunčan)|Voleo bih da balkon bude sunčan.|Volela bih da balkon bude sunčan.',
    ],
    kural: 'Nazik istekte "želeo/želela bih da + prezent" kullanılır; klitik "bih" ikinci konumdadır ve Sırpçada ikinci fiil "da + şimdiki zaman" ile bağlanır.',
    ornek: [
      ['u subotu', 'bih', 'rado', 'pogledao', 'ovaj stan'],
      ['rado', 'bih', 'u subotu', 'pogledao', 'ovaj stan'],
    ],
    vurgu: [1, 3],
  },
  {
    hedef: 'İş görüşmesinde üç yıllık deneyimini anlat.',
    ad: 'İş görüşmesi',
    seviye: 'B1',
    kisi: 'Ivana',
    konu: 'Süre ve görünüş · vid',
    yer: 'Novi Beograd',
    dinle: [
      'Recite nam ukratko koliko dugo već radite u ovom sektoru.',
      'Görüşmeci neyi soruyor?',
      'Bu sektörde ne kadar süredir çalıştığımı',
      'Hangi üniversiteden mezun olduğumu',
      'Tatile ne zaman çıkacağımı',
    ],
    oku: [
      'Za ovu poziciju tražimo najmanje dve godine radnog iskustva.',
      'Pozisyon için en az kaç yıl deneyim gerekiyor?',
      'İki yıl',
      'Beş yıl',
      'Altı ay',
    ],
    adlik: 'moje iskustvo',
    soyle: 'Üç yıldır Belgrad’da bu alanda çalıştığını anlat.',
    konusma: 'Već tri godine radim kao programer u Beogradu.',
    yaz: 'Üç yıldır Belgrad’da çalışıyorum. (već tri godine, raditi)',
    ek: 'Raporu dün bitirdim. (završiti, izveštaj, juče)|Juče sam završio izveštaj.|Juče sam završila izveštaj.|Završio sam izveštaj juče.|Završila sam izveštaj juče.',
    yanit: [
      'Već tri godine radim u Beogradu.|U Beogradu radim već tri godine.|Radim u Beogradu već tri godine.',
      'İki yıldır Sırpça öğreniyorum. (učiti)|Već dve godine učim srpski.|Učim srpski već dve godine.',
      'Belgeyi bugün teslim ettim. (predati, dokument)|Danas sam predao dokument.|Danas sam predala dokument.|Predao sam dokument danas.|Predala sam dokument danas.',
    ],
    kural: 'Hâlâ süren durumlarda "već + süre + nesvršeni fiil" (radim, učim) seçilir; tamamlanmış tek eylemde svršeni vid (završio sam, predao sam) kullanılır.',
    ornek: [
      ['već', 'tri godine', 'radim', 'u Beogradu'],
      ['u Beogradu', 'već', 'tri godine', 'radim'],
    ],
    vurgu: [0, 2],
  },
  {
    hedef: 'Tuna kıyısında planın havaya bağlı olduğunu anlat.',
    ad: 'Tuna kıyısında tartışma',
    seviye: 'B1',
    kisi: 'Nikola',
    konu: 'Dolaylı soru ve koşul · da li / ako',
    yer: 'Zemun',
    dinle: [
      'Ako sutra ne bude kiše, možemo da šetamo pored Dunava.',
      'Nikola ne öneriyor?',
      'Yağmur yağmazsa Tuna kıyısında yürümeyi',
      'Sabah erkenden müzeye gitmeyi',
      'Arabayla Novi Sad’a dönmeyi',
    ],
    oku: [
      'Nisam siguran da li brod polazi u pet ili u šest sati.',
      'Neden emin değil?',
      'Teknenin saat beşte mi altıda mı kalktığından',
      'Biletin nereden alındığından',
      'Kafelerin açık olup olmadığından',
    ],
    adlik: 'moje pitanje',
    soyle: 'Hava güzel olursa Tuna kıyısında yürüyeceğinizi söyle.',
    konusma: 'Ako vreme bude lepo, šetaćemo pored Dunava.',
    yaz: 'Hava güzel olursa Tuna kıyısında yürüyeceğiz. (ako, biti, pored Dunava)',
    ek: 'Trenin saat kaçta kalktığını bilmiyorum. (kada, polaziti)|Ne znam kada voz polazi.|Ne znam kada polazi voz.',
    yanit: [
      'Ako vreme bude lepo, šetaćemo pored Dunava.|Ako bude lepo vreme, šetaćemo pored Dunava.|Šetaćemo pored Dunava ako vreme bude lepo.',
      'Yarın boş olup olmadığını sordu. (pitao je, da li)|Pitao je da li sam slobodan sutra.|Pitao je da li sam sutra slobodan.|Pitao je da li sam slobodna sutra.|Pitao je da li sam sutra slobodna.',
      'Zamanım olursa seni arayacağım. (ako, imati, pozvati)|Ako budem imao vremena, pozvaću te.|Ako budem imala vremena, pozvaću te.|Pozvaću te ako budem imao vremena.|Pozvaću te ako budem imala vremena.',
    ],
    kural: 'Gelecek koşulunda "ako + budem/bude + radni pridev" (ako bude lepo vreme), evet-hayır dolaylı soruda ise "da li" kullanılır.',
    ornek: [
      ['ako', 'bude', 'lepo vreme', 'šetaćemo', 'pored Dunava'],
      ['pored Dunava', 'šetaćemo', 'ako', 'bude', 'lepo vreme'],
    ],
    vurgu: [0, 3],
  },
];

function kartlar(d) {
  const [iyelik, isim] = d.adlik.split(' ');
  const secim = (tur, [metin, soru, ...sec]) => ({ tur, metin, soru, sec, cevap: [sec[0]] });
  return [
    secim('Dinleme', d.dinle),
    secim('Okuma', d.oku),
    { tur: 'Cinsiyet', metin: '___ ' + isim, soru: 'Hangi iyelik zamiri doğru?', sec: ['moj', 'moja', 'moje'], cevap: [iyelik] },
    { tur: 'Konuşma', soru: d.soyle, cevap: [d.konusma] },
    ...d.yanit.map((y, i) => {
      const cevap = y.split('|');
      const soru = i ? cevap.shift() : d.yaz;
      return { tur: ['Yazma', 'Ertesi gün', '30 gün sonra'][i], soru, cevap };
    }),
  ];
}

function dogru(k, s) {
  const temizle = x => String(x || '').normalize('NFC').trim().replace(/[.!?]+$/, '').replace(/,/g, '').replace(/\s+/g, ' ').toLowerCase();
  return k.cevap.some(a => temizle(a) === temizle(s));
}

function gun(t = new Date()) {
  return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate() - (t.getHours() < 4 ? 1 : 0)) / 86400000;
}

function sira(kayit, g) {
  const ilk = kayit.find(x => x.i === 4 && x.ok);
  if (!ilk) return null;
  for (const [i, gecikme] of [[6, 30], [5, 1]]) {
    if (g - ilk.g >= gecikme && !kayit.some(x => x.i === i && (x.ok || x.g === g))) return i;
  }
  return null;
}

function oran(kayit, i) {
  const ilk = new Map();
  for (const x of kayit) {
    const id = x.d + '-' + x.g;
    if (x.i === i && !ilk.has(id)) ilk.set(id, x);
  }
  const sayilan = [...ilk.values()].filter(x => !x.ipucu);
  return [sayilan.filter(x => x.ok).length, sayilan.length];
}

function ekKart(d) {
  const [soru, ...cevap] = d.ek.split('|');
  return { tur: 'Ek pratik', soru, cevap };
}

if (typeof module !== 'undefined') module.exports = { ekKart, dersler, kartlar, dogru, gun, sira, oran };
