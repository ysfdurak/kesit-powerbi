/* Kesit Power BI — c31: Olay günlüğünden KPI: hacim, süre ve oran aileleri (Aralık 2026, makale önerisi Ö-017) */
(function (W) {
'use strict';
const L = W.PBI_LESSONS = W.PBI_LESSONS || [];
const add = (after, lesson) => { L.push(lesson); const O = W.PBI_ORDER; if (O && !O.includes(lesson.id)) { const i = O.indexOf(after); O.splice(i < 0 ? O.length : i + 1, 0, lesson.id); } };

add('eda', {
  id: 'olay-kpi', lv: 'B2', mod: 'Analiz', min: 24,
  title: 'Olay günlüğünden KPI: hacim, süre ve oran aileleri',
  sum: 'Sistem kayıtlarını (sipariş, web adımı, destek talebi) vaka, etkinlik ve zaman damgası olarak oku; her KPI’yı üç aileden birine koy: hacim, süre, oran. Süreyi bitiş dönemine yaz, oranın paydasını doğru seç, küçük paydada sayı gösterme.',
  body: `
<p>Operasyon raporlarının çoğu aynı kaynaktan beslenir: bir sistemin tuttuğu <b>olay kayıtları</b>. Sipariş verildi, kargoya verildi, teslim edildi; ziyaretçi ürüne baktı, sepete ekledi, ödedi; talep açıldı, yanıtlandı, çözüldü. Bu kayıtlardan onlarca KPI üretilir ve ekipler çoğu zaman aynı soruya farklı sayı getirir. Bu derste her KPI’yı üç aileden birine koymayı öğreneceksin. Aile belli olunca hangi tabloyu sayacağın, hangi tarihe bağlayacağın ve paydanın ne olacağı da belli olur.</p>

<h2>Olay günlüğünün üç sütunu</h2>
<p>Bir olay günlüğü (event log) en az üç bilgi taşır: <b>vaka</b> (case: hangi iş), <b>etkinlik</b> (activity: ne oldu) ve <b>zaman damgası</b> (ne zaman oldu). Modelde iki hazır örnek var:</p>
<div class="tbl-wrap"><table>
<tr><th>Tablo</th><th>Vaka</th><th>Etkinlik</th><th>Zaman</th></tr>
<tr><td><code>WebOlaylari</code></td><td>ZiyaretciNo</td><td>Adim (Ziyaret → Ürün görüntüleme → Sepete ekleme → Ödeme → Satın alma)</td><td>Tarih, Saat</td></tr>
<tr><td><code>Satislar</code></td><td>SiparisNo</td><td>Sipariş verildi (Tarih), teslim edildi (TeslimTarihi), son durum (Durum)</td><td>Tarih, TeslimTarihi</td></tr>
</table></div>
<p><code>Satislar</code> klasik bir olay günlüğü gibi görünmez: her etkinlik ayrı satır değil, ayrı sütundur. Bu “geniş” biçimdir. Sonuç aynı kalır: bir vakanın iki etkinliği ve aralarındaki süre okunabilir. Destek talepleri (<code>Talepler</code>: açılış Tarih, IlkYanitDk, CozumSaat) de aynı mantıkla okunur.</p>

<h2>Üç aile</h2>
<div class="tbl-wrap"><table>
<tr><th>Aile</th><th>Soru</th><th>Örnek</th><th>Hangi tarihe bağlanır?</th></tr>
<tr><td><b>Hacim</b></td><td>Bu dönemde kaç olay ya da vaka oldu?</td><td>Ziyaretçi sayısı, sipariş sayısı, açılan talep</td><td>Olayın kendi tarihine</td></tr>
<tr><td><b>Süre</b></td><td>Bir vakada iki etkinlik arası ne kadar sürdü?</td><td>Kargo günü, ilk yanıt süresi, çözüm süresi</td><td>Vakanın <b>bittiği</b> döneme</td></tr>
<tr><td><b>Oran</b></td><td>Vakaların ne kadarı bir koşulu sağladı?</td><td>Dönüşüm, iptal, zamanında teslim</td><td>Paydanın dönemine</td></tr>
</table></div>
<p>Hacim en kolay ailedir: sayılan şeyin dönemi bellidir. Web tarafında ziyaretçi sayısı ölçüsü (<code>[Ziyaretçi]</code>) 2024 için 900 verir.</p>
<pre class="dax">Satın Alma Adımı =
CALCULATE(DISTINCTCOUNT(WebOlaylari[ZiyaretciNo]), WebOlaylari[Adim] = "Satın alma")</pre>

<h2>Süre: bitiş dönemine yaz</h2>
<p>Bir siparişin kargo süresi Aralık’ta verilip Ocak’ta teslim edilen siparişte hangi aya yazılmalı? Sipariş ayına yazarsan son ay hep iyimser görünür: o ay verilen ve uzun süren siparişler henüz teslim edilmemiştir, ortalamaya giremez. Ay kapandıkça sayı “kötüleşir” ve rapor kendi kendine değişir. Bitiş ayına yazarsan ay kapandığında sayı sabit kalır.</p>
<p>Modelde <code>Satislar[TeslimTarihi]</code> ile <code>Tarih</code> arasında pasif bir ilişki var. Süreyi teslim ayına yazmak için ölçü içinde bu ilişkiyi etkinleştirirsin:</p>
<pre class="dax">Kargo Günü (Teslim Ayı) =
CALCULATE(AVERAGE(Satislar[KargoGun]), USERELATIONSHIP(Satislar[TeslimTarihi], Tarih[Tarih]))</pre>
<p>Aralık 2024’te sipariş ayına göre ortalama 3,48 gün, teslim ayına göre 3,72 gün çıkar. Fark küçük görünür ama yön her ay aynıdır: sipariş ayına yazılan süre son ayda iyimserdir.</p>
<div class="tip"><b>Medyan da göster</b>Süre dağılımı çoğu zaman sağa çarpıktır: birkaç çok uzun vaka ortalamayı çeker. Ortalamanın yanına <code>MEDIAN</code> koymak “tipik vaka” ile “uç vakalar” ayrımını görünür yapar.</div>

<h2>Oran: paydayı doğru seç</h2>
<p>Oranın paydası, koşulun <b>uygulanabildiği</b> vakalardır. Dönüşüm oranında payda sitede ilk adımı atan ziyaretçidir; zamanında teslim oranında payda teslim edilmiş siparişlerdir (kargodaki sipariş henüz geç kalmış sayılamaz). Paydayı yanlış seçmek en sık hatadır:</p>
<div class="tbl-wrap"><table>
<tr><th>KPI</th><th>Yanlış payda</th><th>Doğru payda</th></tr>
<tr><td>Ödemeye ulaşma</td><td>Tüm web olayları (satır sayısı)</td><td>Ziyaretçi (farklı ZiyaretciNo)</td></tr>
<tr><td>Zamanında teslim</td><td>Tüm siparişler (iptaller dahil)</td><td>Kargo günü bilinen siparişler</td></tr>
<tr><td>İptal oranı</td><td>Teslim edilen siparişler</td><td>Dönemde verilen bütün siparişler</td></tr>
</table></div>
<pre class="dax">Ödemeye Ulaşma =
DIVIDE(
    CALCULATE(DISTINCTCOUNT(WebOlaylari[ZiyaretciNo]), WebOlaylari[Adim] = "Ödeme"),
    DISTINCTCOUNT(WebOlaylari[ZiyaretciNo])
)</pre>

<h2>Küçük paydada sayı gösterme</h2>
<p>Oran, paydası küçükken çok oynar. 2022’de Giyim kategorisinde 16 sipariş var ve biri iptal: “%6 iptal” yazmak, 15 siparişlik bir başka ayda “%0” ile kıyaslanınca anlamsız bir alarm üretir. Yaygın kural: dönemde en az <b>30 vaka</b> yoksa oranı boş bırak ve satırda vaka sayısını göster. Eşik sabit değildir; ekibinle kararlaştırıp ölçünün açıklamasına yaz.</p>
<pre class="dax">İptal Oranı (Güvenilir) =
VAR Vaka = DISTINCTCOUNT(Satislar[SiparisNo])
VAR Iptal = CALCULATE(DISTINCTCOUNT(Satislar[SiparisNo]), Satislar[Durum] = "İptal")
RETURN IF(Vaka &gt;= 30, DIVIDE(Iptal, Vaka))</pre>
<div class="warn"><b>Boş, sıfır değildir</b>Eşiğin altında BLANK döndürmek doğru davranıştır: görsel o satırı gizler ya da boş gösterir. 0 döndürmek “hiç iptal yok” demek olur ve yanlıştır.</div>

<h2>Kontrol listesi</h2>
<ol>
<li>KPI hangi aile: hacim, süre, oran?</li>
<li>Vaka ne (sipariş, ziyaretçi, talep)? Sayım satır değil vaka üzerinden mi (<code>DISTINCTCOUNT</code>)?</li>
<li>Süreyse bitiş tarihine mi bağlı (pasif ilişki ve <code>USERELATIONSHIP</code>)?</li>
<li>Oransa payda koşulun uygulanabildiği vakalar mı?</li>
<li>Paydada en az kaç vaka yoksa sayı gösterilmiyor? Eşik ölçü açıklamasında yazılı mı?</li>
<li>Aynı KPI’nın tanımı ekipte tek mi (ölçü açıklaması, KPI sözlüğü)?</li>
</ol>
<p>Rapor brifi dersinde KPI tanımını yazmayı görmüştün; bu üç soru (aile, tarih, payda) o tanımın matematik kısmıdır.</p>
`,
  ex: [
    { t: 'dax', name: 'Kargo Günü (Teslim Ayı)', q: '<b>Kargo Günü (Teslim Ayı)</b>: ortalama kargo gününü siparişin <b>teslim edildiği</b> döneme yaz (pasif ilişkiyi kullan).', sol: 'CALCULATE(AVERAGE(Satislar[KargoGun]), USERELATIONSHIP(Satislar[TeslimTarihi], Tarih[Tarih]))', hint: 'Satislar[TeslimTarihi] → Tarih[Tarih] ilişkisi pasif; CALCULATE içinde USERELATIONSHIP ile etkinleşir.', grid: [{ t: 'Tarih', c: 'Yil' }, { t: 'Satislar', c: 'Kanal' }] },
    { t: 'dax', name: 'Ödemeye Ulaşma', q: '<b>Ödemeye Ulaşma</b>: “Ödeme” adımına ulaşan ziyaretçilerin tüm ziyaretçilere oranı. Pay ve payda vaka (ziyaretçi) sayısı olsun.', sol: 'DIVIDE(CALCULATE(DISTINCTCOUNT(WebOlaylari[ZiyaretciNo]), WebOlaylari[Adim] = "Ödeme"), DISTINCTCOUNT(WebOlaylari[ZiyaretciNo]))', hint: 'Satır değil ziyaretçi say: DISTINCTCOUNT(WebOlaylari[ZiyaretciNo]); payda için filtre yok.', grid: [{ t: 'WebOlaylari', c: 'Cihaz' }, { t: 'WebOlaylari', c: 'Kaynak' }] },
    { t: 'dax', name: 'İptal Oranı (Güvenilir)', q: '<b>İptal Oranı (Güvenilir)</b>: iptal edilen sipariş / dönemdeki sipariş. Dönemde 30’dan az sipariş varsa boş döndür.', sol: 'VAR Vaka = DISTINCTCOUNT(Satislar[SiparisNo]) VAR Iptal = CALCULATE(DISTINCTCOUNT(Satislar[SiparisNo]), Satislar[Durum] = "İptal") RETURN IF(Vaka >= 30, DIVIDE(Iptal, Vaka))', hint: 'Önce vaka sayısını VAR ile tut; IF(Vaka >= 30, …) eşiğin altında kendiliğinden BLANK döndürür.' },
    { t: 'mc', q: 'Operasyon müdürü “Aralık’ta kargo süresi düştü” diyor; ay kapandıkça sayı her hafta biraz artıyor. Ölçü sipariş tarihine bağlı. En olası neden?', o: ['Daha uzun süren siparişler henüz teslim edilmedi', 'Aralık’ta kargo firması değişti ve yeni firma daha hızlı teslim etti', 'Tarih tablosunda Aralık eksik', 'AVERAGE boş satırları sıfır sayıyor'], a: 0, why: 'Süre sipariş ayına yazılınca son ay yalnız hızlı biten vakaları içerir; uzun sürenler teslim edildikçe ortalamaya eklenir. Bitiş ayına bağlamak sayıyı ay kapanınca sabitler. AVERAGE boşları zaten atlar.' },
    { t: 'mc', q: 'Zamanında teslim oranını hesaplıyorsun. Kargodaki (henüz teslim edilmemiş) siparişler nereye yazılmalı?', o: ['Paydaya, hepsi geç kalmış sayılmalı', 'Paydaya, hepsi zamanında sayılmalı', 'Hiçbirine, sonucu belli değil', 'Ayrı bir “iptal” satırına yazılmalı'], a: 2, why: 'Teslim edilmemiş siparişin geç kalıp kalmadığı henüz bilinmez. Oranın paydası koşulun uygulanabildiği vakalardır; kargodakiler teslim edilince hesaba girer.' },
    { t: 'mc', q: 'Bir ekip “İptal oranı” için 15 siparişlik bir bölgede %13, 200 siparişlik bölgede %7 gösterip ilk bölgeye alarm veriyor. Hangi düzeltme doğru?', o: ['İki bölgeyi aynı renkle göstermek', 'Paydası eşiğin altındaki oranı boş bırakıp vaka sayısını göstermek', 'Oranı yüzde yerine binde göstermek', 'Küçük bölgeyi hem genel ortalamadan hem de bölge tablosundan çıkarmak'], a: 1, why: '15 siparişte bir iptal oranı 7 puan oynatır; fark rastlantı olabilir. Eşiğin altında oranı göstermemek ve vaka sayısını yanına yazmak yanlış alarmı önler. Bölgeyi çıkarmak bilgiyi saklar.' }
  ]
});
})(window);
