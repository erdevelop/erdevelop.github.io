/* erdevelop · Kapı ve kategori sayfaları üreticisi
   Tools.html'deki araç gruplarını okuyup her grup için ayrı bir kategori sayfası (ör. /hesaplama-araclari/) ve
   üç kapı sayfası (/araclar/, /muhendislik/, /ogren/) üretir. Görünüm /css/portal.css, üst menü /js/portal.js.
   Tools.html'de bir araç eklenince ya da değişince bu sayfalar da güncellenir; site-indeks iş akışı her push'ta çalıştırır.
   Eğitimler (/egitimler/) ve yapay zekâ (/yapay-zeka/) sayfaları kendi üreticilerinde.
   Elle: node .github/indeks/kategoriler.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SITE = 'https://erdevelop.com/';

/* grup → sayfa. Sıra, sayfalar arası gezinme çubuğunun sırasıdır. */
export const KATEGORI = [
  { id: 'calc', yol: 'hesaplama-araclari', kisa: ['Hesaplama', 'Calculators'],
    baslik: ['Günlük Hesaplama Araçları: Yüzde, Tarih, Yaş, Birim, Alan', 'Everyday Calculators: Percentages, Dates, Age, Units, Area'],
    aciklama: ['Yüzde, iki tarih arası gün, iş günü, yaş, birim çevirme, alan ve hacim, ortalama, orantı, yakıt ve elektrik tüketimi. Ücretsiz, üyeliksiz; her hesabın nasıl yapıldığı da anlatılıyor.', 'Percentages, days between dates, working days, age, unit conversion, area and volume, averages, ratios, fuel and electricity use. Free, no sign-up, with each calculation explained.'],
    yazi: [['Bu sayfadaki hesaplayıcılar günlük hayatta sık gereken hesapları toplar: yüzde ve orantı, tarih ve yaş, birim çevirme, alan ve hacim, yakıt ve elektrik tüketimi. Her araç sonucu anında gösterir, altında da hesabın hangi formülle yapıldığını anlatır.', 'Maaş, vergi, kredi ve faiz hesapları artık kendi bölümlerinde: Para ve Maaş.'],
      ['These calculators gather everyday sums: percentages and ratios, dates and age, unit conversion, area and volume, fuel and electricity use. Each tool shows the result instantly and explains the formula below it.', 'Salary, tax, loan and interest calculators now have their own section: Money & Salary.']] },
  { id: 'saglik', yol: 'saglik-hesaplama', kisa: ['Sağlık', 'Health'],
    baslik: ['Sağlık Hesaplama Araçları: VKİ, İdeal Kilo, Kalori, Yağ Oranı, Gebelik Haftası', 'Health Calculators: BMI, Ideal Weight, Calories, Body Fat, Pregnancy Week'],
    aciklama: ['Vücut kitle indeksi, ideal kilo, günlük kalori ve bazal metabolizma, vücut yağ oranı, günlük su ihtiyacı, gebelik haftası ve yumurtlama dönemi hesapları. Ücretsiz, üyeliksiz; formüller ve kaynaklar her sayfada.', 'Body mass index, ideal weight, daily calories and BMR, body fat, water intake, pregnancy week and ovulation calculators. Free, no sign-up; formulas and sources on every page.'],
    yazi: [['Bu bölümdeki hesaplar kilo, beslenme ve gebelikle ilgili en sık sorulan sorulara hızlı bir ilk yanıt verir: boyuma göre kaç kilo olmalıyım, günde kaç kalori almalıyım, kaç litre su içmeliyim, kaç haftalık gebeyim. Her sayfa hesabın hangi bilimsel formülle yapıldığını, bir örneğini ve kaynaklarını gösterir; değerler tarayıcında hesaplanır, hiçbir yere gönderilmez.', 'Sonuçlar ortalama bir yetişkin için tahmindir ve tıbbi tavsiye yerine geçmez. Hastalık, gebelik, emzirme ve 18 yaş altı gibi durumlarda doktorunun ya da diyetisyeninin önerisine uy.'],
      ['These calculators give a quick first answer to common questions about weight, nutrition and pregnancy: how much should I weigh, how many calories do I need, how much water should I drink, how many weeks pregnant am I. Each page shows the scientific formula, a worked example and its sources; everything is calculated in your browser.', 'Results are estimates for an average adult and are not medical advice. Follow your doctor or dietitian in case of illness, pregnancy, breastfeeding or for under-18s.']] },
  { id: 'okul', yol: 'not-hesaplama', kisa: ['Okul ve not', 'School grades'],
    baslik: ['Not Hesaplama Araçları: Takdir Teşekkür, Sınıf Geçme, OBP, GANO, Vize Final', 'Grade Calculators: Honours, Promotion, OBP, GPA, Midterm & Final'],
    aciklama: ['e-Okul ders puanı, takdir ve teşekkür, lise sınıf geçme, diploma notu ve OBP, üniversite not ortalaması (GANO) ve vize-final hesapları. MEB ve ÖSYM kurallarıyla, ücretsiz ve üyeliksiz.', 'Course grade, honour certificates, high school promotion, diploma grade and OBP, university GPA and midterm-final calculators. Free, no sign-up.'],
    yazi: [['Okul döneminde en sık sorulan not soruları tek yerde: bu dersten kaç aldım, takdir alabilir miyim, sınıfı geçer miyim, diploma notum YKS’ye kaç puan ekler, finalden kaç almalıyım. Lise hesapları MEB Ortaöğretim Kurumları Yönetmeliği’ne, OBP hesabı ÖSYM kılavuzuna göre yapılır; her sayfada ilgili madde ve bir örnek yer alır.', 'Kesin puan ve kararlar okulun e-Okul kayıtlarına ve kurul kararlarına göre verilir; üniversitelerde kendi eğitim-öğretim yönetmeliğine bak.'],
      ['The grade questions students ask most, in one place: what did I get in this course, can I get an honour certificate, will I pass the year, how much does my diploma grade add to the university exam, what do I need in the final. High school calculations follow the Ministry of Education regulation, OBP follows the ÖSYM guide.', 'Official grades and decisions come from your school’s records; universities follow their own regulations.']] },
  { id: 'zaman', yol: 'zaman-araclari', kisa: ['Zaman', 'Time'],
    baslik: ['Zaman Araçları: Kronometre, Geri Sayım, Dünya Saatleri, Saat Farkı, Pomodoro', 'Time Tools: Stopwatch, Timer, World Clock, Time Zones, Pomodoro'],
    aciklama: ['Online kronometre, alarmlı geri sayım sayacı, bayrama ve yılbaşına kaç gün kaldı, dünya saatleri, saat farkı ve toplantı planlayıcı, pomodoro sayacı ve saat hesaplama. Ücretsiz, üyeliksiz, tarayıcıda çalışır.', 'Online stopwatch, countdown timer with alarm, days until holidays, world clock, time zone converter and meeting planner, pomodoro timer and time calculator. Free, no sign-up.'],
    yazi: [['Bu bölümdeki araçlar zamanı ölçmek, saymak ve çevirmek için: sporda ya da deneyde tur almak, yemek ya da sınav için zamanlayıcı kurmak, bir güne kaç gün kaldığını görmek, yurt dışındaki bir toplantının saatini bulmak, odaklanarak çalışmak ve çalışma saatlerini toplamak. Sayaçlar başladığın anı esas aldığı için sekmeyi değiştirsen ya da sayfayı yenilesen de doğru saymaya devam eder.', 'Ayarların ve listelerin yalnızca bu cihazda saklanır; hiçbir şey sunucuya gönderilmez.'],
      ['These tools measure, count and convert time: lap timing for sport or experiments, a timer for cooking or exams, days until a date, the time of a meeting abroad, focused work sessions and adding up working hours. Timers are based on the moment you started, so they stay accurate if you switch tabs or reload.', 'Your settings and lists are stored only on this device.']] },
  { id: 'maas', yol: 'maas-hesaplari', kisa: ['Maaş ve çalışma', 'Salary & work'],
    baslik: ['Maaş Hesaplama 2027: Brüt Net Maaş, Kıdem Tazminatı, Fazla Mesai, Emeklilik', 'Salary Calculators 2027: Gross to Net, Severance, Overtime, Retirement'],
    aciklama: ['Güncel parametrelerle brüt-net maaş, kıdem ve ihbar tazminatı, fazla mesai, yıllık izin, emeklilik tarihi, saatlik ücret ve serbest meslek makbuzu hesapları. Ücretsiz ve üyeliksiz.', 'Gross-to-net salary, severance and notice pay, overtime, annual leave, retirement date, hourly rate and freelance receipt calculations with current parameters. Free, no sign-up.'],
    yazi: [['Çalışma hayatında en sık sorulan hesaplar tek yerde: maaşımın neti ne kadar, işten ayrılırsam ne kadar tazminat alırım, fazla mesai ücreti nasıl hesaplanır, kaç gün iznim var, ne zaman emekli olurum. Hesaplar 2027 asgari ücreti, gelir vergisi dilimleri, SGK oranları ve açıklanan son kıdem tavanıyla yapılır; her sayfanın altında kullanılan değerler ve son kontrol tarihi yazar.', 'Sonuçlar bilgi amaçlıdır; bordro, tazminat ya da emeklilik için kesin tutarı işvereninden, SGK’dan ya da bir mali müşavirden doğrula.'],
      ['The questions people ask most at work, in one place: what is my net pay, how much severance do I get, how is overtime paid, how many days of leave do I have, when can I retire. Calculations use the 2027 minimum wage, income tax brackets and social security rates, and the latest announced severance ceiling; each page lists the values used and when they were last checked.', 'Results are for information only; confirm exact amounts with your employer, the social security office or an accountant.']] },
  { id: 'vergi', yol: 'vergi-kredi-hesaplari', kisa: ['Vergi, kredi ve faiz', 'Tax, loans & interest'],
    baslik: ['KDV, Kredi, Faiz ve Kira Artışı Hesaplama 2027', 'VAT, Loan, Interest and Rent Increase Calculators 2027'],
    aciklama: ['KDV ve KDV tevkifatı, kredi taksiti, kredi kartı borcu, gecikme ve yasal faiz, mevduat faizi, kira artışı, enflasyon, döviz ve altın, kâr marjı ve teklif hesapları. Ücretsiz ve üyeliksiz.', 'VAT and VAT withholding, loan instalments, credit card debt, late and statutory interest, deposit interest, rent increases, inflation, currency and gold, margins and quotes. Free, no sign-up.'],
    yazi: [['Para ile ilgili günlük kararlar için hesaplar: faturaya KDV ekle ya da ayır, kredinin taksitini ve toplam maliyetini gör, kart borcunun asgari ödemeyle ne zaman biteceğini hesapla, gecikmiş bir alacağın faizini dönem dönem bul, kira artışını yasal sınıra göre kontrol et, paranın enflasyon karşısındaki değerini ölç.', 'Oranlar (KDV, KKDF-BSMV, yasal faiz, gecikme zammı, TÜFE) yıl içinde değişebilir. Her sayfanın altında hangi oranların hangi tarihten beri geçerli olduğu yazar; önemli kararlarda resmî kaynaktan kontrol et.'],
      ['Calculators for everyday money decisions: add or extract VAT, see a loan’s instalment and total cost, work out when card debt ends with minimum payments, find interest on a late payment period by period, check a rent increase against the legal cap and measure money against inflation.', 'Rates such as VAT, loan taxes, statutory interest, late-payment surcharge and CPI change during the year. Each page lists the rates used and since when; check the official source before an important decision.']] },
  { id: 'lang', yol: 'dil-ogren', kisa: ['Dil kulüpleri', 'Language clubs'],
    baslik: ['Ücretsiz Dil Öğren: İngilizce, Almanca, Fransızca Kulüpleri ve Kelime Defteri', 'Learn Languages Free: English, German and French Clubs and a Word Notebook'],
    aciklama: ['Arkadaşlarınla birlikte İngilizce, Almanca ve Fransızca çalış: günlük kelimeler, konuşma, görevler, oda yarışmaları ve kelime defteri; teknik ve yapay zekâ İngilizcesi eğitimleri.', 'Study English, German and French with friends: daily words, conversation, quests, room competitions and a word notebook; technical and AI English courses.'],
    yazi: [['Dil kulüpleri, arkadaşlarınla aynı odaya katılıp her gün birkaç dakika çalışmanı sağlar: yeni kelimeler, kısa konuşma kalıpları, tekrar kartları, günlük ve haftalık görevler, oda içi yarışma. Kelime Notu ile kendi kelime defterini tutabilir, teknik İngilizce eğitimiyle iş hayatında gereken terimleri öğrenebilirsin.', 'Kulüpler hesap olmadan da kullanılır; hesap açarsan ilerlemen ve kelime kutuların bütün cihazlarında aynı kalır.'],
      ['Language clubs let you join a room with friends and study a few minutes every day: new words, short conversation patterns, review cards, daily and weekly quests and a room competition. Keep your own word notebook with Kelime Notu and learn work vocabulary with the technical English course.', 'The clubs work without an account; with one, your progress and word boxes stay in sync across devices.']] },
  { id: 'facade', yol: 'cephe-hesaplari', kisa: ['Cephe', 'Facade'],
    baslik: ['Cephe Hesapları: Rüzgâr Yükü, Cam, Dikme, Ankraj, Korkuluk', 'Facade Calculations: Wind Load, Glass, Mullions, Anchors'],
    aciklama: ['Cephe ve cam için ücretsiz ön boyutlandırma araçları: rüzgâr yükü, cam ağırlığı ve kalınlığı, dikme sehimi, ankraj, korkuluk camı, ısıl genleşme, yoğuşma ve U değeri. Eğitim ve ön bilgi amaçlıdır.', 'Free preliminary sizing tools for facades and glass: wind load, glass weight and thickness, mullion deflection, anchors, balustrade glass, thermal expansion, condensation and U-values. For learning and early estimates.'],
    yazi: [['Cephe tasarımının erken aşamasında hızlıca fikir edinmek için hazırlanmış hesaplar: rüzgâr ve kar yükü, cam dizilimi ve ağırlığı, cam kalınlığı, dikme ve kiriş sehimi, ankraj ve dübel kapasitesi, silikon derzi, ısıl genleşme, yoğuşma ve ısı geçirgenliği. Cephe Ön Hesap Raporu bunların çoğunu tek sayfada toplayıp PDF olarak verir.', 'Bu araçlar eğitim ve ön boyutlandırma amaçlıdır; statik proje, tip testi ya da yetkin bir mühendisin hesabı yerine geçmez. Uygulama kararlarını yürürlükteki standartlara göre yapılmış proje hesabıyla ver.'],
      ['Calculations for getting a quick feel in the early stage of facade design: wind and snow load, glass make-up and weight, glass thickness, mullion and transom deflection, anchor and dowel capacity, structural silicone joints, thermal expansion, condensation and thermal transmittance. The Facade Pre-Design Report collects most of them on one page as a PDF.', 'These tools are for learning and preliminary sizing only; they do not replace structural design, type testing or a qualified engineer. Base construction decisions on project calculations made to the applicable standards.']] },
  { id: 'docs', yol: 'belge-araclari', kisa: ['Belge ve dosya', 'Files'],
    baslik: ['PDF ve Belge Araçları: Birleştir, Böl, Sıkıştır, Dönüştür', 'PDF & Document Tools: Merge, Split, Compress, Convert'],
    aciklama: ['PDF birleştirme, bölme, sıkıştırma, imza ve şifre; resim düzenleme, dosya dönüştürme ve görüntüleme, kelime sayacı ve metin karşılaştırma. Dosyaların tarayıcında işlenir, bir sunucuya yüklenmez.', 'Merge, split, compress, sign and protect PDFs; edit images, convert and view files, count words and compare texts. Files are processed in your browser and never uploaded.'],
    yazi: [['Belge araçları işi tamamen tarayıcında yapar: PDF dosyalarını birleştirir, böler, sıkıştırır, imza ve filigran ekler, şifreler; resimleri düzenler, dosya biçimlerini dönüştürür ve açar; metindeki kelimeleri sayar, iki metni karşılaştırır. Dosyaların cihazından çıkmadığı için gizli belgelerle de güvenle kullanabilirsin.'],
      ['The document tools do all the work in your browser: merge, split and compress PDFs, add signatures, watermarks and passwords, edit images, convert and open files, count words and compare two texts. Because your files never leave your device, you can use them with confidential documents too.']] },
  { id: 'dev', yol: 'gelistirici-araclari', kisa: ['Geliştirici', 'Developer'],
    baslik: ['Geliştirici Araçları: JSON, Base64, Regex, Hash, UUID, Konsol', 'Developer Tools: JSON, Base64, Regex, Hash, UUID, Console'],
    aciklama: ['JSON biçimlendirici, Base64 çevirici, regex deneme, hash, UUID ve şifre üretici, zaman damgası çevirici, tarayıcıda terminal ve ağ analizi. Ücretsiz, kurulumsuz, verilerin cihazında kalır.', 'JSON formatter, Base64 converter, regex tester, hashes, UUID and password generators, timestamp converter, an in-browser terminal and a network check. Free, nothing to install, your data stays on your device.'],
    yazi: [['Yazılımcıların gün içinde sık açtığı küçük yardımcılar tek sayfada: JSON’u düzenle ve doğrula, Base64 ve URL kodla ya da çöz, düzenli ifadeyi örnek metin üzerinde dene, hash ve UUID üret, Unix zamanını okunur tarihe çevir. Konsol sayfası tarayıcıda ping, dig, whois gibi komutlar ve öykünücüde çalışan gerçek bir Linux sunar.', 'Araçların hepsi tarayıcında çalışır; yapıştırdığın veri, anahtar ya da metin bir sunucuya gönderilmez.'],
      ['The small helpers developers open many times a day, on one page: format and validate JSON, encode or decode Base64 and URLs, test a regular expression against sample text, generate hashes and UUIDs, turn Unix time into a readable date. The Console page offers commands like ping, dig and whois in the browser, plus a real Linux running in an emulator.', 'Everything runs in your browser; the data, keys or text you paste are not sent to a server.']] },
  { id: 'cad', yol: 'cad-komutlari', kisa: ['CAD komutları', 'CAD commands'],
    baslik: ['CAD Komutları ve Kısayolları: AutoCAD, Revit, Rhino, SolidWorks', 'CAD Commands & Shortcuts: AutoCAD, Revit, Rhino, SolidWorks'],
    aciklama: ['AutoCAD, Revit, Rhino, Grasshopper, SolidWorks, CATIA, SketchUp, Navisworks ve diğer programların komutları ve klavye kısayolları; Türkçe açıklamalı, aranabilir listeler.', 'Commands and keyboard shortcuts for AutoCAD, Revit, Rhino, Grasshopper, SolidWorks, CATIA, SketchUp, Navisworks and more, in searchable lists with Turkish descriptions.'],
    yazi: [['Çizim ve modelleme programlarında en çok kullanılan komutları ve kısayolları program program listeler. Her listede arama vardır; komutun ne işe yaradığı kısaca Türkçe anlatılır. Tüm programlarda birden aramak için ilk karttaki ortak arama sayfasını kullan.'],
      ['Lists the most used commands and shortcuts in drawing and modelling programs, one program at a time. Every list is searchable and each command has a short description in Turkish. Use the first card to search all programs at once.']] },
  { id: 'arch', yol: 'mimari-hesaplar', kisa: ['Mimari hesaplar', 'Architecture'],
    baslik: ['Mimari Hesaplar: İmar (TAKS, KAKS), Otopark, Rampa, Yangın Kaçışı, Merdiven', 'Architecture Calculations: Zoning, Parking, Ramps, Fire Escape, Stairs'],
    aciklama: ['TAKS ve KAKS ile imar hesabı, emsal harici alanlar, otopark ihtiyacı, engelli rampası, yangın kaçış ön kontrolü, merdiven, ölçek ve alan çevirici, güneş ve gölge. Ücretsiz, üyeliksiz; ön kontrol amaçlıdır.', 'Zoning with TAKS and KAKS, floor area exclusions, parking requirement, accessible ramps, fire escape pre-check, stairs, scale and area converter, sun and shading. Free, no sign-up; for preliminary checks.'],
    yazi: [['Mimari hesaplar, projenin ilk günlerinde sık sorulan soruları hızlıca yanıtlamak için hazırlandı: parsele kaç metrekare ve kaç kat yapılır, hangi alanlar emsale girmez, kaç otopark gerekir, rampa ne kadar uzun olur, kaç çıkış ve ne genişlikte merdiven gerekir. Hesaplar Planlı Alanlar İmar Yönetmeliği, Otopark Yönetmeliği, Binaların Yangından Korunması Hakkında Yönetmelik ve TS 9111’in temel hükümlerine dayanır.', 'Sonuçlar ön kontrol amaçlıdır. Belediyelerin kendi imar ve otopark yönetmelikleri ile plan notları farklı değerler getirebilir; proje ve ruhsat kararlarından önce imar durumu belgesine ve ilgili idareye başvur.'],
      ['The architecture calculations answer the questions that come up in the first days of a project: how much floor area and how many storeys a plot allows, which areas are excluded from the floor area ratio, how many parking spaces are needed, how long a ramp gets, and how many exits and how wide a stair must be. They follow the main rules of Turkish zoning, parking and fire regulations and TS 9111.', 'Results are for preliminary checks. Municipal regulations and plan notes may set different values; check the zoning certificate and the local authority before design and permit decisions.']] },
  { id: 'mcal', yol: 'muzik-cal', kisa: ['Çal ve pratik', 'Play'],
    baslik: ['Müzik Araçları: Online Müzik Stüdyosu, Ses Editörü, Piyano, Ritim Makinesi, Eşlik Çalar, Synth, Metronom, Akort', 'Music Tools: Online Piano, Drum Machine, Backing Tracks, Synth, Metronome, Tuner'],
    aciklama: ['Çok kanallı müzik stüdyosu (davul, piyano rulosu, vokal kaydı, WAV indirme), Audacity benzeri ses editörü (kes, gürültü azalt, MP3 kaydet), tarayıcıda çalan piyano, ritim makinesi ve eşlik çalar, dokunmatik synth, gitar akorları, metronom, mikrofonla akort ve ses aralığı, şarkıyı yavaşlatan tempo ve ton değiştirici, çocuklar için Minik Orkestra. Ücretsiz, üyeliksiz.', 'A piano, drum machine and backing track player in the browser, a touch synth, guitar chords, a metronome, a microphone tuner and vocal range finder, a tempo and pitch changer, and a Little Orchestra for kids. Free, no sign-up.'],
    yazi: [['Çal ve pratik araçları müzikle uğraşan herkesin elinin altında olsun diye hazırlandı: çok kanallı stüdyoda kendi şarkını yap ve vokalini kaydet, ses editöründe kaydını kes, temizle ve MP3 yap, telefonda piyano çal, ritim kur, akorlarını yazıp eşlik çalarla doğaçlama yap, gitarda akorların yerini gör, metronomla çalış, enstrümanını akort et, ses aralığını ölç, zor bir pasajı tonunu bozmadan yavaşlat. Bütün sesler tarayıcının kendisinde üretilir; hiçbir ses dosyası indirilmez, mikrofon sesi ve yüklediğin dosyalar cihazından çıkmaz.'],
      ['The play and practise tools are made to be at hand for anyone who makes music: play the piano on your phone, build a beat, type chords and jam over a backing track, see where chords sit on the guitar, practise with a metronome, tune your instrument, measure your vocal range and slow down a hard passage without changing its pitch. All sounds are generated in the browser; nothing is downloaded and your microphone and files never leave your device.']] },
  { id: 'mogren', yol: 'muzik-ogren', kisa: ['Teori ve kulak', 'Theory & ear'],
    baslik: ['Müzik Teorisi ve Kulak: Nota Okuma, Kulak Eğitimi, Yetenek Sınavı Hazırlık, Akor ve Gam', 'Music Theory & Ear Training: Note Reading, Ear Training, Aptitude Test Practice, Chords'],
    aciklama: ['Nota okumayı ve kulak eğitimini oyunla çalış, müzik yetenek sınavına tek ses, çift ses, ezgi ve ritim tekrarıyla hazırlan, akorların ve gamların notalarını bul, kapoyu hesapla.', 'Practise note reading and ear training as games, prepare for music aptitude tests with note, interval, melody and rhythm repetition, find the notes of chords and scales and work out a capo.'],
    yazi: [['Bu bölüm müzik teorisini dinleyerek ve deneyerek öğrenmek için: portedeki notaları hızla tanımayı öğren, aralıkları ve akorları kulaktan ayırt et, güzel sanatlar lisesi ve konservatuvar yetenek sınavlarındaki ses ve ritim tekrarlarını çalış. Akor ve gam bulucu ile kapo hesabı, çalarken sık gereken teori sorularını yanıtlar.'],
      ['This section is for learning music theory by listening and trying: learn to read notes quickly, tell intervals and chords apart by ear, and practise the note and rhythm repetition used in music school entrance tests. The chord and scale finder and the capo calculator answer the theory questions that come up while playing.']] },
  { id: 'mturk', yol: 'muzik-turk', kisa: ['Türk müziği', 'Turkish music'],
    baslik: ['Türk Müziği: Makamlar, Usuller, Bağlama Perdeleri ve Ney Ahenkleri', 'Turkish Music: Makams, Usul Rhythms, Bağlama Frets and Ney Keys'],
    aciklama: ['Türk makamlarını koma aralıklarıyla dinle, düyek, aksak ve curcuna gibi usulleri düm–tek vuruşlarıyla çal, bağlamanın perdelerini ve ara perdelerini gör, ney ahenklerinde yazılan perdenin hangi sesle duyulduğunu bul.', 'Hear Turkish makams with their microtonal intervals, play usul rhythms such as düyek, aksak and curcuna, see the frets and microtonal frets of the bağlama, and find how written notes sound on neys of different keys.'],
    yazi: [['Türk müziği bölümü, piyanonun on iki sesine sığmayan bir müzik geleneğini dinleyerek tanımak için hazırlandı. Makam rehberi dizileri Arel-Ezgi-Uzdilek sisteminin koma aralıklarıyla çalar; usul çalar usulleri sade düm–tek kalıplarıyla vurur; bağlama sap haritası ara perdelerle birlikte perdelerin yerini ve ölçüsünü verir; ney ahenk çevirici farklı boydaki neylerin hangi sesleri verdiğini gösterir.', 'Perdeler ve usuller icracıya, yöreye ve esere göre farklılık gösterebilir; buradaki bilgiler öğrenmeye başlangıç içindir.'],
      ['The Turkish music section is made for getting to know, by ear, a tradition that does not fit the piano’s twelve notes. The makam guide plays scales with Arel-Ezgi-Uzdilek microtonal intervals, the usul player beats basic düm–tek patterns, the bağlama fretboard shows the frets including microtonal ones, and the ney converter shows which pitches neys of different lengths produce.', 'Pitches and rhythms vary between performers, regions and pieces; the information here is a starting point for learning.']] },
  { id: 'makustik', yol: 'muzik-akustik', kisa: ['Ses ve akustik', 'Sound & acoustics'],
    baslik: ['Ses ve Akustik Hesapları: Frekans ve Nota, Oda Akustiği (RT60), Desibel ve Gürültü', 'Sound & Acoustics: Frequency and Notes, Room Acoustics (RT60), Decibels and Noise'],
    aciklama: ['Frekansı notaya çevir, odanın yankılanma süresini (RT60) ve oda modlarını hesapla, desibelleri topla, mesafeyle ses düzeyini ve günlük gürültü maruziyetini bul. Ön bilgi ve eğitim amaçlıdır.', 'Convert frequency to notes, calculate a room’s reverberation time (RT60) and modes, add decibels, and work out level over distance and daily noise exposure. For learning and early estimates.'],
    yazi: [['Ses ve akustik hesapları müzisyenler, stüdyo kuranlar, öğretmenler ve iş güvenliğiyle ilgilenenler için hazırlandı: bir sesin frekansını ve notasını bul, odanın yankısını ve bas seslerin nerede güçlendiğini gör, kaç metrekare akustik panel gerektiğini hesapla, gürültü düzeylerini doğru şekilde topla ve yönetmelikteki maruziyet değerleriyle karşılaştır.', 'Sonuçlar ön tasarım ve bilgi amaçlıdır; ölçüm ve uzman değerlendirmesinin yerine geçmez.'],
      ['The sound and acoustics calculators are made for musicians, people building a studio, teachers and anyone dealing with workplace noise: find a sound’s frequency and note, see a room’s reverberation and where bass builds up, estimate how much acoustic panelling you need, add noise levels correctly and compare them with the regulation’s exposure values.', 'Results are for preliminary design and information; they do not replace measurement or expert assessment.']] },
  { id: 'tech', yol: 'tasarim-araclari', kisa: ['Tasarım', 'Design'],
    baslik: ['Tasarım Araçları: DXF Görüntüleyici, RAL Kartelası, Mini Grasshopper, Saha Bilgisi', 'Design Tools: DXF Viewer, RAL Colours, Mini Grasshopper, Site Info'],
    aciklama: ['Tarayıcıda DXF açma, RAL kartelası ve kameradan RAL bulma, mini Grasshopper, saha koordinatı ve güneş yolu. Ücretsiz ve kurulumsuz.', 'Open DXF files in the browser, a RAL chart and RAL finder from the camera, a mini Grasshopper, site coordinates and sun path. Free, nothing to install.'],
    yazi: [['Mimarlık, cephe ve imalat tasarımında işe yarayan küçük araçlar: CAD programı olmadan DXF çizimini aç, RAL kodunun rengini bul ya da kameradan yakala, tarayıcıda parametrik model kur, sahanın koordinatını ve güneş yolunu gör. Merdiven, beton ve duvar hesapları artık Mimari hesaplar sayfasında. Hepsi telefonda da açılır.'],
      ['Small tools for architecture, facade and fabrication design: open a DXF drawing without a CAD program, find a RAL colour or pick it up with the camera, build a parametric model in the browser, and see a site’s coordinates and sun path. Stair, concrete and wall calculators are now on the Architecture calculations page. All of them work on a phone too.']] },
  { id: 'device', yol: 'telefon-araclari', kisa: ['Telefon', 'Phone'],
    baslik: ['Telefon Araçları: Fener, Su Terazisi, Ses Ölçer, QR Okuyucu', 'Phone Tools: Torch, Spirit Level, Sound Meter, QR Scanner'],
    aciklama: ['Telefonun fenerini, mikrofonunu, sensörlerini ve kamerasını kullanan ücretsiz araçlar: fener, su terazisi, pusula, ses ölçer ve ses analizi, ekran ve ses kaydı, QR ve barkod okuma. Uygulama indirmeden tarayıcıda çalışır.', 'Free tools that use your phone’s torch, microphone, sensors and camera: torch, spirit level, compass, sound meter and analysis, screen and audio recording, QR and barcode scanning. They run in the browser, no app to install.'],
    yazi: [['Bu araçlar telefonunun donanımını doğrudan tarayıcıdan kullanır; ayrı bir uygulama yüklemen gerekmez. İlk açılışta tarayıcı mikrofon, kamera ya da hareket sensörü için izin ister. Ses ve görüntü cihazında işlenir, kaydedilmez ve gönderilmez.'],
      ['These tools use your phone’s hardware straight from the browser, with no separate app to install. On first use the browser asks for permission to use the microphone, camera or motion sensors. Sound and video are processed on your device; nothing is recorded or sent.']] },
  { id: 'daily', yol: 'gunluk-araclar', kisa: ['Günlük', 'Everyday'],
    baslik: ['Günlük Araçlar: Hava Durumu, Alışveriş Listesi, Kitaplık, Plan ve Fikir Tahtası', 'Everyday Tools: Weather, Book Lists, Planning Boards'],
    aciklama: ['Hava durumu, alışveriş listesi, kitap listeleri, plan ve fikir tahtaları gibi gündelik işler için ücretsiz araçlar.', 'Free tools for everyday things: weather, book lists, planning and idea boards.'],
    yazi: [['Gün içinde ihtiyaç duyabileceğin pratik sayfalar: bulunduğun yerin hava durumu ve saatlik tahmini, hesabında saklanan alışveriş listeleri, okuma listeleri, yapılacaklar ve fikirler için tahtalar. Son depremler artık Meraklılar Köşesi’nde.'],
      ['Practical pages you may need during the day: the weather and hourly forecast where you are, reading lists, and boards for to-dos and ideas. Recent earthquakes now live in the Curious Corner.']] },
  { id: 'bilim', yol: 'meraklilar-kosesi', kisa: ['Keşfet', 'Explore'],
    baslik: ['Keşfet – Meraklılar Köşesi: Uzay, Bilim Deneyleri, Simülasyonlar ve Kendini Test Et', 'Explore – Curious Corner: Space, Science Experiments, Simulations and Self-Tests'],
    aciklama: ['Ay evresi ve gökyüzü, deprem ve iklim, hafıza, görme ve tepki testleri, Fourier ve sıralama algoritmaları, devre ve gaz simülasyonları, DNA ve kalıtım, nüfus piramidi ve daha fazlası. Ücretsiz, üyeliksiz, tarayıcıda çalışır.', 'Moon phase and the night sky, earthquakes and climate, memory, vision and reaction tests, Fourier and sorting algorithms, circuit and gas simulations, DNA and heredity, population pyramids and more. Free, no sign-up, in your browser.'],
    yazi: [['Meraklılar Köşesi, “bu nasıl çalışıyor?” diye soranlar için hazırlanmış etkileşimli bilim sayfalarından oluşur. Gökyüzünde şu an ne olduğunu gösteren hesaplayıcılardan kendi hafızanı, görmeni ve işitmeni ölçen testlere, gaz moleküllerinden DNA’ya kadar onlarca simülasyon burada. Hepsi tarayıcında çalışır; bir uygulama yüklemen ya da üye olman gerekmez.', 'Sayfaları yukarıdaki başlıklarla konuya göre süzebilir, aramayla bulabilir ya da “Rastgele bir merak” düğmesiyle şansına bırakabilirsin. Testlerin sonucunu bir kart olarak paylaşabilirsin. Mikroskobik canlıları anlatan Mikro Dünya, öğretmenler için ders planları ve evde yapılabilecek deneyler de burada. Yükselen burç sayfası hassas gökyüzü hesaplarını kullanır ama astrolojinin kendisi bilimsel değildir; o sayfa eğlence içindir.'],
      ['The Curious Corner is a set of interactive science pages for anyone who asks “how does this work?”. From calculators showing what is in the sky right now to tests of your memory, vision and hearing, and simulations from gas molecules to DNA, everything runs in your browser with nothing to install and no sign-up.', 'Filter the pages by topic with the buttons above, search them, or let “Random curiosity” pick one for you. You can share your test results as a card. Micro World, about microscopic life, lesson plans for teachers and experiments to try at home are here too. The rising sign page uses precise sky calculations, but astrology itself is not a science; that page is for fun.']] },
  { id: 'games', yol: 'tarayici-oyunlari', kisa: ['Oyunlar', 'Games'],
    baslik: ['Ücretsiz Tarayıcı Oyunları: Strateji, Kart, Hayatta Kalma', 'Free Browser Games: Strategy, Cards, Survival'],
    aciklama: ['İndirmeden oynanan ücretsiz oyunlar: Küçük Krallık, Krallık Kartları, Organizma serisi, Kozmos, Derin Mavi, bilgi yarışması, sudoku ve daha fazlası. Telefonda da çalışır.', 'Free games you play without downloading: Little Kingdom, Kingdom Cards, the Organism series, Kozmos, Deep Blue, a trivia quiz, sudoku and more. They work on phones too.'],
    yazi: [['Tarayıcıda açılıp hemen oynanan oyunlar: sakin bir köy stratejisi, kart savaşı, tek hücreden şehre uzanan Organizma serisi, uzayda keşif, okyanusta bir balığı büyütme, günlük bulmacalar ve bilgi yarışması. İlerlemen bu tarayıcıda saklanır; üyelik gerekmez.', 'Onlarca kısa mini oyun için Oyun Bahçesi’ne de göz at.'],
      ['Games that open in the browser and play straight away: a calm village strategy, a card battle, the Organism series from a single cell to a city, space exploration, raising a fish in the ocean, daily puzzles and a trivia quiz. Progress is saved in this browser; no account needed.', 'For dozens of short mini games, have a look at the Game Garden too.']] },
];

