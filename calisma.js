'use strict';

/* Çalışma yardımcıları (cihaz-yerel giriş modu):
   1. Kelime taşları (Word Bank) + akıllı Sırpça dil bilgisi çeldiricileri + FSRS Akıllı Mezuniyet
   2. İsimlerde hızlı [moj]/[moja]/[moje] cinsiyet tuşları ve hata tespiti
   3. Kademeli ipucu (1. harf/kelime → yarısı)
   4. Bağlam örnekleri (baglam.json + korpus taraması)
   5. Tarayıcı Web Speech API (sr-RS) ile sesle yazma desteği kontrolü */
globalThis.calismaYardim = (() => {
  const ORTAK = globalThis.ortak || (typeof require === 'function' ? require('./ortak.js') : null);
  const GIRIS_MODU_ANAHTAR = 'sirpca-giris-modu';
  const GECERLI_MODLAR = new Set(['klavye', 'kademeli', 'tas', 'mezuniyet']);

  const CELDIRICI_GRUPLAR = [
    ['sam', 'si', 'je', 'smo', 'ste', 'su', 'nisam', 'nisi', 'nije', 'nismo', 'niste', 'nisu'],
    ['ću', 'ćeš', 'će', 'ćemo', 'ćete', 'hoću', 'hoćeš', 'hoće', 'neću', 'nećeš', 'neće'],
    ['bih', 'bi', 'bismo', 'biste'],
    ['se', 'me', 'te', 'ga', 'mu', 'joj', 'nas', 'vas', 'ih', 'im', 'nam', 'vam', 'mi', 'ti'],
    ['moj', 'moja', 'moje', 'mog', 'mom', 'moju', 'moji'],
    ['tvoj', 'tvoja', 'tvoje', 'tvog', 'tvom', 'tvoju', 'tvoji'],
    ['njegov', 'njegova', 'njegovo', 'njen', 'njena', 'njeno'],
    ['naš', 'naša', 'naše', 'vaš', 'vaša', 'vaše', 'njihov', 'njihova', 'njihovo'],
    ['ovaj', 'ova', 'ovo', 'taj', 'ta', 'to', 'onaj', 'ona', 'ono'],
    ['koji', 'koja', 'koje', 'kojeg', 'kojem', 'koju'],
    ['mogu', 'možeš', 'može', 'možemo', 'možete', 'moram', 'moraš', 'mora', 'moramo', 'treba', 'želim', 'želiš', 'želi', 'smem', 'smeš', 'sme'],
    ['u', 'na', 'iz', 'od', 'do', 'sa', 's', 'kod', 'za', 'o', 'po', 'prema', 'kroz', 'bez', 'pored', 'ispred', 'iza', 'između', 'pre', 'posle', 'zbog', 'uprkos'],
    ['jer', 'zato', 'što', 'ako', 'kada', 'kad', 'dok', 'iako', 'mada', 'da', 'ali', 'nego', 'pa', 'ili', 'i', 'li'],
    ['ne', 'ni', 'ništa', 'niko', 'nikada', 'uvek', 'često', 'ponekad', 'danas', 'sutra', 'juče', 'ovde', 'tamo', 'veoma', 'vrlo', 'mnogo', 'malo', 'već', 'još'],
    ['dobar', 'dobra', 'dobro', 'bolji', 'loš', 'loša', 'loše', 'veliki', 'velika', 'veliko', 'mali', 'mala', 'malo'],
  ];

  const CELDIRICI_HARITA = new Map();
  for (const grup of CELDIRICI_GRUPLAR) {
    for (const k of grup) {
      if (!CELDIRICI_HARITA.has(k)) CELDIRICI_HARITA.set(k, []);
      for (const diger of grup) {
        if (diger !== k && !CELDIRICI_HARITA.get(k).includes(diger)) {
          CELDIRICI_HARITA.get(k).push(diger);
        }
      }
    }
  }

  /* Biçim aileleri: taş seçenekleri sorunun ölçtüğü kuraldan (cinsiyet, hâl, kişi, zaman, edat) gelsin diye.
     Satır başı işareti türü belirler:
       f/m/n kökler    dişil / eril (cansız, -om) / nötr isim; hâl biçimleri türetilir
       s eril:kök      sıfat (topao:topl → topao topla toplo topli toplu); "s crven" düzenli sıfat
       v ek kökler     şimdiki zaman kişileri (ek: a, i, e)
       r kökler        geçmiş ortacı (radi → radio radila radili raditi); yalnız boşlukta
       = a b c         karşılıklı aile; "/" sonrası (çoğul, belirsiz hâl) yalnız boşlukta seçenek olur
       ~ a b c         karşılıklı aile, yalnız boşlukta
       > x: a b c      yalnız boşlukta, x için bu seçenekler (öteki ailelerin yerine geçer) */
  const BICIM_AILELERI = `
f srbij italij sestr kuhinj polic kuć vod kaf sup kartic gotovin jakn košulj suknj stanic raskrsnic glav alergij kap salat kiš kancelarij porodic antalij plaž fotografij visin hran rezervacij porudžbin zamen garancij generacij manjin istin kultur firm klas škol sred subot nedelj ulic čorb majic cen žen kolegic večer prezentacij profesij
m beograd stan park hleb limun kaput autobus voz avion bicikl brod aerodrom balkon krevet prozor sport ispit mrak internet frižider račun kvalitet savet signal semafor peron istanbul festival kurs master fakultet grad restoran telefon budžet džemper pomfrit
n mlek kupatil iskustv jezer pism jel društv mest
s crven bel mlad star lep hladan:hladn topao:topl mokar:mokr suv bolestan:bolesn umoran:umorn ukusan:ukusn zanimljiv dosadan:dosadn srećan:srećn tužan:tužn oblačan:oblačn slan zauzet otvoren slomljen pokvaren prljav oštećen napisan potpisan predstavljen uplaćen plaćen zakazan urađen neophodan:neophodn važan:važn velik pogrešan:pogrešn odvojen uzbuđen nervozan:nervozn
v i rad govor uč vol nos plat preskoč pomer završ polaz dolaz sprem vid trč popun promen
v a im nem pit čit sluš gled prob pad duv sij spav uzim plać razgovar odmar pokuš prič igr pliv crt ustaj oseć mor završav pročit
v e pij jed id dođ stign otkaž potpiš pleš per
r radi putova igra svira vodi ima pripremi osta poseti vide bi odmara gleda pada napisa odobri pročita smanji dobi zazvoni čita položi nauči kupi uči završi uradi prihvati moli
= turska tursku turskoj turskom / turske
= nemačka nemačku nemačkoj nemačkom / nemačke
= engleska englesku engleskoj engleskom / engleske
= srpski srpska srpsku srpskom / srpske
= knjiga knjigu knjizi knjigom / knjige
= muzika muziku muzici muzikom / muzike
= apoteka apoteku apoteci apotekom / apoteke
= jabuka jabuku jabuci jabukom / jabuke
= košarka košarku košarci košarkom / košarke
= usluga uslugu usluzi uslugom / usluge
= buka buku buci bukom / buke
= joga jogu jogom / joge
= devojka devojku devojci devojkom / devojke devojaka
= soba sobu sobi sobom / sobe
= hladnoća hladnoću hladnoći hladnoćom / hladnoće
= brat brata bratu bratom / brate braća
= gospodin gospodina gospodinu gospodinom / gospodine
= gospođa gospođu gospođi gospođom / gospođo
= doktor doktora doktoru doktorom / doktore
= profesor profesora profesoru profesorom / profesore
= prijatelj prijatelja prijatelju prijateljem / prijatelji
= prijateljica prijateljicu prijateljici prijateljicom / prijateljice
= drug druga drugu drugom / druže
= čovek čoveka čoveku čovekom / čoveče
= marija mariju mariji marijom / marijo
= milica milicu milici milicom / milice
= ljudi ljude ljudima / čovek
= dete deteta detetu detetom / deca
= tehničar tehničara tehničaru tehničarom / tehničari
= pas psa psu psom / psi
= sto stola stolu stolom / stolovi
= taksi taksija taksiju taksijem
= posao posla poslu poslom
= ručak ručka ručku ručkom
= novac novca novcu novcem
= šećer šećera šećeru šećerom
= ključ ključa ključu ključem
= pasoš pasoša pasošu pasošem
= sastanak sastanka sastanku sastankom / sastanci
= sendvič sendviča sendviču sendvičem / sendviče sendviči
= paradajz paradajza paradajzu paradajzom / paradajze paradajzi
= dinar dinaru dinarom / dinara dinari dinare
= evro evru evrom / evra evri
= dolar dolaru dolarom / dolara dolari
= hiljada hiljadu hiljadi / hiljade
= milion milionu milionom / miliona milioni
= posto postotak postotka
= minut minutu minutom / minuta minuti
= sat satu satom / sata sati
= dan danu danom / dana dani
= mesec mesecu mesecom / meseca meseci
= godina godinu godini godinom / godine
= noć noću / noći noćima
= so solju / soli
= stvar stvarju / stvari stvarima
= reč rečju / reči rečima
= vreme vremena vremenu vremenom
= problem problema problemu problemom / problemi
= stepen stepenu stepenom / stepena stepeni
= maj maja maju majem
= avgust avgusta avgustu avgustom
= decembar decembra decembru decembrom
= pantalone pantalona pantalonama
= cipela cipelu cipelom / cipele cipelama
= kola kolima kolo
= oko oči očima
= uho uši ušima
= grlo grla grlu grlom
= leđa leđima
= plivanje plivanja plivanju plivanjem
= programiranje programiranja programiranju programiranjem
= čekanje čekanja čekanju čekanjem
= osoblje osoblja osoblju osobljem
= poštovanje poštovanja poštovanju poštovanjem
= mišljenje mišljenja mišljenju mišljenjem
= istraživanje istraživanja istraživanju istraživanjem
= zdravlje zdravlja zdravlju zdravljem
= osiguranje osiguranja osiguranju osiguranjem
= stanovništvo stanovništva stanovništvu stanovništvom
= novine novina novinama
= podatak podatka podatku / podaci podacima
= trošak troška trošku / troškovi troškova troškovima
= faktor faktora faktoru / faktori faktore
= rata ratu rati / rate ratama
= orah oraha / orasi orahe
= balkon balkona balkonu balkonom
= ćevap ćevapu / ćevapi ćevapa ćevape
= osnovni osnovna osnovno osnovnu osnovnoj osnovnom
= svež sveža sveže svežu
= riba ribu ribi ribom / ribe
= slučaj slučaja slučaju slučajem
= ana anu ani anom / ane
= more mora moru morem
= meso mesa mesu mesom
= pomoć pomoći pomoću
= moj moja moje moju mog mom mojoj
= tvoj tvoja tvoje tvoju tvog tvom tvojoj
= naš naša naše našu našeg našem našoj
= vaš vaša vaše vašu vašeg vašem vašoj
= njegov njegova njegovo njegovu njegovog
= njen njena njeno njenu njenog
= svoj svoja svoje svoju svog svom svojoj svojim
= ovaj ova ovo ovu ovog ovom
= koji koja koje koju kojem kojoj kojom kojim kojeg
= prvi prva prvo prvu
= drugi druga drugo drugu
= treći treća treće treću
= jedan jedna jedno jednu jednom
= dva dve dvoje
= tri troje treći
= mali mala malo malu
= mlada mladu mladi mladih mladima
= srednja srednju srednjoj srednjom
= morska morsku morskoj morskom
= sopstvena sopstvenu sopstvenoj sopstvenom
= novi nova novo novom novog
= riblja riblju ribljoj
= sam si je smo ste su
= nisam nisi nije nismo niste nisu
= ću ćeš će ćemo ćete
= neću nećeš neće nećemo nećete
= bih bi bismo biste
= hoću hoćeš hoće hoćemo hoćete
= mogu možeš može možemo možete
= idem ideš ide idemo idete idu
= jedem jedeš jede jedemo jedete jedu
= pijem piješ pije pijemo pijete piju
= pišem pišeš piše pišemo pišete pišu
= zovem zoveš zove zovemo zovete zovu
= vraćam vraćaš vraća vraćamo vraćate vraćaju
= putujem putuješ putuje putujemo putujete putuju
= razumem razumeš razume razumemo razumete razumeju
= štedim štediš štedi štedimo štede
= smatra smatram smatraš smatramo smatraju
= tvrdi tvrdim tvrdiš tvrde
= misli mislim misliš misle
= veruje verujem veruješ veruju
= raste rastem rastu
= umire umirem umiru
= košta koštam koštaju
= boli bolim bole
= znači značim značiš znače
= nedostaje nedostajem nedostaju
= sviđa sviđam sviđaju
~ išao išla išli ići
~ došao došla došli doći
~ mogao mogla mogli moći
~ jeo jela jeli jesti
~ sekao sekla sekli seći
~ uštedeo uštedela uštedeli uštedeti
~ navikao navikla navikli naviknuti
~ prijavio prijavila prijavili prijaviti
~ javio javila javili javiti
~ doneo donela doneli doneti
~ uspeo uspela uspeli uspeti
~ razmislio razmislila razmislili razmisliti
~ reciklirao reciklirala reciklirali reciklirati
~ ostao ostala ostali ostati
~ programer programera programeru programerom
~ doktorka doktorku doktorke doktorki
~ novinar novinara novinaru novinarom
~ novinarka novinarku novinarke novinarki
~ nego kao ali da
~ zato jer ako ali
> na: u iz od
> u: na iz sa
> od: iz do za
> do: od iz za
> sa: bez od u
> bez: sa od za
> i: ili a do
> ne: nije nisam nema
> li: je da se
> se: me te si
> me: mi ja moj
> mi: me ja moj
> te: ti moj tvoj
> ti: te tvoj on
> vas: vi vam nam
> vam: vas vi nas
> joj: je nju ona
> mu: ga on njega
> ga: mu on njemu
> tebe: ti tebi te
> njega: on njemu ga
> mene: ja meni me
> meni: ja mene me
> nju: ona njoj je
> njima: oni njih ih
> nas: mi nama nam
> da: što ako jer
> šta: čega čemu ko
> gde: ko šta kuda
> kada: gde ko šta
> koliko: kako kada koji
> odakle: gde kuda kako
> ko: koga kome kim
> kim: ko koga kome
> čemu: šta čega čim
> što: šta koji koje
> to: taj ta tim
> tim: to ta taj
> polako: polagan polagana polaganu
> jednom: jedan jedna jednu
> oboje: oba obe obema
> troje: tri treći treća
> dvoje: dva dve drugi
> četvoro: četvrti četvrta četvrtog
> petoro: peti peta petog
> pet: peti peta petog
> šezdeset: šezdeseti šesti šestog
> četiri: četvoro četvrti četvrta
> deset: deseti deseta desetog
> puta: put putu putem
> nekoliko: neki neke nekog
> kafa: kafu kafi kafom
> rečima: reč rečju rečnik
> peške: pešak pešaka pešaci
> leti: leto letu letom
> zimi: zima zimu zimom
> proleće: proleća prolećem prolećni
> jesen: jesenji jesenja jesenju
> toplije: topliji toplija toplo
> hladnije: hladniji hladnija hladno
> bolje: bolji bolja dobro
> gore: gori gora loše
> dobro: dobar dobra dobri
> levo: levi levu levog
> desno: desni desnu desnog
> daleko: daleki dalekog dalekom
> blizu: bliži bliska blizak
> treba: trebaju trebaš trebao
> trebaju: treba trebaš trebam
> trebalo: trebao trebala trebali
> smelo: smeo smela smeli
> pada: padaju padam padaš
> idite: idi ide idemo
> skrenite: skreni skreće skrenemo
> skreni: skrenite skreće skrenem
> pređite: pređi prelazi pređemo
> pijte: pij pije pijemo
> odmorite: odmori odmaraš odmorim
> sačekajte: sačekaj sačeka sačekam
> odmaraj: odmarajte odmara odmaram
> probaj: probajte proba probam
> razmisli: razmislite razmislim razmisle
> nemoj: nemojte nemam nema
> piše: pišem pišu pisati
> pišem: napišem pisati pisao
> čitam: pročitam čitati čitao
> završavam: završim završiti završavao
> završiti: završavati završavam završim
> napisao: pisao napisali napisati
> napisala: pisala napisali napisati
> pročitao: čitao pročitali pročitati
> čitao: pročitao čitali čitati
> polažem: položim polagati položio
> položio: položila položili položiti
> štedim: štedeti štedeo uštedeti
> dolazim: dolazi dolaze dolaziti
> dolaze: dolazi dolazim dolaziti
> dođem: dođe dođeš doći
> stignem: stižem stići stigao
> stignemo: stignem stigne stići
> polazi: polaze pođe polazim
> probam: proba probaš probati
> platim: plati platiš platiti
> popunim: popuni popuniš popuniti
> otkažem: otkaže otkazati otkažeš
> potpišem: potpiše potpisati potpišeš
> pripremim: pripremi pripremiti pripreme
> promene: promenim promeni promeniti
> ostavite: ostavim ostavi ostaviti
> pomerimo: pomerim pomeri pomeriti
> otvorimo: otvorim otvori otvoriti
> odeš: odem ode otići
> pročitaš: pročitam pročita pročitati
> pokušaš: pokušam pokuša pokušati
> pričaš: pričam priča pričati
> uvede: uvedu uvedem uvesti
> preskočiti: preskoči preskočim preskočio
> uraditi: uradi uradim uradio
> čitaju: čita čitam čitamo
> idu: ide idem idemo
> perem: pere peru peremo
> plešu: pleše plešem plešemo
> gledala: gledao gledali gledati
> padala: padao padalo padati
> naučilo: naučio naučila naučiti
> bude: budem budu budeš
> budem: bude budeš budu
> budeš: bude budem budu
> bilo: bio bila bili
> uzeti: uzeo uzmem uzme
> doneti: doneo donesem donese
> doći: došao dođem dođe
> jesti: jeo jedem jede
> piti: pio pijem pije
> platiti: platio platim plati
> ići: išao idem ide
> uzeću: uzećeš uzeće uzmem
> poslaću: poslaćeš poslaće pošaljem
> javiću: javićeš javiće javim
> zapisaću: zapisaćeš zapisaće zapišem
> stanem: stane stati stao
> radim: radi raditi radio
> slažem: slaže slažu slagati
> učiniti: učinim učini učinio
> ovde: ovaj ova ovog
> niko: neko nikoga ništa
> nikoga: niko nikome ništa
> neko: niko nekoga nešto
> svako: svakog svakome ništa
> ništa: nešto niko ničega
> nešto: ništa neko nečega
> ničega: ništa ničemu nešto
> nigde: negde svuda niko
> sve: svi sva svaka
> više: visoko mnogo veći
> manje: mali malo manji
> dok: jer ali zato
> pošto: jer ali zato
> iako: jer pošto zato
> mada: jer pošto zato
> jer: nego da ili zato
> ipak: zato jer iako
> tek: uvek nikad sutra
> već: nikad još uvek
> upravo: uvek nikad sutra
> nedavno: nikad sutra uskoro
> prvo: onda prvi prva
> onda: prvo dok pošto
> možda: nikad juče nedavno
> verovatno: nikad juče verovatan
> zbog: uprkos zahvaljujući bez
> zahvaljujući: zbog uprkos bez
> usled: uprkos zahvaljujući bez
> toga: to tome taj
> prema: zbog bez iz
> tiče: tiču tičem ticati
> toliko: tolika toliki kolika
> kao: nego od da
> obzir: obzira obziru obzirom
> obzira: obzir obziru obzirom
> moguće: mogući moguća mogućoj
> nemoguće: nemogući nemoguća nemogućoj
> štaviše: ipak iako umesto
> svemu: sve svega svi
> najednom: ipak uvek nikad
> neće: neću nećemo hoće
> duva: duvaju duvam duvati
> lekarka: lekarku lekarke lekarki
> izvinite: izvini izvinim izvinjava
> uradi: urade uradim uraditi
> živim: živi žive živiš
> hteo: hteli hteti hoću
> htela: hteli hteti hoću
> raduje: radujem raduju radovati
> radi: rade radim raditi
> priču: priča priče pričom
> skratim: skrati skratiti skratio
> svim: svi sve svih
> nekog: neki neko nekome
> razgovaramo: porazgovaramo razgovarati razgovarali
> imaš: imam imaju imati
> druga: drugi drugo drugu
> vama: vas vam vi
> tobom: tebe tebi ti
> sad: sadu sadom
> sadu: sad sadom
> zdravstvenog: zdravstveno zdravstvenom zdravstveni
> hitnom: hitan hitna hitnog
> sestro: sestra sestru sestri
> svojom: svoja svoju svojoj
> uzbuđene: uzbuđeni uzbuđena uzbuđen
> poslati: poslat poslata poslate
> vremena: vreme vremenu vremenom
> vodila: vodio vodili voditi
`;
  const { ACIK: BICIM_ACIK, BOSLUK: BICIM_BOSLUK, OZEL: BICIM_OZEL, SIFAT: BICIM_SIFAT, UCLU: BICIM_UCLU } = (() => {
    const ACIK = new Map(), BOSLUK = new Map(), OZEL = new Map(), SIFAT = new Map(), UCLU = new Map();
    const ekle = (harita, liste, adaylar = liste) => {
      for (const k of liste) {
        const v = harita.get(k) || harita.set(k, []).get(k);
        for (const a of adaylar) if (a !== k && !v.includes(a)) v.push(a);
      }
    };
    // İlk üç biçimi eril/dişil/nötr olan aileler: cinsiyet sorusunda üçü birlikte görünür.
    const UCLU_BASLARI = new Set(['moj', 'tvoj', 'naš', 'vaš', 'njegov', 'njen', 'svoj', 'ovaj', 'koji', 'prvi', 'drugi', 'treći', 'jedan', 'mali', 'novi', 'svež', 'osnovni']);
    const EKLER = { f: ['a', 'u', 'i', 'om'], m: ['', 'a', 'u', 'om'], n: ['o', 'a', 'u', 'om'] };
    const KISILER = {
      a: ['am', 'aš', 'a', 'amo', 'ate', 'aju'],
      i: ['im', 'iš', 'i', 'imo', 'ite', 'e'],
      e: ['em', 'eš', 'e', 'emo', 'ete', 'u'],
    };
    for (const satir of BICIM_AILELERI.split('\n')) {
      const [tur, ...parca] = satir.trim().split(/\s+/);
      if (!tur) continue;
      if (EKLER[tur]) {
        for (const kok of parca) {
          const tekil = EKLER[tur].map(e => kok + e);
          ekle(ACIK, tekil);
          if (tur === 'f') { ekle(BOSLUK, [...tekil, `${kok}e`]); ekle(ACIK, [`${kok}e`], tekil); } else ekle(BOSLUK, tekil);
        }
      } else if (tur === 's') {
        for (const p of parca) {
          const [eril, kok = eril] = p.split(':');
          ekle(SIFAT, [eril, `${kok}a`, `${kok}o`, `${kok}u`]);
          ekle(UCLU, [eril, `${kok}a`, `${kok}o`]);
          ekle(BOSLUK, [eril, `${kok}a`, `${kok}o`, `${kok}i`, `${kok}u`]);
        }
      } else if (tur === 'v') {
        const [ek, ...kokler] = parca;
        for (const kok of kokler) { const l = KISILER[ek].map(e => kok + e); ekle(ACIK, l); ekle(BOSLUK, l); }
      } else if (tur === 'r') {
        for (const k of parca) ekle(BOSLUK, [`${k}o`, `${k}la`, `${k}li`, `${k}ti`]);
      } else if (tur === '>') {
        OZEL.set(parca[0].slice(0, -1), parca.slice(1));
      } else {
        const i = parca.indexOf('/');
        const acik = i < 0 ? parca : parca.slice(0, i);
        const hepsi = parca.filter(x => x !== '/');
        if (tur === '=') ekle(ACIK, hepsi, acik);
        if (UCLU_BASLARI.has(parca[0])) ekle(UCLU, parca.slice(0, 3));
        ekle(BOSLUK, hepsi);
      }
    }
    return { ACIK, BOSLUK, OZEL, SIFAT, UCLU };
  })();
  const KISI_YARDIMCI = new Set(['sam', 'si', 'smo', 'ste', 'nisam', 'nisi', 'nismo', 'niste', 'bih', 'bismo', 'biste', 'budem', 'budeš', 'ću', 'ćeš', 'neću', 'nećeš', 'osećam', 'osećaš']);

  // Kelimenin aynı kuraldan öteki biçimleri. Cümle kurmada (boşluk dışı) yalnız Türkçesinden ayırt edilebilenler verilir:
  // geçmiş ortacı ve „umoran sam" gibi konuşanın cinsiyetine bağlı sıfatlar seçenek olmaz.
  function bicimAilesi(kelime, { bosluk = false, cumle = [] } = {}) {
    const k = String(kelime || '').toLowerCase();
    // „Jedem jabuku" yerine „Jedem jabuke", „U proleće" yerine „Na proleće" de doğrudur: bunlar yanlış seçenek olamaz.
    const cogul = k.endsWith('u') ? `${k.slice(0, -1)}e` : '';
    const mevsim = cumle.some(t => ['proleće', 'jesen'].includes(String(t).toLowerCase()));
    const uygun = a => a !== cogul && !(mevsim && a === 'na');
    if (bosluk) return (BICIM_OZEL.get(k) || BICIM_BOSLUK.get(k) || []).filter(uygun);
    const sifat = cumle.some(t => KISI_YARDIMCI.has(String(t).toLowerCase())) ? [] : (BICIM_SIFAT.get(k) || []);
    return [...new Set([...(BICIM_ACIK.get(k) || []), ...sifat])].filter(uygun);
  }
  function sifatMi(kelime) {
    return BICIM_SIFAT.has(String(kelime || '').toLowerCase());
  }

  let ornekDizini = new Map();
  let baglamHaritasi = new Map();

  function baglamYukle(veri) {
    const harita = new Map();
    const kaynak = veri?.kartlar && typeof veri.kartlar === 'object' ? veri.kartlar : veri;
    if (kaynak && typeof kaynak === 'object') {
      for (const [id, v] of Object.entries(kaynak)) {
        if (!v || typeof v !== 'object' || typeof v.c !== 'string' || !v.c.trim()) continue;
        harita.set(id, {
          cumle: v.c.trim(),
          anlam: typeof v.tr === 'string' ? v.tr.trim() : '',
          esdizim: typeof v.es === 'string' ? v.es.trim() : '',
        });
      }
    }
    baglamHaritasi = harita;
    return harita.size;
  }

  async function baglamHazirla() {
    if (typeof fetch !== 'function') return 0;
    try {
      const r = await fetch('./baglam.json', { cache: 'no-store' });
      if (!r?.ok) return 0;
      const veri = await r.json();
      return baglamYukle(veri);
    } catch {
      return 0;
    }
  }

  function fnvYerel(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function girisModuOku() {
    try {
      const d = globalThis.localStorage?.getItem(GIRIS_MODU_ANAHTAR);
      return GECERLI_MODLAR.has(d) ? d : 'mezuniyet';
    } catch {
      return 'mezuniyet';
    }
  }

  function girisModuYaz(deger) {
    const temiz = GECERLI_MODLAR.has(deger) ? deger : 'mezuniyet';
    try { globalThis.localStorage?.setItem(GIRIS_MODU_ANAHTAR, temiz); } catch {}
    return temiz;
  }

  function metinTemizle(ham) {
    let s = String(ham || '').trim();
    if (!s) return '';
    if (typeof globalThis.varyantlar === 'function' && (s.includes(' / ') || /\([^()]+\)/.test(s) || /…|\.\.\./.test(s))) {
      const liste = globalThis.varyantlar(s);
      const temiz = liste.find(x => !x.includes(' / ') && !/[()…]|\.\.\./.test(x) && x.trim());
      if (temiz) s = temiz;
    }
    return s
      .replace(/\s*(?:…|\.\.\.)\s*/g, ' ')
      .replace(/[()]/g, '')
      .replace(/([\p{L}'-]+)(?:\/[\p{L}'-]+)+/gu, '$1')
      .replace(/\s+\/\s+[^.!?]+([.!?])?$/u, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenlaraBol(metin) {
    return String(metin || '')
      .trim()
      .split(/\s+/)
      .map(t => t.replace(/^[.,!?;:„“”«»"()…[\]—–]+|[.,!?;:„“”«»"()…[\]—–]+$/g, '').replace(/^-+$/, ''))
      .filter(Boolean);
  }

  function kanonikCevap(oge) {
    if (!oge) return '';
    if (oge.tip === 'bosluk') return metinTemizle(oge.dolgular?.[0] || '');
    return metinTemizle(oge.cevaplar?.[0] || oge.cevap || '');
  }

  function tasUygunMu(kart, oge, secenek = {}) {
    if (!kart || !oge) return false;
    if (secenek?.tasZorunluKapali === true) return false;
    if (kart.tur === 'tanima' || oge.tip === 'tanima') return false;
    if (kart.tur === 'dikte' || oge.tip === 'dikte') return false;
    return tokenlaraBol(kanonikCevap(oge)).length > 0;
  }

  function zorlukKademesi(kart, durumHaritasi) {
    const st = durumHaritasi?.get?.(kart?.id);
    const S = Number.isFinite(st?.S) ? st.S : 0;
    const tekrar = st?.tekrar || 0;
    if (!st || tekrar === 0 || S < 2) {
      return { kademe: 'temel', S, tekrar, etiket: 'Temel · Taşlar', sonrakiGun: 2 };
    }
    if (S < 6) {
      return { kademe: 'orta', S, tekrar, etiket: `Gelişiyor (S: ${Math.round(S)}g) · Klavye + taş isteğe bağlı`, sonrakiGun: 6 };
    }
    return { kademe: 'olgun', S, tekrar, etiket: `Mezun (S: ${Math.round(S)}g) · Sıfırdan üretim`, sonrakiGun: null };
  }

  function karttaTasAcikMi(kart, oge, durumHaritasi, secenek = {}) {
    if (!tasUygunMu(kart, oge, secenek)) return false;
    const mod = girisModuOku();
    if (mod === 'tas') return true;
    if (mod === 'mezuniyet') return zorlukKademesi(kart, durumHaritasi).kademe === 'temel';
    if (mod === 'kademeli') return (durumHaritasi?.get?.(kart.id)?.tekrar || 0) < 2;
    return false;
  }

  function yasakliKumeKur(oge, tokenlar) {
    const yasak = new Set(tokenlar.map(t => t.toLowerCase()));
    const ekle = metin => {
      for (const tok of tokenlaraBol(metinTemizle(metin))) yasak.add(tok.toLowerCase());
    };
    if (oge?.tip === 'bosluk') {
      for (const b of oge.bosluklar || []) for (const alt of b) ekle(alt);
      for (const d of oge.dolgular || []) ekle(d);
    } else {
      for (const c of oge?.cevaplar || []) ekle(c);
    }
    return yasak;
  }

  function basHarfUydur(kelime, ornek) {
    if (!kelime || !ornek) return kelime;
    const ilkBuyuk = /^[A-ZČĆŠŽĐ]/.test(ornek);
    if (ilkBuyuk) return kelime[0].toUpperCase() + kelime.slice(1);
    return kelime;
  }

  const CIPLAK_ISLEV = new Set(['se', 'je', 'sam', 'si', 'u', 'na', 'i', 'da', 'ne']);
  const YEDEK_ISIMLER = ['vreme', 'kuća', 'dan', 'grad', 'posao', 'voda', 'knjiga', 'jezik'];
  const YEDEK_KELIMELER = ['ne', 'veoma', 'uvek', 'danas', 'takođe', 'još', 'već', 'samo'];

  function isimCinsiyeti(ogeOrNot) {
    if (typeof ogeOrNot === 'string') {
      const n = ogeOrNot;
      if (/\b(?:eril|m\.)\b/i.test(n) || /eril\s*\(m\.\)/i.test(n)) return { cins: 'm', zamir: 'moj' };
      if (/\b(?:dişil|ž\.)\b/i.test(n) || /dişil\s*\(ž\.\)/i.test(n)) return { cins: 'ž', zamir: 'moja' };
      if (/\b(?:nötr|s\.)\b/i.test(n) || /nötr\s*\(s\.\)/i.test(n)) return { cins: 's', zamir: 'moje' };
      return null;
    }
    const notMetni = ogeOrNot?.not || '';
    if (notMetni) {
      const notSonuc = isimCinsiyeti(notMetni);
      if (notSonuc) return { ...notSonuc, isim: ogeOrNot?.cevaplar?.[0] || ogeOrNot?.cevap || '' };
    }
    const liste = ogeOrNot?.cevaplar || (ogeOrNot?.cevap ? [ogeOrNot.cevap] : []);
    for (const c of liste) {
      const m = String(c).trim().match(/^(moj|moja|moje)\s+([^\s]+(?:\s*\(.*\))?)$/i);
      if (m) {
        const zamir = m[1].toLowerCase();
        const cins = zamir === 'moj' ? 'm' : (zamir === 'moja' ? 'ž' : 's');
        return { cins, zamir, isim: m[2].trim() };
      }
    }
    return null;
  }

  function cinsiyetEkleMetin(mevcut, zamir) {
    const s = String(mevcut || '').trimStart();
    if (!s) return `${zamir} `;
    if (/^(?:moj|moja|moje)(?:\s+|$)/i.test(s)) {
      const kalan = s.replace(/^(?:moj|moja|moje)\s*/i, '');
      return kalan ? `${zamir} ${kalan}` : `${zamir} `;
    }
    return `${zamir} ${s}`;
  }

  function cinsiyetHatasiMi(girdi, hedef, karsilastirFn) {
    if (typeof karsilastirFn !== 'function') return null;
    const hm = String(hedef || '').trim().match(/^(moj|moja|moje)\s+(.+)$/i);
    if (!hm) return null;
    const zH = hm[1].toLowerCase(), isimH = hm[2].trim();
    const gTrim = String(girdi || '').trim();
    if (!gTrim) return null;
    const gm = gTrim.match(/^(moj|moja|moje)\s+(.+)$/i);
    const kabul = k => k === 'dogru' || k === 'harf' || k === 'isaret' || k === 'yazim';
    if (gm) {
      const zG = gm[1].toLowerCase(), isimG = gm[2].trim();
      if (zG !== zH && kabul(karsilastirFn(isimG, isimH))) {
        return { tur: 'yanlis_cinsiyet', beklenen: zH, yazilan: zG };
      }
      return null;
    }
    if (kabul(karsilastirFn(gTrim, isimH))) {
      return { tur: 'eksik_cinsiyet', beklenen: zH, yazilan: '' };
    }
    return null;
  }

  function taslariUret(kart, oge, tohum = 0, secenek = {}) {
    const zor = Boolean(secenek?.zor);
    const hedef = kanonikCevap(oge);
    const tokenlar = tokenlaraBol(hedef);
    const mod = tokenlar.length === 1 ? 'tek' : 'cumle';
    const yasak = yasakliKumeKur(oge, tokenlar);
    const tabanCeldirici = mod === 'tek' || oge?.tip === 'bosluk' ? 3 : Math.min(3, Math.max(2, Math.floor(tokenlar.length / 3) + 1));
    const hedefCeldirici = zor ? tabanCeldirici + 2 : tabanCeldirici;

    const celdiriciler = [];
    const eklenen = new Set();
    const dene = (aday, ornek, sinir = hedefCeldirici) => {
      if (celdiriciler.length >= sinir) return false;
      const temiz = tokenlaraBol(aday)[0];
      if (!temiz) return false;
      const kucuk = temiz.toLowerCase();
      if (yasak.has(kucuk) || eklenen.has(kucuk)) return false;
      eklenen.add(kucuk);
      celdiriciler.push(ornek ? basHarfUydur(temiz, ornek) : temiz);
      return true;
    };

    // Düzeltme sorusunda cümledeki hatalı biçim (vodu, stol, kuhinja) önce çeldirici olur;
    // yoksa cevap "cümlede görünmeyen tek taşı seç" oyununa döner ve kural ölçülmez.
    if (kart?.tur === 'kural' && oge?.tip !== 'bosluk' && kuralOgeTuru(oge) === 'duzelt') {
      const soruGovde = String(oge.soru || '').replace(/^✗\s*/, '').replace(/\([^()]*\)/g, ' ');
      const hatalilar = tokenlaraBol(soruGovde).filter(t => !TURKCE_HARF.test(t) && !yasak.has(t.toLowerCase()));
      const hataSinir = hedefCeldirici + Math.min(2, hatalilar.length);
      for (const t of hatalilar) dene(t, null, hataSinir);
    }

    if (kart?.tur === 'kelime' && mod === 'tek') {
      const ilkBuyuk = /^[A-ZČĆŠŽĐ]/.test(tokenlar[0] || '');
      const ayniDurumTekil = [];
      const digerKelimeToken = [];
      for (const k of kart?.unite?.kartlar || []) {
        if (k === kart || k.tur !== 'kelime') continue;
        for (const x of k.ogeler || []) {
          const toks = tokenlaraBol(metinTemizle(x.cevaplar?.[0] || x.cevap || ''));
          if (toks.length === 1 && !CIPLAK_ISLEV.has(toks[0].toLowerCase()) && /^[A-ZČĆŠŽĐ]/.test(toks[0]) === ilkBuyuk) {
            ayniDurumTekil.push(toks[0]);
          } else {
            for (const w of toks) {
              if (!CIPLAK_ISLEV.has(w.toLowerCase())) digerKelimeToken.push(w);
            }
          }
        }
      }
      const sirala = arr => arr.slice().sort((a, b) => fnvYerel(`${tohum}:kel1:${a}`) - fnvYerel(`${tohum}:kel1:${b}`));
      for (const w of sirala(ayniDurumTekil)) dene(w, null);
      for (const w of sirala(digerKelimeToken)) dene(w, null);

      const grup = CELDIRICI_HARITA.get(tokenlar[0].toLowerCase());
      if (grup) {
        const sirali = grup.slice().sort((a, b) => fnvYerel(`${tohum}:g1:${a}`) - fnvYerel(`${tohum}:g1:${b}`));
        for (const aday of sirali) dene(aday, tokenlar[0]);
      }
      for (const w of YEDEK_ISIMLER) dene(w, null);
      for (const w of YEDEK_KELIMELER) dene(w, null);
    } else if (kart?.tur === 'kelime') {
      const grupSinir = celdiriciler.length + (zor ? 2 : 1);
      for (const tok of tokenlar) {
        if (celdiriciler.length >= grupSinir) break;
        const grup = CELDIRICI_HARITA.get(tok.toLowerCase());
        if (!grup) continue;
        const sirali = grup.slice().sort((a, b) => fnvYerel(`${tohum}:${tok}:${a}`) - fnvYerel(`${tohum}:${tok}:${b}`));
        for (const aday of sirali) {
          if (dene(aday, tok, Math.min(hedefCeldirici, grupSinir))) break;
        }
      }
      if (celdiriciler.length < hedefCeldirici) {
        const adaylar = [];
        for (const k of kart?.unite?.kartlar || []) {
          if (k === kart || (k.tur !== 'kelime' && k.tur !== 'kalip')) continue;
          for (const x of k.ogeler || []) {
            for (const w of tokenlaraBol(metinTemizle(x.cevaplar?.[0] || x.cevap || ''))) {
              if (!CIPLAK_ISLEV.has(w.toLowerCase())) adaylar.push(w);
            }
          }
        }
        adaylar.sort((a, b) => fnvYerel(`${tohum}:kc:${a}`) - fnvYerel(`${tohum}:kc:${b}`));
        for (const w of adaylar) dene(w, null);
      }
      for (const w of YEDEK_KELIMELER) dene(w, null);
    } else {
      // Önce ölçülen kuralın biçimleri: her kelimeden sırayla birer tane (topla → topao, toplo, topli).
      const karisik = (liste, ad) => liste.slice().sort((a, b) => fnvYerel(`${tohum}:${ad}:${a}`) - fnvYerel(`${tohum}:${ad}:${b}`));
      const bosluk = oge?.tip === 'bosluk';
      const aileler = karisik([...new Set(tokenlar)], 'b')
        .map(tok => {
          const uclu = BICIM_UCLU.get(tok.toLowerCase()) || [];
          const liste = karisik(bicimAilesi(tok, { bosluk, cumle: tokenlar }), tok);
          return { tok, adaylar: [...liste.filter(a => uclu.includes(a)), ...liste.filter(a => !uclu.includes(a))] };
        })
        .filter(x => x.adaylar.length);
      while (celdiriciler.length < hedefCeldirici && aileler.some(x => x.adaylar.length)) {
        for (const x of aileler) while (x.adaylar.length && !dene(x.adaylar.shift(), x.tok));
      }
      for (const tok of tokenlar) {
        const grup = CELDIRICI_HARITA.get(tok.toLowerCase());
        if (!grup) continue;
        const sirali = grup.slice().sort((a, b) => fnvYerel(`${tohum}:${tok}:${a}`) - fnvYerel(`${tohum}:${tok}:${b}`));
        for (const aday of sirali) dene(aday, tok);
      }
      if (celdiriciler.length < hedefCeldirici) {
        const havuzOgeler = [];
        if (kart?.ogeler?.length > 1) {
          for (const x of kart.ogeler) if (x !== oge) havuzOgeler.push(x);
        } else if (kart?.unite?.kartlar) {
          for (const k of kart.unite.kartlar) {
            if (k !== kart && (k.tur === kart.tur || k.tur === 'kelime' || k.tur === 'kalip')) {
              for (const x of k.ogeler || []) havuzOgeler.push(x);
            }
          }
        }
        const adayKelimeler = [];
        for (const x of havuzOgeler.slice(0, 25)) {
          const met = x.tip === 'bosluk' ? (x.dolgular?.[0] || '') : (x.cevap || '');
          for (const w of tokenlaraBol(metinTemizle(met))) adayKelimeler.push(w);
        }
        adayKelimeler.sort((a, b) => fnvYerel(`${tohum}:h:${a}`) - fnvYerel(`${tohum}:h:${b}`));
        for (const w of adayKelimeler) dene(w, tokenlar[0]);
      }
      if (celdiriciler.length < hedefCeldirici) {
        for (const w of YEDEK_KELIMELER) dene(w, tokenlar[0]?.toLowerCase());
      }
    }

    const OZEL_ADLAR = new Set([
      'beograd', 'beograda', 'beogradu', 'beogradom', 'srbija', 'srbije', 'srbiji', 'srbiju',
      'turska', 'turske', 'turskoj', 'tursku', 'istanbul', 'istanbula', 'istanbulu',
      'ankara', 'ankare', 'ankari', 'ankaru', 'izmir', 'izmira', 'izmiru',
      'novi', 'sad', 'novog', 'sada', 'novom', 'sadu', 'niš', 'niša', 'nišu',
      'kragujevac', 'subotica', 'zemun', 'zemuna', 'zemunu',
      'dorćol', 'dorćola', 'dorćolu', 'skadarlija', 'skadarlije', 'skadarliji', 'skadarliju',
      'kalemegdan', 'kalemegdana', 'kalemegdanu', 'kalenić', 'dunav', 'dunava', 'dunavu',
      'sava', 'save', 'savi', 'savu', 'ada', 'ciganlija', 'ciganliju',
      'marko', 'ana', 'milan', 'jelena', 'enes', 'nikola', 'miloš', 'petar', 'stefan',
      'ivana', 'jovana', 'maja', 'sofija', 'tamaru', 'tamara', 'luka', 'nina', 'marija',
      'nemačka', 'nemačke', 'nemačkoj', 'nemačku', 'italija', 'engleska', 'francuska',
      'španija', 'rusija', 'austrija', 'mađarska', 'hrvatska', 'bosna', 'crna', 'gora', 'grčka',
    ]);
    const tasGorunum = (metin) => {
      if (mod !== 'cumle' || !metin) return metin;
      const lw = metin.toLowerCase();
      if (OZEL_ADLAR.has(lw)) return metin;
      if (/^[A-ZČĆŠŽĐ](?:[a-zčćšžđ]|$)/.test(metin)) return metin[0].toLowerCase() + metin.slice(1);
      return metin;
    };
    const tum = [
      ...tokenlar.map((metin, idx) => ({ id: `t${idx}`, metin: tasGorunum(metin, idx === 0), celdirici: false })),
      ...celdiriciler.map((metin, idx) => ({ id: `c${idx}`, metin: tasGorunum(metin, false), celdirici: true })),
    ];

    let s = fnvYerel(`${kart?.id || ''}:${oge?.id || ''}:${tohum}:${tokenlar.join(' ')}`) || 1;
    for (let i = tum.length - 1; i > 0; i--) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const j = s % (i + 1);
      [tum[i], tum[j]] = [tum[j], tum[i]];
    }
    return { mod, hedefSayisi: tokenlar.length, taslar: tum, zor };
  }

  function ipucuMetni(oge, seviye = 1, kart = null) {
    const hedef = kanonikCevap(oge);
    if (!hedef) return '';
    const sev = seviye >= 2 ? 2 : 1;
    const kelimeler = hedef.split(/\s+/).filter(Boolean);
    if (sev === 1) {
      if (kart?.tur === 'kural') {
        const hatir = Array.isArray(kart.hatirlatma) && kart.hatirlatma[0]
          ? String(kart.hatirlatma[0]).replace(/\*\*/g, '').replace(/\*/g, '').trim()
          : '';
        const ipucuNot = oge?.not ? String(oge.not).trim() : '';
        if (hatir && !hatir.toLowerCase().includes(hedef.toLowerCase())) {
          return `${kelimeler.length} sözcük · Kural: ${hatir.slice(0, 90)}${hatir.length > 90 ? '…' : ''}`;
        }
        if (ipucuNot && !ipucuNot.toLowerCase().includes(hedef.toLowerCase())) {
          return `${kelimeler.length} sözcük · Yapı: ${ipucuNot.slice(0, 80)}${ipucuNot.length > 80 ? '…' : ''}`;
        }
        return `Yapı ipucu: ${kelimeler.length} sözcük${oge?.tip === 'bosluk' ? ' (boşluğu çekimle)' : ''}`;
      }
      if (kart?.tur === 'kelime') {
        const bilgi = kelimeBilgiAyristir(oge);
        if (bilgi.cins) {
          const ad = bilgi.cins === 'eril' ? 'eril' : bilgi.cins === 'disil' ? 'dişil' : 'nötr';
          return `${ad} (${bilgi.zamir})${bilgi.cogul ? ' · çoğulu var' : ''}`;
        }
        if (bilgi.gorunus) return `Fiil görünüşü: ${bilgi.gorunus.split(' ')[0]}`;
        const w = kelimeler[0] || hedef;
        return w.slice(0, w.length <= 3 ? 1 : 2) + '…';
      }
    }
    if (kelimeler.length <= 1) {
      const w = kelimeler[0] || hedef;
      if (sev === 1) return w.slice(0, w.length <= 3 ? 1 : 2) + '…';
      return w.slice(0, Math.max(2, Math.ceil(w.length / 2))) + '…';
    }
    if (sev === 1) {
      const al = kelimeler.length >= 6 ? 2 : 1;
      return kelimeler.slice(0, al).join(' ') + ' …';
    }
    const al = Math.max(1, Math.min(kelimeler.length - 1, Math.ceil(kelimeler.length / 2)));
    return kelimeler.slice(0, al).join(' ') + ' …';
  }

  function ornekDizineEkle(dizin, gorulenCumle, hamCumle, anlam, uniteNo) {
    if (!hamCumle || hamCumle.includes(' / ') || /…|\.\.\./.test(hamCumle)) return;
    const cumle = metinTemizle(hamCumle);
    const tok = tokenlaraBol(cumle);
    if (tok.length < 3 || tok.length > 14) return;
    const anahtarCumle = cumle.toLowerCase();
    const onceki = gorulenCumle.get(anahtarCumle);
    if (onceki) { if (!onceki.anlam && anlam) onceki.anlam = anlam; return; }
    const kayit = { cumle, anlam: anlam || '', uniteNo: Number.isInteger(uniteNo) ? uniteNo : null, uzunluk: tok.length };
    gorulenCumle.set(anahtarCumle, kayit);
    const eklenen = new Set();
    for (const w of tok) {
      const lw = w.toLowerCase();
      if (lw.length < 2 || eklenen.has(lw)) continue;
      eklenen.add(lw);
      if (!dizin.has(lw)) dizin.set(lw, []);
      dizin.get(lw).push(kayit);
    }
  }

  // Örnek cümlenin Türkçesi: düzeltme/dönüştürme sorusunun metni çeviri değildir, gösterilmez.
  function ornekAnlami(kart, oge) {
    if (oge.tip !== 'cift' || !oge.soru) return '';
    if (kart.tur === 'kalip') return oge.soru;
    if (kuralOgeTuru(oge) !== 'cevir') return '';
    const metin = ORTAK.soruMetniTemizle(oge.soru);
    const diyalogCevabi = metin.match(/^—.*—\s*\((.+)\)$/);
    return diyalogCevabi ? diyalogCevabi[1] : metin.replace(/\s*\([^()]*\)$/, '');
  }

  function ornekCumleIndeksiKur(uniteler, okumaParcalari = null) {
    const dizin = new Map();
    const gorulenCumle = new Map();
    for (const u of uniteler || []) {
      const uniteNo = Number.isInteger(u.no) ? u.no : null;
      for (const k of u.kartlar || []) {
        if (k.tur !== 'kalip' && k.tur !== 'kural') continue;
        for (const oge of k.ogeler || []) {
          const ham = oge.cevaplar?.[0] || oge.cevap || '';
          ornekDizineEkle(dizin, gorulenCumle, ham, ornekAnlami(k, oge), uniteNo);
        }
      }
      if (typeof u.konu === 'string' && u.konu) {
        for (const satir of u.konu.split(/\r?\n/)) {
          const s = satir.trim();
          if (!s.startsWith('>') || s.includes('✗')) continue;
          const trEs = s.match(/\[tr\](.*?)\[\/tr\]/i);
          if (!trEs) continue;
          const sr = s.slice(1).replace(/\[tr\].*?\[\/tr\]/gi, '').replace(/[*_`]/g, '').replace(/^[\s✓→—–-]+/, '').trim();
          const anlam = trEs[1].replace(/[*_`]/g, '').trim();
          if (sr && /^[A-ZČĆŠŽĐ]/.test(sr) && !/[ıİğĞşŞüÜöÖçÇ]/.test(sr)) {
            ornekDizineEkle(dizin, gorulenCumle, sr, anlam, uniteNo);
          }
        }
      }
    }
    const parcalar = Array.isArray(okumaParcalari)
      ? okumaParcalari
      : (globalThis.okumaKutuphanesi?.PARCALAR || []);
    for (const p of parcalar) {
      const uNo = Number.isInteger(p?.uniteAralik?.[1]) ? p.uniteAralik[1]
        : (Number.isInteger(p?.uniteAralik?.[0]) ? p.uniteAralik[0] : null);
      for (const c of p?.cumleler || []) {
        ornekDizineEkle(dizin, gorulenCumle, c, '', uNo);
      }
    }
    ornekDizini = dizin;
    return dizin;
  }

  function cekirdekKelimeCikar(oge) {
    const ham = oge?.cevaplar?.[0] || oge?.cevap || '';
    let s = metinTemizle(ham);
    s = s.replace(/\s+(?:se)$/i, '').replace(/^(?:moj|moja|moje)\s+/i, '');
    const parca = tokenlaraBol(s);
    if (!parca.length) return '';
    return parca.slice().sort((a, b) => b.length - a.length)[0];
  }

  function cekimAdaylariBul(kelime) {
    const adaylar = [];
    const lw = String(kelime || '').toLowerCase();
    if (!lw || lw.length < 3) return adaylar;
    if (lw.endsWith('ti') && lw.length >= 5) {
      const kok = lw.endsWith('ovati') ? lw.slice(0, -5) + 'uj' : lw.slice(0, -3);
      if (kok.length >= 3) {
        for (const ek of ['m', 'š', 'mo', 'te', 'ju', 'em', 'eš', 'e', 'emo', 'ete', 'u', 'im', 'iš', 'i', 'imo', 'ite', 'am', 'aš', 'a', 'amo', 'ate', 'aju', 'o', 'la', 'lo', 'li']) {
          const xs = ornekDizini.get(kok + ek);
          if (xs?.length) adaylar.push(...xs);
        }
      }
    } else if (lw.length >= 4) {
      const kok = /[aeio]$/.test(lw) ? lw.slice(0, -1) : lw;
      for (const ek of ['a', 'e', 'i', 'o', 'u', 'om', 'em', 'im', 'ima', 'ama']) {
        const xs = ornekDizini.get(kok + ek);
        if (xs?.length) adaylar.push(...xs);
      }
    }
    return adaylar;
  }

  function baglamVurgulaHtml(cumle, hedefKelime, escFn = s => String(s ?? '')) {
    const metin = String(cumle || '');
    const lw = String(hedefKelime || '').toLowerCase();
    if (!metin || !lw) return escFn(metin);
    let govde = null;
    if (lw.endsWith('ovati') && lw.length >= 6) govde = lw.slice(0, -5) + 'uj';
    else if (lw.endsWith('ti') && lw.length >= 5) govde = lw.slice(0, -3);
    else if (lw.length >= 4) govde = /[aeio]$/.test(lw) ? lw.slice(0, -1) : lw;
    const eslesir = parca => {
      const p = parca.toLowerCase();
      if (p === lw) return true;
      if (govde && govde.length >= 3 && p.startsWith(govde) && p.length <= govde.length + 5) return true;
      return false;
    };
    return metin.split(/([\p{L}'-]+)/u).map((parca, idx) => (
      idx % 2 === 1 && eslesir(parca)
        ? `<mark class="baglam-hedef">${escFn(parca)}</mark>`
        : escFn(parca)
    )).join('');
  }

  function kelimeBilgiAyristir(oge) {
    const not = String(oge?.not || '').trim();
    const cevap = String(oge?.cevaplar?.[0] || oge?.cevap || '').trim();
    const cinsBilgi = ORTAK && typeof globalThis.cinsiyetBelirle === 'function'
      ? globalThis.cinsiyetBelirle(not)
      : null;
    let cins = cinsBilgi?.cins || null;
    let zamir = cinsBilgi?.zamir || null;
    let cinsSinif = cinsBilgi?.sinif || null;
    if (!cins && not && typeof globalThis.cinsiyetBelirle !== 'function' && !/yalnız\s+çoğul|çoğul\s+biçim|sadece\s+çoğul|\b(eril|dişil|nötr)\s+çoğul\b|^çoğul\b|^sıfat(?!\p{L})|zamir/iu.test(not)) {
      const eril = /(?:^|[^\p{L}])eril(?=$|[^\p{L}])/iu.test(not);
      const disil = /(?:^|[^\p{L}])dişil(?=$|[^\p{L}])/iu.test(not);
      const notr = /(?:^|[^\p{L}])nötr(?=$|[^\p{L}])/iu.test(not);
      if ((eril ? 1 : 0) + (disil ? 1 : 0) + (notr ? 1 : 0) === 1) {
        cins = eril ? 'eril' : disil ? 'disil' : 'notr';
        zamir = eril ? 'moj' : disil ? 'moja' : 'moje';
        cinsSinif = eril ? 'art-der' : disil ? 'art-die' : 'art-das';
      }
    }
    const cogulM = not.match(/çoğul(?:\s*biçim)?\s*:\s*([^;]+)/i);
    const cogul = cogulM ? cogulM[1].trim() : (/yalnız\s+çoğul|sadece\s+çoğul/i.test(not) ? 'yalnız çoğul' : '');
    const cekimParcalar = [];
    for (const m of not.matchAll(/\b(Gen|Genitiv|Lok|Lokativ|Ins|Instrumental|Aku|Akuzativ|Dat|Dativ|Vok|Vokativ|G|L|I|A|D|nesne|yön|konum|köken|zamanda)\s*:\s*([^;]+)/gi)) {
      cekimParcalar.push(`${m[1]}: ${m[2].trim()}`);
    }
    const cekim = cekimParcalar.join(' · ');
    let gorunus = '';
    if (/(?:^|[^\p{L}])(?:nesvršeni\s*(?:\/|\bi\b)\s*svršeni|svršeni\s*(?:\/|\bi\b)\s*nesvršeni|bitmemiş\s*\/\s*bitmiş|dvovidski)(?=$|[^\p{L}])/iu.test(not)) {
      gorunus = 'dvovidski (iki görünüşlü)';
    } else {
      const karsitYok = not.replace(/(?:nesvršeni|svršeni|bitmemiş|bitmiş)\s*:\s*[^;)]+/giu, '');
      const nesM = not.match(/(?:nesvršeni|bitmemiş)\s*:\s*([^;()]+)/iu);
      const svM = not.match(/(?:^|[^\p{L}])(?:svršeni|bitmiş)\s*:\s*([^;()]+)/iu);
      const basNesv = /(?:^|[^\p{L}])(?:nesvršeni|bitmemiş)(?=$|[^\p{L}])/iu.test(karsitYok);
      const basSv = /(?:^|[^\p{L}])(?:svršeni|bitmiş)(?=$|[^\p{L}])/iu.test(karsitYok);
      if (basNesv && basSv) {
        gorunus = 'dvovidski (iki görünüşlü)';
      } else if (basNesv || (!basSv && svM)) {
        gorunus = svM ? `nesvršeni ↔ ${svM[1].trim()}` : 'nesvršeni (süreç)';
      } else if (basSv || (!basNesv && nesM)) {
        gorunus = nesM ? `svršeni ↔ ${nesM[1].trim()}` : 'svršeni (bitmiş)';
      }
    }
    const telaffuzM = not.match(/vurgu\s*:\s*([^;]+)/i);
    const telaffuz = telaffuzM ? telaffuzM[1].trim() : '';
    const cekimSimdiM = not.match(/\b(ja\s+[\p{L}\s]+?)(?=[;()]|$)/iu);
    const cekimIpucu = cekim || (cekimSimdiM && cevap.endsWith('ti') ? cekimSimdiM[1].trim() : '');
    return { cins, zamir, cinsSinif, cogul, cekim: cekimIpucu, gorunus, telaffuz, diger: not };
  }

  function ornekCumleBul(kart, oge, secenek = {}) {
    if (!kart || kart.tur !== 'kelime' || !oge) return null;
    const kelime = cekirdekKelimeCikar(oge);
    const kayitli = baglamHaritasi.get(kart.id);
    const varyasyonIndeks = Math.max(0, Number(secenek?.varyasyonIndeks) || 0);
    const hedefTemiz = metinTemizle(oge.cevap).toLowerCase();
    const uNo = Number.isInteger(kart.unite?.no) ? kart.unite.no : null;
    const korpusAdaylari = () => {
      if (!ornekDizini.size || !kelime || kelime.length < 2) return [];
      let adaylar = ornekDizini.get(kelime.toLowerCase());
      if (!adaylar?.length) adaylar = cekimAdaylariBul(kelime);
      if (!adaylar?.length) return [];
      const suz = adaylar.filter(a => a.cumle.toLowerCase() !== hedefTemiz);
      const skor = a => {
        let s = 0;
        if (uNo !== null && a.uniteNo === uNo) s -= 100;
        else if (uNo !== null && a.uniteNo !== null && a.uniteNo >= 0 && a.uniteNo < uNo) s -= 40;
        if (!a.anlam) s += 15;
        s += Math.abs(a.uzunluk - 6);
        return s;
      };
      const tekil = [];
      const gorulen = new Set();
      if (kayitli?.cumle) gorulen.add(kayitli.cumle.toLowerCase());
      for (const a of suz.slice().sort((x, y) => skor(x) - skor(y))) {
        const key = a.cumle.toLowerCase();
        if (gorulen.has(key)) continue;
        gorulen.add(key);
        tekil.push(a);
      }
      return tekil;
    };
    if (kayitli && varyasyonIndeks === 0) {
      return { cumle: kayitli.cumle, anlam: kayitli.anlam, esdizim: kayitli.esdizim || '', kelime, kaynak: 'baglam' };
    }
    if (kayitli && varyasyonIndeks > 0) {
      const ek = korpusAdaylari().filter(a => Boolean(a.anlam));
      if (ek.length > 0) {
        const havuz = [
          { cumle: kayitli.cumle, anlam: kayitli.anlam, esdizim: kayitli.esdizim || '', kelime, kaynak: 'baglam' },
          ...ek.slice(0, 4).map(a => ({ cumle: a.cumle, anlam: a.anlam, esdizim: kayitli.esdizim || '', kelime, kaynak: 'korpus' })),
        ];
        return havuz[varyasyonIndeks % havuz.length];
      }
      return { cumle: kayitli.cumle, anlam: kayitli.anlam, esdizim: kayitli.esdizim || '', kelime, kaynak: 'baglam' };
    }
    const ek = korpusAdaylari();
    if (!ek.length) return null;
    const secilen = ek[varyasyonIndeks % Math.min(ek.length, 4)];
    return secilen ? { cumle: secilen.cumle, anlam: secilen.anlam, esdizim: '', kelime, kaynak: 'korpus' } : null;
  }

  function kelimeAsamasi(kart, durumHaritasi, ayar) {
    if (!ayar?.ciftAsama || kart?.tur !== 'kelime') return null;
    const st = durumHaritasi?.get?.(kart.id);
    const S = Number.isFinite(st?.S) ? st.S : 0;
    if (!st || S < 7) {
      return { asama: 1, tur: 'anlama', S, etiket: 'Aşama 1/2 · Anlama (SR → TR)', sonrakiGun: 7 };
    }
    return { asama: 2, tur: 'uretim', S, etiket: 'Aşama 2/2 · Üretim (TR → SR)', sonrakiGun: null };
  }

  // Anlam kartlarında (SR → anlam) Sırpça yazı önce gizlenir, kart sesle açılır.
  function onceDinleAcikMi({ ozMod = false, ayar = {}, sessiz = false } = {}) {
    return Boolean(ozMod) && ayar?.onceDinle !== false && !sessiz;
  }

  // Karma kural havuzlarında ("boşluk doldur, düzelt veya çevir") her sorunun kendi türü.
  const TURKCE_HARF = /[ıİğĞşŞüÜöÖçÇ]/;
  // Türkçede ayrı sözcük olarak geçmeyen Sırpça işlev sözcükleri (on, ona, su, da, mi, ne bilerek yok).
  const SIRPCA_ISLEV = new Set(['je', 'sam', 'si', 'smo', 'ste', 'se', 'li', 'na', 'ja', 'ti', 'vi', 'oni', 'i', 'u', 'sa', 'od', 'za', 'ova', 'ovo', 'ovaj', 'to', 'nije', 'ima', 'imam']);
  const sozcukler = metin => String(metin || '').toLowerCase().replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  const isaretsiz = ORTAK.isaretsiz;
  function kuralOgeTuru(oge) {
    if (!oge) return null;
    if (oge.tip === 'bosluk') return 'bosluk';
    const soru = String(oge.soru || '').trim();
    if (/^✗/.test(soru)) return 'duzelt';
    const govde = soru.replace(/\([^()]*\)/g, ' ').trim();
    // Türkçe harf ya da özel ada kesme işaretiyle ek (Novi Sad'a) Türkçe cümle işaretidir.
    if (TURKCE_HARF.test(govde) || /\p{L}['’]\p{L}/u.test(govde)) return 'cevir';
    const cevaplar = Array.isArray(oge.cevaplar) && oge.cevaplar.length ? oge.cevaplar : [oge.cevap];
    const govdeSoz = new Set(sozcukler(govde));
    // Tek bir ortak sözcük (özel ad, "doktora") yetmez: Sırpça düzeltme sorusunda sözcüklerin çoğu cevapta da geçer.
    // En az bir sözcük aynen geçmeli; oran için çekim değişse de kalan kök (volim → vole, ilk 3 harf) sayılır.
    const kok = w => isaretsiz(w).slice(0, 3);
    const ortak = govdeSoz.size > 0 && cevaplar.some(c => { const cs = sozcukler(c), ck = new Set(cs.map(kok)); if (!cs.some(w => govdeSoz.has(w))) return false; const oran = [...govdeSoz].filter(w => ck.has(kok(w))).length / govdeSoz.size; return govdeSoz.size >= 4 ? oran >= 0.5 : oran > 0.5; });
    // Tek sözcüklük yazım hatası (vezba → vežba)
    const yazim = cevaplar.some(c => { const a = isaretsiz(c), b = isaretsiz(govde); return a === b || (a.length > 3 && Math.abs(a.length - b.length) <= 1 && a.slice(0, 3) === b.slice(0, 3)); });
    const sirpcaIz = /[čćšžđ]/i.test(govde) || sozcukler(govde).some(w => SIRPCA_ISLEV.has(w));
    const parantez = /\([^()]+\)/.test(soru);
    if (!govde) return parantez ? 'donustur' : 'cevir';
    if (!ortak && !yazim && !sirpcaIz) return 'cevir';
    return parantez ? 'donustur' : 'duzelt';
  }

  const OGE_YONERGESI = {
    duzelt: 'Bu Sırpça cümlede bir hata var; doğrusunu yaz.',
    donustur: 'Cümleyi parantezdeki yönergeye göre yeniden yaz.',
    cevir: 'Türkçe cümleyi Sırpçaya çevir.',
    bosluk: 'Boşluğu doğru biçimle doldur.',
  };
  function kuralOgeYonergesi(oge) {
    const tur = kuralOgeTuru(oge);
    if (tur === 'cevir' && /\([^()]+\)/.test(String(oge?.soru || ''))) return 'Türkçe cümleyi Sırpçaya çevir; parantezdeki ipucuna uy.';
    if (tur === 'donustur' && !String(oge?.soru || '').replace(/\([^()]*\)/g, '').trim()) return 'Parantezdeki yönergeye göre Sırpça biçimi yaz.';
    return OGE_YONERGESI[tur] || '';
  }

  function sesleYazmaDestegi() {
    return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  return {
    GIRIS_MODU_ANAHTAR,
    girisModuOku,
    girisModuYaz,
    zorlukKademesi,
    tasUygunMu,
    karttaTasAcikMi,
    bicimAilesi,
    sifatMi,
    taslariUret,
    isimCinsiyeti,
    cinsiyetEkleMetin,
    cinsiyetHatasiMi,
    ipucuMetni,
    baglamYukle,
    baglamHazirla,
    baglamVurgulaHtml,
    ornekCumleIndeksiKur,
    ornekCumleBul,
    kelimeBilgiAyristir,
    kelimeAsamasi,
    sesleYazmaDestegi,
    onceDinleAcikMi,
    kuralOgeTuru,
    kuralOgeYonergesi,
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.calismaYardim;
