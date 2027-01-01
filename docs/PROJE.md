# Kesit Power BI · Proje dokümanı

Yaşayan hâkimiyet dokümanı. Amaç: kodu Claude yazmış olsa da projeyi açıp anlatabilmen, bir mülakatta kararları savunabilmen. Geliştirme ayrıntısı (komutlar, yollar, doğrulayıcı listesi) `NASIL.md` içindedir; bu doküman "ne, neden, nasıl çalışıyor" sorularına cevap verir. Doğrulanamayan bilgi **[doğrulanacak]** diye işaretlidir.

**Nasıl okunur:** 15 dakikan varsa §1, §2 ve §9. Bir saatin varsa §3 ve §5'i ekle; DAX motorunun mantığı orada. Sonra §10'u kapalı cevapla dene.

## 1. Bir bakışta

| | |
|---|---|
| Ne | Tarayıcıda çalışan Türkçe Power BI ve DAX öğrenme uygulaması. Ders, alıştırma, örnek rapor, Power Query Lab, vaka veri setleri, sınav ve mülakat hazırlığı. |
| Kimin için | Power BI'a yeni başlayan analistten PL-300 / DP-600 hazırlığı yapana kadar. Power BI Desktop olmayan (Mac, telefon) öğrenci de dersleri çözebilir. |
| Canlı | https://kesit.ysfdurak.com/powerbi/ (15 Aralık 2026'dan beri; eski GitHub Pages adresi yönlendirir) |
| Depo | `ysfdurak/kesit-powerbi`. `kaynak` dalı = kaynak kod ve testler, `main` dalı = derlenmiş site (elle düzenlenmez). |
| Sayılar (24 Aralık 2026) | 161 ders, 1.459 ders içi alıştırma (727 çoktan seçmeli, 414 DAX ölçüsü, 143 DAX sorgusu, 50 görsel kurma, 9 model kurma, 78 M kodu, 38 Power Query Lab), 117 pratik görevi, 12 öğrenme yolu, 24 örnek rapor (104 sayfa), 262 sınav sorusu, 185 mülakat sorusu; DAX motorunda 260 işlev |
| Sunucu | Yok. Cloudflare Workers üzerinde statik site; ilerleme tarayıcıda (`localStorage`, anahtar `pbipatika.v1`). Kalıcı hesap ya da sınıf takibi istenirse VPS gerekir. |
| Lisans | Kod, ders içeriği ve veri: PolyForm Shield 1.0.0 |

## 2. Sorun ve kararlar

**Sorun:** Power BI öğrenmek için Windows ve Desktop gerekir; Türkçe kaynaklar video ağırlıklıdır ve öğrencinin yazdığı ölçünün doğru olup olmadığını kimse denetlemez.

**Kararlar ve bedelleri:**
- Desktop'u taklit etmek yerine **DAX'ı tarayıcıda hesaplayan bir motor** yazmak. Öğrenci ölçüyü yazar, motor bir tablo görselindeki gibi her satırda hesaplar, doğru çözümle hücre hücre karşılaştırır.
- Tek bir hayali şirket (**Anadolu Market**) üzerinde bütün dersler; Kesit SQL ile aynı siparişler. Vaka paketleri (Ilgaz Bank, Kanat Havayolları, Lezzet Kurye, Pusula İK, Pedal İzmir) ayrı.
- Motorun bilmediği her şeyi açıkça söylemek (`data-notry`, `bilinen-sinirlar.js`, NASIL.md › Bilinen motor sınırları) ve Desktop'la 6 tur karşılaştırma yapmak.
- Kasım 2026: Kesit Power BI'ı Kesit Excel'in uygulamalı düzeyine çıkarmak (kullanıcı kararı, bkz. 13).
- 19 Aralık 2026: beş Kesit'te aynı düğme ve ileti aynı adı taşır (kullanıcı kararı; `tests/ortak-sozluk.cjs`).
- Aralık 2026: şıklar konuyu bilmeyene cevabı vermesin. Şıklar yedi turda yeniden yazıldı.

**Bedeli:** Motor Microsoft'un değildir. Her yeni DAX işlevi elle yazılır ve gerçek Power BI ile karşılaştırılır. Service, Fabric ve grafik biçimlendirmesi tarayıcıda gerçekten yapılamaz; bu konularda karar sorusu sorulur.

## 3. Mimari ve veri akışı

```mermaid
flowchart LR
  subgraph Kaynak["kaynak dalı · app/"]
    D[data.js, data2.js<br/>PBI_MODEL] --> M[dax.js<br/>DAX motoru]
    M --> MS[measures.js<br/>hazır ölçüler]
    I[c*.js, x_*.js<br/>dersler ve alıştırmalar] --> Y[yollar.js<br/>sıra ve yollar]
    Y --> A[app.js<br/>arayüz, denetim]
    M --> A
    GV[gv.js<br/>görsel ve model] --> A
    GK[gorevkagidi.js] --> A
  end
  A -->|build.sh| IX[index.html]
  IX -->|ghpack.sh| GH[main dalı<br/>kesit.js + govde/ + kesit-ek.js]
  GH --> CF[Cloudflare Workers<br/>kesit.ysfdurak.com/powerbi]
  D -->|calisma.js| ZIP[veri/anadolu-market-calisma.zip<br/>PBIP]
```

- **Model:** `PBI_MODEL.tables` (satır nesneleri, sütun listesi, `kind` dim/fact/param, `sortBy`, `dateTable`) ve `rels` (`from/fromCol → to/toCol`, `inactive`, `both`).
- **Motor:** `X.query({rows, measures, values, slicers, totals})` bir tablo görselinin hücrelerini, `X.runQuery` bir `EVALUATE` sorgusunu, `X.evalMeasure` tek değeri hesaplar. Filtre bağlamı satır satır kurulur; ilişkiler yön ve etkinlik kurallarıyla yayılır.
- **Alıştırma denetimi:** çözüm ve öğrenci ölçüsü aynı ızgarada (varsayılan `Kategoriler[Kategori] × Tarih[Yil]`, toplam satırıyla) hesaplanır; gizli dilimleyici testleri sabit sonuç yazan ölçüleri yakalar.

