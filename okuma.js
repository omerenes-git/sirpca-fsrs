'use strict';

/* Ünite Sonu Mikro-Okuma & Mikro-Dinleme (Sırpça A1 → B1 Köprüsü).
   9 özgün Ekavica metin/diyalog, cümle bazlı seslendirme desteği,
   kelime ipuçları ve B1 sınav formatında 3 anlama sorusu. */
globalThis.okumaKutuphanesi = (() => {
  const SKOR_ANAHTAR = 'sirpca-okuma-skor';

  const PARCALAR = [
    {
      id: 'a1-dan-beograd',
      seviye: 'A1',
      uniteAralik: [0, 4],
      tur: 'Günlük Metin',
      baslik: 'Jedan običan dan u Beogradu',
      altBaslik: 'Günlük rutin, saatler ve temel şimdiki zaman',
      cumleler: [
        'Zdravo, zovem se Marko i živim već dve godine u Beogradu.',
        'Moj stan nije veoma velik, ali je svetao i ima mali balkon.',
        'Od ponedeljka do petka ustajem u sedam sati.',
        'Prvo se kratko tuširam, a zatim kuvam domaću kafu i jedem sir i hleb za doručak.',
        'U osam sati izlazim iz zgrade i idem tramvajem dvadeset minuta do posla.',
        'Radim kao programer u maloj kancelariji u centru grada.',
        'Posao mi je zanimljiv jer su sve kolege ljubazne i rado pričamo tokom pauze.',
        'Oko pola jedan često idemo u malu pekaru pored naše ulice.',
        'Posle podne imam sastanke i pišem važne poruke.',
        'U pet sati završavam posao i vraćam se kući.',
        'Usput kupujem sveže povrće, voće i ponekad jogurt.',
        'Vikendom spavam duže, šetam pored reke i viđam se sa prijateljima.',
      ],
      kelimeler: [
        { sr: 'svetao', tr: 'aydınlık' },
        { sr: 'ustajati', tr: 'kalkmak' },
        { sr: 'domaća kafa', tr: 'Türk / Sırp kahvesi' },
        { sr: 'usput', tr: 'yol üstünde' },
        { sr: 'pored reke', tr: 'nehir kenarında' },
      ],
      sorular: [
        {
          tip: 'rf',
          etiket: 'Tačno / Netačno',
          soru: 'Marko živi u velikom stanu bez balkona.',
          secenekler: ['Tačno', 'Netačno'],
          dogru: 1,
          aciklama: 'Metinde dairenin çok büyük olmadığı, ancak aydınlık olduğu ve küçük bir balkonu bulunduğu söyleniyor.',
        },
        {
          tip: 'mc',
          etiket: 'Çoktan Seçmeli',
          soru: 'Kako Marko ide na posao ujutru?',
          secenekler: ['Tramvajem', 'Vozom', 'Biciklom'],
          dogru: 0,
          aciklama: '“U osam sati izlazim iz zgrade i idem tramvajem dvadeset minuta do posla.”',
        },
        {
          tip: 'baslik',
          etiket: 'En Uygun Başlık',
          soru: 'Koji naslov najbolje odgovara ovom tekstu?',
          secenekler: [
            'Letnji odmor na moru sa porodicom',
            'Radna nedelja i svakodnevica u Beogradu',
            'Kupovina novog automobila u gradu',
          ],
          dogru: 1,
          aciklama: 'Metin Marko’nun Belgrad’daki hafta içi iş ve günlük düzenini anlatıyor.',
        },
      ],
    },
    {
      id: 'a1-kalenic-pijaca',
      seviye: 'A1',
      uniteAralik: [5, 8],
      tur: 'Diyalog & Anlatım',
      baslik: 'Kupovina na pijaci Kalenić',
      altBaslik: 'Pazar alışverişi, fiyatlar, sayılar ve Akuzativ',
      cumleler: [
        'U subotu ujutru Ana i njen drug Emir rado idu na pijacu Kalenić.',
        'Tamo ima svežeg hleba, domaćeg sira, crvenog paradajza i lepih jabuka.',
        'Na prvoj tezgi Emir pita: „Dobar dan! Koliko koštaju jagode danas?“',
        'Prodavačica se osmehuje i kaže: „Jedan kilogram košta trista dinara, veoma su slatke.“',
        'Emir uzima pola kilograma jagoda i dva kilograma krompira.',
        'Posle toga Ana želi da kupi cveće za sto u dnevnoj sobi.',
        'Ona bira žute lale i plaća gotovinom jer na pijaci retko primaju karticu.',
        'Posle kupovine oboje su gladni i žedni.',
        'Sedaju u mali kafić blizu pijace i gledaju ljude na ulici.',
        'Konobar brzo donosi meni i pita šta žele da popiju.',
        'Ana naručuje toplu kafu bez šećera i parče pite sa jabukama.',
        'Emir pije crni čaj i pravi planove za nedelju.',
      ],
      kelimeler: [
        { sr: 'pijaca', tr: 'pazar' },
        { sr: 'tezga', tr: 'tezgâh' },
        { sr: 'gotovina', tr: 'nakit' },
        { sr: 'gladni i žedni', tr: 'aç ve susuz' },
        { sr: 'meni', tr: 'menü' },
      ],
      sorular: [
        {
          tip: 'rf',
          etiket: 'Tačno / Netačno',
          soru: 'Emir kupuje dva kilograma jagoda.',
          secenekler: ['Tačno', 'Netačno'],
          dogru: 1,
          aciklama: 'Emir yarım kilo çilek (pola kilograma jagoda) ve iki kilo patates alıyor.',
        },
        {
          tip: 'mc',
          etiket: 'Çoktan Seçmeli',
          soru: 'Kako Ana plaća cveće na pijaci?',
          secenekler: ['Gotovinom', 'Karticom', 'Telefonom'],
          dogru: 0,
          aciklama: '“plaća gotovinom jer na pijaci retko primaju karticu.”',
        },
        {
          tip: 'baslik',
          etiket: 'En Uygun Başlık',
          soru: 'Koji naslov najbolje odgovara tekstu?',
          secenekler: [
            'Subotnje jutro na pijaci i u kafiću',
            'Putovanje avionom u inostranstvo',
            'Ispit na fakultetu u ponedeljak',
          ],
          dogru: 0,
          aciklama: 'Metin cumartesi sabahı Kalenić pazarındaki alışverişi ve ardından kafede verilen molayı anlatıyor.',
        },
      ],
    },
    {
      id: 'a1-put-novi-sad',
      seviye: 'A1',
      uniteAralik: [9, 12],
      tur: 'Yolculuk Metni',
      baslik: 'Izlet brzim vozom u Novi Sad',
      altBaslik: 'Ulaşım, yönelme (kuda), saatler ve emir kipi',
      cumleler: [
        'U nedelju ujutru Milica i njen brat Petar putuju vozom iz Beograda u Novi Sad.',
        'Brzi voz polazi sa stanice tačno u devet sati i petnaest minuta.',
        'Put traje samo trideset šest minuta, a sedišta pored prozora su vrlo udobna.',
        'Kada stignu na stanicu, uzimaju autobus do centra grada.',
        'Prvo šetaju kroz lepu Zmaj Jovinu ulicu i piju limunadu u bašti.',
        'Petar kaže sestri: „Pogledaj sat, hajde da idemo na Petrovaradinsku tvrđavu!“',
        'Sa tvrđave se vidi ceo grad i široki Dunav.',
        'Popodne ulaze u mali restoran pored reke jer je vreme za ručak.',
        'Milica naručuje riblju čorbu i salatu, a Petar jede meso sa roštilja.',
        'Posle ručka kupuju razglednice i knjige u knjižari.',
        'U sedam sati uveče vraćaju se na stanicu i hvataju večernji voz za Beograd.',
        'Umorni su, ali su veoma srećni zbog lepog dana.',
      ],
      kelimeler: [
        { sr: 'brzi voz', tr: 'hızlı tren' },
        { sr: 'sedište pored prozora', tr: 'pencere kenarı koltuk' },
        { sr: 'tvrđava', tr: 'kale' },
        { sr: 'knjižara', tr: 'kitapçı' },
        { sr: 'uhvatiti voz', tr: 'trene yetişmek' },
      ],
      sorular: [
        {
          tip: 'rf',
          etiket: 'Tačno / Netačno',
          soru: 'Put brzim vozom od Beograda do Novog Sada traje više od dva sata.',
          secenekler: ['Tačno', 'Netačno'],
          dogru: 1,
          aciklama: 'Hızlı tren yolculuğu yalnızca 36 dakika sürüyor.',
        },
        {
          tip: 'mc',
          etiket: 'Çoktan Seçmeli',
          soru: 'Šta se vidi sa Petrovaradinske tvrđave?',
          secenekler: ['Planina Tara', 'Ceo grad i Dunav', 'More i plaža'],
          dogru: 1,
          aciklama: '“Sa tvrđave se vidi ceo grad i široki Dunav.”',
        },
        {
          tip: 'baslik',
          etiket: 'En Uygun Başlık',
          soru: 'Koji naslov najbolje opisuje priču?',
          secenekler: [
            'Jednodnevni izlet u Novi Sad',
            'Poseta lekaru u gradu',
            'Rad u velikoj fabrici',
          ],
          dogru: 0,
          aciklama: 'Metin Belgrad’dan Novi Sad’a yapılan günübirlik tren gezisini anlatıyor.',
        },
      ],
    },
    {
      id: 'a2-pretraga-stana',
      seviye: 'A2',
      uniteAralik: [13, 16],
      tur: 'Deneyim Anlatımı',
      baslik: 'Traženje stana na Dorćolu',
      altBaslik: 'Perfekat (geçmiş zaman), oda/daire kelimeleri ve karşılaştırma',
      cumleler: [
        'Prošlog meseca Jelena je dobila novi posao i morala je da pronađe stan blizu centra.',
        'Dve nedelje je svake večeri čitala oglase na internetu i zvala agencije.',
        'Pogledala je tri stana u različitim delovima grada, ali nijedan nije bio idealan.',
        'Prvi stan je bio veoma tih, međutim nije imao dovoljno svetlosti ni grejanje na struju.',
        'Drugi stan je bio veći i noviji, ali je kirija bila previsoka za njen budžet.',
        'Trećeg dana našla je dvosoban stan u mirnoj ulici na Dorćolu.',
        'Zgrada je stara, ali je stan potpuno renoviran i ima čistu kuhinju.',
        'Vlasnik stana je odmah pokazao ugovor i objasnio troškove za vodu i grejanje.',
        'Jelena se uselila u petak uz pomoć dvoje prijatelja i jednim malim kombijem.',
        'Sada ujutru za deset minuta stiže peške do kancelarije i veoma je zadovoljna.',
        'Naučila je da je strpljenje najvažnije kada čovek traži dobar stan.',
      ],
      kelimeler: [
        { sr: 'oglas', tr: 'ilan' },
        { sr: 'kirija', tr: 'kira' },
        { sr: 'dvosoban stan', tr: 'iki odalı daire' },
        { sr: 'ugovor', tr: 'sözleşme' },
        { sr: 'troškovi', tr: 'masraflar / faturalar' },
      ],
      sorular: [
        {
          tip: 'rf',
          etiket: 'Tačno / Netačno',
          soru: 'Jelena je iznajmila drugi stan zato što je bio najjeftiniji.',
          secenekler: ['Tačno', 'Netačno'],
          dogru: 1,
          aciklama: 'İkinci dairenin kirası bütçesi için fazla yüksekti; üçüncü gün Dorćol’daki daireyi tuttu.',
        },
        {
          tip: 'mc',
          etiket: 'Çoktan Seçmeli',
          soru: 'Kako je Jelena uspela da se useli u petak?',
          secenekler: [
            'Potpuno sama bez pomoći',
            'Uz pomoć dvoje prijatelja i kombija',
            'Tek sledećeg meseca',
          ],
          dogru: 1,
          aciklama: '“uselila u petak uz pomoć dvoje prijatelja i jednim malim kombijem.”',
        },
        {
          tip: 'baslik',
          etiket: 'En Uygun Başlık',
          soru: 'Koji naslov najbolje odgovara tekstu?',
          secenekler: [
            'Kupovina nameštaja za baštu',
            'Strpljiva potraga i selidba u novi stan',
            'Život u studentskom domu',
          ],
          dogru: 1,
          aciklama: 'Metin Jelena’nın sabırla uygun daireyi bulup taşınmasını anlatıyor.',
        },
      ],
    },
    {
      id: 'a2-dom-zdravlja',
      seviye: 'A2',
      uniteAralik: [17, 20],
      tur: 'Sağlık & Plan',
      baslik: 'Poseta domu zdravlja',
      altBaslik: 'Futur I, sağlık terimleri ve klitik sırası',
      cumleler: [
        'Juče ujutru Stefan je osetio jak bol u grlu i imao je blagu temperaturu.',
        'Pošto mu je bilo loše, odlučio je da odmah zakaže pregled u domu zdravlja.',
        'Medicinska sestra mu je rekla da će ga doktorka primiti u deset sati.',
        'U čekaonici nije bilo mnogo ljudi, pa je Stefan sačekao samo deset minuta.',
        'Doktorka ga je pažljivo pregledala i pitala koliko dugo kašlje.',
        'Objasnila mu je da nije ozbiljna infekcija, nego obična prehlada.',
        '„Pićete mnogo toplog čaja, odmaraćete se tri dana i uzimaćete ovaj lek posle jela“, rekla je.',
        'Stefan će svratiti u apoteku na putu do kuće da kupi recept i vitamine.',
        'Takođe će javiti šefu da sutra neće doći na sastanak.',
        'Nada se da će se do petka potpuno oporaviti i vratiti u normalan ritam.',
        'Obećao je sebi da će zimi uvek nositi topliji šal.',
      ],
      kelimeler: [
        { sr: 'zakazati pregled', tr: 'muayene randevusu almak' },
        { sr: 'bol u grlu', tr: 'boğaz ağrısı' },
        { sr: 'prehlada', tr: 'soğuk algınlığı' },
        { sr: 'recept', tr: 'reçete' },
        { sr: 'oporaviti se', tr: 'iyileşmek' },
      ],
      sorular: [
        {
          tip: 'rf',
          etiket: 'Tačno / Netačno',
          soru: 'Doktorka je rekla Stefanu da ima veoma opasnu infekciju i da mora u bolnicu.',
          secenekler: ['Tačno', 'Netačno'],
          dogru: 1,
          aciklama: 'Doktor bunun ciddi bir enfeksiyon değil, sıradan bir soğuk algınlığı olduğunu söyledi.',
        },
        {
          tip: 'mc',
          etiket: 'Çoktan Seçmeli',
          soru: 'Šta će Stefan raditi naredna tri dana prema savetu doktorke?',
          secenekler: [
            'Ići će na trčanje svakog jutra',
            'Odmaraće se, piće topli čaj i uzimaće lek posle jela',
            'Putovaće vozom u drugi grad',
          ],
          dogru: 1,
          aciklama: 'Sıcak çay içip üç gün dinlenecek ve ilacını yemekten sonra alacak.',
        },
        {
          tip: 'baslik',
          etiket: 'En Uygun Başlık',
          soru: 'Koji naslov je najprikladniji?',
          secenekler: [
            'Brza reakcija kod prehlade i plan oporavka',
            'Novi recept za večeru sa prijateljima',
            'Radno vreme velikih bolnica u Srbiji',
          ],
          dogru: 0,
          aciklama: 'Metin Stefan’ın soğuk algınlığında hızlıca doktora gidişini ve iyileşme planını anlatıyor.',
        },
      ],
    },
    {
      id: 'a2-odmor-tara',
      seviye: 'A2',
      uniteAralik: [21, 24],
      tur: 'Gezi & Dilek',
      baslik: 'Vikend na planini Tari',
      altBaslik: 'Potencijal (bih/bi), karşılaştırma ve doğa',
      cumleler: [
        'Kada bismo mogli češće da pobegnemo iz gradske buke, izabrali bismo planinu Taru.',
        'Prošle jeseni moja porodica i ja proveli smo tamo četiri nezaboravna dana.',
        'Vazduh na planini je mnogo čistiji i svežiji nego u centru Beograda.',
        'Ujutru smo šetali šumskim stazama do poznatog vidikovca Banjska stena.',
        'Kada je magla nestala, pred nama se otvorio pogled na zelenu reku Drinu.',
        'Najmlađi članovi grupe rekli su da bi voleli da ostanu u drvenoj kućici ceo mesec.',
        'Svake večeri bismo pili vruću supu pored kamina i pričali zanimljive priče.',
        'Lokalni domaćini su nam ponudili domaći med i džem od šljiva.',
        'Ako bih ponovo planirao kratak odmor, sigurno bih krenuo van glavne sezone.',
        'Tada su putevi mirniji, a priroda izgleda još lepše u jesenjim bojama.',
        'Ovaj vikend nam je vratio energiju za celu zimu.',
      ],
      kelimeler: [
        { sr: 'pobeći od buke', tr: 'gürültüden kaçmak' },
        { sr: 'vidikovac', tr: 'seyir terası' },
        { sr: 'magla', tr: 'sis' },
        { sr: 'van sezone', tr: 'sezon dışı' },
        { sr: 'domaćin', tr: 'ev sahibi' },
      ],
      sorular: [
        {
          tip: 'rf',
          etiket: 'Tačno / Netačno',
          soru: 'Autor smatra da je vazduh na planini Tari zagađeniji nego u Beogradu.',
          secenekler: ['Tačno', 'Netačno'],
          dogru: 1,
          aciklama: 'Metinde dağ havasının Belgrad merkezinden çok daha temiz ve taze olduğu vurgulanıyor.',
        },
        {
          tip: 'mc',
          etiket: 'Çoktan Seçmeli',
          soru: 'Kada bi autor ponovo planirao putovanje na Taru?',
          secenekler: [
            'Samo tokom najveće gužve leti',
            'Van glavne sezone, kada su putevi mirniji',
            'Na jedan sat automobilom',
          ],
          dogru: 1,
          aciklama: '“sigurno bih krenuo van glavne sezone.”',
        },
        {
          tip: 'baslik',
          etiket: 'En Uygun Başlık',
          soru: 'Koji naslov najbolje odgovara tekstu?',
          secenekler: [
            'Mirni jesenji dani u prirodi na Tari',
            'Izgradnja novog autoputa kroz grad',
            'Najbolje prodavnice suvenira',
          ],
          dogru: 0,
          aciklama: 'Metin Tara Dağı’nda sonbaharda geçirilen sakin doğa tatilini anlatıyor.',
        },
      ],
    },
    {
      id: 'b1-studiranje-posao',
      seviye: 'B1',
      uniteAralik: [25, 28],
      tur: 'Röportaj & Haber',
      baslik: 'Između fakulteta i prve prakse',
      altBaslik: 'Fiil görünüşü (vid), dolaylı anlatım ve B1 bağlaçları',
      cumleler: [
        'Za mnoge studente na univerzitetima u Srbiji praksa uz studije postaje važan deo svakodnevice.',
        'Prema nedavnom istraživanju, više od polovine studenata završnih godina povremeno radi.',
        'Razlozi za to su različiti: jedni žele da pokriju troškove stanovanja, dok drugi traže praktično iskustvo.',
        'Studentkinja Marija kaže da već šest meseci radi dvanaest sati nedeljno u jednoj knjižari.',
        'Iako joj je raspored zbog toga prilično gust, ističe da je naučila da bolje organizuje vreme.',
        'Osim toga, u kontaktu sa kupcima stekla je strpljenje i sigurnost u komunikaciji.',
        'Međutim, profesori upozoravaju studente da ne prihvataju previše radnih sati tokom semestra.',
        'Ko radi više od dvadeset sati nedeljno, lako propusti predavanja i sporije završava ispite.',
        'Zato savetnici preporučuju da se bira praksa koja je povezana sa samim fakultetom.',
        'Sve više firmi danas nudi fleksibilno radno vreme kako bi studenti lakše spremali kolokvijume.',
        'Na taj način moguće je uspešno povezati obrazovanje i prvi korak u karijeri.',
      ],
      kelimeler: [
        { sr: 'završna godina', tr: 'son sınıf' },
        { sr: 'gust raspored', tr: 'yoğun program' },
        { sr: 'steći iskustvo', tr: 'deneyim kazanmak' },
        { sr: 'propustiti predavanja', tr: 'dersleri kaçırmak' },
        { sr: 'fleksibilno vreme', tr: 'esnek çalışma saati' },
      ],
      sorular: [
        {
          tip: 'rf',
          etiket: 'Tačno / Netačno',
          soru: 'Marija smatra da joj rad u knjižari samo oduzima vreme i ne donosi nikakvu korist.',
          secenekler: ['Tačno', 'Netačno'],
          dogru: 1,
          aciklama: 'Marija zamanını daha iyi yönetmeyi ve iletişimde güven kazanmayı öğrendiğini belirtiyor.',
        },
        {
          tip: 'mc',
          etiket: 'Çoktan Seçmeli',
          soru: 'Na šta upozoravaju profesori u tekstu?',
          secenekler: [
            'Da studenti ne treba uopšte da čitaju knjige',
            'Da više od dvadeset sati rada nedeljno može usporiti studije',
            'Da nijedna firma ne prihvata studente',
          ],
          dogru: 1,
          aciklama: 'Haftada 20 saatten fazla çalışanların dersleri kaçırıp sınavları daha yavaş verdiği uyarısı yapılıyor.',
        },
        {
          tip: 'baslik',
          etiket: 'En Uygun Başlık',
          soru: 'Koji naslov je najbolji za ovaj članak?',
          secenekler: [
            'Kako otvoriti sopstvenu knjižaru',
            'Ravnoteža između studija i radnog iskustva',
            'Zašto studenti sve ređe putuju',
          ],
          dogru: 1,
          aciklama: 'Metin üniversite eğitimi ile yarı zamanlı çalışma/staj arasındaki dengeyi tartışıyor.',
        },
      ],
    },
    {
      id: 'b1-ekologija-grad',
      seviye: 'B1',
      uniteAralik: [29, 32],
      tur: 'B1 Yorum Metni',
      baslik: 'Zeleni prevoz i život pored Ade',
      altBaslik: 'İlgi zamirleri (koji), edilgen yapı ve çevre sorumluluğu',
      cumleler: [
        'Pitanje gradskog prevoza i čistijeg vazduha postaje sve aktuelnije u velikim gradovima.',
        'Mnogi stanovnici koji svakog dana putuju na posao traže brže i ekološke alternative automobilu.',
        'Zato su poslednjih godina izgrađene nove biciklističke staze koje povezuju Novi Beograd sa Adom Ciganlijom.',
        'Stručnjaci za urbanizam ističu da se kvalitet života značajno poboljšava čim se smanji buka saobraćaja.',
        'Umesto dugog čekanja u koloni, građani sve češće biraju kombinaciju javnog prevoza i šetnje.',
        'U pojedinim opštinama pokrenuti su programi za iznajmljivanje električnih trotineta i bicikala.',
        'Iako zimi vremenski uslovi nisu uvek povoljni, broj redovnih biciklista raste iz godine u godinu.',
        'Pored toga, planira se širenje pešačkih zona u starom jezgru grada.',
        'Takve mere ne pomažu samo prirodi, već i malim lokalnim radnjama kojima prilazi više prolaznika.',
        'Kada je grad dostupan bez automobila, ulice postaju bezbednije mesto za decu i starije osobe.',
        'Dugoročno gledano, održivi prevoz predstavlja ulaganje u zdravlje cele zajednice.',
      ],
      kelimeler: [
        { sr: 'biciklistička staza', tr: 'bisiklet yolu' },
        { sr: 'čekati u koloni', tr: 'trafik kuyruğunda beklemek' },
        { sr: 'pešačka zona', tr: 'yaya bölgesi' },
        { sr: 'stanovnik', tr: 'sakin / şehir sakini' },
        { sr: 'održivi prevoz', tr: 'sürdürülebilir ulaşım' },
      ],
      sorular: [
        {
          tip: 'rf',
          etiket: 'Tačno / Netačno',
          soru: 'Širenje pešačkih zona šteti malim lokalnim radnjama prema tekstu.',
          secenekler: ['Tačno', 'Netačno'],
          dogru: 1,
          aciklama: 'Metinde bu önlemlerin daha çok yaya geçmesi sayesinde yerel dükkânlara da katkı sağladığı belirtiliyor.',
        },
        {
          tip: 'mc',
          etiket: 'Çoktan Seçmeli',
          soru: 'Šta povezuje nove biciklističke staze pomenute u tekstu?',
          secenekler: [
            'Novi Beograd i Adu Ciganliju',
            'Dva udaljena aerodroma',
            'Planinu Kopaonik i Niš',
          ],
          dogru: 0,
          aciklama: '“nove biciklističke staze koje povezuju Novi Beograd sa Adom Ciganlijom.”',
        },
        {
          tip: 'baslik',
          etiket: 'En Uygun Başlık',
          soru: 'Koji naslov najbolje sumira članak?',
          secenekler: [
            'Istorija starih mostova na Dunavu',
            'Održiva mobilnost za zdraviji i mirniji grad',
            'Kako kupiti polovan automobil u Beogradu',
          ],
          dogru: 1,
          aciklama: 'Makale sürdürülebilir şehir içi ulaşımın yaşam kalitesine etkilerini özetliyor.',
        },
      ],
    },
    {
      id: 'b1-rad-od-kuce',
      seviye: 'B1',
      uniteAralik: [33, 36],
      tur: 'B1 Tartışma Yazısı',
      baslik: 'Rad na daljinu: sloboda ili izolacija?',
      altBaslik: 'Karmaşık koşul, Pluskvamperfekat ve argümantasyon',
      cumleler: [
        'Pre nekoliko godina rad od kuće je bio izuzetak, dok je danas postao uobičajena opcija u mnogim profesijama.',
        'Mnogi zaposleni koji su ranije putovali po sat vremena sada to vreme ulažu u porodicu ili sport.',
        'Na prvi pogled čini se da ovakav model donosi isključivo prednosti za obe strane.',
        'S jedne strane, radnici imaju mirnije okruženje za zadatke koji zahtevaju duboku koncentraciju.',
        'S druge strane, bez jasne granice između posla i odmora radni dan se često neprimetno produžava.',
        'Psiholozi primećuju da dugotrajna izolacija može oslabiti timski duh i spontanu razmenu ideja.',
        'Kratak razgovor uz kafu u kancelariji neretko rešava problem koji bi preko poruka trajao danima.',
        'Da kompanije nisu uvele hibridni model, mnogim timovima bi bilo teže da zadrže motivaciju.',
        'Hibridni rad omogućava da se dve trećine nedelje provedu u miru kod kuće, a ostatak sa kolegama.',
        'Međutim, uspeh ovog sistema zavisi pre svega od međusobnog poverenja, a ne od stalne kontrole.',
        'Samo kada postoje jasni dogovori, tehnologija zaista služi ljudima umesto da ih opterećuje.',
      ],
      kelimeler: [
        { sr: 'rad na daljinu', tr: 'uzaktan çalışma' },
        { sr: 'jasna granica', tr: 'net sınır' },
        { sr: 'timski duh', tr: 'takım ruhu' },
        { sr: 'hibridni model', tr: 'hibrit model' },
        { sr: 'međusobno poverenje', tr: 'karşılıklı güven' },
      ],
      sorular: [
        {
          tip: 'rf',
          etiket: 'Tačno / Netačno',
          soru: 'Prema tekstu, rad od kuće garantuje da će se radni dan uvek završiti ranije.',
          secenekler: ['Tačno', 'Netačno'],
          dogru: 1,
          aciklama: 'İş ve dinlenme arasında net sınır olmadığında çalışma gününün farkında olmadan uzadığı vurgulanıyor.',
        },
        {
          tip: 'mc',
          etiket: 'Çoktan Seçmeli',
          soru: 'Od čega najviše zavisi uspeh hibridnog modela rada?',
          secenekler: [
            'Od zabrane kratkih pauza',
            'Od međusobnog poverenja i jasnih dogovora',
            'Od rada isključivo noću',
          ],
          dogru: 1,
          aciklama: 'Başarının sürekli denetimden çok karşılıklı güvene ve net anlaşmalara bağlı olduğu söyleniyor.',
        },
        {
          tip: 'baslik',
          etiket: 'En Uygun Başlık',
          soru: 'Koji naslov najbolje odgovara ovom tekstu?',
          secenekler: [
            'Prednosti, rizici i ravnoteža rada na daljinu',
            'Zašto kancelarije više nikada neće postojati',
            'Uputstvo za kupovinu novog računara',
          ],
          dogru: 0,
          aciklama: 'Metin uzaktan ve hibrit çalışmanın yararlarını, risklerini ve denge koşullarını ele alıyor.',
        },
      ],
    },
  ];

  function parcalar() {
    return PARCALAR;
  }

  function uniteIcinParca(uniteNo) {
    const no = Number.isInteger(uniteNo) ? uniteNo : Number(uniteNo);
    if (!Number.isFinite(no) || no < 0) return PARCALAR[0];
    return PARCALAR.find(p => no >= p.uniteAralik[0] && no <= p.uniteAralik[1])
      || PARCALAR[PARCALAR.length - 1];
  }

  function skorlariOku() {
    try {
      const ham = globalThis.localStorage?.getItem(SKOR_ANAHTAR);
      const parsed = ham ? JSON.parse(ham) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function skorKaydet(id, dogru, toplam) {
    const skorlar = skorlariOku();
    const onceki = skorlar[id];
    skorlar[id] = {
      dogru,
      toplam,
      enIyi: Math.max(onceki?.enIyi || 0, dogru),
      tarih: new Date().toISOString(),
    };
    try { globalThis.localStorage?.setItem(SKOR_ANAHTAR, JSON.stringify(skorlar)); } catch {}
    return skorlar;
  }

  return {
    SKOR_ANAHTAR,
    PARCALAR,
    parcalar,
    uniteIcinParca,
    skorlariOku,
    skorKaydet,
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.okumaKutuphanesi;
