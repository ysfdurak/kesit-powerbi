/* İngilizce turdaki sayıları içerikten yazar: node build/en-sayi.cjs <en-tour.js> <content-manifest.json>. Kalıp bulunamazsa derleme durur. */
const fs = require('fs'), [f, mf] = process.argv.slice(2), m = JSON.parse(fs.readFileSync(mf, 'utf8')), n = x => x.toLocaleString('en-US');
let s = fs.readFileSync(f, 'utf8');
const yaz = (re, y) => { if (!s.match(re)) throw new Error('en-tour.js: sayı kalıbı yok: ' + re); s = s.replace(re, y); };
yaz(/[\d,]+ lessons, [\d,]+ in-lesson exercises/g, n(m.lessons) + ' lessons, ' + n(m.lessonExercises) + ' in-lesson exercises');
yaz(/[\d,]+ practice tasks/g, n(m.practiceTasks) + ' practice tasks');
fs.writeFileSync(f, s);