### 3a. Veri modeli dersi: Anadolu Market

Dersler tek bir yıldız şema üzerinde çalışır. Ortada olay tablosu, çevresinde "kim, ne, ne zaman" tabloları vardır:

| Tablo | Satır | Rolü |
|---|---|---|
| Satislar | 1.620 | Olay (fact): her satır bir satış kalemi |
| Tarih | 1.096 | Boyut: üç yılın her günü |
| Musteriler · Urunler · Kategoriler | 150 · 40 · 7 | Boyut: kim aldı, ne aldı |
| Hedefler | 252 | İkinci olay tablosu: satışla aynı boyutlara bağlanır |
| StokGorunum | 1.440 | Anlık fotoğraf: stok günden güne toplanmaz, yarı toplanabilir ölçü dersi için |
| Talepler · Projeler · Giderler | 270 · 14 · 186 | Başka bölümlerin verisi |

**Depodan benzetme:** Satislar hareket fişleridir, Urunler ürün kartıdır. Ürünün adını her fişe yazmazsın; fişte kod durur, ad karttan okunur. İlişki o koddur. Filtre karttan fişe doğru akar: "Kitap" kartlarını seçersen yalnız onların fişleri kalır.

**İlerleme kaydı:** Tarayıcıda `pbipatika.v1` anahtarında durur. Eski ad bilerek korunuyor; değişseydi eski kullanıcıların ilerlemesi kaybolurdu.

- **Kim yazıyor?** `app/kesit-kayit.js`. Bu dosya beş Kesit'te aynıdır, kaynağı ysfdurak.com deposunda `sablonlar/kesit-cekirdek/`. Beş mağazanın aynı kasayı kullanması gibi: kasa bir yerde onarılır, hepsinde düzelir. Kopyayı elle değiştirirsen `tests/kesit-cekirdek.cjs` durdurur. Power BI'da ortak parça ince bir katmandır: bozuk kaydı koruyan `recovery.js`, birleştirme ve alan listesi yerinde duruyor.
- **Yer dolarsa:** Önce yarım taslaklar kayıttan çıkar, ilerleme yazılır ve ekranda söylenir. Beş Kesit aynı adresteki tek depoyu paylaşır (yaklaşık 5 milyon karakter).
- **Yedek hatırlatması:** 30 gündür yedek almayan kişiye sayfanın üstünde şerit çıkar; o sırada ana sayfadaki "İlerlemeni yedekle" kartı gösterilmez.
- **Tekrar:** 1, 3, 7, 16, 35 gün kuralı `app/kesit-tekrar.js` dosyasında. Davranış değişmedi. İki sekme açıkken bir sekmenin öbüründe yapılmış tekrarı geri alması düzeldi.

## 4. Teknoloji seçimleri

| Seçim | Neden | Elenen alternatif |
|---|---|---|
| Saf JavaScript; derleme yalnız birleştirme ve küçültme | Çatı yok, sunucu yok; `ghpack.sh` dosyaları birleştirip esbuild ile küçültür | React/Vite: bu ölçekte fayda getirmeden derleme zinciri ekler |
| Kendi DAX motoru | Öğrencinin yazdığı DAX'ı çalıştırmak için başka yol yok (Analysis Services tarayıcıda çalışmaz) | Ezber cevap karşılaştırma: farklı ama doğru çözümü reddeder |
| PBIP + gömülü CSV (çalışma paketi) | Dosya yolu ve ağ geçidi gerekmez; Desktop'ta açıp yenilemek yeter; metin dosyası olduğu için üretilebilir ve git'te okunur | .pbix: ikili ve belgelenmemiş biçim, kodla üretilemez |
| Görev kâğıdı tarayıcıda üretilir | Beklenen sonuçlar her zaman motorla aynı; 161 ayrı dosya depolamaya gerek yok | Önceden üretilmiş dosyalar: içerik değişince eskir |

## 5. Kod turu

- `app/dax.js` — Sözdizimi çözümleyici, `ARITY` tablosu (her işlevin bağımsız değişken sayısı), `FN.ADI = (eng, args, st) => …` biçiminde işlevler. Yardımcılar: `evS` (sayıl), `evT` (tablo), `iterate` (satır bağlamı), `visible` (filtre bağlamında görünen satırlar). Yeni işlev eklemek = ARITY'ye satır + FN'e fonksiyon + `extra.js` kataloğuna örnek.
- `app/gv.js` — Görsel kurma (`gorselView`, `gorselDenetle`) ve model kurma (`modelView`, `modelDenetle`). Görsel verisi `X.query` ile gelir, çizim `viz.js`'teki `PBIViz` ile. Model alıştırmasında öğrencinin ilişkileriyle `PBI_CREATE_DAX` yalıtılmış bir motor kurar ve önizleme tablosu gösterir: ilişki ters kurulursa sayılar gerçekten bozulur.
- `app/c29.js`, `app/x_gorsel.js`, `app/x_ek.js` — Bu turun içerikleri. Yeni ders `add(after, ders)`, var olan derse alıştırma `ext(id, ex)`.
- `app/gorevkagidi.js` — `kagit(ders)` Markdown üretir: her DAX görevinin beklenen tablosu (ızgaranın her sütunu ayrı), görsel görevin kategori/değer tablosu, model görevinin ilişki listesi; çözümler en sonda.
- `app/build/calisma.js` — Node'da modeli yükler, her tabloyu CSV'ye çevirir, deflate + base64 ile M ifadesine gömer, `model.bim` (compatibilityLevel 1600, tr-TR), boş bir PBIR raporu, `DOGRULAMA.md` (motorun kontrol değerleri) yazar ve zip'ler. Ölçüler yalnız paketteki tablolara dayananlardan ve motorda hatasız çalışanlardan seçilir.

