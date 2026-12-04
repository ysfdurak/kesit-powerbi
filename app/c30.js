/* Kesit Power BI — c30: Power BI ve MCP: yapay zekâ ajanlarını anlam modeline bağlamak (Aralık 2026 durumu) */
(function (W) {
'use strict';
const L = W.PBI_LESSONS = W.PBI_LESSONS || [];
const add = (after, lesson) => { L.push(lesson); const O = W.PBI_ORDER; if (O && !O.includes(lesson.id)) { const i = O.indexOf(after); O.splice(i < 0 ? O.length : i + 1, 0, lesson.id); } };

add('yz-dax-denetim', {
  id: 'power-bi-mcp', lv: 'C1', mod: 'İleri Modelleme', min: 22,
  title: 'Power BI ve MCP: yapay zekâ ajanlarını modele bağlamak',
  sum: 'Model Context Protocol (MCP) nedir; Power BI Authoring MCP sunucusunun yerel ve barındırılan sürümü, Fabric IQ ile tüketim tarafı; izinler, kiracı ayarları, sınırlar ve bir ajana modelini güvenle açmanın kuralları.',
  body: `
<p>Copilot dersinde yapay zekâyı Power BI’ın <b>içinde</b> kullandın. Bu derste tersini göreceksin: Power BI’ın <b>dışındaki</b> bir yapay zekâ ajanının (VS Code’daki GitHub Copilot, Claude ya da kendi yazdığın bir ajan) anlam modeline bağlanması. Bunu sağlayan ortak dilin adı <b>Model Context Protocol</b> (MCP). Bu alan hızlı değişiyor; ders Aralık 2026’daki Microsoft Learn sayfalarına göre yazıldı ve adlar değişebilir.</p>

<h2>MCP nedir, neden önemli?</h2>
<p>MCP, bir yapay zekâ ajanının dış bir araca “neler yapabilirsin?” diye sorup o aracın işlevlerini çağırmasını sağlayan açık bir protokoldür. Araç tarafına <b>MCP sunucusu</b>, ajanın çalıştığı programa <b>MCP istemcisi</b> denir. Power BI için sunucu şunu söyler: “Tablo ekleyebilirim, ölçü değiştirebilirim, DAX sorgusu çalıştırabilirim.” Ajan da senin doğal dildeki isteğini bu işlevlere çevirir.</p>
<p>Sonuç: “Bütün ölçülere açıklama yaz”, “Tarih tablosunu işaretle”, “Kullanılmayan sütunları listele” gibi tekrarlayan modelleme işleri sohbetle yapılabilir. Ama ajan senin yetkilerinle çalışır; yanlış bir istek modelini gerçekten değiştirir.</p>

<h2>İki taraf: modeli kurmak ve veriyi sorgulamak</h2>
<div class="tbl-wrap"><table>
<tr><th></th><th>Power BI Authoring MCP sunucusu</th><th>Fabric IQ</th></tr>
<tr><td>Amaç</td><td>Anlam modeli kurmak ve değiştirmek (geliştirici tarafı)</td><td>Yönetilen Power BI verisine doğal dille soru sormak (tüketim tarafı)</td></tr>
<tr><td>Ne yapar?</td><td>Tablo, sütun, ölçü, ilişki, hiyerarşi, hesaplama grubu, perspektif ve güvenlik rolü oluşturur, değiştirir, siler; toplu yeniden adlandırma ve çeviri; en iyi uygulama denetimi; TMDL ve PBIP dosyaları; DAX sorgusunu çalıştırıp doğrulama</td><td>Anlam modellerine ve ontolojilere dayanarak soruları cevaplar; satır ve nesne düzeyi güvenliğe uyar</td></tr>
<tr><td>Nerede kullanılır?</td><td>VS Code, Claude gibi ajan istemcileri; modelin kaynak kontrolünde (PBIP) geliştirilmesi</td><td>Microsoft 365 Copilot, Copilot Studio, Microsoft Foundry ve özel ajanlar</td></tr>
</table></div>
<p>Authoring sunucusu <b>tüketim için değildir</b>: modeli doğrulamak için DAX çalıştırabilir ama son kullanıcının iş sorularını cevaplamak için tasarlanmamıştır. Daha önce “uzak Power BI MCP sunucusu” adıyla tanıtılan tüketim sunucusu, mevcut entegrasyonlar için hâlâ belgelidir; yeni işlerde Fabric IQ yolu önerilir.</p>

<h2>Authoring sunucusunun iki sürümü</h2>
<div class="tbl-wrap"><table>
<tr><th></th><th>Yerel (bilgisayarında)</th><th>Barındırılan (hosted)</th></tr>
<tr><td>Durum</td><td>Genel kullanımda</td><td>Önizleme</td></tr>
<tr><td>Kurulum</td><td>VS Code eklentisi ya da <code>npx -y @microsoft/powerbi-modeling-mcp@latest --start</code> (Node.js gerekir)</td><td>Kurulum yok; istemciye bir HTTP adresi eklenir</td></tr>
<tr><td>Bağlanabildiği modeller</td><td>Power BI Desktop’ta açık model, Fabric çalışma alanı, diskteki PBIP klasörü</td><td>Fabric çalışma alanındaki modeller (Desktop ve diskteki PBIP yok)</td></tr>
<tr><td>Kimlik</td><td>Oturum açan kullanıcı ya da hizmet sorumlusu (service principal)</td><td>Microsoft Entra ID ile oturum</td></tr>
<tr><td>İşlem ve iz (trace)</td><td>Var</td><td>Yok</td></tr>
<tr><td>Denetim kaydı</td><td>Kaydedilmez</td><td>Fabric denetim günlüklerine yazılır</td></tr>
<tr><td>İşletim sistemi</td><td>macOS desteklenmez (Mac’te barındırılan sürümü kullan)</td><td>İstemciye bağlı değil</td></tr>
</table></div>
<p>İkisini aynı istemcide aynı anda tanımlama: araçlar çakışır, ajan hangisini çağıracağını şaşırır ve gereksiz yere daha çok jeton harcar.</p>

<h2>Bağlanmak için gerekenler</h2>
<ul>
<li><b>Model izni:</b> Değişiklik için modelde Yazma (Write) izni gerekir. Yalnız Derleme (Build) izni varsa ajan sadece DAX sorgusu çalıştırabilir.</li>
<li><b>XMLA uç noktası:</b> Yerel sunucu Fabric modellerine XMLA üzerinden bağlanır; kapasitede XMLA “Okuma Yazma” olmalı. XMLA kapatılırsa sunucu da, XMLA kullanan diğer araçlar da çalışmaz.</li>
<li><b>Kiracı ayarı (barındırılan):</b> Fabric yöneticisi “Users can use the Power BI Model Context Protocol server endpoint” ayarını açmalı.</li>
<li><b>İstemci:</b> Ajan modunda çalışmalı; Microsoft derin düşünen (reasoning) bir model öneriyor.</li>
<li><b>Bağlantı cümlesi:</b> Ajan önce modele bağlanır, örneğin: <code>Connect to 'AnadoluMarket' in Power BI Desktop</code> ya da <code>Open semantic model from PBIP folder '...'</code>.</li>
</ul>
<div class="note"><b>Sınırlar</b>Sunucu yalnız modelleme yapar: rapor sayfalarını ve diyagram düzenini değiştiremez. DAX sorgu araçları en fazla 100.000 satır döndürür.</div>

<h2>Güvenli çalışma: ajanı modele nasıl açarsın?</h2>
<ol>
<li><b>Önce yedek ya da kaynak kontrolü.</b> Modeli PBIP olarak Git’te tut (Yerel geliştirme dersi). Ajanın her değişikliği bir fark (diff) olarak görünür, geri almak tek komuttur. Microsoft da işlemden önce yedek almayı söylüyor; dil modelinin çıktısı hatalı olabilir.</li>
<li><b>Salt okuma ile başla.</b> Yerel sunucu <code>--readonly</code> ile hiç yazmaz. İlk turda yalnız inceleme iste: “Açıklaması olmayan ölçüleri ve kullanılmayan sütunları listele.”</li>
<li><b>Onayı kapatma.</b> Yazma modunda sunucu her değişiklikten önce onay ister. Toplu işte bile listeyi okuyup onayla.</li>
<li><b>En az yetki.</b> Ajan senin izinlerinle çalışır. Üretim modeline değil, geliştirme kopyasına bağlan.</li>
<li><b>Sohbeti paylaşırken dikkat.</b> Model meta verisi ve sorgu sonuçları dil modeli sağlayıcısına gider. Kişisel ya da gizli veri içeren modelde şirket kuralına bak.</li>
<li><b>Sonucu doğrula.</b> Ajanın yazdığı ölçüyü <b>Yapay zekânın yazdığı DAX’ı denetlemek</b> dersindeki listeyle kontrol et: toplam satırı, boş değer, filtre bağlamı.</li>
</ol>
<div class="tip"><b>İyi bir ilk görev</b>“Anadolu Market modelindeki her ölçüye, DAX’ını okuyarak bir cümlelik Türkçe açıklama öner. Değişiklik yapma, önce listeyi göster.” Bu görev riskli değildir, zaman kazandırır ve ajanın modeli ne kadar doğru okuduğunu gösterir.</div>

<h2>Yanında bilmen gereken: Power BI Desktop for Apps</h2>
<p>Microsoft bir de <b>Power BI Desktop for Apps</b> adlı ayrı bir önizleme uygulaması deniyor: var olan anlam modellerinden, GitHub Copilot ile yazdığın istemlerle Fabric uygulaması kurup bir çalışma alanında yayımlıyorsun. Normal Power BI Desktop’ın bir özelliği değil; rapor yerine görev odaklı bir uygulama üretir. Burada da temel aynı: model ne kadar temiz ve açıklamalıysa yapay zekânın kurduğu şey o kadar doğru olur.</p>
`,
  ex: [
    { t: 'mc', q: 'Bir ajanın Power BI Desktop’ta açık modeline bağlanıp ölçü eklemesini istiyorsun. Hangisi uygun?', o: ['Barındırılan Authoring sunucusu', 'Yerel Authoring sunucusu', 'Fabric IQ uç noktası', 'Soru-Cevap görseli'], a: 1, why: 'Desktop’taki modele ve diskteki PBIP klasörüne yalnız yerel sunucu bağlanır; barındırılan sürüm Fabric çalışma alanındaki modellerle çalışır.' },
    { t: 'mc', q: 'Bir kullanıcının modelde yalnız Derleme (Build) izni var. Authoring sunucusu ona ne yaptırabilir?', o: ['Yalnız DAX sorgusu çalıştırma', 'Ölçü ekleme ve silme', 'Güvenlik rolü değiştirme', 'Rapor sayfalarını yeniden düzenleme'], a: 0, why: 'Değişiklik için Yazma izni gerekir; yalnız Build izniyle ajan sadece DAX sorgusu çalıştırabilir. Rapor sayfaları zaten sunucunun kapsamı dışında.' },
    { t: 'mc', q: 'Yöneticiler son kullanıcıların Teams’teki Copilot’tan satış rakamlarını doğal dille sormasını istiyor. Hangi yol amaca uygun?', o: ['Authoring sunucusunu herkese açmak', 'XMLA uç noktasını kapatmak', 'Fabric IQ tüketim yolunu kullanmak', 'Yerel sunucuyu salt okuma yapmak'], a: 2, why: 'Authoring sunucusu modeli kurmak içindir, son kullanıcının iş sorularına göre tasarlanmadı. Yönetilen veriye doğal dille soru sormak tüketim tarafının, Fabric IQ’nun işidir.' },
    { t: 'mc', q: 'Bir ajana ilk kez modelini açıyorsun. Hangi başlangıç en güvenlisi?', o: ['Yazma modunda onayları kapatıp toplu temizlik istemek', 'Üretim modeline bağlanıp kullanılmayan sütunları sildirmek', 'Yerel ve barındırılan sunucuyu birlikte tanımlamak', 'PBIP’yi Git’e alıp önce salt okuma istemek'], a: 3, why: 'Kaynak kontrolü her değişikliği görünür ve geri alınabilir yapar; salt okuma ilk turda hiçbir şeyi bozmaz. İki sunucuyu birlikte tanımlamak araç çakışması yaratır.' },
    { t: 'mc', q: 'Yerel sunucu bir Fabric çalışma alanındaki modele bağlanamıyor. İlk neye bakarsın?', o: ['Kapasitede XMLA uç noktasının Okuma Yazma olmasına', 'Rapor temasının yüklü olmasına', 'Soru-Cevap ayarlarının açık olmasına', 'Modelde hesaplama grubu bulunmasına'], a: 0, why: 'Yerel sunucu Fabric modellerine XMLA üzerinden bağlanır; XMLA kapalıysa ya da salt okumaysa yazma işlemleri yapılamaz.' }
  ]
});
})(window);
