// kesit.js açılış paketi; kesit-ek.js (mülakat, sık hatalar) açılıştan sonra yüklenir ve bu bütçeye girmez; ders metinleri de girmez (govde/).
const { readFileSync } = require('node:fs');
const { gzipSync } = require('node:zlib');
const assert = require('node:assert/strict');

const bundle = readFileSync(process.argv[2]);
const gzip = gzipSync(bundle, { level: 9 }).length;
assert.ok(bundle.length <= 3_100_000, 'JS paketi 3.100.000 baytı aşıyor: ' + bundle.length);
assert.ok(gzip <= 920_000, 'JS gzip paketi 920.000 baytı aşıyor: ' + gzip);
console.log(JSON.stringify({ javascriptBytes: bundle.length, gzipBytes: gzip }));