### 5a. Bir ölçünün yolculuğu: filtre bağlamı

**Neden var?** DAX'ta aynı ölçü tablonun her hücresinde başka sayı verir. Bunu anlamadan yazılan ölçü tesadüfen doğru olur. Motor bu davranışı gerçekten hesaplar, taklit etmez.

Öğrenci `SUM(Satislar[Tutar])` yazdı; ekranda satırlar Kategori. "Kitap" hücresi için:

1. Motor filtre bağlamını kurar: Kategoriler[Kategori] = Kitap.
2. `visible(ctx, 'Satislar')` hangi satış satırlarının kaldığını bulur. Kısaltılmış hâli:

```js
const own = ctx.filters.filter(f => f.t === t);          // tablonun kendi filtreleri
for (const r of rels(ctx, t)) {                          // bu tabloya filtre taşıyan ilişkiler
  if (!tableFiltered(ctx, r.to)) continue;               // boyut süzülmemişse atla
  const vis = visible(ctx, r.to);                        // önce boyutta kalan satırlar (kendini çağırır)
  const ks = new Set(vis.map(i => tk[i]));               // kalan anahtarlar
  idx = idx.filter(i => ks.has(fk[i]));                  // olay tablosunda yalnız o anahtarlar
}
```

3. Kategoriler → Urunler → Satislar zinciri böyle yürür: işlev kendini çağırdığı için iki basamaklı yol da çalışır.
4. Kalan satırların Tutar'ı toplanır.

`CALCULATE` ise yeni bir bağlam kurup ifadeyi onun içinde hesaplar:

```js
FN.CALCULATE = (eng, a, st) => { … const ctx = calcCtx(eng, a.slice(1), st, 'CALCULATE');
  return evS(eng, a[0], { ctx, frames: [], vars: st.vars }); };
```

`frames: []` satırı önemlidir: satır bağlamı boşalır, çünkü filtreye çevrilmiştir. Mülakatta "bağlam geçişi" diye sorulan şey budur.

### 5b. Cevap nasıl denetleniyor?

Cevap metni karşılaştırılmaz; sonuç üç kademede karşılaştırılır:

| Kademe | Neyi yakalar |
|---|---|
| Görünen tablo, toplam satırıyla | Yanlış hesap |
| İki yeni veri senaryosu (`dataIssue`) | Sonucu tek tek elle yazmak |
| Gizli dilimleyici (`autoHidden`, `denetim.js`) | `ALL` ile `ALLSELECTED`, `HASONEVALUE` ile `ISINSCOPE` farkı |

- **Yanlış yol:** çözüm metniyle öğrencinin metnini karşılaştırmak. `SUMX(Satislar, Satislar[Tutar])` doğru olduğu hâlde kalırdı. `tests/newdata.cjs` bunun ve `CALCULATE(SUM(…))`'un kabul edildiğini, sahte sabit cevabın reddedildiğini sınar.
- **Denetçinin denetimi:** `tests/hiddenval.js` doğru çözümleri bilerek bozar (`ALL` yerine `ALLSELECTED` gibi). 24 Aralık 2026'da 63 bozmanın 63'ü yakalandı.

### 5c. "Şunu değiştirmek istersem" haritası

Bütün değişiklikler `kaynak` dalında yapılır.

| İstek | Dosya ve sıra |
|---|---|
| Ders metni | İlgili `app/c*.js` ya da `x_*.js` → `sh app/build/build.sh` → `node tests/hiddenval.js` |
| Yeni ders | `add(after, ders)` → `yollar.js` (aşama) → `node tests/yolval.js` |
| Yeni DAX işlevi | `app/dax.js`: `ARITY` ve `FN` → `extra.js` kataloğu → `node tests/argval.js` → Desktop karşılaştırması |
| Görsel ya da model görevi | `app/x_gorsel.js` → `node tests/gvval.js` |
| Şık | İlgili dosya → `node tests/soru-denetimi.cjs` |
| Yeni JS dosyası | `app/build/build.sh` listesine doğru sıraya yaz |
| Yayına almak | `sh app/build/ghpack.sh` → çıkan klasör `main` dalına PR ile (§6) |

## 6. Sunucu ve yayın

Uygulama sunucusu yok. İki dal, iki iş:

1. `kaynak`: düzenlenen kod, testler ve bu belge. Değişiklik önce buraya PR olur.
2. `sh app/build/ghpack.sh` paketi üretir: dosyaları birleştirir, küçültür, 161 ders okuma sayfasını yazar, README ve `content-manifest.json` sayılarını içerikten üretir, paket boyutunu sınırla karşılaştırır.
3. Paket `main` dalına ikinci bir PR ile gelir ("yayın kopyası"). `main` elle düzenlenmez.
4. Cloudflare Workers `main`'i yayınlar (`wrangler.jsonc`).

- **Neden iki dal?** Ziyaretçi tek büyük dosya indirir, biz 100'den çok küçük dosyada çalışırız. Bedeli: bir düzeltme iki PR ister ve biri unutulursa yayındaki sürüm geride kalır.
- **Mühür:** `release-manifest.json` dosyaların parmak izini (SHA-256) tutar. Test edilen dosya ile yayınlanan dosya farklıysa CI durur.
- **Kurum kurulumu:** `KURULUM.md`; paket bir web sunucusuna kopyalanır.

### 6a. Sorun giderme

