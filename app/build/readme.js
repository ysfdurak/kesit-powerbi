/* README.md üretir (sayılar uygulamanın içeriğinden) */
global.window = global; const P = (require('path').resolve(__dirname, '..') + '/'), fs = require('fs');
const files = fs.readFileSync(P + 'index.html', 'utf8').match(/src="[^"]+"/g).map(s => s.slice(5, -1));
const skip = /^(app|pq|practice|examui|arena|guides|career|sync|portfolio|vdata|pages)\.js$/;
for (const f of files) { if (skip.test(f)) continue; require(P + f); }
const inv = window.PBI_INVENTORY;
if (!inv) throw new Error('İçerik sayımı yüklenemedi');
if (process.argv.includes('--manifest')) {
  process.stdout.write(JSON.stringify({ schema: 1, ...inv }, null, 2) + '\n');
  process.exit(0);
}
const DS = window.PBI_DATASETS;
const nTr = (window.PBI_TRICKS || []).length, nCf = (window.PBI_CONFUSED || []).length;
const nFn = Object.keys(window.PBI_DAX.FN).length;
const t = `# Kesit Power BI

**Sıfırdan işe hazır seviyeye Türkçe Power BI, DAX ve Fabric eğitimi. Kurulum yok, hesap yok.** Tarayıcında çalışan, DAX'ı benzeten bir motorla ölçü yazarsın; her alıştırma anında denetlenir.

**Dene:** https://kesit.ysfdurak.com/powerbi/

![Alıştırma ekranı](ekran/alistirma.png)

## Neler var?
- **${inv.lessons} ders, ${inv.lessonExercises.toLocaleString('tr-TR')} ders içi alıştırma, ${inv.practiceTasks} pratik görevi.** İlk ölçüden genişletilmiş tablolara, hesaplama gruplarına, Direct Lake'e ve mülakat kalıplarına kadar; Temel, Orta ve İleri seviyeler.
- **${inv.learningPaths} öğrenme yolu:** veri analisti, BI geliştirici, PL-300, DP-600 / Fabric, DAX ustalığı, Excel'den Power BI'a ve diğerleri. Her yolun aşamaları ve işe hazırlık listesi var; bitirme projesi olanlar Bitirme projeleri sayfasında.
- **Seviye testi:** ${inv.placementQuestions} soruluk havuz. Geçtiğin seviyenin dersleri “sıradaki ders” listesinden atlanır; ilerleme yüzdesine tamamlanmış sayılmaz.
- **${inv.reports} örnek rapor, ${inv.reportPages} sayfa:** yer işaretleri, araç ipucu sayfaları, detaya git, alan parametreleri ve mobil düzenle, adım adım anlatılmış. Bunlar Power BI raporu örnekleridir; Service'teki pano (dashboard) ayrı bir nesnedir.
- **${DS.length + 1} hayali veri seti:** Anadolu Market (derslerin modeli) ve Desktop'ta çalışmak için ${DS.length} vaka paketi: ${DS.map(d => d.name).join(', ')}. Her pakette CSV'ler, model planı, ölçü kütüphanesi ve beklenen sonuçlu görevler var. Ölçekler öğretim için küçültülmüştür; veri setlerinin bilerek bırakılan izleri ve sınırları uygulamadaki Veri setleri sayfasındadır.
- **Sınav ve mülakat:** ${inv.certificationBankQuestions} PL-300 ve DP-600 konu bankası sorusu, ${inv.interviewQuestions} mülakat sorusu (zayıf ve güçlü cevap örnekleriyle), canlı DAX kodlama turu, ev ödevleri. Kapsam haritası her resmî sınav maddesini derse ve sorulara bağlar.
- **Araçlar ve referans:** DAX Playground, Power Query Lab, Measure Lab, DAX Arena; ${nTr} püf noktası, ${nCf} sık karıştırılan kavram, sık hatalar ve iki dilli (Türkçe, İngilizce) Power BI komut listesi.

| Karşılama | Örnek rapor | Vaka veri seti |
|---|---|---|
| ![](ekran/karsilama.png) | ![](ekran/rapor.png) | ![](ekran/veri-seti.png) |

[İçerik sayımı](content-manifest.json)

## Nasıl çalışıyor?
- Sunucu yok. DAX'ın filtre bağlamı, bağlam geçişi, zaman zekâsı ve tablo fonksiyonları tarayıcıda çalışan, DAX'ı benzeten bir motorla hesaplanıyor (${nFn} fonksiyon). Microsoft'un motoru değildir; bilinen sınırları uygulamadaki Hakkında sayfasında listeli. Power Query adımları da tarayıcıda benzetiliyor. T-SQL, PySpark ve KQL çalışmaz: DP-600 ödevleri gerçek Fabric'te yapılır.
- İlerleme yalnızca kullanıcının tarayıcısında saklanıyor; Profil sayfasından dosyaya kaydedilip başka cihazda yüklenebiliyor, mevcut ilerlemeyle birleştiriliyor. Hesap yok, kişisel veri toplanmıyor. Yazı tipleri siteyle birlikte sunuluyor, üçüncü taraf sunucuya istek gitmiyor.
- İlk ziyaretten sonra service worker uygulama dosyalarını önbelleğe alır; internet yokken son kopya açılır, yeni sürümde eski önbellek silinir.
- Alıştırmalar ve vaka paketlerinin beklenen sonuçları otomatik bir denetim setiyle doğrulanıyor; vaka paketlerinde her sonuç ayrıca SQL ile bağımsız olarak hesaplanıyor. Paketlerin adımları gerçek Power BI Desktop'ta baştan sona denenmedi. Paketler için Desktop gerekir; Desktop yalnız Windows'ta çalışır.


## İngilizce tanıtım turu
Arayüz Türkçe kalır. İngilizce okuyan ziyaretçi için adresin sonuna \`?lang=en\` eklenir ([https://kesit.ysfdurak.com/powerbi/?lang=en](https://kesit.ysfdurak.com/powerbi/?lang=en)): her ekranı anlatan bir rehber paneli ve menü/başlıklarda İngilizce karşılıklar açılır; \`?lang=tr\` kapatır. Ayrıntı: [INGILIZCE-TUR.md](INGILIZCE-TUR.md).
## Kaynak kod ve yapım
- Bu dal (\`main\`) yayınlanan derlenmiş sitedir. Düzenlenebilir kaynak, derleme betikleri ve doğrulayıcılar [\`kaynak\` dalında](https://github.com/ysfdurak/kesit-powerbi/tree/kaynak); başlangıç noktası \`NASIL.md\`.
- **Yapay zekâ kullanımı:** Ürün kararlarını, hedef kitleyi ve kurguyu Yusuf Durak verdi; kod, DAX motoru ve içerik yapay zekâ (Claude) ile geliştirildi ve otomatik denetimlerden geçirildi. Bağımsız kullanıcı testi yapılmadı.
- **Açık kaynak bileşenler:** Bricolage Grotesque, IBM Plex Sans ve JetBrains Mono yazı tipleri (SIL Open Font License, lisans dosyaları \`vendor/fonts\` içinde). Başka üçüncü taraf kütüphane kullanılmıyor.

## Uçtan uca vaka: depo toplama süresi
Dört Kesit uygulaması tek bir iş sorusunda birleşir: Anadolu Market Gebze deposunda raf düzeni değişti; toplama süresi kısaldı mı, kısaldıysa yaymaya yeter mi? SQL → Python → Power BI → İstatistik. Her adım öncekinin beklenen çıktısıyla başlar ve sonrakini açar; ilerleme tarayıcıda \`kesit.vaka.depo\` anahtarında ortaktır.

- Bu uygulamadaki adım: [/powerbi/vaka/depo/](https://kesit.ysfdurak.com/powerbi/vaka/depo/). 3. adım: DAX ölçüleriyle kazancı panoda göster. Sayfa \`vaka/depo/dax.js\` ile çalışır; bu dosya \`kesit.js\` içindeki DAX motorunun birebir kopyasıdır. \`tests/vaka-depo.cjs\` hem kopyanın aynılığını hem ölçü sonuçlarını CI'da denetler (\`--yaz\` kopyayı yeniden üretir).
- Veri ve sayfa üreteci: [ysfdurak.github.io › vaka/depo-kaynak](https://github.com/ysfdurak/ysfdurak.github.io/tree/main/vaka/depo-kaynak). Sayfayı elle düzenleme; üreteçte değiştirip dört depoya yeniden yaz.

## Kardeş projeler
Aynı mantıkla hazırlanmış diğer eğitimler: **[Kesit SQL](https://kesit.ysfdurak.com/sql/)**, **[Kesit Python](https://kesit.ysfdurak.com/python/)**, **[Kesit İstatistik](https://kesit.ysfdurak.com/istatistik/)** ve **[Kesit Excel](https://kesit.ysfdurak.com/excel/)**. Beş vaka veri seti SQL, Power BI ve Python uygulamalarında satır satır aynıdır. Anadolu Market, Kesit SQL ile aynı şirket ve siparişleri kullanır; Power BI modeli zenginleştirildi.

## Geri bildirim
Hata ve önerileri bu deponun [Issues](https://github.com/ysfdurak/kesit-powerbi/issues) sayfasına yazabilirsin. Uygulamadaki “Sorun bildir” ve “Bu ders hakkında geri bildirim” düğmeleri ders adı dolu bir kayıt açar.

## English

**Kesit Power BI** teaches Power BI, DAX and Fabric from scratch to job-ready level, in Turkish, in the browser: no install, no account. A DAX-emulating engine evaluates your measures and every exercise is checked instantly.

- ${Number(inv.lessons).toLocaleString('en-US')} lessons, ${Number(inv.lessonExercises).toLocaleString('en-US')} in-lesson exercises and ${Number(inv.practiceTasks).toLocaleString('en-US')} practice tasks across beginner, intermediate and advanced levels.
- ${Number(inv.learningPaths).toLocaleString('en-US')} learning paths (data analyst, BI developer, PL-300, DP-600 / Fabric and more), a placement test, and ${Number(inv.reports).toLocaleString('en-US')} sample reports (${Number(inv.reportPages).toLocaleString('en-US')} pages) explained step by step.
- Six fictional datasets, including five case packs with CSVs, a model plan and expected results for working in Power BI Desktop.
- ${Number(inv.certificationBankQuestions).toLocaleString('en-US')} PL-300 and DP-600 question-bank items, ${Number(inv.interviewQuestions).toLocaleString('en-US')} interview questions, DAX Playground, Power Query Lab, Measure Lab and DAX Arena.
- Progress stays in the browser and can be backed up to a file.

The interface and lessons are in Turkish. Add \`?lang=en\` to the address ([kesit.ysfdurak.com/powerbi/?lang=en](https://kesit.ysfdurak.com/powerbi/?lang=en)) for an English guide that explains each screen.

Try it: https://kesit.ysfdurak.com/powerbi/ · Sister apps: [SQL](https://github.com/ysfdurak/kesit-sql), [Python](https://github.com/ysfdurak/kesit-python), [Statistics](https://github.com/ysfdurak/kesit-istatistik), [Excel](https://github.com/ysfdurak/kesit-excel).

## Sorumluluk notu
Ücretsiz, ticari olmayan bir eğitim ve portföy projesidir; içerik “olduğu gibi” sunulur. Veri setlerindeki tüm şirketler, kişiler ve kayıtlar hayalidir. Microsoft ile bağlantılı değildir; Microsoft, Power BI, Fabric ve sınav adları Microsoft Corporation'ın markalarıdır. Sınav denemeleri özgün olarak yazılmıştır, gerçek sınav soruları değildir. Uygulamanın verdiği belgeler kendi beyana dayalıdır, Microsoft sertifikası değildir.

## Lisans
- Uygulama kodu: [PolyForm Shield 1.0.0](LICENSE.md). Kişiler, okullar ve şirketler kendi işlerinde ücretsiz kullanabilir; satmak ya da rakip ürün yapmak yazılı izin gerektirir.
- Ders içerikleri, veri setleri ve vaka paketleri: kodla aynı lisans, [PolyForm Shield 1.0.0](LICENSE.md) (özet: [LICENSE-ICERIK.md](LICENSE-ICERIK.md))

Kurumunuzda kullanıyorsanız haber verirseniz sevinirim: kurulumda yardımcı olabilir, kurumunuza özel ihtiyaçları birlikte değerlendirebiliriz. İletişim: iletisim@ysfdurak.com

**English:** the app code is released under [PolyForm Shield 1.0.0](LICENSE.md): individuals, schools and companies may use, change and self-host the app and its content for free; selling them or offering a competing product needs written permission. Lesson content and datasets are under the same licence. Contact: contact@ysfdurak.com
`;
process.stdout.write(t);