/* Meraklılar Köşesi alt başlıkları. Tools.html'de bir öğeye alt: 'uzay' gibi bir alan yazılırsa o geçerli olur;
   yazılmazsa aşağıdaki listeden bulunur, hiçbirinde yoksa “Diğer” başlığına düşer. */
export const BILIM_ALT = [
  { id: 'uzay', ad: ['🌌 Uzay ve gökyüzü', '🌌 Space and sky'], f: ['ay', 'gokyuzu', 'iss', 'burc', 'olaylar', 'gunes-firtinasi', 'dogum-gunu', 'gunes-sistemi', 'evren-3d', 'takimyildiz', 'evren', 'uzay', 'gezegen-yas', 'sinyal', 'asteroit'] },
  { id: 'dunya', ad: ['🌍 Dünya, doğa ve iklim', '🌍 Earth, nature and climate'], f: ['gun-isigi', 'gece-gunduz', 'iklim', 'hava-kalitesi', 'dunyanin-ici', 'simsek', 'volkanlar', 'kus-gocu', 'ulke-boyut', 'antipod', 'deniz-seviyesi', 'kar-tanesi', 'deprem', 'deniz', 'karbon'] },
  { id: 'test', ad: ['🧠 Kendini test et', '🧠 Test yourself'], f: ['hafiza', 'gorme', 'kor-nokta', 'isitme', 'tepki', 'yazma-hizi', 'kronotip', 'uyku', 'illuzyon', 'hayat-haftalar', 'hayvan-kiyas', 'kan-grubu', 'vucut'] },
  { id: 'matematik', ad: ['🔢 Matematik ve bilgisayar', '🔢 Maths and computing'], f: ['pi', 'pi-tahmin', 'sayi', 'asal-sarmal', 'fourier', 'siralama', 'labirent', 'galton', 'fraktal', 'hayat-oyunu', 'dogum-paradoksu', 'monty-hall', 'piyango', 'sifre', 'gizli-mesaj'] },
  { id: 'fizik', ad: ['⚛️ Fizik ve kimya', '⚛️ Physics and chemistry'], f: ['yercekimi', 'isik', 'dalga', 'spektrogram', 'kaos', 'devre', 'miknatis', 'gaz', 'bozunma', 'molekul', 'periyodik'] },
  { id: 'yasam', ad: ['🧬 Yaşam ve biyoloji', '🧬 Life and biology'], f: ['dna', 'kalitim', 'dogal-secilim', 'av-avci', 'salgin', 'suru', 'mikro-dunya'] },
  { id: 'toplum', ad: ['📊 İnsanlık, tarih ve veri', '📊 People, history and data'], f: ['dunya-koy', 'nufus-piramidi', 'kacinci-insan', 'dunya-sayac', 'dunya-tarihi', 'tarihte-bugun', 'merak-karti'] },
];
const DIGER = { id: 'diger', ad: ['✨ Diğer', '✨ More'] };
const bilimAlt = it => { if (it.alt) return it.alt; const ad = /^kesif\/([a-z0-9-]+)\.html/.exec(it.f)?.[1] || (it.f.startsWith('mikro-dunya/') ? 'mikro-dunya' : ''); const b = BILIM_ALT.find(a => a.f.includes(ad)); return b ? b.id : 'diger'; };
/* Oyunlar sayfasının alt başlıkları ve süzgeçleri. Tools.html'de oyuna alt: 'bulmaca' gibi bir alan yazılırsa o geçerli olur;
   yazılmazsa aşağıdaki listeden (f yolu) bulunur, hiçbirinde yoksa “Diğer” başlığına düşer. */
