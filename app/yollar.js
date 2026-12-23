/* Kesit Power BI — Öğrenme yollarının son hali: ders sırası (PBI_ORDER), her yolun aşamaları ve dersleri, ön koşullar, kapsam haritası bağlantıları.
   extra.js ve roles.js üzerine yazar; yol içeriği yalnız burada değiştirilir. Kimlikler ve depolama anahtarları değişmez. */
(function (W) {
'use strict';
/* Genel sıra: ilk saat (ölçü → kurulum → ilk rapor → arayüz), bitişik DAX yayı, kariyer ve sınav en sonda */
W.PBI_ORDER = [
  'ilk-olcu', 'kurulum', 'ilk-rapor', 'arayuz', 'aile', 'gorsel-temel', 'veri-alma', 'pq-temel', 'pq-donusum', 'pq-menu', 'pq-menu-2', 'pq-pivot-devrik', 'pq-uygulama', 'model-temel', 'dax-giris', 'tarih-tablosu', 'toplama', 'dax-sayma', 'dax-kosul', 'dax-tarih-metin', 'dax-metin-pratik', 'hesap-tablolar', 'gorsel-secimi', 'bicim-temel', 'filtreler', 'rapor-brifi', 'dashboard-kavramlar', 'veri-okuryazarligi', 'menuler-turu', 'hizmet-kullanici', 'excel-entegrasyon', 'tarih',
  'baglam', 'calculate', 'calculate-pratik', 'filter-all', 'iteratorler', 'genel-toplam', 'iliski-fonk', 'var-mantik', 'blank-hata', 'zaman', 'zaman-donem', 'zaman-pratik', 'siralama', 'katki-analizi', 'secime-gore', 'hizli-olcu', 'istatistik', 'eda', 'olay-kpi', 'kosullu-bicim', 'tema-sayfa', 'pq-model', 'pq-orta', 'coklu-kaynak', 'veri-baglantilari', 'sql-analist', 'veri-akislari', 'pq-ileri', 'rol-oynayan', 'yari-toplanabilir', 'vaka-stok', 'hedef', 'model-ileri', 'gorsel-ilkeler', 'gorsel-algi', 'ozel-gorseller', 'etkilesim', 'hikaye', 'kademeli-tasarim', 'analiz-ozellikleri', 'ayristirma-etkileyen', 'karar-toplantisi', 'copilot', 'python-r', 'power-platform', 'mobil-erisilebilirlik', 'kalite-test', 'calisma-alani', 'panolar', 'paylasim', 'power-bi-apps', 'yorum-isbirligi', 'veri-yenileme', 'gateway', 'kullanim-izleme', 'yerel-gelistirme', 'proje-yonetimi-bi', 'paydas-iletisim', 'vaka-satis', 'vaka-kiyaslama', 'vaka-pazar',
  'dashboard-tasarim', 'baglam-gecisi', 'genisletilmis-tablolar', 'tablo-fonk', 'coka-cok', 'zaman-ileri', 'ozel-takvim', 'zaman-serisi', 'gorsel-hesaplama', 'pencere', 'dax-sorgu', 'yz-dax-denetim', 'power-bi-mcp', 'dax-udf', 'hesaplama-gruplari', 'ileri-kaliplar', 'uzman-kaliplar', 'hiyerarsi', 'musteri-analitigi', 'segmentasyon', 'finans', 'finans-tablolar', 'istatistik-ileri', 'vaka-kayip', 'vaka-eticaret', 'vaka-kredi', 'vaka-tedarik', 'vaka-ik', 'm-dili', 'm-yaz', 'm-yapi', 'm-tablo', 'm-liste-metin', 'm-islev-pratik', 'm-fonksiyon', 'm-klasor', 'm-hata', 'm-performans', 'performans', 'dax-opt', 'guvenlik', 'yayinlama', 'yonetisim', 'bi-yonetimi', 'sayfalandirilmis', 'kurumsal-model', 'buyuk-model', 'fabric-giris', 'fabric-onelake', 'fabric-lakehouse', 'fabric-hazirlama', 'fabric-veri-alma', 'fabric-data-factory', 'fabric-pipeline', 'fabric-tsql-odev', 'fabric-spark-odev', 'kql-gercek-zaman', 'fabric-yildiz', 'fabric-anlam-modeli', 'fabric-copilot', 'fabric-apps', 'yasam-dongusu', 'embed-api', 'pl300', 'dp600', 'mulakat', 'portfoy-kariyer', 'final-hazirlik'
];
W.PBI_LEVEL_OF = Object.assign(W.PBI_LEVEL_OF || {}, { 'fabric-giris': 'C1' });
/* İsteğe bağlı ek okuma: hiçbir yolun zorunlu dersi değildir */
W.PBI_OPTIONAL = ['tarih'];
const G = (t, d, ids) => ({ t, d, ids });
const ORDERED = ids => ids.slice().sort((a, b) => W.PBI_ORDER.indexOf(a) - W.PBI_ORDER.indexOf(b));
const ALLNOOPT = W.PBI_ORDER.filter(id => !W.PBI_OPTIONAL.includes(id));
const slice = (a, b) => { const i = ALLNOOPT.indexOf(a), j = ALLNOOPT.indexOf(b); return ALLNOOPT.slice(i, j + 1); };
const dpStage = (index, ids) => {
  const [title, , lo, hi] = W.PBI_CERT_INFO.dp600.domains[index];
  return G(title, 'Sınav ağırlığı %' + lo + '–' + hi, ids);
};
const STAGES = {
  profesyonel: [
    G('Power BI’ı tanı', 'İlk ölçü, kurulum, ilk rapor', slice('ilk-olcu', 'gorsel-temel')),
    G('Veriyi hazırla ve modelle', 'Power Query, yıldız şema, DAX’a giriş', slice('veri-alma', 'hesap-tablolar')),
    G('İlk rapor ve iş dili', 'Görsel, biçim, filtre, brif', slice('gorsel-secimi', 'excel-entegrasyon')),
    G('DAX’ın kalbi', 'Bağlam, CALCULATE, ALL ailesi, zaman, sıralama, katkı', slice('baglam', 'secime-gore')),
    G('Analiz ve biçim', 'Hızlı ölçü, istatistik, koşullu biçim, tema', slice('hizli-olcu', 'tema-sayfa')),
    G('Veri tarafında derinleş', 'Birleştirme, SQL, veri akışları', slice('pq-model', 'pq-ileri')),
    G('İş kalıpları', 'Rol oynayan tarih, stok, hedef, model', slice('rol-oynayan', 'model-ileri')),
    G('Rapor tasarımı ve hikâye', 'Etkileşim, analiz, kalite', slice('gorsel-ilkeler', 'kalite-test')),
    G('Service’te yayımla, paylaş, izle', 'Çalışma alanı, pano, uygulama, yenileme, ağ geçidi, kullanım, yerel geliştirme', slice('calisma-alani', 'yerel-gelistirme')),
    G('Analist olarak işte', 'Proje, paydaş, vaka', slice('proje-yonetimi-bi', 'vaka-pazar')),
    G('İleri DAX ve analitik', 'Bağlam geçişi, pencere, müşteri, finans', slice('dashboard-tasarim', 'vaka-ik')),
    G('Performans, güvenlik, kurumsal model', 'M kodu, optimizasyon, RLS, yönetişim', slice('m-dili', 'buyuk-model')),
    G('Fabric ve yaşam döngüsü', 'Veri hazırlama ödevleri, Git, gömme', slice('fabric-giris', 'embed-api')),
    G('Sınav, mülakat, bitirme', 'Kariyer dersleri en sonda', slice('pl300', 'final-hazirlik'))
  ],
  analist: [
    G('Power BI’ı tanı', 'İlk ölçü, kurulum, ilk rapor', ['ilk-olcu', 'kurulum', 'ilk-rapor', 'arayuz', 'aile', 'gorsel-temel', 'hizmet-kullanici']),
    G('Veriyi hazırla ve modelle', '', ['veri-alma', 'pq-temel', 'pq-donusum', 'pq-menu', 'pq-menu-2', 'pq-pivot-devrik', 'pq-uygulama', 'model-temel', 'dax-giris', 'tarih-tablosu', 'toplama', 'dax-sayma', 'dax-kosul', 'dax-tarih-metin', 'dax-metin-pratik', 'hesap-tablolar']),
    G('İlk rapor ve brif', '', ['gorsel-secimi', 'bicim-temel', 'filtreler', 'rapor-brifi', 'dashboard-kavramlar', 'veri-okuryazarligi']),
    G('DAX çekirdeği', '', ['baglam', 'calculate', 'calculate-pratik', 'filter-all', 'iteratorler', 'genel-toplam', 'iliski-fonk', 'var-mantik', 'blank-hata', 'zaman', 'zaman-donem', 'zaman-pratik', 'siralama', 'katki-analizi', 'secime-gore', 'hizli-olcu', 'istatistik', 'eda', 'olay-kpi', 'kosullu-bicim', 'tema-sayfa']),
    G('Veri tarafı: SQL ve Power Query', '', ['pq-model', 'pq-orta', 'coklu-kaynak', 'sql-analist', 'veri-akislari', 'pq-ileri']),
    G('M ile kod yazmak', 'Elle kod, tablo işlevleri, hata yönetimi', ['m-dili', 'm-yaz', 'm-yapi', 'm-tablo', 'm-islev-pratik', 'm-fonksiyon', 'm-hata']),
    G('Yarı toplanabilir, rol oynayan, hedef', '', ['rol-oynayan', 'yari-toplanabilir', 'hedef']),
    G('Rapor tasarımı ve hikâye', '', ['gorsel-ilkeler', 'gorsel-algi', 'ozel-gorseller', 'etkilesim', 'hikaye', 'kademeli-tasarim', 'analiz-ozellikleri', 'gorsel-hesaplama', 'ayristirma-etkileyen', 'copilot', 'dashboard-tasarim']),
    G('Yayımla ve paylaş', 'Çalışma alanı, uygulama, yenileme, RLS', ['kalite-test', 'calisma-alani', 'panolar', 'paylasim', 'power-bi-apps', 'yorum-isbirligi', 'veri-yenileme', 'gateway', 'kullanim-izleme', 'yayinlama', 'guvenlik']),
    G('İşte: paydaş ve vaka', '', ['proje-yonetimi-bi', 'paydas-iletisim', 'vaka-satis', 'vaka-kiyaslama']),
    G('Müşteri analitiği ve bitirme', '', ['baglam-gecisi', 'musteri-analitigi', 'segmentasyon', 'portfoy-kariyer', 'final-hazirlik'])
  ],
  /* Sıra, resmî çalışma kılavuzundaki alan sırasıdır */
  pl300: [
    G('Başlangıç', '', ['ilk-olcu', 'kurulum', 'ilk-rapor', 'arayuz', 'aile', 'menuler-turu']),
    G('Veriyi hazırla', '%25–30', ['veri-alma', 'veri-baglantilari', 'veri-akislari', 'pq-temel', 'pq-donusum', 'pq-menu', 'pq-menu-2', 'pq-pivot-devrik', 'pq-uygulama', 'pq-orta', 'coklu-kaynak', 'pq-ileri', 'pq-model', 'm-dili', 'm-yaz', 'm-hata']),
    G('Modelle', '%25–30', ['model-temel', 'dax-giris', 'tarih-tablosu', 'toplama', 'dax-sayma', 'dax-kosul', 'dax-tarih-metin', 'hesap-tablolar', 'rol-oynayan', 'model-ileri', 'coka-cok', 'baglam', 'calculate', 'calculate-pratik', 'filter-all', 'iteratorler', 'genel-toplam', 'iliski-fonk', 'var-mantik', 'blank-hata', 'zaman', 'zaman-donem', 'zaman-pratik', 'gorsel-hesaplama', 'dax-metin-pratik', 'siralama', 'katki-analizi', 'secime-gore', 'istatistik', 'hizli-olcu', 'yari-toplanabilir', 'hedef', 'hesaplama-gruplari', 'performans']),
    G('Görselleştir ve analiz et', '%25–30', ['gorsel-temel', 'gorsel-secimi', 'bicim-temel', 'tema-sayfa', 'filtreler', 'kosullu-bicim', 'gorsel-ilkeler', 'gorsel-algi', 'ozel-gorseller', 'pencere', 'etkilesim', 'hikaye', 'kademeli-tasarim', 'mobil-erisilebilirlik', 'eda', 'analiz-ozellikleri', 'ayristirma-etkileyen', 'copilot']),
    G('Yönet ve güvenli hâle getir', '%15–20', ['hizmet-kullanici', 'excel-entegrasyon', 'calisma-alani', 'panolar', 'paylasim', 'power-bi-apps', 'veri-yenileme', 'gateway', 'yayinlama', 'sayfalandirilmis', 'guvenlik', 'yonetisim']),
    G('Sınav', '', ['pl300'])
  ],
  gelistirici: [
    G('Model ve DAX temeli', '', ['veri-alma', 'pq-temel', 'pq-donusum', 'pq-menu', 'pq-menu-2', 'pq-pivot-devrik', 'pq-uygulama', 'model-temel', 'dax-giris', 'tarih-tablosu', 'toplama', 'dax-sayma', 'dax-kosul', 'hesap-tablolar']),
    G('Rapor kurmak', 'Geliştirici de rapor teslim eder', ['gorsel-secimi', 'bicim-temel', 'filtreler', 'kosullu-bicim', 'etkilesim', 'hikaye']),
    G('Bağlam ve CALCULATE', '', ['baglam', 'calculate', 'calculate-pratik', 'filter-all', 'iteratorler', 'genel-toplam', 'iliski-fonk', 'var-mantik', 'blank-hata', 'zaman', 'zaman-donem', 'zaman-pratik', 'siralama', 'katki-analizi', 'secime-gore']),
    G('Veri katmanı', '', ['pq-model', 'pq-orta', 'coklu-kaynak', 'veri-baglantilari', 'sql-analist', 'veri-akislari']),
    G('İleri model kalıpları', '', ['rol-oynayan', 'yari-toplanabilir', 'model-ileri', 'kalite-test']),
    G('İleri DAX', '', ['baglam-gecisi', 'genisletilmis-tablolar', 'tablo-fonk', 'coka-cok', 'zaman-ileri', 'ozel-takvim', 'pencere', 'dax-sorgu', 'yz-dax-denetim', 'power-bi-mcp', 'dax-udf', 'hesaplama-gruplari', 'ileri-kaliplar', 'uzman-kaliplar', 'hiyerarsi']),
    G('M dili ve Power Query kodu', 'Elle M: tablo, liste, fonksiyon, klasör, hata, katlama', ['m-dili', 'm-yaz', 'm-yapi', 'm-tablo', 'm-liste-metin', 'm-islev-pratik', 'm-fonksiyon', 'm-klasor', 'm-hata', 'm-performans']),
    G('Performans, güvenlik, yönetim', '', ['performans', 'dax-opt', 'calisma-alani', 'paylasim', 'power-bi-apps', 'veri-yenileme', 'gateway', 'kullanim-izleme', 'guvenlik', 'yayinlama', 'yonetisim', 'bi-yonetimi', 'sayfalandirilmis']),
    G('Fabric ve kurumsal model', '', ['kurumsal-model', 'buyuk-model', 'fabric-giris', 'fabric-onelake', 'fabric-lakehouse', 'fabric-hazirlama', 'fabric-data-factory', 'fabric-pipeline', 'fabric-yildiz', 'fabric-anlam-modeli']),
    G('Yaşam döngüsü ve entegrasyon', '', ['yerel-gelistirme', 'yasam-dongusu', 'embed-api', 'python-r', 'power-platform', 'fabric-apps']),
    G('Ekip içinde çalışmak ve bitirme', '', ['proje-yonetimi-bi', 'paydas-iletisim', 'portfoy-kariyer', 'final-hazirlik'])
  ],
  dax: [
    G('DAX temelleri', '', ['dax-giris', 'toplama', 'dax-sayma', 'dax-kosul', 'dax-tarih-metin', 'hesap-tablolar']),
    G('Bağlamlar', '', ['baglam', 'calculate', 'calculate-pratik', 'filter-all', 'iteratorler', 'genel-toplam', 'iliski-fonk', 'var-mantik', 'blank-hata', 'zaman', 'zaman-donem', 'zaman-pratik', 'siralama', 'katki-analizi', 'secime-gore', 'istatistik']),
    G('Pay, sıra, ilişkiler', '', ['rol-oynayan', 'yari-toplanabilir', 'hedef', 'kalite-test']),
    G('İleri DAX', '', ['baglam-gecisi', 'genisletilmis-tablolar', 'tablo-fonk', 'coka-cok', 'zaman-ileri', 'ozel-takvim', 'zaman-serisi', 'gorsel-hesaplama', 'pencere', 'dax-sorgu', 'yz-dax-denetim', 'power-bi-mcp', 'dax-udf']),
    G('İş kalıpları', '', ['hesaplama-gruplari', 'ileri-kaliplar', 'uzman-kaliplar', 'hiyerarsi', 'musteri-analitigi', 'segmentasyon', 'finans', 'istatistik-ileri']),
    G('Optimizasyon', '', ['performans', 'dax-opt'])
  ],
  dp600: [
    dpStage(1, ['fabric-giris', 'fabric-onelake', 'fabric-lakehouse', 'veri-baglantilari', 'gateway', 'veri-akislari', 'fabric-veri-alma', 'fabric-data-factory', 'fabric-pipeline', 'pq-orta', 'fabric-hazirlama', 'fabric-tsql-odev', 'fabric-spark-odev', 'fabric-yildiz']),
    dpStage(3, ['sql-analist', 'kql-gercek-zaman', 'dax-sorgu']),
    dpStage(2, ['coka-cok', 'pencere', 'hesaplama-gruplari', 'performans', 'dax-opt', 'kurumsal-model', 'buyuk-model', 'fabric-anlam-modeli']),
    dpStage(0, ['calisma-alani', 'guvenlik', 'yonetisim', 'yerel-gelistirme', 'yasam-dongusu', 'kalite-test', 'kullanim-izleme', 'fabric-copilot', 'power-bi-mcp']),
    G('Sınav hazırlığı', '', ['dp600'])
  ],
  yonetici: [
    G('Power BI’ı tanı', '', ['ilk-olcu', 'kurulum', 'ilk-rapor', 'arayuz', 'aile', 'gorsel-temel', 'hizmet-kullanici', 'excel-entegrasyon']),
    G('Excel’den modele', 'VLOOKUP yerine ilişki, pivot yerine ölçü', ['veri-alma', 'pq-temel', 'model-temel', 'dax-giris', 'tarih-tablosu', 'toplama', 'dax-sayma', 'dax-kosul']),
    G('Raporu planla ve kur', '', ['rapor-brifi', 'dashboard-kavramlar', 'bicim-temel', 'filtreler', 'veri-okuryazarligi']),
    G('Pivot’un ötesi: bağlam', 'Excel’den gelenin en çok takıldığı yer', ['baglam', 'calculate', 'calculate-pratik', 'filter-all', 'zaman', 'hizli-olcu', 'kosullu-bicim', 'tema-sayfa', 'hedef']),
    G('Rapor ve karar', '', ['gorsel-ilkeler', 'etkilesim', 'ayristirma-etkileyen', 'karar-toplantisi', 'copilot', 'dashboard-tasarim']),
    G('Paylaş ve izle', 'Rapor bitti, sıra kullandırmada', ['calisma-alani', 'panolar', 'paylasim', 'power-bi-apps', 'yorum-isbirligi', 'veri-yenileme']),
    G('İşte uygulamak', '', ['paydas-iletisim', 'vaka-satis', 'vaka-kiyaslama', 'vaka-pazar', 'portfoy-kariyer'])
  ],
  'is-analisti': [
    G('Power BI’ı tanı', 'İlk ölçü, ilk rapor, Service', ['ilk-olcu', 'ilk-rapor', 'hizmet-kullanici']),
    G('Talepten KPI’a', 'Rapor brifi ve KPI tanımı: önce ne istendiği', ['rapor-brifi', 'dashboard-kavramlar', 'veri-okuryazarligi']),
    G('Modeli okumak', 'Yıldız şema, ölçü, tarih tablosu', ['model-temel', 'dax-giris', 'tarih-tablosu', 'toplama', 'dax-sayma', 'dax-kosul']),
    G('Ölçüyü okumak', 'Yazmaktan çok ne hesapladığını anlamak', ['baglam', 'calculate', 'calculate-pratik', 'var-mantik', 'zaman']),
    G('Paydaşa rapor', 'Doğru görsel, doğru görüşme', ['gorsel-secimi', 'paydas-iletisim']),
    G('Kabul ve yayım', 'Mutabakat, kabul testi, paylaşım', ['kalite-test', 'yorum-isbirligi', 'paylasim', 'yayinlama'])
  ],
  hizli: [
    G('Tanış', 'İlk ölçü, kurulum, ilk rapor', ['ilk-olcu', 'kurulum', 'ilk-rapor']),
    G('İlk model', 'Temizle, ilişkilendir, tarih tablosu ekle', ['pq-temel', 'model-temel', 'dax-giris', 'tarih-tablosu']),
    G('İlk ölçüler', 'Bağlam, CALCULATE, zaman', ['toplama', 'dax-sayma', 'dax-kosul', 'baglam', 'calculate', 'calculate-pratik', 'zaman']),
    G('Paylaş', '', ['hizmet-kullanici'])
  ]
};
const paths = W.PBI_PATHS || [], roles = W.PBI_ROLES || {};
paths.forEach(p => {
  const st = STAGES[p.id], r = roles[p.id];
  if (st) { p.lessons.length = 0; st.forEach(g => g.ids.forEach(id => { if (!p.lessons.includes(id)) p.lessons.push(id); })); if (r) r.ms = st.map(g => ({ t: g.t, to: g.ids[g.ids.length - 1], d: g.d })); }
  else { const kept = ORDERED(p.lessons.filter(id => !W.PBI_OPTIONAL.includes(id))); p.lessons.length = 0; kept.forEach(id => p.lessons.push(id)); if (r && r.ms) r.ms = r.ms.filter(m => p.lessons.includes(m.to)); }
  /* Belge şartı yolun kendi dersleriyle sınırlı */
  if (r && r.ready) r.ready.forEach(x => { if (x.lessons) x.lessons = x.lessons.filter(id => p.lessons.includes(id)); });
});
const P = id => paths.find(x => x.id === id), T = (id, o) => { const p = P(id); if (p) Object.assign(p, o); }, RO = (id, o) => { if (roles[id]) Object.assign(roles[id], o); };
T('profesyonel', { short: 'TP', name: 'Tam program', desc: 'Tüm program: Temel’den İleri’ye bütün dersler, örnek raporlar ve bitirme projesi.', skills: ['Tüm komutlar', 'Power Query', 'Yıldız şema', 'DAX: Temel → İleri', 'Örnek raporlar', 'RLS ve yayın', 'Bitirme projesi'] });
RO('profesyonel', { title: 'Tam program', level: 'Temel → İleri', long: 'Tüm müfredat tek yolda: ilk ölçü ve ilk rapordan başlayıp Power Query, yıldız şema, DAX, rapor tasarımı, paylaşma ve güvenlik, ileri DAX, performans, kurumsal model ve Fabric’e kadar. Vaka çalışmaları ve 10 aşamalı bitirme projesiyle biter. “Power BI’ın hikâyesi” dersi isteğe bağlı ek okumadır.' });
if (roles.profesyonel && roles.profesyonel.cap) { roles.profesyonel.cap.guide = 'Adım adım uygulama kılavuzu: 10 aşama'; }
RO('pl300', { title: 'PL-300 sertifika hazırlığı', long: 'Sınavın dört alanı (veriyi hazırla, modelle, görselleştir ve analiz et, yönet ve güvenli hâle getir) çalışma kılavuzundaki sırayla, ders ders işlenir. Sınavlar sayfasındaki kapsam haritası her resmî maddeyi ilgili derse bağlar. Sınav tarzı sorular, vaka çalışmaları, seri sorular ve arayüz soruları deneme sınavlarında.' });
T('pl300', { desc: 'Microsoft Power BI Data Analyst sertifikasının dört alanı.', long: 'Sınavın dört alanını resmî çalışma kılavuzundaki sırayla kapsar: veriyi hazırla %25–30, modelle %25–30, görselleştir ve analiz et %25–30, yönet ve güvenli hâle getir %15–20.', skills: ['Veriyi hazırla', 'Modelle', 'Görselleştir ve analiz et', 'Yönet ve güvenli hâle getir'] });
RO('gelistirici', { prereq: { t: 'Önce analist temeli', d: 'Bu yol kurumsal model ve ileri DAX’a odaklanır; temel rapor derslerinin yalnız bir kısmını içerir. Rapor kurma ve görsel seçme rahat değilse önce şuradan başla:', path: 'analist', lessons: [] } });
RO('dp600', {
  prereq: { t: 'PL-300 düzeyi varsayılır', d: 'Bu yol filtre bağlamını, CALCULATE’i ve yıldız şemayı bildiğini varsayar; bu dersler yolun içinde değildir ve belge şartına girmez. Rahat değilsen önce şu dersleri bitir ya da PL-300 yolunu izle.', path: 'pl300', lessons: ['model-temel', 'pq-temel', 'dax-giris', 'baglam', 'calculate', 'iteratorler', 'filter-all', 'zaman', 'baglam-gecisi', 'tablo-fonk'] } });
T('dp600', { desc: 'Fabric Analytics Engineer: veri hazırlama ödevleri, kurumsal anlam modelleri ve Direct Lake.', long: 'Microsoft Fabric Analytics Engineer Associate (DP-600) için dört çalışma alanı ve Fabric ödevleri.', skills: ['OneLake', 'Lakehouse ve ambar', 'Data Factory ve işlem hatları', 'T-SQL ve PySpark', 'KQL', 'Direct Lake', 'Dağıtım işlem hattı'] });
RO('dax', { prereq: { t: 'Önce yıldız şema', d: 'Tablo ilişkileri ve tarih tablosu ölçülerin davranışını belirler. Bu kavramları bilmiyorsan önce aşağıdaki derslere göz at.', lessons: ['model-temel', 'tarih-tablosu'] } });
RO('is-analisti', { prereq: { t: 'Önce SQL', d: 'Bu yol iş analistliğinin kendisini anlatmaz; talep, gereksinim, süreç ve UAT Kesit SQL’deki BT İş Analisti yolundadır. SQL biliyorsan buradan başlayabilirsin, bilmiyorsan önce o yolun SQL bölümünü bitirmeni öneririz.', sqlYol: 'is-analisti', lessons: [] } });
RO('yonetici', { level: 'Temel → Orta' });
T('yonetici', { desc: 'Pivot tablo bilen raporlama ve finans ekipleri için hızlı geçiş.', long: 'Excel’de pivot tablo ve grafiklerle rapor hazırlayanlar için. Excel alışkanlıklarını Power BI’ın model, ölçü ve rapor mantığına çevirir.', skills: ['Power Query', 'Model', 'Filtre bağlamı', 'Ölçüler', 'Biçim bölmesi', 'Rapor'] });
const nH = (P('hizli') || { lessons: [] }).lessons.length;
T('hizli', { desc: nH + ' derste ilk ölçünden ilk raporuna.', long: 'Zamanı kısıtlı olanlar için en kısa yol: kurulum, ilk rapor, veri temizliği, model, tarih tablosu, ilk ölçüler, filtre bağlamı, CALCULATE ve zaman zekâsı.', skills: ['İlk rapor', 'Power Query', 'Model', 'İlk ölçüler', 'CALCULATE'] });
RO('hizli', { who: 'Zamanı kısıtlı olanlar için: bir günde ilk modelinden ilk raporuna.', outcomes: (roles.hizli && roles.hizli.outcomes || []).map(o => o.replace('Power BI Desktop ve hizmetinde', 'Power BI Desktop ve Service’te')) });
if (roles.hizli && roles.hizli.ready && roles.hizli.ready[0]) roles.hizli.ready[0].lessons = P('hizli').lessons.slice();
/* Tam program belgesi seviye bazlı listeyi kullanır; isteğe bağlı ders hariç */
if (roles.profesyonel && roles.profesyonel.ready) { const tier = W.PBI_TIER || (x => x); const by = t => W.PBI_LESSONS.filter(l => tier(W.PBI_LEVEL_OF[l.id] || l.lv) === t && !W.PBI_OPTIONAL.includes(l.id)).map(l => l.id); ['temel', 'orta', 'ileri'].forEach((t, i) => { roles.profesyonel.ready[i].lessons = by(t); }); }

paths.forEach(p => { const r = roles[p.id]; if (r && r.title) p.name = r.title; });

/* Kapsam haritası: resmî madde → ana ders */
W.PBI_SKILL_LESSON = {
  'pl-gc1': ['veri-alma', 'coklu-kaynak'], 'pl-gc2': ['veri-baglantilari'], 'pl-gc3': ['veri-alma', 'model-ileri'], 'pl-gc4': ['pq-model'],
  'pl-pc1': ['pq-temel', 'pq-menu'], 'pl-pc2': ['pq-temel', 'pq-donusum'], 'pl-pc3': ['pq-temel', 'm-hata'],
  'pl-tl1': ['pq-temel'], 'pl-tl2': ['pq-donusum', 'pq-menu-2', 'pq-uygulama'], 'pl-tl3': ['pq-orta'], 'pl-tl4': ['pq-orta', 'coklu-kaynak', 'pq-menu-2', 'pq-pivot-devrik'], 'pl-tl5': ['pq-model'], 'pl-tl6': ['pq-model', 'model-temel'], 'pl-tl7': ['pq-model'], 'pl-tl8': ['pq-orta'], 'pl-tl9': ['pq-model'], 'pl-tl10': ['pq-model'],
  'pl-dm1': ['model-temel'], 'pl-dm2': ['rol-oynayan'], 'pl-dm3': ['model-temel', 'model-ileri'], 'pl-dm4': ['tarih-tablosu'], 'pl-dm5': ['dax-giris', 'hesap-tablolar'],
  'pl-dx1': ['toplama'], 'pl-dx2': ['calculate'], 'pl-dx3': ['zaman'], 'pl-dx4': ['istatistik'], 'pl-dx5': ['yari-toplanabilir'], 'pl-dx6': ['hizli-olcu'], 'pl-dx7': ['hesap-tablolar'], 'pl-dx8': ['hesaplama-gruplari'],
  'pl-op1': ['pq-temel', 'performans'], 'pl-op2': ['performans'], 'pl-op3': ['performans', 'model-ileri'],
  'pl-cr1': ['gorsel-secimi'], 'pl-cr2': ['bicim-temel'], 'pl-cr3': ['copilot'], 'pl-cr4': ['tema-sayfa'], 'pl-cr5': ['kosullu-bicim'], 'pl-cr6': ['filtreler'], 'pl-cr7': ['copilot'], 'pl-cr8': ['tema-sayfa'], 'pl-cr9': ['sayfalandirilmis'], 'pl-cr10': ['pencere'],
  'pl-us1': ['hikaye'], 'pl-us2': ['hikaye'], 'pl-us3': ['etkilesim'], 'pl-us4': ['hikaye'], 'pl-us5': ['filtreler', 'etkilesim'], 'pl-us6': ['etkilesim'], 'pl-us7': ['mobil-erisilebilirlik'], 'pl-us8': ['mobil-erisilebilirlik'], 'pl-us9': ['mobil-erisilebilirlik'],
  'pl-pt1': ['analiz-ozellikleri'], 'pl-pt2': ['istatistik'], 'pl-pt3': ['analiz-ozellikleri'], 'pl-pt4': ['analiz-ozellikleri', 'eda'], 'pl-pt5': ['copilot'],
  'pl-ws1': ['calisma-alani', 'yayinlama'], 'pl-ws2': ['power-bi-apps', 'paylasim', 'yayinlama'], 'pl-ws3': ['calisma-alani', 'panolar', 'yayinlama'], 'pl-ws4': ['panolar', 'yayinlama'], 'pl-ws5': ['yonetisim'], 'pl-ws6': ['gateway', 'veri-yenileme', 'veri-baglantilari'],
  'pl-sg1': ['calisma-alani', 'yonetisim'], 'pl-sg2': ['paylasim', 'yonetisim'], 'pl-sg3': ['guvenlik'], 'pl-sg4': ['yonetisim'],
  'dp-plan1': ['fabric-giris', 'gateway', 'calisma-alani'], 'dp-plan2': ['tema-sayfa'], 'dp-env1': ['fabric-giris', 'calisma-alani'], 'dp-env2': ['fabric-lakehouse', 'yonetisim'],
  'dp-part1': ['fabric-lakehouse'], 'dp-copy1': ['fabric-veri-alma', 'fabric-pipeline'], 'dp-copy2': ['fabric-pipeline', 'fabric-data-factory'], 'dp-load1': ['fabric-hazirlama', 'fabric-yildiz'],
  'dp-an1': ['eda', 'analiz-ozellikleri'], 'dp-an2': ['analiz-ozellikleri', 'istatistik-ileri'], 'dp-an3': ['yasam-dongusu', 'dax-sorgu'],
  'dp-model1': ['performans', 'dax-opt'], 'dp-model2': ['guvenlik', 'fabric-anlam-modeli'],
  'dp-sg1': ['calisma-alani', 'yonetisim'], 'dp-sg2': ['fabric-onelake', 'guvenlik'], 'dp-sg3': ['yonetisim'],
  'dp-lc1': ['yasam-dongusu'], 'dp-lc2': ['yerel-gelistirme', 'yasam-dongusu'], 'dp-lc3': ['yasam-dongusu'], 'dp-lc4': ['yasam-dongusu'], 'dp-lc5': ['yasam-dongusu'], 'dp-lc6': ['yasam-dongusu'],
  'dp-gd1': ['fabric-data-factory', 'gateway', 'fabric-veri-alma', 'veri-baglantilari'], 'dp-gd2': ['fabric-onelake', 'fabric-hazirlama', 'kql-gercek-zaman'], 'dp-gd3': ['fabric-onelake', 'fabric-data-factory', 'fabric-veri-alma'], 'dp-gd4': ['fabric-lakehouse', 'fabric-giris', 'fabric-hazirlama'], 'dp-gd5': ['kql-gercek-zaman'],
  'dp-tr1': ['fabric-tsql-odev', 'fabric-hazirlama'], 'dp-tr2': ['fabric-spark-odev'], 'dp-tr3': ['fabric-yildiz', 'fabric-tsql-odev'], 'dp-tr4': ['fabric-hazirlama'], 'dp-tr5': ['fabric-tsql-odev', 'pq-orta'], 'dp-tr6': ['fabric-spark-odev'], 'dp-tr7': ['fabric-spark-odev', 'fabric-tsql-odev'],
  'dp-qa1': ['fabric-hazirlama'], 'dp-qa2': ['sql-analist', 'fabric-tsql-odev'], 'dp-qa3': ['kql-gercek-zaman'], 'dp-qa4': ['dax-sorgu'],
  'dp-sm1': ['kurumsal-model'], 'dp-sm2': ['fabric-yildiz', 'coka-cok'], 'dp-sm3': ['pencere'], 'dp-sm4': ['hesaplama-gruplari'], 'dp-sm5': ['buyuk-model'],
  'dp-op1': ['dax-opt', 'performans'], 'dp-op2': ['fabric-anlam-modeli', 'kurumsal-model'], 'dp-op3': ['fabric-anlam-modeli', 'kurumsal-model'], 'dp-op4': ['buyuk-model']
};
})(window);
/* Başlıkta sektör terimi (ilk geçiş kuralı); arama İngilizceyi de bulur */
(function (W) {
  const T = { baglam: 'Filtre bağlamı (filter context) ve satır bağlamı (row context)', iteratorler: 'Yineleyiciler (iterators): SUMX, AVERAGEX ve RELATED', 'baglam-gecisi': 'Bağlam geçişi (context transition)', pencere: 'Pencere fonksiyonları (window functions) ve görsel hesaplamalar (visual calculations)', 'tarih-tablosu': 'Tarih tablosu (date table)', 'yari-toplanabilir': 'Yarı toplanabilir ölçüler (semi-additive): stok, bakiye, kapanış', sayfalandirilmis: 'Sayfalandırılmış raporlar (paginated reports): ne zaman, nasıl?', 'hizli-olcu': 'Hızlı ölçüler (quick measures) ve Copilot ile DAX' };
  (W.PBI_LESSONS || []).forEach(l => { if (T[l.id]) l.title = T[l.id]; });
})(window);
/* Yalnız çoktan seçmeli derslerde elle deneme yönlendirmesi */
(function (W) {
  const add = (id, html) => { const l = (W.PBI_LESSONS || []).find(x => x.id === id); if (l) l.body += html; };
  add('veri-alma', '<div class="tip"><b>Elle dene</b><button class="lnk" data-go="pq">Power Query Lab</button> sayfasında bir kaynak seç; türü düzelt, boş satırları kaldır, bir sütunu böl. Her adımın M koduna dönüştüğünü gör.</div>');
  const go = (id, t) => '<button class="lnk" data-lesson="' + id + '">' + t + '</button>';
  add('hizmet-kullanici', '<div class="note"><b>Yazar tarafı</b>Yayımlamak için ' + go('calisma-alani', 'Çalışma alanı kurmak') + ', yorum için ' + go('yorum-isbirligi', 'Yorum ve iş birliği') + ', pano için ' + go('panolar', 'Panolar') + ' derslerine bak.</div>');
  add('veri-alma', '<div class="note"><b>İki kaynağı birleştirmek</b>Ekleme, birleştirme ve gizlilik kararları ' + go('coklu-kaynak', 'Birden çok veri kaynağıyla çalışmak') + ' dersinde; Power Query Lab’de alıştırması var.</div>');
  add('veri-baglantilari', '<div class="note"><b>Devamı</b>Ağ geçidinin kurulumu ve teşhisi ' + go('gateway', 'On-premises data gateway') + ', yenilemenin türleri ve sınırları ' + go('veri-yenileme', 'Veri yenileme') + ' dersinde.</div>');
  add('yayinlama', '<div class="note"><b>Bu ders toplu bakıştır</b>Adım adım anlatım: ' + go('calisma-alani', 'Çalışma alanı') + ', ' + go('paylasim', 'Paylaşım') + ', ' + go('power-bi-apps', 'Uygulamalar') + ', ' + go('veri-yenileme', 'Veri yenileme') + ', ' + go('gateway', 'Ağ geçidi') + '.</div>');
  add('yonetisim', '<div class="note"><b>İlgili</b>Paylaşım kararları ' + go('paylasim', 'Paylaşım ve erişim') + ', izleme araçları ' + go('kullanim-izleme', 'Kullanım ve izleme') + ' dersinde.</div>');
  add('bi-yonetimi', '<div class="note"><b>İlgili</b>Araçların ayrıntısı ' + go('kullanim-izleme', 'Kullanım ve izleme') + ' dersinde.</div>');
  add('yasam-dongusu', '<div class="note"><b>Önce</b>Tek başına PBIP ve yerel Git akışı ' + go('yerel-gelistirme', 'Yerel geliştirme') + ' dersinde.</div>');
  add('fabric-giris', '<div class="note"><b>Derinleş</b>' + go('fabric-onelake', 'OneLake') + ', ' + go('fabric-lakehouse', 'Lakehouse') + ', ' + go('fabric-data-factory', 'Data Factory') + ', ' + go('fabric-pipeline', 'İşlem hatları') + ', ' + go('fabric-anlam-modeli', 'Fabric’te anlam modeli') + ', ' + go('fabric-copilot', 'Fabric’te Copilot') + ', ' + go('fabric-apps', 'Fabric Apps') + '.</div>');
  add('fabric-hazirlama', '<div class="note"><b>İşlem hattının içi</b>Bağımlılık, parametre, filigran ve teşhis ' + go('fabric-pipeline', 'İşlem hatları') + ' dersinde.</div>');
  add('kurumsal-model', '<div class="note"><b>Direct Lake’i işletmek</b>Çerçeveleme, sınırlar ve izinler ' + go('fabric-anlam-modeli', 'Fabric’te anlam modeli') + ' dersinde.</div>');
  add('copilot', '<div class="note"><b>Dışarıdan ajanlar</b>VS Code ya da Claude gibi bir ajanın modelini okuyup değiştirmesi (MCP) ' + go('power-bi-mcp', 'Power BI ve MCP') + ' dersinde.</div>');
  add('yz-dax-denetim', '<div class="note"><b>Ajan modelinde çalışınca</b>Yetki, salt okuma ve yedek kuralları ' + go('power-bi-mcp', 'Power BI ve MCP') + ' dersinde.</div>');
  add('power-platform', '<div class="note"><b>Ayrı bir uygulama gerekirse</b>Çok ekranlı, kalıcı kayıt tutan iç araçlar için ' + go('fabric-apps', 'Fabric Apps') + ' dersine bak: ne zaman rapora gömülü form, ne zaman ayrı uygulama.</div>');
  add('copilot', '<div class="note"><b>Fabric’in geri kalanı</b>Data Factory, not defteri ve ambarda Copilot ' + go('fabric-copilot', 'Fabric ve Power BI’da Copilot') + ' dersinde.</div>');
  /* Power BI Mobile: tüketici tarafı (Learn, Kasım 2026) */
  (function () { const l = (W.PBI_LESSONS || []).find(x => x.id === 'mobil-erisilebilirlik'); if (!l) return;
    l.body += '<section class="deep"><span class="eyebrow">Uzmanlaş</span><h2>Power BI Mobile: kullanıcının cebinde</h2><p>Mobil düzen yazarın işi; okuyucu ise Power BI Mobile uygulamasını kullanır. iOS (iPhone, iPad, Apple Watch) ve Android için vardır. <b>Windows uygulaması 31 Aralık 2023’te emekli oldu</b>; Windows’ta app.powerbi.com kullanılır, Desktop bundan etkilenmez. Uygulamada rapor ve pano <b>görüntülenir ve kullanılır, yazılmaz</b>: rapor Desktop’ta, pano Service’te oluşturulur.</p>'
      + '<div class="tbl-wrap"><table><tr><th>Yetenek</th><th>Not</th></tr><tr><td>Telefonda mobil düzen</td><td>Mobil düzen yoksa rapor sığdırılır, okunması zorlaşır</td></tr><tr><td>Uyarı, bildirim</td><td>Pano uyarıları Service, mobil ve Teams arasında eşitlenir</td></tr><tr><td>QR kod</td><td>Android telefonda rapor ya da panoyu doğrudan açar; toplantı odası için pratik</td></tr><tr><td>Konuma göre süzme</td><td>Android telefonda coğrafi veri ile</td></tr><tr><td>Rapor kutucukları</td><td>Canlı sayfa kutucukları mobilde etkileşimli değildir</td></tr><tr><td>Uygulama kitle sekmeleri</td><td>Kuruluş uygulamasında mobilde desteklenmez</td></tr><tr><td>Copilot</td><td>Rapor içi Copilot; rapor Copilot şartlarını karşılamalı. Sohbet rapor kapanınca silinir. Mobildeki bağımsız Copilot Ocak 2027’de kalkıyor</td></tr><tr><td>Kurumsal yönetim</td><td>Microsoft Intune ile PIN, şifreleme ve veri kuralları</td></tr></table></div>'
      + '<p>Test: raporu yalnız bilgisayarda değil, telefonda kullanıcı hesabıyla aç. Dilimleyiciler ulaşılabilir mi, ana sayı ilk ekranda mı? Kayıp telefonda uyarıları Service’ten kapat. Kullanım ölçümlerinde mobil payı yüksekse mobil düzeni öne al (' + go('kullanim-izleme', 'Kullanım ve izleme') + ').</p><div class="tip"><b>Kendi telefonunda dene</b>Uygulama ücretsiz indirilir; ama iş ya da okul hesabı ve içerik için lisans koşulu gerekir. Hesabın yoksa bu bölümü okumak yeterli.</div></section>';
    l.ex = (l.ex || []).concat([
      { t: 'mc', q: 'Saha ekibinin Windows tabletlerinde Power BI Windows uygulaması kurulmak isteniyor. Doğru cevap?', o: ['Mağazadan kurulur', 'Emekli oldu, tarayıcıdan aç', 'Desktop kurulur, aynı uygulamadır', 'Yalnız kapasitede kurulur'], a: 1, why: 'Learn: Windows uygulaması 31 Aralık 2023’te emekli oldu, mağazadan kaldırıldı. Windows’ta Service tarayıcıdan kullanılır. Desktop yazma aracıdır.' },
      { t: 'mc', q: 'Müdür telefonda rapordan pano oluşturmak istiyor. Olur mu?', o: ['Olur, web’de ve masaüstünde aynı yolla', 'Olur, ama yalnız iPad’de', 'Olmaz, oluşturma Service’te', 'Olmaz, pano mobilde görünmez'], a: 2, why: 'Mobil uygulama görüntüleme ve kullanım içindir. Pano Service’te oluşturulur; mobilde görülür ve paylaşılır.' },
      { t: 'mc', q: 'Rapor telefonda küçük ve okunmuyor. Mobil düzen yapılmamış. Kullanıcı şikâyet ediyor. Çözüm?', o: ['Sayfa boyutunu 4:3 yapmak', 'Sayfa için mobil düzen kurmak', 'Görünümü Genişliğe sığdır yapmak', 'Raporu telefonda yatay açtırmak'], a: 1, why: 'Mobil düzen sayfa başına ayrıca kurulur; web düzenini bozmaz. Sayfa oranını değiştirmek masaüstünü de değiştirir; yatay tutmak yazıları yeterince büyütmez.' }
    ]);
  })();
  add('tema-sayfa', '<div class="tip"><b>Elle dene</b><button class="lnk" data-go="visuals">Görseller ve biçim</button> sayfasında bir görselin Genel sekmesinden başlık, kenarlık ve arka planı değiştir; “Ne değişti?” kutusunu oku.</div>');
})(window);
/* Model sayfası açıklamaları: kopya kategori sütunu ve ölçek notu (veri değişmez) */
(function (W) {
  const D = W.PBI_MODEL && W.PBI_MODEL.colDesc; if (!D) return;
  D['Urunler[Kategori]'] = 'İlişki anahtarı: Kategoriler[Kategori] ile aynı değerler. Rapor ve alıştırmalarda eksen olarak Kategoriler[Kategori] kullanılır.';
  D['Calisanlar[Maas]'] = 'Aylık brüt maaş (kurgusal). Şirket ölçeği öğretim için sıkıştırıldı: Giderler tablosundaki Personel kalemiyle aynı ölçekte değildir.';
})(window);
