'use strict';
// Her dersin sırası, yerel defterin kalıcı kimliğidir. Yeni dersleri sona ekle.
const dersler = [
  {
    hedef: 'Ana’ya sabah kahveni nasıl içtiğini söyle.',
    ad: 'Sabah kahvesi',
    seviye: 'A1',
    kisi: 'Ana',
    konu: 'Prezent & zaman zarfı sırası',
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
      'Dobar dan! Izvolite, šta želite danas?',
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
    konu: 'Perfekat · klitik sırası',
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
    kural: 'Geçmiş zamanda kısa biti biçimi (sam, si, je, smo) Wackernagel kuralına göre cümlenin ikinci konumundadır; asla ilk sözcük olamaz. Özne cinsiyetine göre eril doputovao/stigao, dişil doputovala/stigla kullanılır.',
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
    kural: 'Bulunma durumunda (Lokativ) dişil -a eki -i olur: bolnica → u bolnici. "kod + Genitiv" (kod lekara) birinin yanında/muayenehanesinde demektir. Kibar istekte eril želeo bih, dişil želela bih kullanılır.',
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
    kural: 'Nazik istekte eril želeo bih / voleo bih, dişil želela bih / volela bih da + prezent kullanılır; klitik "bih" ikinci konumdadır ve ikinci fiil "da + şimdiki zaman" ile bağlanır.',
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
      'Yarın boş olup olmadığımı sordu. (pitao je, da li)|Pitao je da li sam slobodan sutra.|Pitao je da li sam sutra slobodan.|Pitao je da li sam slobodna sutra.|Pitao je da li sam sutra slobodna.',
      'Zamanım olursa seni arayacağım. (ako, imati, pozvati)|Ako budem imao vremena, pozvaću te.|Ako budem imala vremena, pozvaću te.|Pozvaću te ako budem imao vremena.|Pozvaću te ako budem imala vremena.',
    ],
    kural: 'Gelecek koşulunda fiille Futur II (ako budem imao/imala), sıfat/isimle "ako bude + sıfat/isim" (ako bude lepo vreme); evet-hayır dolaylı soruda ise "da li" kullanılır.',
    ornek: [
      ['ako', 'bude', 'lepo vreme', 'šetaćemo', 'pored Dunava'],
      ['pored Dunava', 'šetaćemo', 'ako', 'bude', 'lepo vreme'],
    ],
    vurgu: [0, 3],
  },
  {
    hedef: 'Tramvayda durak ve yön sorarak aktarma yap.',
    ad: 'GSP tramvay ve ulaşım',
    seviye: 'A1',
    kisi: 'Milan',
    konu: 'Akuzativ yön · u / na / do',
    yer: 'Trg Republike',
    dinle: [
      'Izvinite, ide li ovaj tramvaj do Kalemegdana?',
      'Yolcu ne soruyor?',
      'Tramvayın Kalemegdan’a gidip gitmediğini',
      'Biletin ne kadar olduğunu',
      'Havaalanının nerede olduğunu',
    ],
    oku: [
      'Siđite na sledećoj stanici i pređite ulicu prema parku.',
      'Ne yapması söyleniyor?',
      'Sonraki durakta inip parka doğru karşıya geçmesi',
      'Son durağa kadar oturması',
      'Taksiye binmesi',
    ],
    adlik: 'moja stanica',
    soyle: 'Bu tramvayın Kalemegdan’a gidip gitmediğini sor.',
    konusma: 'Izvinite, ide li ovaj tramvaj do Kalemegdana?',
    yaz: 'Merkeze tramvayla gidiyorum. (ići, tramvaj, centar)',
    ek: 'Sonraki durakta iniyorum. (silaziti, sledeća stanica)|Silazim na sledećoj stanici.|Na sledećoj stanici silazim.',
    yanit: [
      'Idem u centar tramvajem.|Tramvajem idem u centar.|Idem tramvajem u centar.',
      'Parka doğru yürüyorum. (šetati, prema parku)|Šetam prema parku.|Prema parku šetam.',
      'Otobüs durakta bekliyor. (autobus, čekati, stanica)|Autobus čeka na stanici.|Na stanici čeka autobus.',
    ],
    kural: 'Yönelme ve hareket bildiren "ići u + Akuzativ" (idem u centar) ile durma bildiren "na + Lokativ" (na stanici) farkına dikkat et. "do + Genitiv" (do Kalemegdana) hedef sınırı gösterir.',
    ornek: [
      ['svako jutro', 'idem', 'tramvajem', 'u centar'],
      ['u centar', 'idem', 'tramvajem', 'svako jutro'],
    ],
    vurgu: [1, 3],
  },
  {
    hedef: 'Fırından burek, yoğurt ve taze simit sipariş et.',
    ad: 'Sabah fırını (Pekara)',
    seviye: 'A1',
    kisi: 'Jelena',
    konu: 'Genitiv · miktar ve sa / bez',
    yer: 'Bulevar kralja Aleksandra',
    dinle: [
      'Dobro jutro! Burek je upravo izašao, hoćete li sa sirom ili sa mesom?',
      'Fırıncı ne soruyor?',
      'Böreğin peynirli mi etli mi olmasını istediğimi',
      'Kahveyi sütlü mü içtiğimi',
      'Nakit mi kart mı kullandığımı',
    ],
    oku: [
      'Molim vas jedan burek sa sirom i čašu jogurta za poneti.',
      'Müşteri ne sipariş ediyor?',
      'Peynirli börek ve bir bardak yoğurt (paket)',
      'İki ekmek ve elma suyu',
      'Sadece sıcak çay',
    ],
    adlik: 'moje pecivo',
    soyle: 'Fırıncıdan peynirli börek ve bir bardak yoğurt rica et.',
    konusma: 'Molim vas burek sa sirom i čašu jogurta.',
    yaz: 'Bir bardak yoğurt istiyorum. (želeti, čaša jogurta)',
    ek: 'Poşet istemiyorum, teşekkürler. (ne želeti, kesa)|Ne želim kesu, hvala.|Hvala, ne želim kesu.',
    yanit: [
      'Želim čašu jogurta.|Molim vas jednu čašu jogurta.|Ja želim čašu jogurta.',
      'İki sıcak ekmek alıyorum. (uzimati, dva topla hleba)|Uzimam dva topla hleba.|Kupujem dva topla hleba.',
      'Sütlü kahve sevmiyorum. (ne voleti, kafa sa mlekom)|Ne volim kafu sa mlekom.|Ja ne volim kafu sa mlekom.',
    ],
    kural: 'Miktar bildiren ifadelerden sonra gelen isim Genitiv alır: čaša jogurta (bir bardak yoğurt). "sa + Instrumental" (sa sirom, sa mlekom) birliktelik/içerik bildirir; "bez + Genitiv" (bez šećera) yokluk bildirir.',
    ornek: [
      ['za doručak', 'uzimam', 'burek sa sirom', 'i čašu jogurta'],
      ['burek sa sirom', 'uzimam', 'za doručak', 'i čašu jogurta'],
    ],
    vurgu: [2, 3],
  },
  {
    hedef: 'Eczanede şikâyetini anlat ve reçetesiz ilaç sor.',
    ad: 'Eczanede (Apoteka)',
    seviye: 'A2',
    kisi: 'Dr. Marija',
    konu: 'Boli me / treba mi · modal yapılar',
    yer: 'Slavija',
    dinle: [
      'Dobar dan, recite, da li imate temperaturu ili vas samo boli grlo?',
      'Eczacı neyi öğrenmek istiyor?',
      'Ateşim olup olmadığını ya da sadece boğazımın mı ağrıdığını',
      'Hangi semtte oturduğumu',
      'İlacı kimin için aldığımı',
    ],
    oku: [
      'Uzimajte ove pastile tri puta dnevno posle jela i pijte puno čaja.',
      'Pastiller ne zaman alınmalı?',
      'Günde üç kez yemekten sonra',
      'Sadece sabah aç karnına',
      'Yatmadan önce bir kez',
    ],
    adlik: 'moj lek',
    soyle: 'Başının ağrıdığını ve reçetesiz bir ilaç gerektiğini söyle.',
    konusma: 'Boli me glava i treba mi nešto bez recepta.',
    yaz: 'Başım ağrıyor ve biraz dinlenmem gerekiyor. (boleti, glava, morati, odmoriti se)',
    ek: 'Reçetesiz bir ilacınız var mı? (imati, lek bez recepta)|Imate li neki lek bez recepta?|Da li imate lek bez recepta?',
    yanit: [
      'Boli me glava i moram malo da se odmorim.|Boli me glava i moram da se odmorim.|Glava me boli i treba malo da se odmorim.',
      'Boğazım ağrıyor, sıcak çay içiyorum. (boleti, grlo, piti)|Boli me grlo i pijem topao čaj.|Grlo me boli, pijem topao čaj.',
      'Bugün doktora gitmem lazım. (treba, otići kod lekara)|Danas treba da odem kod lekara.|Treba da odem kod lekara danas.',
    ],
    kural: '"Boli me + Nominativ tekil" (Boli me glava/grlo) ve çoğulda "bole me" kullanılır; "treba mi + isim" (treba mi lek) ya da "treba da + prezent" (treba da odem) yapısını ayırt et.',
    ornek: [
      ['od juče', 'me', 'boli', 'glava'],
      ['glava', 'me', 'boli', 'od juče'],
    ],
    vurgu: [1, 2],
  },
  {
    hedef: 'Arkadaşlarınla buluşma planı yap ve önerini gerekçelendir.',
    ad: 'Cetinjska’da arkadaşlarla akşam',
    seviye: 'B1',
    kisi: 'Stefan',
    konu: 'Duygu, sebep · jer / zato što / iako',
    yer: 'Cetinjska',
    dinle: [
      'Umoran sam od posla, ali bih rado izašao ako se nađemo u osam.',
      'Stefan hangi şartla dışarı çıkmak istiyor?',
      'Saat sekizde buluşurlarsa',
      'Hafta sonuna kadar beklerlerse',
      'Buluşma erken biterse',
    ],
    oku: [
      'Iako je napolju hladno, atmosfera u malom lokalu na Cetinjskoj je uvek topla.',
      'Metinde hangi zıtlık vurgulanıyor?',
      'Dışarısı soğuk olsa da mekânın sıcak atmosferi',
      'Mekânın pahalı ama boş olması',
      'Müzik çalmadığı hâlde kalabalık olması',
    ],
    adlik: 'moje društvo',
    soyle: 'Yorgun olsan da arkadaşlarınla buluşmaktan mutlu olacağını söyle.',
    konusma: 'Iako sam umoran, rado ću doći da se vidimo.',
    yaz: 'Yorgunum ama yine de geliyorum çünkü seni görmek istiyorum. (umoran, ipak, jer)',
    ek: 'Yağmur yağdığı için içeride oturalım. (pošto, padati kiša)|Pošto pada kiša, hajde da sednemo unutra.|Hajde da sednemo unutra jer pada kiša.',
    yanit: [
      'Umoran sam, ali ipak dolazim jer želim da te vidim.|Umorna sam, ali ipak dolazim jer želim da te vidim.|Umoran sam, ali dolazim zato što želim da te vidim.|Umorna sam, ali dolazim zato što želim da te vidim.',
      'Hava soğuk olsa da yürüdük. (iako, hladno, šetati)|Iako je bilo hladno, šetali smo.|Šetali smo iako je bilo hladno.',
      'Seni gördüğüme çok sevindim. (obradovati se, videti)|Baš mi je drago što sam te video.|Baš mi je drago što sam te videla.',
    ],
    kural: 'Sebep bildirirken "jer" cümle başında kullanılmaz; cümle başında "pošto" veya "zato što" tercih et. Zıtlık için "iako + fiil" kalıbını kullan ve klitikleri 2. sırada tut.',
    ornek: [
      ['iako', 'sam', 'umoran', 'rado', 'ću doći'],
      ['rado', 'ću doći', 'iako', 'sam', 'umoran'],
    ],
    vurgu: [0, 1],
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


const DIYALOGLAR = {
  0: [
    { kisi: 'Dobro jutro! Kako si spavao?', secenek: [{ sr: 'Hvala, dobro sam! Piješ li kafu?', yanit: 'Upravo kuvam crnu kafu.' }, { sr: 'Malo sam umoran, treba mi kafa.', yanit: 'Odmah stiže jaka domaća kafa!' }, { sr: 'Odlično, idem na terasu.', yanit: 'Super, sunčano je jutros.' }] },
    { kisi: 'Hoćeš li sa mlekom ili bez šećera?', secenek: [{ sr: 'Bez šećera, molim.', yanit: 'Važi, kao i uvek.' }, { sr: 'Sa malo mleka, hvala.', yanit: 'Evo odmah dodajem toplo mleko.' }] },
    { kisi: 'Kad ideš na posao danas?', secenek: [{ sr: 'Idem u devet sati.', yanit: 'Onda imamo vremena za mirnu kafu.' }, { sr: 'Danas radim od kuće.', yanit: 'Još bolje, ostani još malo!' }] },
  ],
  1: [
    { kisi: 'Dobar dan! Izvolite, šta želite danas?', secenek: [{ sr: 'Jedan kilogram jabuka, molim.', yanit: 'Slatke su i sveže, izvolite.' }, { sr: 'Pola kilograma sira i svež hleb.', yanit: 'Odlično, sir je domaći.' }] },
    { kisi: 'Treba li vam još nešto?', secenek: [{ sr: 'Da, dajte mi i paradajz.', yanit: 'Naravno, evo lepih crvenih.' }, { sr: 'Ne, hvala, koliko košta?', yanit: 'To je četiristo dinara.' }] },
    { kisi: 'Plaćate li gotovinom?', secenek: [{ sr: 'Da, evo petsto dinara.', yanit: 'Hvala, evo kusur sto dinara.' }, { sr: 'Mogu li karticom?', yanit: 'Ovde samo gotovina, izvinite.' }] },
  ],
  2: [
    { kisi: 'Zdravo! Kada si stigao u Beograd?', secenek: [{ sr: 'Juče sam stigao vozom.', yanit: 'Super, voz je bio tačan?' }, { sr: 'Jutros sam stigla autobusom.', yanit: 'Dobro došla! Kako je bio put?' }] },
    { kisi: 'Da li je put bio naporan?', secenek: [{ sr: 'Nije, brzo smo stigli.', yanit: 'To je baš lepo čuti.' }, { sr: 'Malo je kasnio, ali je sve okej.', yanit: 'Važno je da si bezbedno ovde.' }] },
    { kisi: 'Hoćeš li na kafu posle odmora?', secenek: [{ sr: 'Rado, javiću ti se kasnije.', yanit: 'Dogovoreno, čujemo se!' }, { sr: 'Možemo odmah!', yanit: 'Odlično, znam jedan miran kafić.' }] },
  ],
  3: [
    { kisi: 'Dobro veče! Izvolite, imamo sto u bašti.', secenek: [{ sr: 'Hvala, možete li da donesete jelovnik?', yanit: 'Naravno, evo odmah.' }, { sr: 'Možemo li da sednemo unutra?', yanit: 'Svakako, pratite me.' }] },
    { kisi: 'Šta želite da popijete za početak?', secenek: [{ sr: 'Dve čaše vode, molim vas.', yanit: 'Stiže hladna voda.' }, { sr: 'Jedan domaći sok od jabuke.', yanit: 'Odličan izbor.' }] },
    { kisi: 'Da li vam se dopala večera?', secenek: [{ sr: 'Sve je bilo odlično! Mogu li da dobijem račun?', yanit: 'Drago mi je, odmah donosim račun.' }, { sr: 'Veoma je ukusno, hvala.', yanit: 'Hvala vama, prijatno veče!' }] },
  ],
  4: [
    { kisi: 'Dom zdravlja, izvolite.', secenek: [{ sr: 'Želeo bih da zakažem pregled.', yanit: 'Može li u četvrtak ujutru?' }, { sr: 'Želela bih termin kod lekara.', yanit: 'Imamo slobodno u četvrtak u deset.' }] },
    { kisi: 'Odgovara li vam četvrtak u deset?', secenek: [{ sr: 'Da, savršeno mi odgovara.', yanit: 'Odlično, upisao sam vas.' }, { sr: 'Imate li nešto kasnije?', yanit: 'Imamo i u petak u podne.' }] },
    { kisi: 'Znate li šta treba da ponesete na pregled?', secenek: [{ sr: 'Zdravstvenu knjižicu, je li tako?', yanit: 'Tačno, i dođite deset minuta ranije.' }, { sr: 'Da li treba pasoš?', yanit: 'Ponesite knjižicu ili pasoš.' }] },
  ],
  5: [
    { kisi: 'Dobar dan, zovete u vezi sa stanom na Dorćolu?', secenek: [{ sr: 'Da, voleo bih da pogledam stan.', yanit: 'Slobodan sam u subotu pre podne.' }, { sr: 'Da, kolika je kirija sa računima?', yanit: 'Kirija je petsto evra, računi su oko sto.' }] },
    { kisi: 'Da li vam odgovara ugovor na godinu dana?', secenek: [{ sr: 'Da, planiram da ostanem duže.', yanit: 'Odlično, onda ćemo se lako dogovoriti.' }, { sr: 'Može li depozit da bude pola kirije?', yanit: 'O tome možemo da popričamo kad vidite stan.' }] },
    { kisi: 'Vidimo se u subotu u jedanaest?', secenek: [{ sr: 'Dogovoreno, hvala vam!', yanit: 'Vidimo se ispred ulaza.' }, { sr: 'Pošaljite mi tačnu adresu, molim.', yanit: 'Šaljem odmah porukom.' }] },
  ],
  6: [
    { kisi: 'Recite nam ukratko o svom iskustvu.', secenek: [{ sr: 'Već tri godine radim kao programer.', yanit: 'Odlično, koji su vam glavni alati?' }, { sr: 'Dve godine sam radila u timu u Istanbulu.', yanit: 'Lepo, timski rad nam je veoma važan.' }] },
    { kisi: 'Zašto želite da radite kod nas?', secenek: [{ sr: 'Dopada mi se projekat i ekipa.', yanit: 'Drago nam je što ste istražili firmu.' }, { sr: 'Želim da učim i napredujem u Beogradu.', yanit: 'Kod nas imate puno prostora za učenje.' }] },
    { kisi: 'Kada biste mogli da počnete?', secenek: [{ sr: 'Mogu da počnem sledećeg meseca.', yanit: 'Hvala, javićemo vam se do petka.' }, { sr: 'Odmah posle otkaznog roka.', yanit: 'Razumemo, to je sasvim fer.' }] },
  ],
  7: [
    { kisi: 'Ako sutra ne bude kiše, idemo u Zemun?', secenek: [{ sr: 'Ako vreme bude lepo, rado idem!', yanit: 'Super, šetaćemo pored Dunava.' }, { sr: 'Nisam siguran da li imam vremena.', yanit: 'Javi mi večeras kad proveriš.' }] },
    { kisi: 'Pitao sam Marka da li dolazi i on.', secenek: [{ sr: 'Odlično, što nas je više to bolje.', yanit: 'Jeste, uvek bude dobra priča.' }, { sr: 'Šta je rekao?', yanit: 'Rekao je da će doći ako završi posao.' }] },
    { kisi: 'Gde ćemo da se nađemo?', secenek: [{ sr: 'Kod autobuske stanice u četiri.', yanit: 'Važi, vidimo se sutra!' }, { sr: 'Direktno pored reke.', yanit: 'Super, čujemo se pre polaska.' }] },
  ],
  8: [
    { kisi: 'Izvolite, treba li vam pomoć oko linije?', secenek: [{ sr: 'Ide li ovaj tramvaj do Kalemegdana?', yanit: 'Ne, dvojka ide pravo tamo.' }, { sr: 'Gde je stanica za centar?', yanit: 'Pređite ulicu, stanica je iza ugla.' }] },
    { kisi: 'Idete li prvi put na Kalemegdan?', secenek: [{ sr: 'Da, koliko stanica ima do parka?', yanit: 'Samo dve stanice, brzo ste tamo.' }, { sr: 'Da, mogu li i peške?', yanit: 'Naravno, za deset minuta ste peške kod parka.' }] },
    { kisi: 'Imate li već kartu za tramvaj?', secenek: [{ sr: 'Nemam još, gde mogu da kupim kartu?', yanit: 'Na trafici ili SMS-om.' }, { sr: 'Imam, hvala vam mnogo na pomoći!', yanit: 'Nema na čemu, prijatan dan!' }] },
  ],
  9: [
    { kisi: 'Dobro jutro! Burek je upravo izašao iz rerne.', secenek: [{ sr: 'Jedan burek sa sirom, molim.', yanit: 'Odlično, još je vreo!' }, { sr: 'Imate li nešto bez mesa?', yanit: 'Imamo sa sirom i sa spanaćem.' }] },
    { kisi: 'Hoćete li čašu jogurta uz burek?', secenek: [{ sr: 'Da, jednu čašu jogurta, molim.', yanit: 'Evo odmah iz frižidera.' }, { sr: 'Ne, hvala, samo burek za poneti.', yanit: 'Spakovaću vam u papirnu kesu.' }] },
    { kisi: 'Sve zajedno je dvesta šezdeset dinara.', secenek: [{ sr: 'Mogu li da platim karticom?', yanit: 'Naravno, prislonite ovde.' }, { sr: 'Izvolite trista dinara.', yanit: 'Hvala, evo kusur, prijatno!' }] },
  ],
  10: [
    { kisi: 'Dobar dan, kako mogu da vam pomognem?', secenek: [{ sr: 'Boli me grlo od juče.', yanit: 'Imate li temperaturu ili kašalj?' }, { sr: 'Boli me glava, treba mi lek bez recepta.', yanit: 'Imamo blage tablete koje pomažu brzo.' }] },
    { kisi: 'Jeste li alergični na neki lek?', secenek: [{ sr: 'Ne, nisam alergičan.', yanit: 'Dobro, onda možete ove pastile.' }, { sr: 'Ne, nisam alergična.', yanit: 'Dobro, uzimajte posle jela.' }] },
    { kisi: 'Uzimajte tri puta dnevno posle jela.', secenek: [{ sr: 'Hvala, da li mogu da pijem čaj?', yanit: 'Svakako, topli čaj mnogo pomaže.' }, { sr: 'Razumem, hvala na savetu.', yanit: 'Nema na čemu, brz oporavak!' }] },
  ],
  11: [
    { kisi: 'Ej, nađemo li se večeras na Cetinjskoj?', secenek: [{ sr: 'Iako sam umoran, rado dolazim!', yanit: 'Bravo, biće nam super!' }, { sr: 'Rado bih došla, ali malo kasnim.', yanit: 'Nema problema, sačekaćemo te.' }] },
    { kisi: 'Sedećemo unutra jer duva hladan vetar.', secenek: [{ sr: 'Super, pošto je hladno, unutra je bolje.', yanit: 'Rezervisao sam sto pored prozora.' }, { sr: 'Važi, vidimo se tačno u osam.', yanit: 'Čujemo se kad stigneš!' }] },
    { kisi: 'Stigao si! Kako je prošao dan?', secenek: [{ sr: 'Dugo sam radio, ali mi je drago što sam te video.', yanit: 'I meni! Hajde da naručimo nešto.' }, { sr: 'Dobro, sada se konačno odmaram.', yanit: 'Uživaj, večeras je opušteno.' }] },
  ],
};
dersler.forEach((d, idx) => { if (DIYALOGLAR[idx]) d.diyalog = DIYALOGLAR[idx]; });

if (typeof module !== 'undefined') module.exports = { ekKart, dersler, kartlar, dogru, gun, sira, oran };