export const OYUN_ALT = [
  { id: 'strateji', ad: ['🏰 Strateji ve macera', '🏰 Strategy and adventure'], f: ['GameKingdom10.html', 'krallik-kartlari.html', 'kozmos.html', 'derin-mavi.html', 'seri.html', 'organizma.html', 'yaratik.html', 'yuva.html', 'kabile.html', 'sehir.html', 'simya.html'] },
  { id: 'bulmaca', ad: ['🧩 Bulmaca ve zekâ', '🧩 Puzzles and brain games'], f: ['oyunlar/#o/gunlukkelime', 'oyunlar/#o/sudoku', 'oyunlar/#o/blok', 'oyunlar/#o/mayin', 'oyunlar/#o/g2048', 'oyunlar/#o/nonogram', 'oyunlar/#o/renksirala', 'oyunlar/#o/kelimeavi', 'oyunlar/#o/kakuro', 'oyunlar/#o/boru', 'oyunlar/#o/hafiza', 'oyunlar/#o/kelimeturet', 'oyunlar/#o/birislem', 'oyunlar/#o/kelimemasasi', 'oyunlar/#o/kopruler', 'oyunlar/#o/kutuitme', 'oyunlar/#o/kaydirma', 'oyunlar/#o/tasesleme', 'oyunlar/#o/sayiavi', 'oyunlar/#o/cengel', 'oyunlar/#o/adamasmaca', 'oyunlar/#o/mucevher', 'oyunlar/#o/renklitop', 'oyunlar/#o/tektas', 'oyunlar/#o/bestebir', 'apps/numbermatic.html', 'oyunlar/index.html'] },
  { id: 'masa', ad: ['🃏 Kart ve masa oyunları', '🃏 Card and board games'], f: ['oyunlar/#o/tavla', 'oyunlar/#o/okey', 'oyunlar/#o/okey101', 'oyunlar/#o/batak', 'oyunlar/#o/king', 'oyunlar/#o/pisti', 'oyunlar/#o/solitaire', 'oyunlar/#o/orumcek', 'oyunlar/#o/freecell', 'oyunlar/#o/domino', 'oyunlar/#o/tombala', 'oyunlar/#o/mangala', 'oyunlar/#o/dokuztas', 'oyunlar/#o/amiral', 'oyunlar/#o/renkkart', 'oyunlar/#o/zar', 'oyunlar/#o/reversi', 'oyunlar/#o/dorttas', 'oyunlar/#o/kizma', 'oyunlar/#o/dama', 'oyunlar/#o/satranc', 'oyunlar/#o/xox', 'oyun-kurallari/'] },
  { id: 'beceri', ad: ['🕹️ Beceri ve atari', '🕹️ Skill and arcade'], f: ['oyunlar/#o/balon', 'oyunlar/#o/neonyol', 'oyunlar/#o/tugla', 'oyunlar/#o/dusen', 'oyunlar/#o/bombaci', 'oyunlar/#o/bilardo', 'oyunlar/#o/hokey', 'oyunlar/#o/yildiz', 'oyunlar/#o/kanatcirp', 'oyunlar/#o/yilan', 'oyunlar/#o/hayalet', 'oyunlar/#o/karsiya', 'oyunlar/#o/goktasi', 'oyunlar/#o/istila', 'apps/meteor-war.html'] },
  { id: 'bilgi', ad: ['❓ Bilgi, kelime ve parti', '❓ Trivia, words and party'], f: ['oyunlar/#o/milyoner', 'oyunlar/#o/kelimeoyunu', 'oyunlar/#o/tabu', 'oyunlar/#o/cizbil', 'oyunlar/#o/bilgiyarisi', 'oyunlar/#o/casuskim', 'oyunlar/#o/benkimim', 'oyunlar/#o/vampirkoylu', 'oyunlar/#o/isimsehir', 'oyunlar/#o/bayrak', 'oyunlar/#o/ilbulmaca', 'oyunlar/#o/ulkebulmaca', 'mikro-dunya/quiz/', 'kesif/yarisma.html'] },
  { id: 'cocuk', ad: ['👧 Çocuklar için', '👧 For kids'], f: ['mutfak.html', 'minik-mutfak.html', 'bul-boya.html', 'harf-firini.html', 'bakkal.html'] },
  { id: 'bilim', ad: ['🔬 Bilim ve simülasyon', '🔬 Science and simulation'], f: ['deney-lab.html', 'elektrik.html', 'kopru.html', 'sera.html', '3d.html', 'three.html', 'Cember1.html', 'Cember2.html', 'Cember3.html', 'Matrix1.html', 'Matrix2.html'] },
];
const oyunAlt = it => it.alt || (OYUN_ALT.find(a => a.f.includes(it.f)) || DIGER).id;
const tools = fs.readFileSync(path.join(KOK, 'Tools.html'), 'utf8');
/* Tools.html'deki betikten ICON ve G dizisini çıkar (egitimler.mjs ile aynı yöntem) */
const bas = tools.indexOf('(() => {', tools.indexOf('<script>', tools.indexOf('const LB') - 400));
const iconSon = tools.indexOf('const T = {', bas);
const ICON = new Function('document', tools.slice(bas + 8, iconSon) + '; return ICON;')({ getElementById: () => null });
const gBas = tools.indexOf('[', tools.indexOf('const G = [', iconSon));
let d = 0, gSon = gBas, tirnak = null;
for (let i = gBas; i < tools.length; i++) {
  const c = tools[i];
  if (tirnak) { if (c === '\\') { i++; continue; } if (c === tirnak) tirnak = null; continue; }
  if (c === "'" || c === '"' || c === '`') { tirnak = c; continue; }
  if (c === '[' || c === '{') d++; else if (c === ']' || c === '}') { d--; if (d === 0) { gSon = i + 1; break; } }
}
const G = new Function('return ' + tools.slice(gBas, gSon))();

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fold = s => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
const href = f => '../' + f.replace(/(^|\/)index\.html(?=$|#)/, '$1');
const tag = t => (t && typeof t === 'object') ? t : (t ? { tr: t, en: t } : null);
const en = (o, k = 'en') => (o && o[k]) || '';

/* hangi kategori hangi kapının altında */
const KAPI = [
  { id: 'araclar', yol: 'araclar', ton: 'var(--blue)', ad: ['Araçlar', 'Tools'], alt: ['calc', 'saglik', 'okul', 'zaman', 'docs', 'dev', 'device', 'daily'],
    baslik: ['Ücretsiz Online Araçlar: Hesaplama, PDF, Dönüştürme', 'Free Online Tools: Calculators, PDF, Converters'],
    aciklama: ['Hesaplama araçları, PDF ve belge araçları, geliştirici yardımcıları, telefon ve günlük araçlar. Hepsi ücretsiz, üyeliksiz ve tarayıcıda çalışır.', 'Calculators, PDF and document tools, developer helpers, phone and everyday tools. All free, no sign-up, running in your browser.'],
    yazi: [['Araçlar bölümü, gün içinde hızlıca halletmek istediğin işleri tek yerde toplar: bir KDV ya da maaş hesabı, iki PDF’i birleştirmek, bir JSON’u düzenlemek, telefonu su terazisi olarak kullanmak. Her araç tek bir işi yapar, sonucu anında gösterir ve çoğu, hesabın nasıl yapıldığını da anlatır.', 'Araçların hepsi tarayıcında çalışır. Açtığın dosyalar ve girdiğin değerler cihazında kalır, bir sunucuya gönderilmez.'],
      ['The Tools section gathers the jobs you want done quickly during the day: a VAT or salary sum, merging two PDFs, tidying a JSON file, using your phone as a spirit level. Each tool does one job, shows the result instantly and most of them explain how the calculation works.', 'Everything runs in your browser. The files you open and the values you type stay on your device and are not sent to a server.']] },
  { id: 'muhendislik', yol: 'muhendislik', ton: 'var(--green)', ad: ['Mühendislik', 'Engineering'], alt: ['facade', 'cad'],
    baslik: ['Mühendislik Araçları: Cephe ve Cam Hesapları, CAD Komutları', 'Engineering Tools: Facade & Glass Calculations, CAD Commands'],
    aciklama: ['Cephe ve cam için ön boyutlandırma hesapları ile AutoCAD, Revit, Rhino ve SolidWorks komut listeleri. Eğitim ve ön bilgi amaçlıdır.', 'Preliminary sizing for facades and glass, and command lists for AutoCAD, Revit, Rhino and SolidWorks. For learning and early estimates.'],
    yazi: [['Mühendislik bölümü cephe, cam ve imalat tasarımında çalışanlar için hazırlandı: rüzgâr yükü, cam kalınlığı, dikme sehimi ve ankraj gibi ön hesaplar ile çizim programlarının komut ve kısayol listeleri. DXF görüntüleyici, RAL kartelası ve mimari hesaplar Mimari bölümünde.', 'Buradaki hesaplar eğitim ve ön boyutlandırma amaçlıdır; statik proje, tip testi ya da yetkin bir mühendisin hesabı yerine geçmez. Uygulama kararlarını yürürlükteki standartlara göre yapılmış proje hesabıyla ver.'],
      ['The Engineering section is made for people working in facade, glass and fabrication design: preliminary calculations such as wind load, glass thickness, mullion deflection and anchors, plus command and shortcut lists for drawing programs. The DXF viewer, RAL chart and architecture calculations are in the Architecture section.', 'The calculations here are for learning and preliminary sizing only; they do not replace structural design, type testing or a qualified engineer. Base construction decisions on project calculations made to the applicable standards.']] },
  { id: 'para', yol: 'para', ton: 'var(--gold)', ad: ['Para ve Maaş', 'Money & Salary'], alt: ['maas', 'vergi'],
    baslik: ['Para ve Maaş Hesaplama 2027: Maaş, Kıdem, KDV, Kredi, Faiz, Kira', 'Money & Salary Calculators 2027: Salary, Severance, VAT, Loans, Interest, Rent'],
    aciklama: ['Brüt-net maaş, kıdem tazminatı, fazla mesai, emeklilik; KDV, kredi taksiti, kredi kartı borcu, faiz, kira artışı ve enflasyon hesapları. Güncel oranlarla, ücretsiz ve üyeliksiz.', 'Gross-to-net salary, severance, overtime, retirement; VAT, loan instalments, card debt, interest, rent increases and inflation. With current rates, free and no sign-up.'],
    yazi: [['Para ve Maaş bölümü, maaştan vergiye, krediden kiraya kadar parayla ilgili hesapları iki başlıkta toplar. Bütün hesaplar Türkiye’deki güncel oranlarla yapılır: asgari ücret, gelir vergisi dilimleri, SGK primleri, kıdem tavanı, KDV, yasal faiz ve TÜFE. Her sayfanın altında hangi değerin hangi tarihten beri geçerli olduğu ve resmî kaynağı yazar.', 'Sonuçlar bilgi amaçlıdır; mali müşavirlik ya da yatırım danışmanlığı değildir.'],
      ['The Money & Salary section groups money calculations from salary and tax to loans and rent under two headings. Everything uses current Turkish rates: minimum wage, income tax brackets, social security, the severance ceiling, VAT, statutory interest and CPI. Each page lists the values used, since when they apply and the official source.', 'Results are for information only; they are not tax or investment advice.']] },
  { id: 'mimari', yol: 'mimari', ton: 'var(--teal)', ad: ['Mimari', 'Architecture'], alt: ['arch', 'tech'],
    baslik: ['Mimari Araçlar: İmar Hesabı, Otopark, Rampa, Yangın Kaçışı, DXF ve RAL', 'Architecture Tools: Zoning, Parking, Ramps, Fire Escape, DXF and RAL'],
    aciklama: ['TAKS ve KAKS ile imar hesabı, emsal harici alanlar, otopark ihtiyacı, rampa, yangın kaçışı, merdiven ve ölçek hesapları; DXF görüntüleyici, RAL kartelası ve saha bilgisi gibi tasarım araçları. Ön kontrol amaçlıdır.', 'Zoning with TAKS and KAKS, floor area exclusions, parking, ramps, fire escape, stairs and scale calculations, plus design tools such as a DXF viewer, a RAL chart and site info. For preliminary checks.'],
    yazi: [['Mimari bölümü, bir projenin ilk taslaklarında sık sorulan soruları hızlıca yanıtlamak için hazırlandı: parsele ne kadar ve kaç katlı yapı sığar, otopark ve rampa ne kadar yer tutar, kaç çıkış gerekir, çizim hangi ölçekle kâğıda sığar. Tasarım araçlarıyla DXF çizimlerini açabilir, RAL renklerini bulabilir, sahanın koordinatını ve güneş yolunu görebilirsin.', 'Hesaplar yönetmeliklerin temel hükümleriyle yapılan ön kontrollerdir; imar durumu belgesi, belediye yönetmeliği ve proje onayı yerine geçmez.'],
      ['The Architecture section answers the questions that come up in a project’s first sketches: how much building and how many storeys a plot allows, how much space parking and ramps take, how many exits are needed and which scale fits the sheet. The design tools open DXF drawings, find RAL colours and show a site’s coordinates and sun path.', 'The calculations are preliminary checks based on the main rules of the regulations; they do not replace the zoning certificate, municipal regulations or project approval.']] },
  { id: 'muzik', yol: 'muzik', ton: 'var(--coral)', ad: ['Müzik', 'Music'], alt: ['mcal', 'mogren', 'mturk', 'makustik'],
    baslik: ['Müzik: Online Müzik Stüdyosu, Piyano, Eşlik Çalar, Metronom, Akort, Türk Makamları ve Usuller, Akustik', 'Music: Online Piano, Backing Tracks, Metronome, Tuner, Turkish Makams and Usul, Acoustics'],
    aciklama: ['Tarayıcıda çalan piyano, ritim makinesi, eşlik çalar ve synth; metronom, akort, ses aralığı; nota okuma, kulak eğitimi ve yetenek sınavı hazırlık; Türk makamları, usuller, bağlama ve ney; oda akustiği ve desibel hesapları. Ücretsiz ve üyeliksiz.', 'A piano, drum machine, backing tracks and synth in the browser; metronome, tuner and vocal range; note reading, ear training and aptitude test practice; Turkish makams, usul rhythms, bağlama and ney; room acoustics and decibels. Free, no sign-up.'],
    yazi: [['Müzik bölümü çalmak, pratik yapmak, öğrenmek ve hesaplamak için yirmi beş araç içerir ve dört başlıkta toplanır. Seslerin hepsi tarayıcının ses motoruyla üretilir; hiçbir ses dosyası indirilmez. Türk müziği ayrı bir başlıktır: makamları piyanonun 12 sesine sığmayan koma aralıklarıyla dinleyebilir, usulleri düm–tek vuruşlarıyla çalabilir, bağlamanın ara perdelerini ve ney ahenklerini inceleyebilirsin. Çocuklar için Minik Orkestra da burada.'],
      ['The Music section has twenty-five tools for playing, practising, learning and calculating, in four groups. Every sound is generated by the browser’s audio engine; nothing is downloaded. Turkish music has its own group: hear makam scales with microtonal intervals that do not fit the piano’s twelve notes, play usul rhythms with düm and tek strokes, and explore bağlama frets and ney keys. The Little Orchestra for kids is here too.']] },
  { id: 'diller', yol: 'diller', ton: 'var(--sky)', ad: ['Diller', 'Languages'], alt: ['lang'],
    buyuk: [
      { u: 'ingilizce.html', ton: 'var(--sky)', t: ['İngilizce Kulübü', 'English Club'], d: ['Günlük konuşma İngilizcesi: her gün yeni kelimeler, kalıplar, görevler ve arkadaşlarınla oda yarışması.', 'Everyday English: new words and phrases every day, quests and a room competition with friends.'], c: ['Katıl →', 'Join →'] },
      { u: 'almanca.html', ton: 'var(--amber)', t: ['Almanca Kulübü', 'German Club'], d: ['Temel Almanca kelimeler ve günlük konuşma; aynı oda ve görev sistemiyle.', 'Basic German words and everyday conversation, with the same rooms and quests.'], c: ['Katıl →', 'Join →'] },
      { u: 'fransizca.html', ton: 'var(--rose)', t: ['Fransızca Kulübü', 'French Club'], d: ['Temel Fransızca kelimeler ve günlük konuşma; kendi odaların ve görevlerinle.', 'Basic French words and everyday conversation, with your own rooms and quests.'], c: ['Katıl →', 'Join →'] },
      { u: 'rehber/dil-kulupleri/', ton: 'var(--green)', t: ['Kulüpler nasıl kullanılır?', 'How the clubs work'], d: ['Oda kurma, arkadaş davet etme, görevler, seri ve tekrar kartları adım adım.', 'Creating a room, inviting friends, quests, streaks and review cards, step by step.'], c: ['Oku →', 'Read →'] }
    ],
    baslik: ['Diller: İngilizce, Almanca ve Fransızca Kulüpleri, Kelime Defteri, Teknik İngilizce', 'Languages: English, German and French Clubs, Word Notebook, Technical English'],
    aciklama: ['Arkadaşlarınla birlikte ücretsiz dil öğren: İngilizce, Almanca ve Fransızca kulüpleri, kelime defteri, teknik ve yapay zekâ İngilizcesi.', 'Learn languages free with friends: English, German and French clubs, a word notebook, technical and AI English.'],
    yazi: [['Diller bölümü sitedeki dil öğrenme içeriğini bir araya getirir. Kulüplerde arkadaşlarınla aynı odaya katılır, her gün kısa çalışmalarla kelime ve konuşma kalıplarını öğrenirsin; görevler ve seri sayacı devam etmeni kolaylaştırır. Yeni diller ve seviyeler zamanla eklenecek.'],
      ['The Languages section brings together the language learning content on the site. In the clubs you join a room with friends and learn words and phrases in short daily sessions; quests and streaks help you keep going. More languages and levels will be added over time.']] },
];
const OGREN = { id: 'ogren', yol: 'ogren', ton: 'var(--amber)', ad: ['Öğren', 'Learn'], egitim: ['facadeedu', 'edu', 'code', 'plang'],
  baslik: ['Öğren: Ücretsiz Eğitimler, Yapay Zekâ, Dil Kulüpleri, Rehberler', 'Learn: Free Courses, AI, Language Clubs, Guides'],
  aciklama: ['Cephe, CAD/BIM, yazılım ve yapay zekâ üzerine adım adım ücretsiz eğitimler; yapay zekâ araçları, dil kulüpleri, hesap rehberleri ve Meraklılar Köşesi.', 'Free step-by-step courses on facades, CAD/BIM, software and AI, plus AI tools, language clubs, how-to guides and the Curious Corner.'],
  buyuk: [
    { u: 'egitimler/', ton: 'var(--amber)', t: ['Eğitimler', 'Courses'], d: ['Cephe, CAD/BIM, yazılım ve yapay zekâ eğitimleri. Günde bir ders; ilerlemen bu tarayıcıda saklanır.', 'Facade, CAD/BIM, software and AI courses. One lesson a day; your progress is saved in this browser.'], c: ['Eğitimlere bak →', 'Browse courses →'] },
    { u: 'yapay-zeka/', ton: 'var(--violet)', t: ['Yapay zekâ', 'AI'], d: ['Çevirmen, özetleyici, istem kütüphanesi, cihazında çalışan yapay zekâ ve sesli robot Yapay Zeki.', 'Translator, summariser, prompt library, on-device AI and Yapay Zeki, the voice robot.'], c: ['Dene →', 'Try them →'] },
    { u: 'diller/', ton: 'var(--sky)', t: ['Diller', 'Languages'], d: ['İngilizce, Almanca ve Fransızca kulüpleri, kelime defteri ve teknik İngilizce; arkadaşlarınla birlikte çalış.', 'English, German and French clubs, a word notebook and technical English; study with friends.'], c: ['Aç →', 'Open →'] },
    { u: 'rehber/', ton: 'var(--green)', t: ['Rehberler', 'Guides'], d: ['“Nasıl hesaplanır?” yazıları: maaş, kira, KDV, rüzgâr yükü, cam kalınlığı ve daha fazlası, adım adım.', 'How-it’s-calculated articles: salary, rent, VAT, wind load, glass thickness and more, step by step.'], c: ['Oku →', 'Read →'] },
    { u: 'meraklilar-kosesi/', ton: 'var(--violet)', t: ['Keşfet', 'Explore'], d: ['Gökyüzü ve uzay, hafıza ve görme testleri, simülasyonlar, DNA, nüfus piramidi ve 80’den fazla etkileşimli bilim sayfası.', 'Sky and space, memory and vision tests, simulations, DNA, population pyramids and 80+ interactive science pages.'], c: ['Keşfet →', 'Explore →'] },
    { u: 'egitimler/sozluk/', ton: 'var(--amber)', t: ['Terimler sözlüğü', 'Glossary'], d: ['Cephe, CAD ve yapay zekâ terimlerinin kısa ve anlaşılır açıklamaları.', 'Short, clear explanations of facade, CAD and AI terms.'], c: ['Aç →', 'Open →'] },
  ],
  yazi: [['Öğren bölümü sitedeki bütün öğrenme içeriğini bir araya getirir. Eğitimler kısa günlük derslerden oluşur ve çoğu bir hafta ile bir ay arasında sürer. Rehberler tek bir soruyu baştan sona anlatır ve ilgili hesap aracına bağlanır. Hepsi ücretsizdir, üyelik gerekmez.'],
    ['The Learn section brings together all the learning content on the site. Courses are made of short daily lessons and most run from a week to a month. Guides answer one question from start to finish and link to the matching calculator. Everything is free, with no sign-up. Most content is in Turkish; a growing part is also in English.']] };
const kapiOf = id => id === 'games' ? null : id === 'bilim' ? { ...OGREN, alt: ['bilim'] } : KAPI.find(h => h.alt.includes(id));
const katOf = id => KATEGORI.find(k => k.id === id);
const grup = id => G.find(x => x.id === id);

const kart = (it, ton, ek = '') => {
  const tg = tag(it.tag);
  return `<a class="kart" href="${esc(href(it.f))}"${ton ? ` style="--ton:${ton}"` : ''}${ek} data-s="${esc(fold(it.t.tr + ' ' + en(it.t) + ' ' + (it.d ? it.d.tr + ' ' + en(it.d) : '') + ' ' + it.f))}">
  ${it.logo ? `<span class="ico logo"><img src="../${esc(it.logo)}" alt="" loading="lazy" width="46" height="46"></span>` : `<span class="ico"><svg viewBox="0 0 32 32" aria-hidden="true">${ICON[it.i] || ''}</svg></span>`}
  <h3${en(it.t) && en(it.t) !== it.t.tr ? ` data-en="${esc(en(it.t))}"` : ''}>${esc(it.t.tr)}</h3>
  ${it.d ? `<p${en(it.d) ? ` data-en="${esc(en(it.d))}"` : ''}>${esc(it.d.tr)}</p>` : ''}
  ${tg ? `<span class="alt" data-en="${esc(tg.en)}">${esc(tg.tr)}</span>` : ''}
</a>`;
};
/* oyun kartı: og/<ad>.jpg varsa görselli */
const ogYol = f => { const m = /^([A-Za-z0-9_-]+)\.html$/.exec(f) || /^([a-z0-9-]+)\/(?:index\.html)?$/.exec(f); return m && fs.existsSync(path.join(KOK, 'og', m[1] + '.jpg')) ? `../og/${m[1]}.jpg` : null; };
const vitrinKart = it => { const tg = tag(it.tag);
  return `<a href="${esc(href(it.f))}" data-s="${esc(fold(it.t.tr + ' ' + en(it.t) + ' ' + (it.d ? it.d.tr + ' ' + en(it.d) : '')))}"><img src="${ogYol(it.f)}" alt="" loading="lazy" width="1200" height="630"><div>${it.logo ? `<img class="vlogo" src="../${esc(it.logo)}" alt="" loading="lazy" width="44" height="44">` : ''}${tg ? `<i data-en="${esc(tg.en)}">${esc(tg.tr)}</i>` : ''}<b${en(it.t) && en(it.t) !== it.t.tr ? ` data-en="${esc(en(it.t))}"` : ''}>${esc(it.t.tr)}</b>${it.d ? `<span${en(it.d) ? ` data-en="${esc(en(it.d))}"` : ''}>${esc(it.d.tr)}</span>` : ''}</div></a>`; };

const TEMA = `<script>(function(){try{var m=localStorage.getItem('erdevelop-mode'),g=localStorage.getItem('erdevelop-mode-gun');document.documentElement.setAttribute('data-mode',(m&&g===new Date().toDateString())?m:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))}catch(e){}})()</script>`;
const kafa = ({ baslik, aciklama, url, ld }) => `<!doctype html>
<html lang="tr" data-mode="light" data-portal>
<head>
<meta charset="utf-8">
${TEMA}
<script src="/dil.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Bu sayfa otomatik üretilir (.github/indeks/kategoriler.mjs). Elle değiştirme; araçları Tools.html'de, sayfa metnini üreticide düzenle. -->
<title>${esc(baslik)}</title>
<meta name="description" content="${esc(aciklama)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="erdevelop"><meta property="og:title" content="${esc(baslik)}"><meta property="og:description" content="${esc(aciklama)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}og/${((y) => y && fs.existsSync(path.join(KOK, 'og/' + y + '.jpg')) ? y : 'Tools')(String(url).replace(SITE, '').replace(/\/$/, ''))}.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#f5f7fd"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/css/yazi/jakarta-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/css/yazi/jakarta-latin-ext.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/portal.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4775308844679394" crossorigin="anonymous"></script>
<script src="/js/site.js" defer></script>
</head>`;
const kuyruk = (ekJs = '') => `<footer id="p-alt"></footer>
<script src="/js/portal.js"></script>
${ekJs}<script data-goatcounter="https://erdevelop.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
</body>
</html>
`;
const yol = parcalar => `<ol class="p-yol"><li><a href="../" data-en="Home">Ana sayfa</a></li>${parcalar.map(p => p.u ? `<li><a href="${p.u}" data-en="${esc(p.t[1])}">${esc(p.t[0])}</a></li>` : `<li aria-current="page" data-en="${esc(p.t[1])}">${esc(p.t[0])}</li>`).join('')}</ol>`;
const ldYol = parcalar => ({ '@type': 'BreadcrumbList', itemListElement: [{ n: 'erdevelop', u: SITE }, ...parcalar].map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.n, item: p.u })) });
const doc = (ad, yazi, ek = '') => `<section class="p wrap"><div class="p-doc" data-l="tr"><h2>${esc(ad[0])} hakkında</h2>${yazi[0].map(p => `<p>${esc(p)}</p>`).join('')}${ek}</div><div class="p-doc" data-l="en" hidden><h2>About ${esc(ad[1].toLowerCase())}</h2>${yazi[1].map(p => `<p>${esc(p)}</p>`).join('')}${ek}</div></section>`;
const SUZ = `<script>
(() => {
  const $ = id => document.getElementById(id);
  const fold = s => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
  $('q').addEventListener('input', () => {
    const qs = fold($('q').value.trim()).split(/\\s+/).filter(Boolean); let n = 0;
    document.querySelectorAll('#liste > a').forEach(k => { const ok = qs.every(w => k.dataset.s.includes(w)); k.hidden = !ok; if (ok) n++; });
    $('say').textContent = n; $('bos').hidden = !!n;
  });
})();
</script>
`;

