/* Kesit Power BI service worker: önce ağ, ağ yoksa son kaydedilen kopya.
   Kurulumda uygulama dosyaları önbelleğe alınır; yeni sürümde eski önbellekler silinir. Sürüm ghpack.sh ile yazılır. */
const CACHE = 'kesit-powerbi-c865b04f96';
const CORE = ['./', './tasima.js', './kesit.js', './kesit-ek.js?v=9928f58051', './config.js', './content-manifest.json', './vendor/fonts.css', './favicon.svg', './manifest.webmanifest', './en-tour.js'];
/* Ders gövdeleri: çevrimdışı da açılsın diye arka planda alınır. Biri inemezse kurulum durmaz; veri tasarrufu açıksa alınmaz (ders açılınca iner). */
const GOVDE = ['./govde/temel-baslangic.js?v=34cd3fea', './govde/temel-veri-hazirlama.js?v=8986c133', './govde/temel-veri-modelleme.js?v=05c297dc', './govde/temel-dax-temelleri.js?v=c4bba154', './govde/temel-gorsellestirme.js?v=74e4408c', './govde/orta-dax-baglamlari.js?v=95b7adf6', './govde/orta-zaman-zekasi.js?v=0870c458', './govde/orta-dax-kaliplari.js?v=5ce83e1b', './govde/orta-veri-hazirlama.js?v=d1cb7939', './govde/orta-gorsellestirme.js?v=0e74ad6a', './govde/orta-veri-modelleme.js?v=cc657249', './govde/ileri-ileri-dax.js?v=b8b7c2f7', './govde/ileri-zaman-zekasi.js?v=b0ced021', './govde/ileri-ileri-modelleme.js?v=0771c9d4', './govde/ileri-yonetim-ve-guvenlik.js?v=4bfb2260', './govde/ileri-veri-hazirlama.js?v=cebd222d', './govde/ileri-sinav-hazirligi.js?v=9089c7cc', './govde/orta-analiz.js?v=035b60f6', './govde/orta-dax-temelleri.js?v=887493af', './govde/ileri-musteri-analitigi.js?v=202fdbaf', './govde/ileri-uzman-dax.js?v=42a82fb6', './govde/ileri-analiz.js?v=0bb87625', './govde/ileri-bitirme.js?v=d3bc2a67', './govde/ileri-kariyer.js?v=00591a9c', './govde/ileri-fabric.js?v=68eade24', './govde/ileri-vaka-calismalari.js?v=81a19758', './govde/orta-vaka-calismalari.js?v=32edea83', './govde/orta-kariyer.js?v=933bd391', './govde/orta-yonetim-ve-guvenlik.js?v=3968f76f', './govde/orta-ileri-dax.js?v=df9954ca'];
const tasarruf = () => !!(self.navigator && self.navigator.connection && self.navigator.connection.saveData);
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).then(() => tasarruf() ? null : Promise.all(GOVDE.map(u => c.add(u).catch(() => {}))))).catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kesit-powerbi-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); }
    return res;
  }).catch(() => caches.match(req).then(r => r || caches.match('./'))));
});