| Belirti | Olası neden | Bak / yap |
|---|---|---|
| Düzeltme `kaynak`'ta var, sitede yok | Yayın kopyası PR'ı açılmamış | `ghpack.sh`, sonra `main`'e PR |
| CI "test edilen dosyadan farklı" diyor | Dosya değişti, mühür yenilenmedi | `release-manifest.json` › `files` özetini güncelle |
| `ghpack.sh` "JS paketi … aşıyor" deyip duruyor | Açılış paketi 3,1 MB ya da sıkıştırılmış 0,92 MB sınırını geçti | Bağımsız bir bölümü `EK=` listesine al (§14.3) |
| Uygulama bomboş, konsolda CSP uyarısı | Satır içi betik değişti, özeti eski | `main`'de `node tools/csp-ozet.mjs index.html` |
| Yeni ders hiçbir yolda görünmüyor | `yollar.js` aşaması o dersi kapsamıyor | `node tests/yolval.js` |
| Bir sorgu saniyeler sürüyor | Büyük tabloda satır satır bağlam geçişi (Pedal İzmir) | Ölçüyü değişkenle (`VAR`) yeniden yaz |

## 7. Testler

Node doğrulayıcıları `tests/` klasöründedir (NASIL.md › Testler). 24 Aralık 2026'da yerelde yeniden koşulanlar:

| Komut | Sonuç |
|---|---|
| `node tests/hiddenval.js` | 414 DAX ölçüsü ve 143 sorgu; bozulmuş çözüm 63/63 yakalandı; SORUN 0 |
| `node tests/gvval.js` | 59 görsel ve model görevi, 9 görsel hesaplama; SORUN 0 |
| `node tests/yolval.js` | 12 yol, 161 ders; SORUN 0 |
| `node tests/argval.js` | 8.580 ifade; SORUN 0 |
| `node tests/mval.js` | 847 Power Query denetimi; SORUN 0 |
| `node tests/exval.js` | 498 DAX görevi çözülebiliyor; hata 0 |
| `node tests/soru-denetimi.cjs` | 1.178 soru; konuyu bilmeyen çözücü %32 (şans %25) |

CI her PR'da bunların bir bölümünü, tarayıcı ön testini ve ekran testini koşar (`progress-quality.yml`).

**Ölçülmüş sayılar.** Açılış paketi 2,58 MB, sıkıştırılmış 0,79 MB (24 Aralık 2026 öncesi 4,67 / 1,43 MB; sınır 3,1 / 0,92 MB); ders metinleri 30 ayrı dosyada (§14.5), açılıştan sonra gelen bölüm 0,5 MB. Desktop karşılaştırması 6 tur: 1.112 ölçü ve 237 sorgu, 187 vaka ölçüsü, 207 Power Query sorgusu. Yük testi yok: hesap tarayıcıda, sunucu yalnız dosya veriyor.

Kasım turunun örneklem testi:

| Adım | Beklenen | Gözlenen | Durum |
|---|---|---|---|
| lessonval, hiddenval, exval, extval, mval, argval, dashval, codeval, yolval, termval | SORUN 0 | SORUN 0 (hiddenval: 404 DAX + 109 sorgu) | ✓ |
| gvval (görsel/model) | Çözümler kabul, 46 bozulmuş çözüm reddedilir | 46 alıştırma, 9 görsel hesaplama vakası, SORUN 0 | ✓ |
| audit | Yeni uyarı yok | Önceki dalla birebir aynı 144 satır | ✓ |
| Tarayıcı 1350 ve 390 px: görsel ve model alıştırması çöz | "Doğru!", konsol hatası yok | Tuttu | ✓ |
| 158 dersin görev kâğıdı üretimi | Hesaplanamayan görev yok | İlk denemede 2 (tek satırlı hücrede CONFIDENCE.T/NORM.INV hatası); alıştırma düzeltildi, sonra 0 | ✓ |
| Çalışma paketi Desktop'ta açılır, kontrol değerleri tutar | 15 değer birebir | 28 Kasım 2026, Windows Power BI Desktop: hepsi birebir | Tamam (G40) |

> **Burada bir test daha yapalım:** Yeni 53 DAX işlevi Excel'in bilinen sonuçlarıyla denetlendi ve 28 Kasım 2026'da bir örneklem (PPMT, NPER, CONFIDENCE.T, INFO.VIEW.MEASURES) Power BI Desktop'ta da tuttu; kalan işlevler Desktop'ta henüz denenmedi.

## 8. Bilinen sınırlar ve sonraki adımlar

- Görsel hesaplama dili alt kümedir (reset/axis yok); INFO.VIEW yalnız temel sütunlar; EVALUATEANDLOG günlük yazmaz.
- Görsel alıştırması grafik biçimlendirmesini (renk, başlık, eksen) denetlemez; yalnız görselin taşıdığı veriyi denetler.
- 17 derste 3'ten az uygulamalı görev kaldı: tarayıcıda gerçeği yapılamayan Service konuları (çalışma alanı, paylaşım, yorum, kullanım izleme) ve iki görevli Fabric dersleri. Bunlara arayüz taklidi eklenmedi.
- Çalışma paketinde ham tablolar yok; Power Query temizliği için vaka paketleri kullanılır.
- **Arama yalnız Türkçe:** kutu başlık, özet, DAX fonksiyonu ve sözlük terimi arar; ders metninin içi Dersler sayfasındaki kutudan aranır. Örnek raporlar ve pratik görevleri genel aramada yok.
- Sınır değeri: sorudaki "500 ve üstü" gibi koşulda `>` yazan ölçünün yakalanıp yakalanmadığı ayrıca ölçülmedi. **Burada bir test daha yapalım:** Kesit Excel'de aynı deneme 8 görevde açık buldu.
- **Şöyle daha iyi olur:** görev kâğıdı .md yerine doğrudan PBIP içine bir "Görevler" sayfası (metin kutularıyla) olarak da gömülebilir; Desktop'ta tek dosyadan çalışılır.