const BILIM_JS = `<style>
.m-suz { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 22px; }
.m-suz button, .m-suz .m-rast { font: 600 13.5px var(--f); color: var(--text); background: var(--panel); border: 1px solid var(--line); border-radius: 999px; padding: 7px 14px; cursor: pointer; text-decoration: none; }
.m-suz button small { font-weight: 500; opacity: .65; margin-left: 5px; }
.m-suz button:hover, .m-suz .m-rast:hover { border-color: color-mix(in srgb, var(--ton, var(--violet)) 50%, var(--line)); }
.m-suz button.on { color: var(--on-accent); background: var(--ton, var(--violet)); border-color: var(--ton, var(--violet)); }
.m-suz .m-rast { margin-left: auto; border-style: dashed; }
.m-bol { margin: 0 0 34px; }
.m-bol[hidden] { display: none; }
@media (max-width: 640px) { .m-suz { flex-wrap: nowrap; overflow-x: auto; margin-left: -16px; margin-right: -16px; padding: 0 16px 6px; scrollbar-width: none; } .m-suz > * { flex: none; } .m-suz .m-rast { margin-left: 0; order: -1; } .m-suz button:first-child { order: -2; } }
</style>
<script>
(() => {
  const $ = id => document.getElementById(id), B = [...document.querySelectorAll('#msuz button')], S = [...document.querySelectorAll('.m-bol')];
  const fold = s => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
  let secim = '';
  function uygula() {
    const qs = fold($('q').value.trim()).split(/\\s+/).filter(Boolean); let n = 0;
    S.forEach(sec => { let m = 0; sec.querySelectorAll('.kartlar > a, .vitrin > a').forEach(k => { const ok = qs.every(w => k.dataset.s.includes(w)) && (!secim || secim === sec.dataset.a || (secim === 'yeni' && k.dataset.yeni)); k.hidden = !ok; if (ok) m++; }); sec.hidden = !m; n += m; const sm = sec.querySelector('h2 small'); if (sm) sm.textContent = m; });
    $('say').textContent = n; $('bos').hidden = !!n;
    B.forEach(b => { const on = b.dataset.a === secim; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  function sec(a, kaydir) { secim = a; uygula(); try { history.replaceState(null, '', a ? '#' + a : location.pathname + location.search); } catch (e) {} if (kaydir) { const h = $('msuz'); if (h.getBoundingClientRect().top < 0) h.scrollIntoView({ behavior: 'smooth' }); } }
  B.forEach(b => b.addEventListener('click', () => sec(b.dataset.a === secim ? '' : b.dataset.a, true)));
  $('q').addEventListener('input', uygula);
  $('mrast').addEventListener('click', e => { e.preventDefault(); const L = [...document.querySelectorAll('.m-bol .kartlar > a, .m-bol .vitrin > a')].filter(k => !k.hidden); const k = L[Math.floor(Math.random() * L.length)]; if (k) location.href = k.href; });
  const h = decodeURIComponent(location.hash.slice(1)); if (h && B.some(b => b.dataset.a === h)) sec(h); else uygula();
})();
</script>
`;
/* ---- kategori sayfası ---- */
const sayfa = k => {
  const g = grup(k.id);
  if (!g) { console.warn('grup yok:', k.id); return null; }
  const items = g.items, kp = kapiOf(k.id), oyun = k.id === 'games';
  const url = SITE + k.yol + '/', ton = oyun ? 'var(--violet)' : kp.ton, bolum = oyun ? 'oyunlar' : kp.id;
  const baslik = `${k.baslik[0]} | erdevelop`;
  const parca = kp ? [{ n: kp.ad[0], u: SITE + kp.yol + '/' }] : [];
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: g.h.tr, url, inLanguage: 'tr', description: k.aciklama[0],
    isPartOf: { '@type': 'WebSite', name: 'erdevelop', url: SITE }, breadcrumb: ldYol([...parca, { n: g.h.tr, u: url }]),
    mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.t.tr, url: SITE + it.f.replace(/(^|\/)index\.html(?=$|#)/, '$1') })) } };
  const kardes = kp && kp.alt.length > 1 ? `<nav class="p-kardes" aria-label="Kategoriler" data-en-aria="Categories">${kp.alt.map(id => { const kk = katOf(id); return `<a href="../${kk.yol}/"${id === k.id ? ' class="on" aria-current="page"' : ''}><span data-en="${esc(kk.kisa[1])}">${esc(kk.kisa[0])}</span><small>${grup(id).items.length}</small></a>`; }).join('')}<a href="../Tools.html" data-en="Full list">Tüm liste</a></nav>` : oyun ? `<nav class="p-kardes" aria-label="Bölümler" data-en-aria="Sections"><a href="../cocuk-oyunlari/"><span data-en="👧 For kids">👧 Çocuklar için</span></a><a href="../oyunlar/"><span data-en="Game Garden">Oyun Bahçesi</span></a><a href="../oyun-kurallari/"><span data-en="Game rules">Oyun kuralları</span></a></nav>` : '';
  const gorselli = oyun ? items.filter(it => ogYol(it.f)) : [], digerleri = oyun ? items.filter(it => !ogYol(it.f)) : items;
  const bilim = k.id === 'bilim' || oyun, altlar = bilim ? [...(oyun ? OYUN_ALT : BILIM_ALT), DIGER].map(a => ({ ...a, items: items.filter(it => (oyun ? oyunAlt(it) : bilimAlt(it)) === a.id) })).filter(a => a.items.length) : [];
  const yeniSay = bilim ? items.filter(it => tag(it.tag)).length : 0;
  const suzgec = bilim ? `<div class="m-suz" id="msuz" role="toolbar" aria-label="Konular" data-en-aria="Topics"><button type="button" class="on" data-a="" aria-pressed="true"><span data-en="All">Tümü</span><small>${items.length}</small></button>${altlar.map(a => `<button type="button" data-a="${a.id}" aria-pressed="false"><span data-en="${esc(a.ad[1])}">${esc(a.ad[0])}</span><small>${a.items.length}</small></button>`).join('')}${yeniSay && yeniSay < items.length / 2 ? `<button type="button" data-a="yeni" aria-pressed="false"><span data-en="✨ New">✨ Yeni</span><small>${yeniSay}</small></button>` : ''}${oyun ? '<a class="m-rast" href="#" id="mrast" data-en="🎲 Random game">🎲 Rastgele bir oyun</a>' : '<a class="m-rast" href="#" id="mrast" data-en="🎲 Random curiosity">🎲 Rastgele bir merak</a>'}</div>` : '';
  const bilimGovde = bilim ? altlar.map(a => `<section class="m-bol" id="${a.id}" data-a="${a.id}" style="scroll-margin-top:80px"><div class="p-sh"><h2><span data-en="${esc(a.ad[1])}">${esc(a.ad[0])}</span><small>${a.items.length}</small></h2></div>${oyun && a.items.some(it => ogYol(it.f)) ? `<div class="vitrin" style="margin-bottom:16px">\n${a.items.filter(it => ogYol(it.f)).map(vitrinKart).join('\n')}\n</div>` : ''}${a.items.some(it => !oyun || !ogYol(it.f)) ? `<div class="kartlar">
${a.items.filter(it => !oyun || !ogYol(it.f)).map(it => kart(it, '', tag(it.tag) ? ' data-yeni="1"' : '')).join('\n')}
</div>` : ''}</section>`).join('\n') : '';
  const bahce = oyun ? `<section class="p wrap"><div class="genis"><a href="../cocuk-oyunlari/" style="--ton:var(--rose)"><b data-en="👧 For kids">👧 Çocuklar için</b><span data-en="Educational games for families: reading, money, science, circuits and plants.">Ailelere eğitici oyunlar: okuma yazma, para, bilim, devre ve bitki.</span><u data-en="Open →">Aç →</u></a><a href="../oyunlar/" style="--ton:var(--violet)"><b data-en="Game Garden">Oyun Bahçesi</b><span data-en="Short mini games and daily puzzles in one place.">Kısa mini oyunlar ve günlük bulmacalar tek yerde.</span><u data-en="Open →">Aç →</u></a><a href="../oyun-kurallari/" style="--ton:var(--green)"><b data-en="Game rules">Oyun kuralları</b><span data-en="How to play Okey, 101, Batak, Pişti, Tavla, draughts and chess, in Turkish.">Okey, 101, Batak, Pişti, Tavla, Dama ve Satranç nasıl oynanır?</span><u data-en="Read →">Oku →</u></a></div></section>` : '';
  return `${kafa({ baslik, aciklama: k.aciklama[0], url, ld })}
<body data-bolum="${bolum}" style="--ton:${ton}">
<header id="p-ust"></header>
<main>
  <div class="p-bas"><div class="wrap">
    ${yol([...(kp ? [{ u: `../${kp.yol}/`, t: kp.ad }] : []), { t: [g.h.tr, g.h.en] }])}
    <h1 data-en="${esc(g.h.en)}">${esc(g.h.tr)}</h1>
    <p class="lead" data-en="${esc(k.aciklama[1])}">${esc(k.aciklama[0])}</p>
    ${kardes}
  </div></div>
  <section class="p wrap">
    <div class="p-suz"><input id="q" type="search" placeholder="Bu kategoride ara…" data-en-ph="Search this category…" autocomplete="off" aria-label="Bu kategoride ara" data-en-aria="Search this category"><span id="say">${items.length}</span></div>
    ${bilim ? suzgec : ''}
    <div id="liste" style="display:contents">
    ${bilim ? bilimGovde : ''}${!bilim && gorselli.length ? `<div class="vitrin" style="margin-bottom:18px;--ton:${ton}">\n${gorselli.map(vitrinKart).join('\n')}\n</div>` : ''}
    ${bilim ? '' : `<div class="kartlar">
${digerleri.map(it => kart(it)).join('\n')}
    </div>`}
    </div>
    <p class="p-bos" id="bos" hidden><span data-en="Nothing here matches your search.">Aramana uyan sonuç yok.</span> <a href="../Tools.html" data-en="Search all tools">Tüm araçlarda ara</a></p>
  </section>
  ${bahce}
  ${doc([g.h.tr, g.h.en], k.yazi)}
</main>
${kuyruk(bilim ? BILIM_JS : SUZ.replace("'#liste > a'", "'#liste .kartlar > a, #liste .vitrin > a'"))}`;
};

/* ---- çocuklar için oyunlar (/cocuk-oyunlari/): Oyunlar grubundaki öğelerden seçilir.
   Yeni bir çocuk oyunu eklenince f yolunu aşağıdaki listelerden birine yaz. Oyun Bahçesi'nin kısa oyunları
   oyunlar/assets/app.js içindeki COCUK listesinden (Oyun Bahçesi'ndeki 👧 Çocuklar sekmesi) kendiliğinden gelir.
   Sayfa çocuklara değil ailelere seslenir; reklam betiği bu sayfaya bilerek konmaz (COPPA ve çocuklara yönelik içerik). ---- */
const COCUK = {
  ton: 'var(--rose)', yol: 'cocuk-oyunlari',
  baslik: ['Çocuklar İçin Eğitici Oyunlar: Okuma Yazma, Para, Bilim, Devre, Bitki | erdevelop', 'Educational Games for Kids: Reading, Money, Science, Circuits, Plants | erdevelop'],
  ad: ['Çocuklar için oyunlar', 'Games for kids'],
  aciklama: ['Ailelerin çocuklarıyla birlikte oynayabileceği ücretsiz, eğitici tarayıcı oyunları: ilk okuma yazma, para sayma, yemek yapma, bilim deneyleri, elektrik devreleri, köprü kurma, bitki yetiştirme ve kısa beceri oyunları. Üyelik ve kurulum yok.', 'Free, educational browser games families can play together: first reading and writing, counting money, cooking, science experiments, circuits, bridge building, growing plants and short skill games. No sign-up, nothing to install.'],
  bolumler: [
    { id: 'kucuk', ad: ['🧸 Küçükler için', '🧸 For little ones'], alt: ['Okul öncesi ve ilkokulun ilk yılları: yazısız ya da sesli yönergeli oyunlar.', 'Pre-school and the first school years: games with pictures or spoken instructions.'],
      f: ['bul-boya.html', 'minik-mutfak.html', 'harf-firini.html', 'bakkal.html'] },
    { id: 'kesif', ad: ['🔬 Keşfet ve öğren', '🔬 Explore and learn'], alt: ['Deney yap, devre kur, köprü tasarla, bitki yetiştir: oynarken bilimin nasıl çalıştığını gör.', 'Run experiments, build circuits, design bridges, grow plants: see how science works while you play.'],
      f: ['deney-lab.html', 'elektrik.html', 'kopru.html', 'sera.html', 'simya.html', 'mikro-dunya/quiz/'] },
  ],
  yazi: [['Bu sayfa sitedeki çocuklara uygun oyunları bir araya getirir. Küçükler için olanlar az yazıyla, resim ve sesle yönlendirir; büyük çocuklar için olanlar deney, devre, köprü ve bitki gibi konuları oynayarak öğretir. Her oyunun sonuçları gerçek kurallara göre hesaplanır: devredeki akım, köprüdeki kuvvet, sıvıların karışınca ne yaptığı.', 'Oyunlar üyelik istemez, bir şey indirmez; ilerleme yalnızca kullandığınız tarayıcıda saklanır. Küçük çocukların bir büyükle birlikte oynamasını öneririz: oyundaki soruları birlikte konuşmak öğrenmeyi kalıcı yapar.'],
    ['This page gathers the games on the site that suit children. The ones for little ones guide with pictures and sound instead of text; the ones for older children teach experiments, circuits, bridges and plants through play. Results follow real rules: the current in a circuit, the forces in a bridge, what liquids do when mixed.', 'No sign-up and nothing to download; progress is saved only in the browser you use. We suggest little ones play with a grown-up: talking about the game together helps learning stick.']],
};
const cocukSayfa = () => {
  const g = grup('games'); if (!g) return null;
  const bul = f => g.items.find(it => it.f === f);
  let bahceId = []; try { const m = /COCUK\s*=\s*\[([^\]]*)\]/.exec(fs.readFileSync(path.join(KOK, 'oyunlar/assets/app.js'), 'utf8')); if (m) bahceId = m[1].match(/[a-z0-9]+/g) || []; } catch (e) { }
  const bolumler = [...COCUK.bolumler.map(b => ({ ...b, items: b.f.map(bul).filter(Boolean) })),
    { id: 'bahce', ad: ['🎈 Oyun Bahçesi’nden kısa oyunlar', '🎈 Short games from the Game Garden'], alt: ['Birkaç dakikalık hafıza, renk, nişan ve beceri oyunları.', 'Memory, colour, aiming and skill games that take a few minutes.'],
      items: bahceId.map(id => bul('oyunlar/#o/' + id)).filter(Boolean) }].filter(b => b.items.length);
  const hepsi = bolumler.flatMap(b => b.items), url = SITE + COCUK.yol + '/', oyunlarU = SITE + 'tarayici-oyunlari/';
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: COCUK.ad[0], url, inLanguage: 'tr', description: COCUK.aciklama[0], audience: { '@type': 'PeopleAudience', suggestedMinAge: 4 },
    isPartOf: { '@type': 'WebSite', name: 'erdevelop', url: SITE }, breadcrumb: ldYol([{ n: 'Oyunlar ve eğlence', u: oyunlarU }, { n: COCUK.ad[0], u: url }]),
    mainEntity: { '@type': 'ItemList', numberOfItems: hepsi.length, itemListElement: hepsi.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.t.tr, url: SITE + it.f.replace(/(^|\/)index\.html(?=$|#)/, '$1') })) } };
  const govde = bolumler.map(b => { const gorsel = b.items.filter(it => ogYol(it.f)), diger = b.items.filter(it => !ogYol(it.f));
    return `  <section class="p wrap" id="${b.id}" style="scroll-margin-top:80px">
    <div class="p-sh"><h2><span data-en="${esc(b.ad[1])}">${esc(b.ad[0])}</span><small>${b.items.length}</small></h2></div>
    <p class="c-alt" data-en="${esc(b.alt[1])}">${esc(b.alt[0])}</p>
${gorsel.length ? `    <div class="vitrin" style="margin-bottom:14px;--ton:${COCUK.ton}">\n${gorsel.map(vitrinKart).join('\n')}\n    </div>\n` : ''}${diger.length ? `    <div class="kartlar">\n${diger.map(it => kart(it)).join('\n')}\n    </div>\n` : ''}  </section>`; }).join('\n');
  /* reklam betiği olmadan sayfa başı */
  const bas = kafa({ baslik: COCUK.baslik[0], aciklama: COCUK.aciklama[0], url, ld }).replace(/<script async src="https:\/\/pagead2\.googlesyndication\.com[^\n]*\n/, '')
    .replace(`content="${SITE}og/Tools.jpg"`, `content="${SITE}og/${fs.existsSync(path.join(KOK, 'og/cocuk-oyunlari.jpg')) ? 'cocuk-oyunlari' : 'oyunlar'}.jpg"`);
  return `${bas}
<body data-bolum="oyunlar" style="--ton:${COCUK.ton}">
<header id="p-ust"></header>
<style>.c-alt{margin:-6px 0 14px;color:var(--muted,#667);font-size:15px}</style>
<main>
  <div class="p-bas"><div class="wrap">
    ${yol([{ u: '../tarayici-oyunlari/', t: ['Oyunlar ve eğlence', 'Games & fun'] }, { t: COCUK.ad }])}
    <h1 data-en="${esc(COCUK.ad[1])}">${esc(COCUK.ad[0])}</h1>
    <p class="lead" data-en="${esc(COCUK.aciklama[1])}">${esc(COCUK.aciklama[0])}</p>
    <nav class="p-kardes" aria-label="Bölümler" data-en-aria="Sections">${bolumler.map(b => `<a href="#${b.id}"><span data-en="${esc(b.ad[1])}">${esc(b.ad[0])}</span><small>${b.items.length}</small></a>`).join('')}<a href="../tarayici-oyunlari/"><span data-en="All games">Tüm oyunlar</span><small>${g.items.length}</small></a></nav>
  </div></div>
${govde}
  ${doc(COCUK.ad, COCUK.yazi)}
</main>
${kuyruk()}`;
};

/* ---- kapı sayfası: alt kategoriler ve her birinden öne çıkanlar ---- */
const kapiSayfa = h => {
  const url = SITE + h.yol + '/', baslik = `${h.baslik[0]} | erdevelop`;
  const toplam = h.alt.reduce((a, id) => a + grup(id).items.length, 0);
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: h.ad[0], url, inLanguage: 'tr', description: h.aciklama[0], isPartOf: { '@type': 'WebSite', name: 'erdevelop', url: SITE }, breadcrumb: ldYol([{ n: h.ad[0], u: url }]),
    hasPart: h.alt.map(id => ({ '@type': 'CollectionPage', name: grup(id).h.tr, url: SITE + katOf(id).yol + '/' })) };
  return `${kafa({ baslik, aciklama: h.aciklama[0], url, ld })}
<body data-bolum="${h.id}" style="--ton:${h.ton}">
<header id="p-ust"></header>
<main>
  <div class="p-bas"><div class="wrap">
    ${yol([{ t: h.ad }])}
    <h1 data-en="${esc(h.ad[1])}">${esc(h.ad[0])}</h1>
    <p class="lead" data-en="${esc(h.aciklama[1])}">${esc(h.aciklama[0])}</p>
    <nav class="p-kardes" aria-label="Kategoriler" data-en-aria="Categories">${h.alt.map(id => { const kk = katOf(id); return `<a href="#${id}"><span data-en="${esc(kk.kisa[1])}">${esc(kk.kisa[0])}</span><small>${grup(id).items.length}</small></a>`; }).join('')}<a href="../Tools.html"><span data-en="Full list">Tüm liste</span><small>${toplam}</small></a></nav>
  </div></div>
${h.buyuk ? `  <section class="p wrap">
    <div class="genis">
${h.buyuk.map(b => `      <a href="../${b.u}" style="--ton:${b.ton}"><b data-en="${esc(b.t[1])}">${esc(b.t[0])}</b><span data-en="${esc(b.d[1])}">${esc(b.d[0])}</span><u data-en="${esc(b.c[1])}">${esc(b.c[0])}</u></a>`).join('\n')}
    </div>
  </section>
` : ''}${h.alt.map(id => { const g = grup(id), kk = katOf(id), n = g.items.length; return `  <section class="p wrap" id="${id}" style="scroll-margin-top:80px">
    <div class="p-sh"><h2><span data-en="${esc(g.h.en)}">${esc(g.h.tr)}</span><small>${n}</small></h2><a href="../${kk.yol}/">${n > 6 ? `<span data-en="All ${n} →">${n} aracın hepsi →</span>` : `<span data-en="Open page →">Sayfayı aç →</span>`}</a></div>
    <div class="kartlar">
${g.items.slice(0, 6).map(it => kart(it)).join('\n')}
    </div>
  </section>`; }).join('\n')}
  ${doc(h.ad, h.yazi)}
</main>
${kuyruk()}`;
};

/* ---- Öğren kapısı ---- */
const ogrenSayfa = () => {
  const h = OGREN, url = SITE + h.yol + '/', baslik = `${h.baslik[0]} | erdevelop`;
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: h.ad[0], url, inLanguage: 'tr', description: h.aciklama[0], isPartOf: { '@type': 'WebSite', name: 'erdevelop', url: SITE }, breadcrumb: ldYol([{ n: h.ad[0], u: url }]) };
  const gruplar = h.egitim.map(grup).filter(Boolean);
  return `${kafa({ baslik, aciklama: h.aciklama[0], url, ld })}
<body data-bolum="ogren" style="--ton:${h.ton}">
<header id="p-ust"></header>
<main>
  <div class="p-bas"><div class="wrap">
    ${yol([{ t: h.ad }])}
    <h1 data-en="${esc(h.ad[1])}">${esc(h.ad[0])}</h1>
    <p class="lead" data-en="${esc(h.aciklama[1])}">${esc(h.aciklama[0])}</p>
  </div></div>
  <section class="p wrap" id="p-devam" aria-labelledby="h-devam" data-kurs="8" data-arac="0" hidden>
    <div class="p-sh"><h2 id="h-devam" data-en="Courses in progress">Devam ettiğin eğitimler</h2><a href="../egitimler/panom/" data-en="My dashboard →">Panom →</a></div>
    <div class="hizli"></div>
  </section>
  <section class="p wrap">
    <div class="genis">
${h.buyuk.filter(b => fs.existsSync(path.join(KOK, b.u, 'index.html'))).map(b => `      <a href="../${b.u}" style="--ton:${b.ton}"><b data-en="${esc(b.t[1])}">${esc(b.t[0])}</b><span data-en="${esc(b.d[1])}">${esc(b.d[0])}</span><u data-en="${esc(b.c[1])}">${esc(b.c[0])}</u></a>`).join('\n')}
    </div>
  </section>
${gruplar.map(g => `  <section class="p wrap" id="${g.id}" style="scroll-margin-top:80px">
    <div class="p-sh"><h2><span data-en="${esc(g.h.en)}">${esc(g.h.tr)}</span><small>${g.items.length}</small></h2><a href="../${g.id === 'ai' ? 'yapay-zeka/' : 'egitimler/#' + g.id}">${g.items.length > 6 ? `<span data-en="All ${g.items.length} →">${g.items.length} içeriğin hepsi →</span>` : `<span data-en="Open →">Aç →</span>`}</a></div>
    <div class="kartlar">
${g.items.slice(0, 6).map(it => kart(it)).join('\n')}
    </div>
  </section>`).join('\n')}
  ${doc(h.ad, h.yazi)}
</main>
${kuyruk()}`;
};

let n = 0;
const yaz = (yolu, html) => { if (!html) return; fs.mkdirSync(path.join(KOK, yolu), { recursive: true }); fs.writeFileSync(path.join(KOK, yolu, 'index.html'), html); n++; };
for (const k of KATEGORI) yaz(k.yol, sayfa(k));
yaz(COCUK.yol, cocukSayfa());
for (const h of KAPI) yaz(h.yol, kapiSayfa(h));
yaz(OGREN.yol, ogrenSayfa());

/* ---- js/harita.json: sayfa → grup; site.js yol çubuğunu ve "benzer araçlar" kutusunu bundan kurar ---- */
{
  const temiz = f => f.replace(/[#?].*$/, '').replace(/(^|\/)index\.html$/, '$1');
  const kapilar = Object.fromEntries(KAPI.map(k => [k.id, { t: k.ad, u: '/' + k.yol + '/' }])); kapilar.oyunlar = { t: ['Oyunlar', 'Games'], u: '/tarayici-oyunlari/' }; kapilar.ogren = { t: OGREN.ad, u: '/ogren/' }; kapilar.yapayzeka = { t: ['Yapay Zekâ', 'AI'], u: '/yapay-zeka/' };
  const gruplar = {}, sayfalar = {}, ogeler = {};
  for (const g of G) {
    if (g.lock || !g.items) continue;
    const k = katOf(g.id), kp = g.id === 'games' ? 'oyunlar' : g.id === 'ai' ? 'yapayzeka' : (kapiOf(g.id) || {}).id || (OGREN.egitim.includes(g.id) ? 'ogren' : null);
    if (!kp) continue;
    gruplar[g.id] = { t: [g.h.tr, g.h.en], u: k ? '/' + k.yol + '/' : g.id === 'ai' ? '/yapay-zeka/' : '/egitimler/#' + g.id, k: kp };
    ogeler[g.id] = [];
    for (const it of g.items) {
      const f = temiz(it.f); if (!f || /^https?:/.test(f) || /^(ozelaraclar|_arsiv)\//.test(f)) continue;
      if (!(f in sayfalar)) sayfalar[f] = g.id;
      if (!it.f.includes('#')) ogeler[g.id].push([f, it.t.tr, en(it.t) || it.t.tr]);
    }
  }
  fs.writeFileSync(path.join(KOK, 'js', 'harita.json'), JSON.stringify({ k: kapilar, g: gruplar, s: sayfalar, o: ogeler }));
}
console.log(`kapı ve kategori sayfaları: ${n}`);

/* ---- populer.json: ana sayfadaki "En popüler araçlar" sırası (yalnızca POPULER=1 ile; haftalık iş akışı çalıştırır) ----
   Kaynak: GoatCounter'ın herkese açık sayaç adresi (/counter/<yol>.json). Bunun çalışması için GoatCounter'da
   Settings → "Allow adding visitor counts on your website" açık olmalı. Kapalıysa ya da yeterli veri yoksa dosyaya dokunulmaz
   ve ana sayfa elle seçilmiş listeyi gösterir. Dosyaya ziyaret sayıları yazılmaz, yalnızca sıra yazılır. */
if (process.env.POPULER === '1') {
  const adaylar = [];
  const ekGrup = [['oyunlar', 'games'], ['yapayzeka', 'ai'], ...OGREN.egitim.map(id => ['ogren', id])];   /* ana sayfadaki "Oyna" ve "Öğren" seçenekleri için */
  for (const h of [...KAPI, ...ekGrup.map(([k, id]) => ({ id: k, alt: [id] }))]) for (const id of h.alt) for (const it of (grup(id) || { items: [] }).items) { if (!it.f.includes('#') && !/^https?:/.test(it.f) && !adaylar.some(a => a.f === it.f)) adaylar.push({ f: it.f, tr: it.t.tr, en: en(it.t) || it.t.tr, i: ICON[it.i] || '', k: h.id }); }
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  let hata = 0;
  const BAS = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10);   /* son 90 gün: veri az olduğu için ay yerine daha uzun dönem */
  for (const a of adaylar) {
    try {
      const r = await fetch('https://erdevelop.goatcounter.com/counter/' + encodeURIComponent('/' + a.f) + '.json?start=' + BAS, { headers: { 'User-Agent': 'erdevelop-populer/1' } });
      if (r.status === 403) { console.log('populer: GoatCounter sayaç adresi kapalı (403); dosya değişmedi'); hata = 999; break; }
      a.n = r.ok ? +String((await r.json()).count || '0').replace(/\D/g, '') : 0;
    } catch (e) { a.n = 0; hata++; }
    await bekle(260);
  }
  const sirali = adaylar.filter(a => a.n > 0).sort((x, y) => y.n - x.n).slice(0, 60);   /* ana sayfa her seçeneğe kendi grubundan alır */
  /* veri azken sıra rastlantıya döner: 8. sıradaki araç ayda en az ESIK ziyaret almadıkça elle seçilmiş liste kalır */
  const ESIK = 25;
  console.log('populer sırası (son 90 gün, ilk 15): ' + sirali.slice(0, 15).map(a => a.f).join(', '));
  if (hata < 20 && sirali.length >= 8 && sirali[7].n < ESIK) console.log(`populer: veri henüz az (8. sıra eşiğin altında, eşik ${ESIK}); dosya değişmedi`);
  else if (hata < 20 && sirali.length >= 8) {
    fs.writeFileSync(path.join(KOK, 'populer.json'), JSON.stringify({ v: new Date().toISOString().slice(0, 10), s: sirali.map(a => [a.f, a.tr, a.en, a.k, a.i]) }));
    console.log('populer.json: ' + sirali.slice(0, 8).map(a => a.f).join(', '));
  } else if (hata !== 999) console.log(`populer: yeterli veri yok (${sirali.length} sayfa, ${hata} hata); dosya değişmedi`);
}

