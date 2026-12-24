/* Ders gövdeleri (govde/*.js) açılış dizinindeki derslerle eksiksiz eşleşiyor mu? Node 20+, bağımlılık yok.
   Dizinde olup gövdesi olmayan ders kullanıcıya "yüklenemedi" der; gövde sürümü eskiyse tarayıcı eski metni gösterir. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
function yukle(){
 const W={console};W.window=W;vm.createContext(W);
 const skip=f=>/^(ortak-gezinme|kesit-kayit|kesit-tekrar|app|pq|gv|gorevkagidi|practice|examui|arena|guides|career|sync|portfolio|bilinen-sinirlar|vdata|ara|pages)\.js$/.test(f);
 const b=fs.readFileSync(root+'/kesit.js','utf8').split(/\/\* ===== ([^\n]+) ===== \*\//);
 for(let i=1;i<b.length;i+=2)if(b[i]!=='recovery.js'&&!skip(b[i]))vm.runInContext(b[i+1],W,{filename:b[i]});
 return W;
}
const W=yukle(),dizin=Object.fromEntries(W.PBI_LESSONS.map(l=>[l.id,{g:l._g,t:l.ex.map(e=>e.t).join()}])),gelen=new Set(),dosyalar=fs.readdirSync(root+'/govde').map(f=>f.replace(/\.js$/,''));
assert.deepEqual(dosyalar.slice().sort(),Object.keys(W.PBI_GOVDE_SURUM).sort(),'govde/ klasörü ile dizindeki liste farklı');
W.PBI_GOVDE=(g,o)=>{for(const id in o){const l=W.PBI_LESSONS.find(x=>x.id===id);assert.ok(l,'dizinde olmayan ders: '+id);assert.equal(dizin[id].g,g,id+' yanlış dosyada');assert.ok(o[id].body.length>200,id+': metin yok');assert.equal(o[id].ex.map(e=>e.t).join(),dizin[id].t,id+': alıştırma sayısı ya da türü dizinden farklı');Object.assign(l,o[id]);gelen.add(id);}};
for(const g of dosyalar){const js=fs.readFileSync(root+'/govde/'+g+'.js','utf8');assert.equal(crypto.createHash('sha1').update(js).digest('hex').slice(0,8),W.PBI_GOVDE_SURUM[g],g+': sürüm eski');vm.runInContext(js,W,{filename:g});}
assert.deepEqual(Object.keys(dizin).filter(id=>!gelen.has(id)),[],'gövdesi olmayan ders');
const m=JSON.parse(fs.readFileSync(root+'/content-manifest.json','utf8'));
assert.equal(gelen.size,m.lessons);assert.equal(W.PBI_LESSONS.reduce((a,l)=>a+l.ex.length,0),m.lessonExercises);
const sw=fs.readFileSync(root+'/sw.js','utf8');for(const g of dosyalar)assert.ok(sw.includes('./govde/'+g+'.js?v='+W.PBI_GOVDE_SURUM[g]),'sw.js çevrimdışı listesinde yok: '+g);
// İngilizce tur elle yazılıyordu ve eski sayıda kalmıştı (158 / 1,438); derlemede içerikten yazılır
const en=fs.readFileSync(root+'/en-tour.js','utf8'),say=n=>n.toLocaleString('en-US');
assert.ok(en.includes(`${say(m.lessons)} lessons, ${say(m.lessonExercises)} in-lesson exercises`),'en-tour.js ders ya da alıştırma sayısı içerikten farklı');
for(const x of en.matchAll(/([\d,]+) practice tasks/g))assert.equal(x[1],say(m.practiceTasks),'en-tour.js pratik sayısı içerikten farklı');
console.log(JSON.stringify({ders:gelen.size,dosya:dosyalar.length}));
module.exports={W};
