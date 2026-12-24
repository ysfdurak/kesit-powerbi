/* Paket = kaynak mı? Açılış dizini ve govde/ dosyaları birleşince derslerin, yolların ve sıranın kaynaktakiyle aynı olduğunu
   karşılaştırır. ghpack.sh her derlemede çağırır; fark varsa paket çıkmaz. */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert/strict');
const paket = path.resolve(process.argv[2]), app = path.resolve(__dirname, '..');
const arayuz = f => /^(config|recovery|ortak-gezinme|kesit-kayit|kesit-tekrar|app|pq|gv|gorevkagidi|practice|examui|arena|guides|career|sync|portfolio|bilinen-sinirlar|vdata|ara|pages)\.js$/.test(f);
const K = { console }; K.window = K; vm.createContext(K);
for (const m of fs.readFileSync(app + '/index.html', 'utf8').matchAll(/src="([^"]+\.js)"/g)) if (!arayuz(m[1])) vm.runInContext(fs.readFileSync(app + '/' + m[1], 'utf8'), K, { filename: m[1] });
const P = { console }; P.window = P; vm.createContext(P);
const b = fs.readFileSync(paket + '/kesit.js', 'utf8').split(/\/\* ===== ([^\n]+) ===== \*\//);
for (let i = 1; i < b.length; i += 2) if (!arayuz(b[i])) vm.runInContext(b[i + 1], P, { filename: b[i] });
P.PBI_GOVDE = (g, o) => Object.keys(o).forEach(id => { const l = P.PBI_LESSONS.find(x => x.id === id); Object.assign(l, o[id]); delete l._g; });
for (const f of fs.readdirSync(paket + '/govde')) vm.runInContext(fs.readFileSync(paket + '/govde/' + f, 'utf8'), P, { filename: f });
const d = o => JSON.parse(JSON.stringify(o)), ders = W => W.PBI_LESSONS.map(l => { const o = d(l); delete o._sr; delete o._g; return o; });
const A = ders(K), B = ders(P);
assert.equal(B.length, A.length);
A.forEach((l, i) => assert.deepEqual(B[i], l, l.id + ': paketteki ders kaynaktakinden farklı'));
for (const k of ['PBI_ORDER', 'PBI_LEVEL_OF', 'PBI_PATHS', 'PBI_ROLES', 'PBI_OPTIONAL', 'PBI_PLACEMENT']) assert.deepEqual(d(P[k]), d(K[k]), k + ' farklı');
console.log(JSON.stringify({ ayniDers: A.length }));
