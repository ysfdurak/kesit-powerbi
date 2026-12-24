/* Kesit Power BI service worker: önce ağ, ağ yoksa son kaydedilen kopya.
   Kurulumda uygulama dosyaları önbelleğe alınır; yeni sürümde eski önbellekler silinir. Sürüm ghpack.sh ile yazılır. */
const CACHE = 'kesit-powerbi-__SURUM__';
const CORE = ['./', './tasima.js', './kesit.js', './kesit-ek.js?v=__EKV__', './config.js', './content-manifest.json', './vendor/fonts.css', './favicon.svg', './manifest.webmanifest', './en-tour.js'];
/* Ders gövdeleri: çevrimdışı da açılsın diye arka planda alınır. Biri inemezse kurulum durmaz; veri tasarrufu açıksa alınmaz (ders açılınca iner). */
const GOVDE = [__GOVDE__];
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