## 9. Mülakat soruları

1. **Neden kendi DAX motorunu yazdın?** Öğrencinin yazdığı ölçüyü çalıştırıp denetlemenin tarayıcıda başka yolu yok. Analysis Services motoru tarayıcıda çalışmaz; ezber cevap karşılaştırması doğru ama farklı yazılmış çözümü reddeder.
2. **Motorun doğru hesapladığını nasıl biliyorsun?** Altı tur Desktop karşılaştırması (1.112 ölçü + 237 sorgu, 187 vaka ölçüsü, 207 M sorgusu); bağımsız hesapla çapraz denetim (`cross.js`); vaka paketlerinde aynı soru SQLite'ta da çalıştırılır.
3. **Görsel kurma alıştırması neyi denetliyor?** Görsel türünü (kabul edilen türler listesi), kategori kümesini ve sırasını, her serinin değerlerini. Ayarları değil sonucu denetler: İlk 3'ü görsel filtresiyle de, sıralayıp el ile de bulsan aynı veri çıkarsa kabul.
4. **Model alıştırmasında ilişki ters kurulursa ne olur?** Yalıtılmış motor öğrencinin ilişkileriyle kurulur; önizleme tablosunda her satıra aynı toplam yazılır. Geri bildirim "ilişki ters: bir taraf boyut tablosu olmalı" der.
5. **PBIP'yi neden seçtin, .pbix değil?** PBIP metin tabanlı ve belgeli (model.bim/TMSL, PBIR); kodla üretilebilir, git'te farkı okunur. .pbix ikili.
6. **Veri neden M ifadesine gömülü?** Dosya yolu değişince kırılan bağlantı ve izin sorunları olmasın; paket her bilgisayarda "aç ve yenile" ile çalışsın.
7. **Görsel hesaplama ile ölçü arasındaki fark nedir?** Görsel hesaplama görselin kendi sonuç tablosu üzerinde çalışır (RUNNINGSUM, PREVIOUS); modelde ölçü olarak yaşamaz, başka görselde kullanılamaz. Ölçü filtre bağlamıyla modelden hesaplanır.

**Zor sorular**

8. **Kodu yapay zekâ yazdıysa sen ne yaptın?** Ürün kararlarını, hedef kitleyi ve kurguyu ben verdim; kod, motor ve içerik Claude ile geliştirildi. README bunu açıkça yazıyor. Gerçek Power BI ile karşılaştırma benim bilgisayarımda koştu; motorun nerede yanıldığını oradan öğrendik.
9. **Motorun Power BI'dan farklı sonuç verirse ne olur?** Öğrenci yanlış öğrenir; en büyük risk bu. Bu yüzden altı tur karşılaştırma yapıldı, bulunan farklar motora işlendi, kalanlar uygulamada "Bilinen sınırlar" olarak yazıyor. "Birebir aynı" demiyorum, "şu sayıda ölçüde aynı çıktı" diyorum.
10. **Neden iki dal, neden tek dal değil?** Derlenmiş dosyayı kaynakla aynı yerde tutmak her değişiklikte 4,6 MB'lık okunmaz fark üretirdi. Bedelini biliyorum: iki PR ve geride kalma riski. Bugün baştan kursam `main`'i kaynak yapar, paketi yayın sırasında Cloudflare'e ürettirirdim.
11. **1000 öğrenci aynı anda girerse?** Her öğrencinin ölçüsü kendi tarayıcısında hesaplanır. Sunucu yalnız dosya verir. Öğretmen paneli istenirse sunucu ve veritabanı gerekir; o zaman yük testi de gerekir.

## 10. Kendini test et

<details><summary>Çalışma paketindeki ölçüler hangi kurala göre seçiliyor?</summary>Yalnız paketteki 10 tabloya başvuranlar, bağımlı olduğu ölçüler de pakette olanlar ve motorda hatasız çalışanlar (80 ölçü).</details>

<details><summary>Görev kâğıdındaki beklenen değerler nereden geliyor?</summary>Tarayıcıda, aynı DAX motoruyla ve alıştırmanın ızgarasıyla o an hesaplanıyor. İçerik değişince kâğıt kendiliğinden güncel kalır.</details>

<details><summary>Yeni bir ders eklediğinde yollar testi neden düşebilir?</summary>`yollar.js` aşamaları `slice(başlangıç, bitiş)` ile sıradan dilim alır. Ders bitiş dersinden sonra eklenirse hiçbir aşamaya girmez; bu turda katki-analizi ve secime-gore böyle düştü, bitiş `secime-gore` yapıldı.</details>

<details><summary>CONFIDENCE.T alıştırması neden IF ile sarıldı?</summary>Tek satırlı bir kategoride örneklem 1 olur ve işlev hata verir; Desktop da hata verir. Görsel hücresinde hata görmemek için `IF(COUNTROWS(Satislar) >= 2, …)`.</details>

## 11. Elle yapılacak alıştırma

**Kod değişikliği (15 dk):** `app/x_gorsel.js` içinde `gorsel-temel` dersine yeni bir görsel alıştırması ekle: Kanal başına net satış payını gösteren halka grafiği. Kalıp dosyadaki diğerleriyle aynı: `G('soru metni', { tur: 'halka', eksen: 'Satislar[Kanal]', degerler: ['Net Satış'] }, { kural: { turler: ['halka'] } })`. Sonra `sh app/build/build.sh` ve `node tests/gvval.js`; tarayıcıda dersi açıp çöz.

