/* Kesit Power BI: kısayollu genel arama (KPB-04). Ctrl+K / ⌘K her yerde, "/" yazı alanı dışında açar.
   Sayfaları, dersleri, DAX fonksiyonlarını ve sözlük terimlerini tek kutuda bulur. */
(function (W) {
'use strict';
const C = W.PBI_CORE; if (!C || !W.document) return;   // Node denetimleri dosyayı arayüzsüz de okur
const F = W.trFold, esc = C.esc, EN_COK = 24;
let liste = null, kutu = null;
const AGIRLIK = { Sayfa: 4, Ders: 3, DAX: 1, Terim: 0 };   // aynı sözcük hem derste hem sözlükte varsa ders önce
/* k: aranan metin (başlık), y: yan metin. Başlıkta geçen öne gelir. */
function kur() {
  if (liste) return liste;
  liste = C.navflat.map(([v, t]) => ({ tur: 'Sayfa', ad: t, alt: C.navsub[v] || '', yan: v, at: 'data-go="' + v + '"' }))
    .concat(C.LESSONS.map(l => ({ tur: 'Ders', ad: l.title, alt: String(l.sum || '').replace(/<[^>]+>/g, ''), yan: l.mod, at: 'data-lesson="' + esc(l.id) + '"' })))
    .concat((W.PBI_CATALOG || []).map(f => ({ tur: 'DAX', ad: f[0], alt: String(f[3]).replace(/<[^>]+>/g, ''), at: 'data-go="formulas" data-ara-q="' + esc(f[0]) + '"' })))
    .concat((W.PBI_GLOSSARY || []).map(g => ({ tur: 'Terim', ad: g[0], alt: String(g[1]).replace(/<[^>]+>/g, ''), at: 'data-go="dict" data-ara-q="' + esc(g[0]) + '"' })));
  liste.forEach(x => { x.k = F(x.ad); x.y = F(x.alt + ' ' + (x.yan || '')); });
  return liste;
}
function bul(q) {
  const s = F(q.trim()).split(/\s+/).filter(Boolean), tum = kur();
  if (!s.length) return tum.filter(x => x.tur === 'Sayfa');
  const puan = x => { let p = 0; for (const w of s) { const i = x.k.indexOf(w); if (i === 0) p += 6; else if (i > 0) p += /[\s(“"’'-]/.test(x.k[i - 1]) ? 5 : 3; else if (x.y.includes(w)) p += 1; else return 0; } return p + (x.k === s.join(' ') ? 2 : 0) + (p > 1 ? AGIRLIK[x.tur] : 0); };
  return tum.map((x, i) => ({ x, i, p: puan(x) })).filter(z => z.p).sort((a, b) => b.p - a.p || a.i - b.i).slice(0, EN_COK).map(z => z.x);
}
function ciz() {
  const q = kutu.querySelector('input').value, ls = bul(q);
  kutu.querySelector('.ara-liste').innerHTML = ls.map(x => '<button type="button" class="ara-satir" ' + x.at + '><span class="chip">' + x.tur + '</span><span><b>' + esc(x.ad) + '</b><small>' + esc(x.alt) + '</small></span></button>').join('')
    || '<p class="muted ara-bos">“' + esc(q.trim().slice(0, 60)) + '” için sonuç yok. Daha kısa bir sözcük dene; ders metninin içinde aramak için Dersler sayfasındaki kutuyu kullan.</p>';
  kutu.querySelector('.ara-say').textContent = q.trim() ? (ls.length ? ls.length + (ls.length === EN_COK ? ' sonuç (en yakınlar)' : ' sonuç') : 'Sonuç yok') : 'Sayfalar';
}
function ac() {
  if (!kutu) {
    kutu = document.createElement('dialog'); kutu.className = 'ara-kutu'; kutu.setAttribute('aria-label', 'Ara');
    kutu.innerHTML = '<div class="ara-ust"><input class="input" type="search" id="araQ" maxlength="80" autocomplete="off" spellcheck="false" placeholder="Sayfa, ders, DAX fonksiyonu ya da terim ara" aria-label="Sayfa, ders, DAX fonksiyonu ya da terim ara"><button type="button" class="btn sm ghost" data-ara-kapat>Kapat</button></div><small class="muted ara-say" role="status"></small><div class="ara-liste"></div>';
    document.body.appendChild(kutu);
    kutu.querySelector('input').addEventListener('input', ciz);
    kutu.addEventListener('click', ev => {
      if (ev.target === kutu || ev.target.closest('[data-ara-kapat]')) { kutu.close(); return; }
      const b = ev.target.closest('.ara-satir'); if (!b) return;
      kutu.close(); const q = b.dataset.araQ;   // gitme işini uygulamanın kendi tıklama dinleyicisi yapar (data-go, data-lesson)
      if (q) setTimeout(() => { const g = document.querySelector('#fQ, #dQ'); if (g) { g.value = q; g.dispatchEvent(new Event('input', { bubbles: true })); } }, 0);
    });
    kutu.addEventListener('keydown', ev => {
      const l = [...kutu.querySelectorAll('.ara-satir')], i = l.indexOf(document.activeElement);
      if (ev.key === 'ArrowDown' && l.length) { ev.preventDefault(); l[Math.min(l.length - 1, i + 1)].focus(); }
      else if (ev.key === 'ArrowUp' && i >= 0) { ev.preventDefault(); (i ? l[i - 1] : kutu.querySelector('input')).focus(); }
      else if (ev.key === 'Enter' && ev.target.matches('input') && l.length) { ev.preventDefault(); l[0].click(); }
    });
  }
  if (kutu.open) return;
  kutu.querySelector('input').value = ''; ciz(); kutu.showModal(); kutu.querySelector('input').focus();
}
document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('[data-ara]')) ac(); });
document.addEventListener('keydown', ev => {
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && ev.key.toLowerCase() === 'k') { ev.preventDefault(); ac(); return; }
  if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const t = ev.target; if (t && t.matches && (t.matches('input, textarea, select') || t.isContentEditable)) return;
  ev.preventDefault(); ac();
});
W.PBI_ARA = { ac, bul };
})(window);
