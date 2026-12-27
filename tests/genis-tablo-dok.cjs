// genis_tablo_test.py için: modeli ve motorun sonuçlarını JSON olarak basar (beklenen değer burada HESAPLANMAZ).
global.window = global;
const path = require('node:path'), A = path.resolve(__dirname, '..', 'app');
for (const f of ['data', 'data2', 'dax', 'measures']) require(path.join(A, f + '.js'));
const X = PBI_DAX, ms = {}; PBI_MEASURES.forEach(m => ms[m.name] = { name: m.name, expr: m.expr });
const istek = JSON.parse(process.argv[2]);
const n = v => v instanceof Date ? v.toISOString() : v === undefined ? null : v;
const out = { tablolar: {}, tek: {}, grup: {} };
for (const t of ['Satislar', 'Urunler', 'Musteriler', 'Kategoriler', 'Hedefler', 'StokGorunum', 'SatinAlmalar', 'Talepler', 'Tarih']) out.tablolar[t] = PBI_MODEL.tables[t].rows;
for (const [ad, e] of Object.entries(istek.tek)) { try { out.tek[ad] = n(X.evalMeasure(ms, e, [])); } catch (er) { out.tek[ad] = 'HATA ' + er.message; } }
for (const [ad, g] of Object.entries(istek.grup)) {
  try { const r = X.query({ rows: [{ t: g.t, c: g.c }], measures: ms, values: [g.e], totals: true }); out.grup[ad] = { satirlar: r.rows.map(x => [n(x.keys[0]), n(x.vals[0])]), toplam: n(r.total[0]) }; }
  catch (er) { out.grup[ad] = 'HATA ' + er.message; }
}
process.stdout.write(JSON.stringify(out));