**5 dakikalık demo akışı:**
1. Ana sayfa → bir DAX dersi → alıştırma: yanlış bir ölçü yaz, hangi hücrenin farklı olduğunu göster (30 sn).
2. "Görsel kurma": İlk 3 temsilci; sıralamayı yanlış seçince geri bildirim (1 dk).
3. "Model kurma": ilişkiyi ters kur, önizlemede bütün satırların aynı değeri gösterdiğini göster (1 dk).
4. Ders sayfasında "Desktop'ta çalış": görev kâğıdını aç, beklenen tabloları göster (1 dk).
5. Mimari: motor + model + denetim; Desktop karşılaştırma turları (1,5 dk).

**Bozarak öğren:** Yerel kopyada `app/x_gorsel.js`'teki bir görevin `degerler` adını yanlış yaz, `node tests/gvval.js` çalıştır. Hangi görevin düştüğünü adıyla söylemeli. Sonra geri al.

## 11a. Kavram sözlüğü

| Terim | Sade anlamı |
|---|---|
| Ölçü (measure) | Tablonun her hücresinde o anki filtreye göre yeniden hesaplanan formül |
| Filtre bağlamı | O hücrede hangi satırların görünür olduğu: "Kitap, 2024, Web" |
| Satır bağlamı | Formülün tabloyu satır satır gezerken üstünde durduğu satır |
| Bağlam geçişi | Üstünde durulan satırın filtreye çevrilmesi; `CALCULATE` yapar |
| Yıldız şema | Ortada olay tablosu, çevresinde tanım kartları |
| Yarı toplanabilir | Şubeler arasında toplanır, günler arasında toplanmaz: stok |
| Dilimleyici | Rapordaki süzme düğmeleri |
| PBIP | Power BI raporunun metin dosyalarından oluşan biçimi; kodla üretilebilir |
| M | Power Query'nin arka planda yazdığı dil |
| Mutasyon testi | Doğru cevabı bilerek bozup denetçinin fark edip etmediğine bakmak |
| SHA-256 özeti | Dosyanın parmak izi; bir harf değişse değişir |

## 12. Değişiklik günlüğü

