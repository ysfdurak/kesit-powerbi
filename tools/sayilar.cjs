// Projenin dışarıda yazılan sayıları (ysfdurak.com ve Kesit ana sayfası) buradan okunur: sayilar.json. Sayılar içerikten çıkar, elle yazılmaz.
//   node tools/sayilar.cjs            sayilar.json'ı yazar
//   node tools/sayilar.cjs --kontrol  dosya ya da belgedeki sayı içerikten gerideyse durur (CI)
// Anlatım: https://github.com/ysfdurak/ysfdurak.com/blob/main/docs/SAYILAR.md
const fs = require('node:fs'), path = require('node:path');
const kok = path.join(__dirname, '..'), oku = (f) => fs.readFileSync(path.join(kok, f), 'utf8');
const tr = (n) => n.toLocaleString('tr-TR');

// content-manifest.json elle yazılabilir; burada kesit.js içindeki ders dizini sayılır (yükleme ve gövde denetimi tests/govde.cjs'te)
function say() {
  const log = console.log, arg = process.argv; console.log = () => {}; process.argv = arg.slice(0, 2); // govde.cjs 2. değeri klasör sayar
  const { W } = require('../tests/govde.cjs'); console.log = log; process.argv = arg;
  return { ders: W.PBI_LESSONS.length, alistirma: W.PBI_LESSONS.reduce((n, l) => n + l.ex.length, 0), pratik: W.PBI_PRACTICE.length, rapor: W.PBI_DASHES.length };
}

// Belgede yazan hâli: sayı değişince belge de değişsin
const belge = (s) => ({ 'README.md': [`${tr(s.ders)} ders, ${tr(s.alistirma)} ders içi alıştırma, ${tr(s.pratik)} pratik görevi`] });

(async () => {
  const s = await say(), metin = JSON.stringify(s, null, 2) + '\n';
  for (const [k, n] of Object.entries(s)) if (!Number.isInteger(n) || n < 1) throw new Error(`${k}: sayılamadı (${n})`);
  if (!process.argv.includes('--kontrol')) { fs.writeFileSync(path.join(kok, 'sayilar.json'), metin); console.log(metin.trim()); return; }
  const hata = [];
  if (oku('sayilar.json') !== metin) hata.push('sayilar.json içerikten geride: node tools/sayilar.cjs');
  for (const [f, l] of Object.entries(belge(s))) for (const x of l) if (!oku(f).includes(x)) hata.push(`${f}: "${x}" yazmıyor (içerikten sayılan)`);
  if (hata.length) { console.error(hata.join('\n')); process.exit(1); }
  console.log('Sayılar içerikle aynı: ' + JSON.stringify(s));
})();
