'use strict';

/* Çevrimdışı Türkçe → Sırpça kelime ipucu motoru.
   Açılışta icerik/*.md içindeki tüm ## kelime ve ## tanima kayıtlarından ve
   çekirdek temel sözlükten dizin kurar; YALNIZ kartın kendi Sırpça çözümünde
   (oge.cevaplar) doğrulanan karşılıkları tıklanabilir yapar. */
globalThis.kelimeIpucu = (() => {
  const trKucuk = s => String(s || '').normalize('NFC')
    .replace(/I/g, 'ı').replace(/İ/g, 'i').replace(/i\u0307/g, 'i')
    .replace(/[âÂ]/g, 'a').replace(/[îÎ]/g, 'i').replace(/[ûÛ]/g, 'u')
    .toLowerCase();

  const srNorm = s => String(s || '').normalize('NFC').toLowerCase()
    .replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z')
    .replace(/đ/g, 'd').replace(/dj/g, 'd');

  const TR_HARF_RX = /[A-Za-zçğıöşüÇĞİÖŞÜâîûÂÎÛ]/;
  const TR_KELIME_RX = /[A-Za-zČĆŠŽĐčćšžđçğıöşüÇĞİÖŞÜâîûÂÎÛ]+/g;
  const KELIME_PARCA_RX = /([A-Za-zçğıöşüÇĞİÖŞÜâîûÂÎÛ]+(?:[’'][A-Za-zçğıöşüÇĞİÖŞÜâîûÂÎÛ]+)?)/g;
  const SR_KELIME_RX = /[A-Za-zČĆŠŽĐčćšžđ]+/g;

  const IKI_HARF_KOK = new Set([
    'ev', 'iş', 'al', 'ol', 'et', 'ed', 'ye', 'yi', 'de', 'di', 'ad', 'su', 'el',
    'az', 'en', 'ay', 'ön', 'iç', 'üç', 'on', 'bu', 'şu', 've', 'ne', 'ki', 'ya',
    'da', 'an', 'ek', 'ot', 'aç', 'at', 'as', 'aş', 'ak', 'ok', 'un', 'iz', 'öz', 'oy',
    'il', 'is', 'eş', 'es', 'in', 'ün',
  ]);

  const SR_EK_RX = /^(?:m|s|mo|te|ju|e|es|emo|ete|u|i|is|imo|ite|am|as|a|amo|ate|aju|jem|jes|je|jemo|jete|o|la|lo|li|le|cu|ces|ce|cemo|cete|bih|bi|bismo|biste|j|jte|ti|ci|sti|om|em|im|ima|ama|ov|ev|ova|eva|ove|eve|ovi|evi|ih|og|eg|oj|iji|ija|ije|ijeg|ijem|ijoj|ijim|ijih|a|e|i|o|u)?$/;

  const SR_IRREG = {
    biti: ['sam', 'si', 'je', 'smo', 'ste', 'su', 'nisam', 'nisi', 'nije', 'nismo', 'niste', 'nisu', 'jesam', 'jesi', 'jeste', 'jesmo', 'jesu', 'bio', 'bila', 'bilo', 'bili', 'bile', 'budem', 'budes', 'bude', 'budemo', 'budete', 'budu', 'budi', 'budite'],
    ici: ['idem', 'ides', 'ide', 'idemo', 'idete', 'idu', 'isao', 'isla', 'islo', 'isli', 'isle', 'idi', 'idite', 'podjem', 'podjes', 'podje', 'otici'],
    otici: ['odem', 'odes', 'ode', 'odemo', 'odete', 'odu', 'otisao', 'otisla', 'otislo', 'otisli', 'otisle'],
    doci: ['dodem', 'dodes', 'dode', 'dodemo', 'dodete', 'dodu', 'dosao', 'dosla', 'doslo', 'dosli', 'dosle', 'dodi', 'dodite'],
    poci: ['podem', 'podes', 'pode', 'podemo', 'podete', 'podu', 'posao', 'posla', 'poslo', 'posli', 'posle'],
    naci: ['nadem', 'nades', 'nade', 'nademo', 'nadete', 'nadu', 'nasao', 'nasla', 'naslo', 'nasli', 'nasle'],
    izici: ['izadem', 'izades', 'izade', 'izademo', 'izadete', 'izadu', 'izasao', 'izasla', 'izasli'],
    izaci: ['izadem', 'izades', 'izade', 'izademo', 'izadete', 'izadu', 'izasao', 'izasla', 'izasli'],
    uci: ['udem', 'udes', 'ude', 'udemo', 'udete', 'udu', 'usao', 'usla', 'uslo', 'usli', 'usle'],
    hteti: ['hocu', 'hoces', 'hoce', 'hocemo', 'hocete', 'necu', 'neces', 'nece', 'necemo', 'necete', 'cu', 'ces', 'ce', 'cemo', 'cete', 'hteo', 'htela', 'htelo', 'hteli', 'htele'],
    moci: ['mogu', 'mozes', 'moze', 'mozemo', 'mozete', 'mogao', 'mogla', 'moglo', 'mogli', 'mogle'],
    reci: ['kazem', 'kazes', 'kaze', 'kazemo', 'kazete', 'kazu', 'rekao', 'rekla', 'reklo', 'rekli', 'rekle', 'reci', 'recite'],
    kazati: ['kazem', 'kazes', 'kaze', 'kazemo', 'kazete', 'kazu', 'kazao', 'kazala'],
    jesti: ['jedem', 'jedes', 'jede', 'jedemo', 'jedete', 'jedu', 'jeo', 'jela', 'jelo', 'jeli', 'jele', 'jedi', 'jedite'],
    piti: ['pijem', 'pijes', 'pije', 'pijemo', 'pijete', 'piju', 'pio', 'pila', 'pilo', 'pili', 'pile', 'pij', 'pijte'],
    znati: ['znam', 'znas', 'zna', 'znamo', 'znate', 'znaju', 'znao', 'znala', 'znalo', 'znali', 'znale', 'ne znam'],
    imati: ['imam', 'imas', 'ima', 'imamo', 'imate', 'imaju', 'nemam', 'nemas', 'nema', 'nemamo', 'nemate', 'nemaju', 'imao', 'imala', 'imalo', 'imali', 'imale'],
    zeleti: ['zelim', 'zelis', 'zeli', 'zelimo', 'zelite', 'zele', 'zeleo', 'zelela', 'zeleli'],
    morati: ['moram', 'moras', 'mora', 'moramo', 'morate', 'moraju', 'morao', 'morala', 'morali'],
    trebati: ['treba', 'trebam', 'trebas', 'trebamo', 'trebate', 'trebaju', 'trebao', 'trebala'],
    smeti: ['smem', 'smes', 'sme', 'smemo', 'smete', 'smeju', 'smeo', 'smela'],
    videti: ['vidim', 'vidis', 'vidi', 'vidimo', 'vidite', 'vide', 'video', 'videla', 'videlo', 'videli'],
    cuti: ['cujem', 'cujes', 'cuje', 'cujemo', 'cujete', 'cuju', 'cuo', 'cula', 'culi'],
    uzeti: ['uzmem', 'uzmes', 'uzme', 'uzmemo', 'uzmete', 'uzmu', 'uzeo', 'uzela', 'uzeli', 'uzmi'],
    dati: ['dam', 'das', 'da', 'damo', 'date', 'daju', 'dao', 'dala', 'dalo', 'dali', 'daj', 'dajte'],
    pisati: ['pisem', 'pises', 'pise', 'pisemo', 'pisete', 'pisu', 'pisao', 'pisala', 'pisali', 'pisi'],
    citati: ['citam', 'citas', 'cita', 'citamo', 'citate', 'citaju', 'citao', 'citala', 'citali'],
    spavati: ['spavam', 'spavas', 'spava', 'spavamo', 'spavate', 'spavaju', 'spavao', 'spavala'],
    raditi: ['radim', 'radis', 'radi', 'radimo', 'radite', 'rade', 'radio', 'radila', 'radili'],
    govoriti: ['govorim', 'govoris', 'govori', 'govorimo', 'govorite', 'govore', 'govorio', 'govorila'],
    prati: ['perem', 'peres', 'pere', 'peremo', 'perete', 'peru', 'prao', 'prala', 'prali'],
    razumeti: ['razumem', 'razumes', 'razume', 'razumemo', 'razumete', 'razumeju', 'razumeo', 'razumela'],
    uciti: ['ucim', 'ucis', 'uci', 'ucimo', 'ucite', 'uce', 'ucio', 'ucila', 'ucili'],
    stanovati: ['stanujem', 'stanujes', 'stanuje', 'stanujemo', 'stanujete', 'stanuju', 'stanovao', 'stanovala'],
    kupovati: ['kupujem', 'kupujes', 'kupuje', 'kupujemo', 'kupujete', 'kupuju', 'kupovao', 'kupovala'],
    kupiti: ['kupim', 'kupis', 'kupi', 'kupimo', 'kupite', 'kupe', 'kupio', 'kupila', 'kupili'],
    putovati: ['putujem', 'putujes', 'putuje', 'putujemo', 'putujete', 'putuju', 'putovao', 'putovala'],
    verovati: ['verujem', 'verujes', 'veruje', 'verujemo', 'verujete', 'veruju', 'verovao', 'verovala'],
    zvati: ['zovem', 'zoves', 'zove', 'zovemo', 'zovete', 'zovu', 'zvao', 'zvala'],
    cekati: ['cekam', 'cekas', 'ceka', 'cekamo', 'cekate', 'cekaju', 'cekao', 'cekala'],
    pomoci: ['pomognem', 'pomognes', 'pomogne', 'pomognemo', 'pomognete', 'pomognu', 'pomogao', 'pomogla'],
    ja: ['mene', 'me', 'meni', 'mi', 'mnom', 'mnome'],
    ti: ['tebe', 'te', 'tebi', 'ti', 'tobom'],
    on: ['njega', 'ga', 'njemu', 'mu', 'njim', 'njime', 'njem'],
    ona: ['nje', 'je', 'njoj', 'joj', 'nju', 'njom', 'njome'],
    ono: ['njega', 'ga', 'njemu', 'mu', 'njim', 'njime'],
    mi: ['nas', 'nama', 'nam'],
    vi: ['vas', 'vama', 'vam'],
    oni: ['njih', 'ih', 'njima', 'im'],
    one: ['njih', 'ih', 'njima', 'im'],
    moj: ['moja', 'moje', 'mog', 'moga', 'mom', 'mome', 'moju', 'mojim', 'mojoj', 'moji', 'mojih', 'mojima'],
    tvoj: ['tvoja', 'tvoje', 'tvog', 'tvoga', 'tvom', 'tvome', 'tvoju', 'tvojim', 'tvojoj', 'tvoji', 'tvojih', 'tvojima'],
    nas: ['nasa', 'nase', 'naseg', 'nasem', 'nasu', 'nasim', 'nasoj', 'nasi', 'nasih'],
    vas: ['vasa', 'vase', 'vaseg', 'vasem', 'vasu', 'vasim', 'vasoj', 'vasi', 'vasih'],
    njihov: ['njihova', 'njihovo', 'njihovog', 'njihovom', 'njihovu', 'njihovim', 'njihovoj'],
    njegov: ['njegova', 'njegovo', 'njegovog', 'njegovom', 'njegovu', 'njegovim'],
    njen: ['njena', 'njeno', 'njenog', 'njenom', 'njenu', 'njenim'],
    ovaj: ['ova', 'ovo', 'ovog', 'ovoga', 'ovom', 'ovome', 'ovu', 'ovim', 'ovoj', 'ovi', 'ovih'],
    taj: ['ta', 'to', 'tog', 'toga', 'tom', 'tome', 'tu', 'tim', 'toj', 'ti', 'tih'],
    onaj: ['ona', 'ono', 'onog', 'onom', 'onu', 'onim', 'onoj', 'oni', 'onih'],
    sav: ['sva', 'sve', 'svi', 'sveg', 'svem', 'svu', 'svim', 'svih', 'svima'],
    svaki: ['svaka', 'svako', 'svakog', 'svakom', 'svaku', 'svakim'],
    neki: ['neka', 'neko', 'nekog', 'nekom', 'neku', 'nekim'],
    koji: ['koja', 'koje', 'kojeg', 'kojem', 'koju', 'kojim', 'kojoj', 'kojih', 'kojima'],
    dobar: ['dobra', 'dobro', 'dobrog', 'dobrom', 'dobru', 'dobrim', 'bolji', 'bolja', 'bolje', 'najbolji', 'najbolja', 'najbolje'],
    los: ['losa', 'lose', 'losog', 'losoj', 'gori', 'gora', 'gore', 'najgori'],
    veliki: ['velika', 'veliko', 'velik', 'velikog', 'velikom', 'veliku', 'veci', 'veca', 'vece', 'najveci'],
    mali: ['mala', 'malo', 'malog', 'malom', 'malu', 'manji', 'manja', 'manje', 'najmanji'],
    mnogo: ['vise', 'najvise', 'puno'],
    malo: ['manje', 'najmanje'],
    jedan: ['jedna', 'jedno', 'jednog', 'jednom', 'jednu', 'jednim', 'jednoj'],
    dva: ['dve', 'dvaju', 'dvojica'],
  };

  const SR_SKIP = new Set([
    'se', 'da', 'li', 'ne', 'i', 'ili', 'u', 'na', 'od', 'do', 'iz', 'sa', 's',
    'za', 'o', 'po', 'kod', 'k', 'ka', 'uz', 'bez',
  ]);

  const SR_STOP = new Set((
    'ja ti on ona ono mi vi oni one sam si je smo ste su nisam nisi nije nismo niste nisu '
    + 'cu ces ce cemo cete necu neces nece necemo necete bih bi bismo biste '
    + 'moj moja moje tvoj tvoja tvoje nas nasa nase vas vasa vase ovaj ova ovo taj ta to '
    + 'koji koja koje svaki svaka svako sve svi u na iz od do sa kod za o po kroz bez '
    + 'pored ispred iza izmedju iznad ispod i ili ali jer zato sto ako kada kad dok iako '
    + 'da li ne gde odakle kuda kad koliko kako zasto ko sta ovde tamo danas sutra juce '
    + 'jos uvek vec veoma vrlo mnogo malo molim hvala zdravo dobar dan laku noc '
    + 'idem ides ide idemo mogu mozes moze moram moras mora treba zelim zelis zeli '
    + 'radim radis radi govorim govoris pisem pises citam citas spavam jedem pijem znam imam'
  ).split(' '));

  const SORU_EKLERI = new Set((
    'mı mi mu mü mısın misin musun müsün mısınız misiniz musunuz müsünüz '
    + 'mıyım miyim muyum müyüm mıyız miyiz muyuz müyüz mıydı miydi muydu müydü miydiniz'
  ).split(' '));

  const TEMEL_SOZLUK = [
    // Zamirler, iyelik ve soru sözcükleri
    ['jedan / jedna / jedno', 'bir'],
    ['ovaj / ova / ovo / to', 'bu, şu, o'],
    ['svaki / svaka / svako', 'her'],
    ['koji / koja / koje', 'hangi'],
    ['drugi / druga / drugo', 'başka, diğer'],
    ['svoj / sam', 'kendi'],
    ['nijedan / ništa', 'hiç, hiçbir'],
    ['oba / obe', 'her iki'],
    ['ja', 'ben, benim, bana, beni'],
    ['ti', 'sen, senin, sana, seni'],
    ['on', 'o, onun, ona, onu'],
    ['ona', 'o, onun, ona, onu'],
    ['mi', 'biz, bizim, bize, bizi'],
    ['vi / Vi', 'siz, sizin, size, sizi'],
    ['oni / one', 'onlar, onların'],
    ['moj / moja / moje', 'benim'],
    ['tvoj / tvoja / tvoje', 'senin'],
    ['njegov / njen', 'onun'],
    ['naš / naša / naše', 'bizim'],
    ['vaš / vaša / vaše', 'sizin'],
    ['sebe / se', 'kendini, kendini'],
    ['šta / što', 'ne'],
    ['kako', 'nasıl'],
    ['koliko', 'ne kadar, kaç'],
    ['koliko puta', 'kaç kez'],
    ['gde', 'nerede, nereye'],
    ['kuda', 'nereye'],
    ['odakle', 'nereden, nereli'],
    ['kada / kad', 'ne zaman'],
    ['zašto', 'neden, niçin'],
    ['ko', 'kim'],
    ['niko', 'kimse'],
    ['nešto / ništa', 'şey, bir şey, hiçbir şey'],
    ['stvar', 'şey'],

    // Günler ve aylar
    ['ponedeljak', 'pazartesi'],
    ['utorak', 'salı'],
    ['sreda', 'çarşamba'],
    ['četvrtak', 'perşembe'],
    ['petak', 'cuma'],
    ['subota', 'cumartesi'],
    ['nedelja', 'pazar'],
    ['januar', 'ocak'],
    ['februar', 'şubat'],
    ['mart', 'mart'],
    ['april', 'nisan'],
    ['maj', 'mayıs'],
    ['jun', 'haziran'],
    ['jul', 'temmuz'],
    ['avgust', 'ağustos'],
    ['septembar', 'eylül'],
    ['oktobar', 'ekim'],
    ['novembar', 'kasım'],
    ['decembar', 'aralık'],

    // Diller, ülkeler, şehirler
    ['srpski', 'sırpça'],
    ['nemački', 'almanca'],
    ['engleski', 'ingilizce'],
    ['turski', 'türkçe'],
    ['francuski', 'fransızca'],
    ['Srbija', 'sırbistan'],
    ['Turska', 'türkiye'],
    ['Beograd', 'belgrad'],
    ['Novi Sad', 'novi sad'],
    ['Evropa', 'avrupa'],
    ['svet', 'dünya'],
    ['zemlja / država', 'ülke'],
    ['grad', 'şehir'],

    // Zaman ifadeleri ve edatlar
    ['danas', 'bugün'],
    ['sutra', 'yarın'],
    ['juče', 'dün'],
    ['sada / sad', 'şimdi'],
    ['uvek', 'her zaman'],
    ['često', 'sık, sık sık'],
    ['ponekad', 'bazen'],
    ['retko', 'nadiren'],
    ['nikad / nikada', 'asla'],
    ['odmah', 'hemen'],
    ['kasnije', 'sonra, daha sonra'],
    ['ranije / pre', 'önce'],
    ['već', 'artık, çoktan'],
    ['još', 'hâlâ, daha'],
    ['veoma / vrlo', 'çok'],
    ['malo', 'az, biraz'],
    ['mnogo / puno', 'çok, pek çok'],
    ['zajedno', 'birlikte'],
    ['takođe / isto', 'de, da, ayrıca'],
    ['ovde', 'burada'],
    ['tamo', 'orada, oraya'],
    ['nažalost', 'maalesef, ne yazık ki'],
    ['naravno', 'tabii, elbette'],
    ['sigurno / bezbedno', 'kesinlikle, güvenli'],
    ['ujutru', 'sabah, sabahleyin'],
    ['uveče', 'akşam, akşamleyin'],
    ['noću', 'gece'],
    ['dan', 'gün'],
    ['nedelja / sedmica', 'hafta'],
    ['mesec', 'ay'],
    ['godina', 'yıl, sene'],
    ['vreme / sat', 'zaman, saat'],
    ['vikend', 'hafta sonu'],
    ['u / na', 'içinde, de, da, üzerinde'],
    ['sa / s', 'ile, birlikte'],
    ['od', 'den, dan'],
    ['do', 'kadar, e kadar'],
    ['iz', 'den, içinden'],
    ['za', 'için'],
    ['kod', 'yanında, de'],
    ['bez', 'olmadan, sız'],
    ['preko', 'üzerinden, aracılığıyla'],
    ['oko', 'civarında, etrafında'],
    ['zbog', 'nedeniyle, yüzünden'],
    ['uprkos', 'rağmen'],
    ['jer / zato što', 'çünkü'],
    ['iako / mada', 'rağmen, gerçi'],
    ['ako / ukoliko', 'eğer, se'],
    ['ali / nego', 'ama, fakat'],
    ['ili', 'veya, ya da'],
    ['i', 've'],

    // Temel fiiller ve kiplikler
    ['biti', 'olmak'],
    ['imati', 'sahip olmak, var'],
    ['nemati', 'sahip olmamak, yok'],
    ['moći', 'yapabilmek, ebilmek'],
    ['morati', 'zorunda olmak, meli, malı'],
    ['trebati', 'gerekmek, lazım'],
    ['želeti / hteti', 'istemek'],
    ['smeti', 'izni olmak, ebilmek'],
    ['znati', 'bilmek'],
    ['ići', 'gitmek'],
    ['doći / dolaziti', 'gelmek'],
    ['otići', 'ayrılmak, gitmek'],
    ['raditi', 'çalışmak, yapmak'],
    ['učiti', 'öğrenmek, ders çalışmak'],
    ['govoriti / pričati', 'konuşmak'],
    ['pisati', 'yazmak'],
    ['čitati', 'okumak'],
    ['slušati', 'dinlemek'],
    ['čuti', 'duymak'],
    ['gledati / videti', 'izlemek, görmek'],
    ['jesti', 'yemek'],
    ['piti', 'içmek'],
    ['spavati', 'uyumak'],
    ['stanovati / živeti', 'oturmak, yaşamak'],
    ['kupiti / kupovati', 'satın almak'],
    ['platiti / plaćati', 'ödemek'],
    ['putovati', 'seyahat etmek'],
    ['tražiti', 'aramak'],
    ['naći / pronalaziti', 'bulmak'],
    ['dati / davati', 'vermek'],
    ['uzeti / uzimati', 'almak'],
    ['pomoći / pomagati', 'yardım etmek'],
    ['čekati', 'beklemek'],
    ['početi / počinjati', 'başlamak'],
    ['završiti', 'bitirmek'],
    ['ostati / ostajati', 'kalmak'],
    ['razumeti', 'anlamak'],
    ['misliti', 'düşünmek, sanmak'],
    ['verovati', 'inanmak'],
    ['reći / kazati', 'söylemek, demek'],
    ['pitati', 'sormak'],
    ['odgovoriti', 'cevaplamak'],
    ['otvoriti', 'açmak'],
    ['zatvoriti', 'kapatmak'],
    ['voleti', 'sevmek'],
    ['zaboraviti', 'unutmak'],
    ['sećati se', 'hatırlamak'],

    // Sık kullanılan adlar ve sıfatlar
    ['dobar / dobra / dobro', 'iyi'],
    ['loš / loša / loše', 'kötü'],
    ['veliki / velika / veliko', 'büyük'],
    ['mali / mala / malo', 'küçük'],
    ['nov / nova / novo', 'yeni'],
    ['star / stara / staro', 'eski, yaşlı'],
    ['lep / lepa / lepo', 'güzel'],
    ['važan / važna / važno', 'önemli'],
    ['moguć / moguće', 'mümkün'],
    ['težak / teško', 'zor, ağır'],
    ['lak / lako', 'kolay, hafif'],
    ['brz / brzo', 'hızlı'],
    ['skup / skupo', 'pahalı'],
    ['jeftin / jeftino', 'ucuz'],
    ['zanimljiv', 'ilginç'],
    ['tačan / tačno', 'doğru, kesin'],
    ['kuća / dom', 'ev'],
    ['stan', 'daire'],
    ['soba', 'oda'],
    ['sto', 'masa'],
    ['stolica', 'sandalye'],
    ['vrata', 'kapı'],
    ['prozor', 'pencere'],
    ['posao / rad', 'iş, çalışma'],
    ['škola', 'okul'],
    ['fakultet', 'üniversite, fakülte'],
    ['ispit', 'sınav'],
    ['knjiga', 'kitap'],
    ['reč', 'kelime'],
    ['rečenica', 'cümle'],
    ['tekst', 'metin'],
    ['jezik', 'dil'],
    ['pitanje', 'soru'],
    ['odgovor', 'cevap'],
    ['problem', 'sorun, problem'],
    ['pomoć', 'yardım'],
    ['cena', 'fiyat'],
    ['novac / pare', 'para'],
    ['kafa', 'kahve'],
    ['voda', 'su'],
    ['hleb', 'ekmek'],
    ['prijatelj / prijateljica', 'arkadaş'],
    ['porodica', 'aile'],
    ['ime', 'ad, isim'],
    ['voz', 'tren'],
    ['autobus', 'otobüs'],
    ['stanica', 'istasyon, durak'],
    ['karta / ulaznica', 'bilet'],
    ['lekar / doktor', 'doktor'],
    ['bolnica', 'hastane'],
    ['odmor', 'tatil'],
  ];

  let tekDizin = new Map();
  let obekDizin = new Map();

  function srKokleri(w) {
    const tam = new Set([w]);
    const govde = new Set([w]);
    if (SR_IRREG[w]) for (const x of SR_IRREG[w]) tam.add(x);

    if (w.endsWith('ti') && w.length >= 4) {
      const st = w.slice(0, -2);
      govde.add(st);
      if (w.endsWith('ovati') && w.length >= 6) govde.add(w.slice(0, -5) + 'uj');
      else if ((w.endsWith('ivati') || w.endsWith('evati')) && w.length >= 6) govde.add(w.slice(0, -5) + 'uj');
      else if ((w.endsWith('ati') || w.endsWith('iti') || w.endsWith('eti')) && w.length >= 5) govde.add(w.slice(0, -3));
    } else if (w.endsWith('ci') && w.length >= 4) {
      govde.add(w.slice(0, -2));
    } else if ((w.endsWith('a') || w.endsWith('e') || w.endsWith('o') || w.endsWith('i') || w.endsWith('u')) && w.length >= 4) {
      govde.add(w.slice(0, -1));
    }
    return { tam, govde };
  }

  function srAlternatifGruplari(srMetin) {
    const out = [];
    const parcalar = String(srMetin || '').split(/\s+\|\s+|\s+\/\s+/);
    for (const ham of parcalar) {
      const goster = ham.trim();
      if (!goster) continue;
      const govde = goster.replace(/\([^()]*\)/g, ' ');
      const hamKelimeler = (govde.match(SR_KELIME_RX) || []).map(srNorm);
      const icerik = hamKelimeler.filter(w => !SR_SKIP.has(w));
      const secilen = icerik.length ? icerik : hamKelimeler;
      if (!secilen.length) continue;
      out.push({ goster, gruplar: secilen.map(srKokleri) });
    }
    return out;
  }

  function srTekCiftVurus(kokBilgi, cevapToklar) {
    const { tam, govde } = kokBilgi;
    let en = 0;
    for (const at of cevapToklar) {
      if (tam.has(at) || govde.has(at)) return 3;
    }
    for (const st of govde) {
      if (st.length < 3) continue;
      for (const at of cevapToklar) {
        if (at.startsWith(st) && SR_EK_RX.test(at.slice(st.length))) {
          en = Math.max(en, 2);
        } else if (st.length >= 4 && at.length >= st.length && at.startsWith(st)) {
          en = Math.max(en, 1);
        } else if (st.length >= 5 && at.startsWith(st.slice(0, -1))) {
          en = Math.max(en, 1);
        }
      }
    }
    return en;
  }

  function cevapPuani(gruplar, cevapToklar) {
    if (!gruplar?.length) return 0;
    let toplam = 0;
    for (const kokBilgi of gruplar) {
      const vurus = srTekCiftVurus(kokBilgi, cevapToklar);
      if (!vurus) return 0;
      toplam += vurus;
    }
    return 100 + toplam * 6 + (gruplar.length === 1 ? 10 : 18);
  }

  const YUMUSAMA = { t: 'd', p: 'b', 'ç': 'c', k: 'ğ' };

  function trFiilKokleri(p) {
    const out = [{ kok: p, yumusama: false, daralma: false }];
    if ((p.endsWith('mak') || p.endsWith('mek')) && p.length > 4) {
      const st = p.slice(0, -3);
      out.push({ kok: st, yumusama: false, daralma: false });
      const son = st[st.length - 1];
      if (YUMUSAMA[son]) out.push({ kok: st.slice(0, -1) + YUMUSAMA[son], yumusama: true, daralma: false });
      if (st.endsWith('e') && st.length >= 3) {
        out.push({ kok: st.slice(0, -1) + 'i', yumusama: false, daralma: true });
        out.push({ kok: st.slice(0, -1) + 'ü', yumusama: false, daralma: true });
      }
      if (st.endsWith('a') && st.length >= 3) {
        out.push({ kok: st.slice(0, -1) + 'ı', yumusama: false, daralma: true });
        out.push({ kok: st.slice(0, -1) + 'u', yumusama: false, daralma: true });
      }
      if (st === 'de') out.push({ kok: 'di', yumusama: false, daralma: true });
      if (st === 'ye') out.push({ kok: 'yi', yumusama: false, daralma: true });
    }
    return out;
  }

  const TR_UNLU = new Set(['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü']);
  const TR_DAR = new Set(['ı', 'i', 'u', 'ü']);

  function trIsimKokleri(p) {
    const out = [{ kok: p, yumusama: false }];
    if (p.length >= 3) {
      const son = p[p.length - 1];
      if (YUMUSAMA[son]) out.push({ kok: p.slice(0, -1) + YUMUSAMA[son], yumusama: true });
    }
    if (p.length >= 4) {
      const a = p[p.length - 3], b = p[p.length - 2], c = p[p.length - 1];
      if (!TR_UNLU.has(a) && TR_DAR.has(b) && !TR_UNLU.has(c)) {
        out.push({ kok: p.slice(0, -2) + c, yumusama: false });
      }
    }
    return out;
  }

  function iyelikSoy(w) {
    const out = trIsimKokleri(w).map(x => x.kok);
    if (w.length >= 4 && /(?:sonu|günü|kodu|zamanı|yüzü|başı|yeri|adı|içi|dışı|altı|üstü|önü|yanı|arkası|karşısı|ortası|yarısı|çalışmaları)$/.test(w)) {
      if (w.endsWith('çalışmaları')) out.push(w.slice(0, -4));
      else if (w.endsWith('sı') || w.endsWith('si') || w.endsWith('su') || w.endsWith('sü')) out.push(w.slice(0, -2));
      else out.push(w.slice(0, -1));
    }
    return [...new Set(out)];
  }

  function dizineEkle(harita, anahtar, kayit) {
    if (!anahtar) return;
    let liste = harita.get(anahtar);
    if (!liste) { liste = []; harita.set(anahtar, liste); }
    liste.push(kayit);
  }

  const YARDIMCI_FIIL = new Set(['etmek', 'olmak', 'yapmak', 'vermek', 'almak']);

  function ekleTekEslesme(srAltlar, trMetin, temelMi) {
    const trTemiz = String(trMetin || '').replace(/\([^()]*\)/g, ' ');
    const parcalar = trTemiz.split(/[,;/]/).map(x => trKucuk(x).replace(/\s+/g, ' ').trim()).filter(Boolean);
    for (const alt of srAltlar) {
      for (const p of parcalar) {
        const toklar = p.split(' ').filter(Boolean);
        const son = toklar[toklar.length - 1] || '';
        const fiilMi = son.endsWith('mak') || son.endsWith('mek');
        const baz = { goster: alt.goster, gruplar: alt.gruplar, temel: temelMi };
        dizineEkle(obekDizin, p, { ...baz, yumusama: false, daralma: false });
        if (toklar.length === 1) {
          const w = toklar[0];
          const kokBilgileri = fiilMi ? trFiilKokleri(w) : trIsimKokleri(w);
          for (const { kok, yumusama, daralma } of kokBilgileri) {
            dizineEkle(tekDizin, kok, { ...baz, yumusama, daralma: Boolean(daralma) });
          }
        } else if (toklar.length === 2) {
          const w1s = trIsimKokleri(toklar[0]).map(x => x.kok);
          const w2s = fiilMi ? trFiilKokleri(toklar[1]) : iyelikSoy(toklar[1]).map(k => ({ kok: k, yumusama: false, daralma: false }));
          for (const a of w1s) {
            for (const { kok: b, yumusama, daralma } of w2s) {
              dizineEkle(obekDizin, a + ' ' + b, { ...baz, yumusama, daralma: Boolean(daralma) });
            }
          }
          if (YARDIMCI_FIIL.has(toklar[1])) {
            dizineEkle(tekDizin, toklar[0], { ...baz, yumusama: false, daralma: false });
          }
        } else if (toklar.length === 3) {
          const w3s = fiilMi ? trFiilKokleri(toklar[2]) : trIsimKokleri(toklar[2]);
          for (const { kok: c, yumusama, daralma } of w3s) {
            dizineEkle(obekDizin, toklar[0] + ' ' + toklar[1] + ' ' + c, { ...baz, yumusama, daralma: Boolean(daralma) });
          }
        }
      }
    }
  }

  function ekleKayit(srMetin, trMetin, temelMi = false) {
    const srParca = String(srMetin || '').split(/\s+\/\s+/);
    const trParca = String(trMetin || '').split(/\s+\/\s+/);
    if (srParca.length > 1 && srParca.length === trParca.length && !String(srMetin).includes('|')) {
      for (let i = 0; i < srParca.length; i++) {
        const altlar = srAlternatifGruplari(srParca[i]);
        if (altlar.length) ekleTekEslesme(altlar, trParca[i], temelMi);
      }
      return;
    }
    const altlar = srAlternatifGruplari(srMetin);
    if (altlar.length) ekleTekEslesme(altlar, trMetin, temelMi);
  }

  function kur(uniteler) {
    tekDizin = new Map();
    obekDizin = new Map();
    for (const u of uniteler || []) {
      for (const k of u.kartlar || []) {
        if (k.tur !== 'kelime' && k.tur !== 'tanima') continue;
        const oge = k.ogeler?.[0];
        if (!oge) continue;
        if (k.tur === 'kelime') ekleKayit(oge.cevap, oge.soru, false);
        else ekleKayit(oge.soru, oge.cevap, false);
      }
    }
    for (const [sr, tr] of TEMEL_SOZLUK) ekleKayit(sr, tr, true);
  }

  function turkceBolumMu(bolum, cevapMetni) {
    if (!bolum || /[čćšžđČĆŠŽĐ]/.test(bolum)) return false;
    const toklar = bolum.match(TR_KELIME_RX) || [];
    if (toklar.length < 2) return false;
    const kucukler = toklar.map(w => srNorm(w));
    const srVurus = kucukler.filter(w => SR_STOP.has(w)).length;
    if (srVurus >= 2) return false;
    if (srVurus === 1 && !/[çğıöşüÇĞİÖŞÜâîûÂÎÛ]/.test(bolum)) return false;
    const cevapKume = new Set((String(cevapMetni || '').match(SR_KELIME_RX) || []).map(srNorm));
    const ortusme = kucukler.filter(w => w.length >= 2 && cevapKume.has(w)).length;
    if (ortusme / toklar.length >= 0.5) return false;
    return true;
  }

  function enIyiAday(liste, cevapToklar, bazPuan, ek = '', kok = '') {
    let en = null;
    for (const k of liste) {
      if (ek) {
        if (kok.length < 3 && !IKI_HARF_KOK.has(kok)) continue;
        if (k.daralma && !ek.startsWith('yor')) continue;
        if (k.yumusama && !/^[aeıioöuü]/.test(ek)) continue;
      }
      const cp = cevapPuani(k.gruplar, cevapToklar);
      if (!cp) continue;
      const puan = cp + bazPuan + (k.temel ? 0 : 2);
      if (!en || puan > en.puan) en = { puan, goster: k.goster };
    }
    return en;
  }

  function gramerIpucuKontrol(kucuk, cevapMetni, cevapToklar) {
    if (SORU_EKLERI.has(kucuk) && /\?/.test(cevapMetni)) {
      return 'Soru (da li / li)';
    }
    if (kucuk === 'daha' && cevapToklar.some(t => t === 'bolje' || t === 'bolji' || t === 'vise'
      || (t.length >= 5 && /(?:iji|ija|ije|ijeg|ijem)$/.test(t)))) {
      return 'Komparativ (-iji/-ji / više)';
    }
    if (kucuk === 'en' && cevapToklar.some(t => t.startsWith('naj') && t.length >= 5)) {
      return 'Superlativ (naj-)';
    }
    return null;
  }

  function duzBolumuIsle(bolum, cevapMetni, cevapToklar) {
    const ham = bolum.split(KELIME_PARCA_RX);
    const tokenler = [];
    for (let i = 0; i < ham.length; i++) {
      if (!ham[i]) continue;
      if (i % 2 === 1) {
        const kok = trKucuk(ham[i].split(/[’']/)[0]);
        tokenler.push({ tip: 'kelime', metin: ham[i], kucuk: kok });
      } else {
        tokenler.push({ tip: 'ayir', metin: ham[i] });
      }
    }

    const parcalar = [];
    let ipucuVar = false;
    let i = 0;
    while (i < tokenler.length) {
      const t = tokenler[i];
      if (t.tip !== 'kelime') {
        parcalar.push({ metin: t.metin });
        i++;
        continue;
      }

      const ara1 = tokenler[i + 1], t2 = tokenler[i + 2];
      const ara2 = tokenler[i + 3], t3 = tokenler[i + 4];
      const ciftVar = ara1?.tip === 'ayir' && /^\s+$/.test(ara1.metin) && t2?.tip === 'kelime';
      const ucluVar = ciftVar && ara2?.tip === 'ayir' && /^\s+$/.test(ara2.metin) && t3?.tip === 'kelime';

      let esl = null;
      if (ucluVar) {
        const w1 = t.kucuk, w2 = t2.kucuk, w3 = t3.kucuk;
        for (let l3 = w3.length; l3 >= 2; l3--) {
          const kok3 = w3.slice(0, l3);
          const liste = obekDizin.get(`${w1} ${w2} ${kok3}`);
          if (!liste) continue;
          const aday = enIyiAday(liste, cevapToklar, 140 + l3, w3.slice(l3), kok3);
          if (aday && (!esl || aday.puan > esl.puan)) esl = { ...aday, uzunluk: 5 };
        }
      }
      if (!esl && ciftVar) {
        const w1 = t.kucuk, w2 = t2.kucuk;
        for (let l1 = w1.length; l1 >= 2; l1--) {
          const p1 = w1.slice(0, l1);
          for (let l2 = w2.length; l2 >= 2; l2--) {
            const kok2 = w2.slice(0, l2);
            const liste = obekDizin.get(`${p1} ${kok2}`);
            if (!liste) continue;
            const aday = enIyiAday(liste, cevapToklar, 90 + l1 + l2, w2.slice(l2), kok2);
            if (aday && (!esl || aday.puan > esl.puan)) esl = { ...aday, uzunluk: 3 };
          }
        }
      }
      if (!esl) {
        const w = t.kucuk;
        const tamListe = obekDizin.get(w);
        if (tamListe) {
          const aday = enIyiAday(tamListe, cevapToklar, 50 + w.length * 2, '', w);
          if (aday) esl = { ...aday, uzunluk: 1 };
        }
        for (let l = w.length; l >= 2; l--) {
          const kok = w.slice(0, l);
          if (l === 2 && !IKI_HARF_KOK.has(kok)) continue;
          const liste = tekDizin.get(kok);
          if (!liste) continue;
          const aday = enIyiAday(liste, cevapToklar, l * 3 - (w.length - l), w.slice(l), kok);
          if (aday && (!esl || aday.puan > esl.puan)) esl = { ...aday, uzunluk: 1 };
        }
      }
      if (!esl) {
        const gramer = gramerIpucuKontrol(t.kucuk, cevapMetni, cevapToklar);
        if (gramer) esl = { goster: gramer, uzunluk: 1 };
      }

      if (esl) {
        const metin = tokenler.slice(i, i + esl.uzunluk).map(x => x.metin).join('');
        parcalar.push({ metin, ipucu: esl.goster });
        ipucuVar = true;
        i += esl.uzunluk;
      } else {
        parcalar.push({ metin: t.metin });
        i++;
      }
    }
    return { parcalar, ipucuVar };
  }

  function bolumuIsle(bolum, cevapMetni, cevapToklar) {
    const parcalar = [];
    let ipucuVar = false;
    const onEk = bolum.match(/^(\s*Cümle:\s+)(.+)$/i);
    let kalan = bolum;
    if (onEk) {
      parcalar.push({ metin: onEk[1] });
      kalan = onEk[2];
    }
    for (const parca of kalan.split(/(\([^()]*\))/g)) {
      if (!parca) continue;
      if (parca.startsWith('(') && parca.endsWith(')')) {
        parcalar.push({ metin: parca });
      } else {
        const res = duzBolumuIsle(parca, cevapMetni, cevapToklar);
        parcalar.push(...res.parcalar);
        if (res.ipucuVar) ipucuVar = true;
      }
    }
    return { parcalar, ipucuVar };
  }

  function ipucuAyir(s) {
    const m = String(s || '').match(/^(.*\S)\s*\(([^()]*)\)\s*$/);
    return m ? { govde: m[1], ipucu: m[2] } : { govde: String(s || ''), ipucu: '' };
  }

  const CEVIR_ONEK_RX = /^Türkçedeki\s+(?:"[^"]+"\s+)?(?:cümleyi|cümlesini)\s+(?:hatasız\s+)?Sırpçaya\s+çevir:\s*/i;

  function parcalaraAyir(kart, oge) {
    if (!oge || oge.tip !== 'cift' || (kart?.tur !== 'kalip' && kart?.tur !== 'kural')) return null;
    const { govde: hamGovde, ipucu } = ipucuAyir(oge.soru);
    const govde = hamGovde.replace(CEVIR_ONEK_RX, '').trim();
    if (govde.includes('→')) return null;
    const toplamKelime = (govde.match(TR_KELIME_RX) || []).length;
    if (toplamKelime < 2) return null;

    const cevapMetni = (oge.cevaplar || [oge.cevap || '']).join(' ');
    const cevapToklar = srNorm(cevapMetni).match(/[a-z]+/g) || [];
    if (!cevapToklar.length) return null;

    const parcalar = [];
    let ipucuVar = false;

    if (kart.tur === 'kalip') {
      const res = bolumuIsle(govde, cevapMetni, cevapToklar);
      parcalar.push(...res.parcalar);
      ipucuVar = res.ipucuVar;
    } else {
      const turlar = govde.split(/(?=\b[A-Z]:\s)/);
      for (const tur of turlar) {
        if (!tur) continue;
        if (turkceBolumMu(tur, cevapMetni)) {
          const res = bolumuIsle(tur, cevapMetni, cevapToklar);
          parcalar.push(...res.parcalar);
          if (res.ipucuVar) ipucuVar = true;
        } else if (/\s—\s/.test(tur)) {
          for (const alt of tur.split(/(?=\s—\s)/)) {
            if (!alt) continue;
            if (turkceBolumMu(alt, cevapMetni)) {
              const res = bolumuIsle(alt, cevapMetni, cevapToklar);
              parcalar.push(...res.parcalar);
              if (res.ipucuVar) ipucuVar = true;
            } else {
              parcalar.push({ metin: alt });
            }
          }
        } else {
          parcalar.push({ metin: tur });
        }
      }
    }

    return { parcalar, ipucuMetni: ipucu, ipucuVar };
  }

  function soruHtml(kart, oge, escFn) {
    const sonuc = parcalaraAyir(kart, oge);
    if (!sonuc) return null;
    const kacis = typeof escFn === 'function' ? escFn : s => String(s ?? '');
    const govdeHtml = sonuc.parcalar.map(p => (p.ipucu
      ? `<button type="button" class="kelime-ipucu" data-ipucu="${kacis(p.ipucu)}" data-kelime="${kacis(p.metin)}" aria-expanded="false">${kacis(p.metin)}</button>`
      : kacis(p.metin))).join('');
    const ipucuHtml = sonuc.ipucuMetni ? ` <span class="ipucu">(${kacis(sonuc.ipucuMetni)})</span>` : '';
    return { html: govdeHtml + ipucuHtml, ipucuVar: sonuc.ipucuVar };
  }

  return {
    kur,
    parcalaraAyir,
    soruHtml,
    _ic: {
      trKucuk,
      srNorm,
      srKokleri,
      srAlternatifGruplari,
      cevapPuani,
      trFiilKokleri,
      trIsimKokleri,
      turkceBolumMu,
      TR_HARF_RX,
      TEMEL_SOZLUK,
    },
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.kelimeIpucu;