| Tarih | Değişiklik |
|---|---|
| 2027-01-01 | Ortak ad (ysfdurak.com#889): mülakat "Bu rapora bak" alıştırmasını sıfırlayan düğme "Baştan başla" yerine **Sıfırla**; editör düğmesi zaten Sıfırla |
| 2027-01-01 | Yarım sınav iki sekmede açıksa birinde verilen cevaplar siliniyordu; sekme artık yalnız kendi değişikliğini yazar, öbürünün kaydını önce alır (`tests/sinav_iki_sekme_test.py`) |
| 2026-12-24 | Ortak kayıt ve tekrar parçası (KGH-01, KGH-05), yer dolunca önce taslakların bırakılması, 30 günlük yedek hatırlatması, iki sekmede tekrar kaybı düzeldi. **Ders:** kayıt kodunu değiştirmeden önce yayındaki sürümün kendi koduyla dolu bir kayıt üretildi (882 alıştırma) ve yeni sürümde alan alan karşılaştırıldı (`tests/kayit_test.py`) |
| 2026-12-24 | Kalan bulgular: ders metinleri ayrı dosyalarda (§14.5), Ctrl+K araması ve menüde açık duran iki araç (KPB-04), İngilizce turdaki sayılar içerikten, rapor grafiklerinde kesilen eksen etiketi (24 raporun 11'i), `c29.js`'te "siz" kipi |
| 2026-12-24 | Belge `docs/PROJE.md` oldu ve bugünkü koda göre güncellendi: sayılar, veri modeli dersi, filtre bağlamı turu, denetim kademeleri, değiştirme haritası, sorun giderme, zor sorular, sözlük. Aynı gün: ortak gezinme |
| 2026-12-22 / 23 | Şıklar yedi turda yeniden yazıldı, kör çözücü denetimi CI'da; dolu depoda yedek uyarısı |
| 2026-12-18 / 19 | İki sekmede ilerleme kaybı, geri alınamaz "Baştan başla", toplamsız alıştırmada yanlış gizli test düzeldi; Fabric Apps dersi |
| 2026-12-14 / 15 | Olay günlüğünden KPI dersi; kesit.ysfdurak.com adresine geçiş |
| 2026-12-05 | Power BI ve MCP dersi; hazır karşılama ekranı |
| 2026-11-08 | Dört etap planı (KALAN-GOREVLER.md), yayın bütünlüğü ve release-manifest |
| 2026-11-22 | Lezzet Kurye PBIP referans paketi Desktop'ta doğrulandı (G04); 6. tur Desktop karşılaştırması |
| 2026-11-27 | Kesit ailesine Kesit Excel bağlantısı |
| 2026-11-27 | Kalan işler turu (14. bölüm): statik ders sayfaları üreteci, kullanıcı gözüyle inceleme, ertelenmiş paket (kesit-ek.js), 41 derse 57 uygulamalı görev. 1.381 → 1.438 alıştırma |
| 2026-11-27 | Excel düzeyine çıkarma turu (aşağıda): görsel ve model kurma, 8 uygulamalı DAX dersi, 53 yeni DAX işlevi, Desktop çalışma paketi ve görev kâğıtları. 150 → 158 ders, 1.250 → 1.381 alıştırma, 207 → 260 işlev |

## 13. Kesit Excel düzeyine çıkarma turu (Kasım 2026)

**Neden:** Kesit Excel'de öğrenci hücreye formül, pivot ve grafik kurarak öğreniyordu; Kesit Power BI'da görsel ve model konuları çoğunlukla çoktan seçmeliydi (66 derste 3'ten az uygulamalı görev). Power BI'da asıl iş görsel ve model kurmaktır.

**Dört aşama (kullanıcı dördünü de seçti):**
1. **Yeni alıştırma türleri** — `gorsel` (38) ve `model` (8). Görsel hesaplama mini dili (9 işlev) dahil.
2. **Uygulamalı DAX dersleri** — `c29.js`: sayma, koşul, CALCULATE pratiği, genel toplam, ilişki işlevleri, zaman pratiği, katkı analizi, seçime göre ölçü (51 DAX + 8 çoktan seçmeli); başlangıç derslerine de görsel alıştırmaları.
3. **DAX motoru ve artımlı yenileme** — 53 işlev (PPMT, IPMT, NPER, RATE, CUMIPMT, NORM.*/T.* dağılımları, CONFIDENCE.*, LINESTX, OPENINGBALANCE*, INFO.VIEW alt kümesi, TOCSV/TOJSON, EVALUATEANDLOG…); `buyuk-model` ve `veri-yenileme` derslerine RangeStart/RangeEnd M alıştırmaları; model ilişkilerinde çift yön (`both`).
4. **Desktop çalışma paketi** — `anadolu-market-calisma.zip` (PBIP) ve her dersin görev kâğıdı.

**Karar ve sonucu:**
- Görsel denetimi ayarları değil veriyi karşılaştırır → farklı ama geçerli kurulumlar kabul edilir; ama biçimlendirme denetlenmez (sınır).
- 6 temsilcili modelde "İlk 10" anlamsız → "İlk 3". Alan uzmanı gözü: alıştırma verisi gerçek bir karar sorusuna benzemeli.
- Net Satış zaten Durum filtresini ezdiği için Durum dilimleyicili görsel yanıltıcıydı → Kanal = Web filtresine geçildi.
- Telefonda eksen etiketleri kesiliyordu → `viz.js`'e `padL` seçeneği, görsel genişliği 460.
- Açılış paketi bütçeyi aştı (5,11 MB ham, 1,57 MB gzip). Geçici olarak sınır yükseltildi, sonra 14. bölümdeki ertelenmiş paketle eski sınırın altına inildi.

## 14. Kalan işler turu (Kasım 2026)

Kullanıcı "hepsini sırayla yap" dedi; dört iş bu sırayla yapıldı.

### 14.1 Statik ders sayfaları (`app/build/statik.js`)
`main` dalındaki `ders/<id>/index.html` sayfaları (arama motoru ve JavaScript'siz okuyucu için dersin okuma sürümü) bir zamanlar elle üretilmişti ve üreteci depoda yoktu; yeni dersler sayfasız kalıyordu. Üreteç yeniden yazıldı ve `ghpack.sh` her derlemede çalıştırıyor.
- **Nasıl doğrulandı:** 150 eski sayfayla karşılaştırıldı. Başlık, açıklama kısaltması (155 karakterde kelime sınırı + "…"), JSON-LD ve gövde birebir; fark yalnız güncel alıştırma sayısı, ders sırası (artık öğrenme yoluyla aynı: seviye → modül → sıra) ve sonradan değişen içerik.
- Uygulama içi düğmeler (`button.lnk data-lesson/data-go/data-act`) statik sayfada bağlantıya çevrilir.
- `sitemap.xml` ve `ders/statik.css` artık kaynak dalında; site haritasındaki ders adresleri her derlemede yeniden yazılır.

### 14.2 Kullanıcı gözüyle inceleme (görsel ve model kurma)
| Rol | Bulgu | Karar |
|---|---|---|
| Öğrenci (ilk kez) | Görsel türü "Kümelenmiş sütun" seçili geliyordu: sorunun cevabını veriyordu | Boş gelir; ilk uyarı "Görsel türü seç" |
| Tasarımcı | Telefonda form alanları panel kenarına yapışık | Panele iç boşluk |
| Öğretmen / alan uzmanı | Model önizlemesinde her satır aynı toplam ama nedeni yazmıyor | "Her satırda aynı değer: filtre ölçünün tablosuna ulaşmıyor (ilişki yok, ters ya da pasif)" açıklaması |

Ders: bunları teknik testler değil, görevle gezinti buldu (gvval ve tarayıcı testleri yeşildi).

### 14.3 Ertelenmiş paket (`kesit-ek.js`)
**Neden yarım değil:** Ders gövdeleri birçok dosyada ekleniyor (`l.body +=`), bu yüzden "dersleri açılınca yükle" ancak içerik mimarisi değişirse mümkün (seviye seviye içerik dosyası). Onun yerine bağımsız bölümler ayrıldı: sık karıştırılanlar, sık hatalar ve mülakat (`confused*.js`, `interview*.js`, `guides.js`).
- `ghpack.sh` bu beş dosyayı `kesit-ek.js`'e koyar; `kesit.js` başındaki yükleyici sayfa yüklendikten sonra onu çeker (`window.PBI_EK` sözü).
- Bu bölümlere doğrudan adresle (`#hatalar`, `#kariyer`) ya da menüden gelinirse "Bölüm yükleniyor…" görünür, yüklenince sayfa açılır; yüklenemezse "bağlantını kontrol et" uyarısı.
- `inventory.js` sayımları getter'a çevrildi: sonradan gelen içerik de sayılır.
- Sonuç: `kesit.js` 5,11 → 4,60 MB (gzip 1,57 → 1,41 MB); bütçe eski 5,1 / 1,56 MB değerine döndü.
- **Şöyle daha iyi olur:** örnek raporlar (`dash_*.js`, ~650 KB) da ertelenebilir ama `pages.js` açılışta rapor haritası (DMAP) kuruyor ve bitirme projesi sayfası onlara bağlı; önce o haritayı tembel yapmak gerekir.
- **Burada bir test daha yapalım:** Gerçek Android telefonda yavaş bağlantıda (3G) `#kariyer` adresini doğrudan aç; bekleme ekranı birkaç saniyeden uzun sürmemeli.

### 14.4 Az uygulamalı derslere görev (`app/x_uygulama.js`)
46 dersin 41'ine 57 görev. İlke: arayüz taklidi yok; her görev tarayıcıda gerçekten yapılan ve denetlenen bir iş:
- Service ve yönetim dersleri: yayın öncesi mutabakat, model envanteri (INFO.VIEW), `DEFINE MEASURE` ile yerel deneme, REST `executeQueries` sorgusu.
- Fabric: yük sonrası mutabakat, artımlı yük filigranı, gümüş katman kalite kuralı, PySpark/T-SQL sonucunu anlam modelinde doğrulama, gider tablolarını yıldız şemaya bağlama.
- Kariyer: Projeler (geciken proje, bütçe kullanımı) ve Talepler (ilk yanıt süresi) üzerinde ölçü.
- İlk taslakta sonucu 0 ya da boş çıkan üç görev (eşleşmeyen satır, tekrar eden anahtar, tekrar eden olay) değiştirildi: sabit cevabı tahmin edilebilen görev öğretmez. Teslim tarihi kuralında boş tarihin karşılaştırmada en küçük sayılması tuzağı görev metnine yazıldı.

### 14.5 Ders metinleri ayrı dosyalarda (`app/build/govde.cjs`, 24 Aralık 2026)

**Sorun.** Uygulama açılırken 161 dersin bütün metni ve alıştırması iniyordu; kullanıcı ise bir ders açıyor. Bir harf değişince de 4,7 MB yeniden iniyordu.

**Depodaki karşılığı.** Siparişte tek ürün var ama bütün raf rampaya taşınıyor. Artık rampada yalnız raf listesi duruyor; ürün istendiğinde gidip alınıyor.

| Parça | İçinde ne var | Ne zaman iner |
|---|---|---|
| `kesit.js` | motor, veri, arayüz, araçlar ve **ders dizini** (başlık, özet, süre, alıştırma türleri) | açılışta |
| `govde/orta-dax-kaliplari.js` gibi 30 dosya | o seviye ve konudaki derslerin metni ve alıştırmaları | ders açılınca; sıradaki ders önceden |
| `kesit-ek.js` | mülakat, sık hatalar | açılıştan sonra |

**İçeride ne oluyor?** Derleme bütün ders dosyalarını çalıştırır, son hâllerini konu konu yazar ve yerlerine dizini koyar. Ekranda `render()` görünümün `dersler` işlevine sorar: "hangi derslerin metni lazım?" Eksik varsa "Ders yükleniyor…" yazar, indirir, aynı ekranı yeniden çizer. İnmezse nedeni ve "Yeniden dene" düğmesi çıkar.

**Neden kaynak dosyalar değişmedi?** Ders yazan kişi `c12.js`'i eskisi gibi düzenler; bölme yalnız pakette olur. Kaynak sürümünde (`app/index.html`) her şey açılışta yüklüdür.

**Yanlış / doğru.** Yanlış: dosyayı bölüp "çalışıyor gibi" demek. Doğru: `build/govde-denetim.cjs` parçaları birleştirip 161 dersi kaynakla alan alan karşılaştırır, fark varsa paket çıkmaz. `main` dalında `tests/govde.cjs` eksik ya da eski dosyayı yakalar.

**Bedeli.** İlk kez açılan konuda kısa bir bekleme var. Yeni bir ekran ders metnini kullanacaksa `view(...)` tanımına `dersler: () => […]` yazılmalı; yazılmazsa soru metni boş görünür. Çevrimdışı kullanım bozulmasın diye metinler açılıştan sonra arka planda da alınır; telefonda veri tasarrufu açıksa alınmaz.

**Mülakat sorusu:** "Açılışı nasıl hızlandırdın?" Önce ölçtüm: paketin sıkıştırılmış hâlinin yarısına yakını ders metniydi ve ilk ekranda hiçbiri kullanılmıyordu. Metni ayırdım, 1,43 MB 0,79 MB'a indi; eşdeğerliği denetimle kanıtladım.

<details><summary>Kendin dene: hatayı bilerek yap</summary>Paket klasöründe `govde/temel-baslangic.js` içinde bir harf değiştir ve `node tests/govde.cjs` çalıştır. "sürüm eski" demeli. Geri al.</details>

## Ortak gezinme (24 Aralık 2026)

Ortak gezinme (kullanıcı kararı, 24 Aralık 2026): sol üstte "‹ Kesit", alt menünün ilk adı uygulamanın adı, her dersin sonunda Önceki/Sonraki (ders bitmese de), kaldığın ders `kesit.son.*` anahtarına yazılır ve Kesit ana sayfasındaki kart doğrudan o dersi açar. Uygulamanın ana sayfası da aynı dersi önerir.

- **Neden ortak dosya?** `ortak-gezinme.js` beş depoda aynıdır. Çıkışta (`pagehide` ve ekran gizlenince) son ders yazılır; her tıklamada yazmak gereksiz iş olurdu, yalnız kapanışa güvenmek telefonda kayıp yaratırdı.
- **Neden ayrı anahtar?** İlerleme kaydına karışmaz: yedeğe girmez, bozulursa yalnız kart sadeleşir. Kart adresi `#` ile başlamıyorsa kullanılmaz.
- **Kurum kurulumu:** uygulama başka adresteyse "‹ Kesit" gizlenir; kullanıcı kurum ağının dışına götürülmez.
- **Çakışma neden yok?** Ana sayfanın service worker'ı kök kapsamdadır, uygulamalarınki daha dardır; tarayıcı dar olanı seçer. Herkes yalnız kendi adlı önbelleği siler.
- **Mülakat sorusu:** "Beş ayrı uygulamayı tek uygulama gibi nasıl gösterdin?" Tek alan adı, tek manifest, ortak küçük bir sözleşme (`kesit.son.*`, `kesit.ozet.*`); kodlar ayrı depolarda kaldı.
