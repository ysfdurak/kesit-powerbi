/* Ders gövdelerini açılış paketinden ayırır (KPB-03, 24 Aralık 2026).
   node build/govde.cjs <küçültülmüş dosyalar> <paket klasörü> <dosya listesi…>
   - Ders dosyaları (c*.js, x_*.js, deep.js) pakete girmez. Yerlerine dersler-dizin.js gelir: başlık, özet, süre ve
     alıştırma türleri. Metin ve alıştırmalar govde/<seviye-konu>.js dosyalarında durur, ders açılınca iner (app.js › GOVDE).
   - Kaynak sürümü (app/index.html) değişmez: orada bütün dersler açılışta yüklüdür.
   Standart çıktıya çekirdek dosya listesini yazar. Ders dosyası dersler dışında bir şey tanımlarsa derleme durur. */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'), assert = require('assert/strict');
const [MIN, CIKTI, ...dosyalar] = process.argv.slice(2);
const dersMi = f => /^(c\d+|x_\w+|deep)\.js$/.test(f), arayuz = f => /^(ortak-gezinme|kesit-kayit|kesit-tekrar|app|pq|gv|gorevkagidi|practice|examui|arena|guides|career|sync|portfolio|bilinen-sinirlar|vdata|ara|pages)\.js$/.test(f);
const W = { console }; W.window = W; vm.createContext(W);
const calistir = f => vm.runInContext(fs.readFileSync(path.join(MIN, f), 'utf8'), W, { filename: f });
const IZIN = new Set(['PBI_LESSONS', 'PBI_ORDER', 'PBI_LEVEL_OF', 'PBI_EXT']);
const iz = () => Object.fromEntries(Object.keys(W).filter(k => /^PBI/.test(k) && !IZIN.has(k)).map(k => [k, (typeof W[k] === 'object' && k !== 'PBI_MODEL' && k !== 'PBI_DAX') ? JSON.stringify(W[k]) : typeof W[k]]));
const ilk = dosyalar.findIndex(dersMi), son = dosyalar.findLastIndex(dersMi);
assert.ok(ilk > 0 && dosyalar.slice(ilk, son + 1).every(dersMi), 'ders dosyaları derleme listesinde art arda olmalı');
dosyalar.slice(0, ilk).filter(f => f !== 'recovery.js').forEach(calistir);
const once = iz(); dosyalar.slice(ilk, son + 1).forEach(calistir);
assert.deepEqual(iz(), once, 'ders dosyası dersler dışında bir şeyi değiştiriyor: govde.cjs bunu taşımaz');
const turler = l => (l.ex || []).map(e => e.t + (e.thumbs ? '*' : '')).join(',');
const sade = l => { const o = { ...l }; delete o.body; delete o.ex; return o; };
const dizin = W.PBI_LESSONS.map(l => ({ ...sade(l), x: turler(l) }));
const ORDER = [...W.PBI_ORDER], DUZEY = { ...W.PBI_LEVEL_OF };
// Sonraki dosyalar (Power Query alıştırmaları, düzeltmeler, ek notlar) derslere ekleme yapar; gövde son hâliyle yazılır
dosyalar.slice(son + 1).filter(f => !arayuz(f)).forEach(calistir);
const sadeAd = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâ]/g, h => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a' })[h]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const duzey = l => (W.PBI_TIER || (x => x))(W.PBI_LEVEL_OF[l.id] || l.lv);
/* Süre tahmini gövdeden hesaplanır (app.js › sureDk ile aynı kural); gövde inmeden de doğru görünsün diye dizine yazılır */
const sure = l => { const ch = String(l.body || '').replace(/<[^>]+>/g, '').length, ex = l.ex || [], kolay = ex.filter(e => e.t === 'mc').length, kod = ex.length - kolay, r = Math.max(3, ch / 600); return [r + 2 * kod + .5 * kolay, r + 3 * kod + kolay]; };
const paket = {};
for (const l of W.PBI_LESSONS) {
  const g = duzey(l) + '-' + sadeAd(l.mod), d = dizin.find(x => x.id === l.id);
  d._g = g; d._sr = sure(l).map(x => Math.round(x * 1000) / 1000); (paket[g] = paket[g] || {})[l.id] = { body: l.body, ex: l.ex };
}
fs.mkdirSync(path.join(CIKTI, 'govde'), { recursive: true });
const surum = {};
for (const [g, o] of Object.entries(paket)) {
  const js = '/* Kesit Power BI ders gövdeleri (build/govde.cjs üretir) */\nPBI_GOVDE(' + JSON.stringify(g) + ',' + JSON.stringify(o).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + ');\n';
  fs.writeFileSync(path.join(CIKTI, 'govde', g + '.js'), js); surum[g] = crypto.createHash('sha1').update(js).digest('hex').slice(0, 8);
}
fs.writeFileSync(path.join(MIN, 'dersler-dizin.js'), '(function(W){W.PBI_LESSONS=' + JSON.stringify(dizin) + '.map(function(l){l.body="";l.ex=l.x?l.x.split(",").map(function(t){var e={t:t.replace("*",""),q:""};if(t.slice(-1)==="*")e.thumbs=1;return e}):[];delete l.x;return l});W.PBI_ORDER=' + JSON.stringify(ORDER) + ';W.PBI_LEVEL_OF=' + JSON.stringify(DUZEY) + ';W.PBI_GOVDE_SURUM=' + JSON.stringify(surum) + '})(window);\n');
process.stdout.write([...dosyalar.slice(0, ilk), 'dersler-dizin.js', ...dosyalar.slice(son + 1)].join(' '));
