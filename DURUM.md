# Durum

Bu tablo projenin şu anki gerçek durumudur; ayrıntı `NASIL.md` ve `docs/` altındadır.
Bu dosya `kaynak` dalında tutulur (`main` derlenmiş sitedir). `tools/durum-kontrol.mjs` CI'da tutarlılığını denetler (şablon: ysfdurak.com/sablonlar/durum).

| Alan | Değer |
|---|---|
| **Sürüm** | sürüm numarası yok, yayın tarihi `release-manifest.json` içinde |
| **Son doğrulama** | 2026-12-23 · altıncı tur: 300 kadar soruda ikişerli karşıt şıklar; konuyu bilmeyen çözücü %37 → %31 (şans %25), sınır %36 · önceki: 2026-12-23 · dördüncü tur: hep yanlış çıkan kalıplar (“çift yönlü yap”, “.pbix”, “yeniden yayımla”) seyreltildi, 200 kadar soruda şıklar yeniden yazıldı; konuyu bilmeyen çözücü %43 → %37, yalnız biçimden %34 → %32 (şans %25), sınır %42 · önceki: 2026-12-23 · üçüncü tur: 91 şıkta kesinlik sözcükleri temizlendi, konuyu bilmeyen çözücü %44 → %43; ölçüm artık birkaç karışımın ortalaması · önceki: 2026-12-22 · ikinci tur: 124 satırda soru şıkkı yeniden yazıldı (doğru şıktaki “ya da”, yanlışlardaki “tamamen, hemen, hiçbir”); konuyu bilmeyen çözücü %46 → %44, yalnız biçimden %36 → %32 (şans %25) · önceki: şıklar bilmeden çözülemesin: 187 soruda çeldirici ve biçim düzeltmesi; konuyu bilmeyen çözücü %52 → %46 (şans %25), `tests/soru-denetimi.cjs` CI’da · önceki: 2026-12-21 · güncellik radarı: fabric-giris (Fabric IQ GA, ontoloji önizleme), kql-gercek-zaman (iş olayları, Eventstream ve Activator GA), fabric-apps (durum kutusu: Learn arşivi Preview, Ignite özetleri GA; kontrol tarihi 21 Aralık 2026): lessonval, termval, longest, snip, exval, hiddenval, yolval SORUN 0 · önceki: 2026-12-19 · yeni ders fabric-apps (Fabric Apps ve Rayfin, Learn Aralık 2026): lessonval, yolval, longest, termval, snip, exval, cross, hiddenval, argval SORUN 0; paket 1280 ve 390 px’te açıldı, sorgu alıştırması tarayıcıda çözüldü · önceki: 2026-12-15 · yeni adrese geçiş: yönlendirme, ilerleme aktarımı ve çevrimdışı açılış Chrome'da denendi · önceki: 2026-12-08 · Pages paketinde CSP satır içi betikleri 'unsafe-inline' yerine SHA-256 özetiyle izinli (app/build/ghhead.py üretir, satır içi işleyici varsa paket durur); paket 10 ekranda konsol hatasız · önceki: 2026-12-04 · yeni ders power-bi-mcp: lessonval ve yolval SORUN 0, kurtarma, newdata, vaka ve özet kontrolleri geçti |
| **Test** | `progress-quality.yml` (ilerleme ve içerik doğrulayıcıları) |
| **Demo** | https://kesit.ysfdurak.com/powerbi/ |
| **Yayın** | `kaynak` dalı düzenlenir; derlenen site `main` dalına alınır, Cloudflare Workers yayınlar. GitHub Pages açık kalır: eski adresten yönlendirme ve ilerleme aktarımı (`tasima.js`) oradan çalışır |
| **Bilinen sınır** | DAX tarayıcıdaki benzetim motorunda çalışır, Power BI Desktop değildir; farklı Desktop sürümlerinin paketleriyle denenmedi. |
| **Sonraki adım** | Belirli bir iş yok; haftalık güncellik taramasında gözden geçirilir. |

Commit bilgisi bilerek bu tabloda yok: belge kendi commit'ini yazamaz; doğrulanan commit, CI çalıştırmasının özetinde görünür.
