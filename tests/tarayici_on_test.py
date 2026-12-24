"""Tarayıcı ön test denetimleri (ön test 18 Aralık 2026). Çalıştırma: python3 tests/tarayici_on_test.py [klasör]
(varsayılan: kaynak dalında app/, main'de depo kökü). Playwright Chromium ister.
1) İki sekme: bir sekmenin kaydı öbüründe çözülen alıştırmayı silmemeli (eskiden son yazan kazanıyordu).
2) Sıfırla: yazılan ölçü sorulmadan siliniyordu; artık "Geri al" ile geri gelir.
3) Gizli test: toplam satırı gösterilmeyen alıştırmada gizli test toplamı da karşılaştırıyordu; RANKX(ALLSELECTED(...)) gibi
   sonucu doğru çözüm "Gizli test başarısız" ve yanlış gerekçe ("ALL dilimleyiciyi de siler") alıyordu.
4) Tur 2 (19 Aralık 2026): bir alıştırmaya MB'larca metin yapıştırılınca, başka alıştırmaya geçilse de sonraki bütün kayıtlar
   düşüyordu (taslak bellekte kalıyordu). Artık o metin kayda yazılmaz, ilerleme yazılır.
5) Tur 2: "yeni veri" denetimi satırları tam eşitlikle karşılaştırıyordu; DATESBETWEEN'li doğru çözüm, ilişkiden gelen boş yıl
   satırı yüzünden "değerleri sabitleme" suçlamasıyla reddediliyordu. Artık ana denetim gibi beklenen satırlara bakılır."""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright

DEPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KOK = sys.argv[1] if len(sys.argv) > 1 else (DEPO + '/app' if os.path.isfile(DEPO + '/app/index.html') else DEPO)
ANAHTAR = 'pbipatika.v1'


class Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def kontrol(pg, kod):
    pg.fill('#daxEditor', kod); pg.locator('button[data-act="check"]').click(); pg.wait_for_timeout(2500)
    return pg.inner_text('#out')


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Sessiz, directory=KOK))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    adres = f'http://127.0.0.1:{srv.server_address[1]}/'
    hatalar, sorun = [], []
    with sync_playwright() as p:
        tarayici = p.chromium.launch()
        ctx = tarayici.new_context(service_workers='block')
        b = ctx.new_page(); b.on('pageerror', lambda e: hatalar.append(str(e)))
        b.goto(adres + '#ders-dax-sayma/5'); b.wait_for_selector('#daxEditor', timeout=120000)
        a = ctx.new_page(); a.on('pageerror', lambda e: hatalar.append(str(e)))
        a.goto(adres); a.wait_for_timeout(2000)
        a.evaluate("""(k) => { const o = JSON.parse(localStorage.getItem(k) || '{}'); o.ex = Object.assign({}, o.ex, {'vaka-satis:0': 1});
          o.xp = (o.xp || 0) + 10; localStorage.setItem(k, JSON.stringify(o)); }""", ANAHTAR)
        b.wait_for_timeout(500)
        cevap = kontrol(b, 'VAR n = CALCULATE(COUNTROWS(Satislar), Satislar[Durum] = "İade")\nRETURN IF(ISBLANK(n), 0, n)')
        b.wait_for_timeout(1000)
        son = json.loads(a.evaluate('(k) => localStorage.getItem(k)', ANAHTAR) or '{}')
        ex = son.get('ex') or {}
        if 'vaka-satis:0' not in ex:
            sorun.append("B sekmesinin kaydı A sekmesinde çözülen alıştırmayı sildi (ex['vaka-satis:0'] yok)")
        if 'dax-sayma:4' not in ex:
            sorun.append('B sekmesinin kendi çözümü kaydedilmedi: ' + cevap[:80])
        # Sıfırla geri alınabilir mi
        yazilan = 'SUM(Satislar[Tutar]) -- emek'
        b.fill('#daxEditor', yazilan); b.locator('button[data-act="reset-ed"]').click(); b.wait_for_timeout(300)
        geri = b.locator('button[data-act="reset-undo"]')
        if geri.count():
            geri.first.click(); b.wait_for_timeout(300)
        if b.input_value('#daxEditor') != yazilan:
            sorun.append(f"Sıfırla yazılan ölçüyü geri alınamaz biçimde sildi (sonra: {b.input_value('#daxEditor')!r})")
        # Gizli test: görselde olmayan satır karşılaştırılmamalı
        b.goto(adres + '#ders-pencere/3'); b.wait_for_selector('#daxEditor'); b.wait_for_timeout(1500)
        t = kontrol(b, 'RANK(DENSE, ALLSELECTED(Satislar[Kanal]), ORDERBY([Net Satış], DESC))')
        if not t.startswith('Doğru'):
            sorun.append(f'RANK çözümü reddedildi: {t[:120]!r}')
        # Görev RANK + ORDERBY istiyor: RANKX'in sonucu doğru, cevap "teknik farklı" olmalı; toplam satırı gösterilmeyen
        # alıştırmada gizli test toplamı karşılaştırıp "Gizli test başarısız" dememeli.
        t = kontrol(b, 'RANKX(ALLSELECTED(Satislar[Kanal]), [Net Satış], , DESC, DENSE)')
        if not t.startswith('Sonuç doğru, ama teknik farklı'):
            sorun.append(f'RANKX çözümü yanlış gerekçeyle reddedildi: {t[:120]!r}')
        t = kontrol(b, 'RANKX(ALL(Satislar[Kanal]), [Net Satış], , DESC, DENSE)')
        if t.startswith('Doğru'):
            sorun.append('ALL ile yazılan yanlış çözüm kabul edildi (gizli test zayıfladı)')
        # 4) Dev taslak
        d = ctx.new_page(); d.on('pageerror', lambda e: hatalar.append(str(e)))
        d.goto(adres + '#ders-ilk-olcu/1'); d.wait_for_selector('#daxEditor', timeout=120000)
        d.evaluate("() => { const t = document.querySelector('#daxEditor'); t.value = '// ' + 'x'.repeat(6 * 1024 * 1024); t.dispatchEvent(new Event('input', {bubbles: true})); }")
        d.wait_for_timeout(1500)
        d.goto(adres + '#ders-ilk-olcu/2'); d.wait_for_selector('#daxEditor', timeout=120000); d.wait_for_timeout(800)
        d.evaluate("() => { const t = document.querySelector('#daxEditor'); t.value = 'DEV_TASLAK_SONRASI'; t.dispatchEvent(new Event('input', {bubbles: true})); }")
        d.wait_for_timeout(1500)
        if 'DEV_TASLAK_SONRASI' not in (d.evaluate('(k) => localStorage.getItem(k)', ANAHTAR) or ''):
            sorun.append('dev taslaktan sonra ilerleme kaydedilemiyor (başka alıştırmadaki yazı kayda geçmedi)')
        # 5) Doğru DATESBETWEEN çözümü yeni veri denetiminden geçmeli
        d.goto(adres + '#ders-musteri-analitigi/5'); d.reload(); d.wait_for_selector('#daxEditor', timeout=120000); d.wait_for_timeout(800)
        sonuc5 = kontrol(d, 'VAR son = MAX(Tarih[Tarih])\nRETURN CALCULATE(DISTINCTCOUNT(Satislar[MusteriNo]), Satislar[Durum] <> "İptal", DATESBETWEEN(Tarih[Tarih], son - 89, son))')
        if 'Doğru' not in sonuc5:
            sorun.append('doğru DATESBETWEEN çözümü reddedildi: ' + sonuc5[:120].replace(chr(10), ' '))
        sonuc5b = kontrol(d, '89')
        if 'Doğru' in sonuc5b:
            sorun.append('sabit 89 kabul edildi')
        # Dolu depo (denetim, 23 Aralık 2026): kaydedilemeyen ilerleme sessiz kalmaz; dolgu 1 bayta kadar doldurur
        dol = """()=>{localStorage.removeItem('dolgu');let s='',n=1<<20;while(n>=1){try{localStorage.setItem('dolgu',s+'x'.repeat(n));s+='x'.repeat(n)}catch{n>>=1}}}"""
        z = tarayici.new_context(service_workers='block').new_page(); z.on('pageerror', lambda e: hatalar.append(str(e)))
        z.goto(adres); z.wait_for_timeout(1500); z.locator('button:has-text("İlerlemem")').first.click(); z.wait_for_selector('[data-act=prog-import]', state='attached', timeout=60000); z.evaluate(dol)
        idler = ['ilk-olcu', 'arayuz', 'kurulum', 'model-temel', 'm-dili', 'baglam', 'calculate', 'iteratorler']
        z.set_input_files('[data-act=prog-import]', {'name': 'y.json', 'mimeType': 'application/json', 'buffer': json.dumps({'app': 'kesit-powerbi', 'v': 3, 'data': {
            'done': {i: '2026-12-01' for i in idler}, 'ex': {f'{i}:{j}': 1 for i in idler for j in range(9)}, 'xp': 900}}).encode()})
        z.wait_for_timeout(1500); ileti = z.evaluate("(document.querySelector('#live')?.textContent || '') + ' ' + (document.querySelector('#ioMsg')?.textContent || '')")
        if 'birleştirildi' in ileti or 'kaydedilemedi' not in ileti:
            sorun.append('dolu depo: yedek "birleştirildi" deyip kaydetmiyor: ' + ileti[:80])
        # Kısayollu arama ve açıkta duran iki araç (KPB-04, denetim 24 Aralık 2026)
        n = tarayici.new_context(service_workers='block', viewport={'width': 1280, 'height': 860}).new_page(); n.on('pageerror', lambda e: hatalar.append(str(e)))
        n.goto(adres); n.wait_for_selector('#nav button', timeout=120000); n.wait_for_timeout(800)
        for ad in ('DAX Playground', 'Power Query Lab'):
            if not n.locator('#nav button', has_text=ad).count(): sorun.append(f'menü: "{ad}" grup kapalıyken görünmüyor')
        acik = lambda: n.evaluate("!!document.querySelector('.ara-kutu[open]')")
        for kisayol in ('Control+k', '/'):
            n.keyboard.press(kisayol); n.wait_for_timeout(200)
            if not acik(): sorun.append(f'arama {kisayol} ile açılmıyor')
            n.keyboard.press('Escape'); n.wait_for_timeout(100)
        n.keyboard.press('Control+k'); n.wait_for_timeout(200); n.keyboard.type('bağlam geçişi'); n.wait_for_timeout(200); n.keyboard.press('Enter'); n.wait_for_timeout(1200)
        if '#ders-baglam-gecisi' not in n.url: sorun.append('arama: "bağlam geçişi" dersi açmadı: ' + n.url)
        n.goto(adres + '#ders-ilk-olcu/1'); n.wait_for_selector('#daxEditor', timeout=60000); n.focus('#daxEditor'); n.keyboard.press('/'); n.wait_for_timeout(150)
        if acik() or '/' not in n.input_value('#daxEditor'): sorun.append('"/" formül yazarken aramayı açıyor')
        # Ders metinleri yayın paketinde sonradan iner (KPB-03); kaynak sürümünde hepsi açılışta yüklüdür
        paket = os.path.isdir(KOK + '/govde')
        if paket:
            g = tarayici.new_context(service_workers='block').new_page(); g.on('pageerror', lambda e: hatalar.append(str(e)))
            g.route('**/govde/**', lambda r: r.abort()); g.goto(adres + '#ders-rol-oynayan/2'); g.wait_for_timeout(2500)
            if 'yüklenemedi' not in g.inner_text('#main'): sorun.append('ders metni inmeyince söylenmiyor: ' + g.inner_text('#main')[:80])
            g.unroute('**/govde/**')
            if g.locator('[data-act="govde-yeniden"]').count(): g.click('[data-act="govde-yeniden"]')
            g.wait_for_timeout(2500)
            if not g.locator('#daxEditor').count(): sorun.append('"Yeniden dene" dersi açmadı')
            # Ders soruları karışan sınav: sorular boş metinle kurulmaz
            g.goto(adres + '#sinavlar'); g.wait_for_timeout(800); g.evaluate("document.querySelector('[data-exstart=\"sv-a\"]').click()"); g.wait_for_timeout(3000)
            boslar = g.evaluate("""() => { const b = [...document.querySelectorAll('.exgrid [data-exq]')]; let bos = 0; for (let i = 0; i < b.length; i++) { document.querySelector('.exgrid [data-exq="' + i + '"]').click();
              if (![...document.querySelectorAll('#main [data-exa]')].some(x => x.innerText.trim().length > 3)) bos++; } return [b.length, bos]; }""")
            if boslar[0] < 20 or boslar[1]: sorun.append(f'seviye sınavı: {boslar[0]} soru, seçeneği boş olan {boslar[1]}')
        # İpucu çözümü yazmaz (KPB-02): her tür alıştırmada, ekranda gösterilen ilk ipucuna bakılır
        n.evaluate("PBI_CORE.govdeYukle(PBI_CORE.govdesiz(PBI_CORE.LESSONS))")
        ipucu = n.evaluate("""() => { const d = document.createElement('div'), sade = s => { d.innerHTML = s; return d.textContent.replace(/[\\s`]/g, '').toUpperCase(); }, duz = s => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[\\s`]/g, '').toUpperCase(); let bakilan = 0; const kotu = [];
          const bak = (k, e) => { if (typeof e.sol !== 'string' || e.t === 'mc') return; bakilan++; const c = duz(e.sol); if (c.length > 11 && sade(PBI_CORE.hintsOf(e)[0] || '').includes(c)) kotu.push(k); };
          PBI_LESSONS.forEach(l => (l.ex || []).forEach((e, i) => bak(l.id + '#' + i, e))); PBI_PRACTICE.forEach(e => bak(e.id, e)); PBI_AR_CH.forEach(e => bak(e.id, e)); return [bakilan, kotu]; }""")
        if ipucu[0] < 700 or ipucu[1]: sorun.append(f'ipucu çözümün aynısı: {ipucu[0]} alıştırmada {ipucu[1][:5]}')
        # Örnek raporlarda eksen etiketi soldan kesilmez ("100,0 B ₺" yerine "00,0 B ₺" görünüyordu; 24 raporun 11'inde)
        kesik = []
        for rapor in n.evaluate("PBI_DASHES.map(d => d.id)"):
            n.evaluate("i => PBI_CORE.go('dash', i)", rapor); n.wait_for_timeout(120)
            k = n.evaluate("[...document.querySelectorAll('svg text.vax')].filter(t => { const b = t.getBBox(); return !t.hasAttribute('transform') && b.width && b.x < t.ownerSVGElement.viewBox.baseVal.x - .5; }).map(t => t.textContent)")
            if k: kesik.append(f'{rapor}: {k[0]}')
        if kesik: sorun.append(f'eksen etiketi kesik {len(kesik)} rapor: ' + ', '.join(kesik[:4]))
        tarayici.close()
    srv.shutdown()
    if hatalar:
        sorun.append('sayfa hatası: ' + hatalar[0][:200])
    if sorun:
        print('TARAYICI ÖN TEST: KIRMIZI\n- ' + '\n- '.join(sorun)); sys.exit(1)
    print('TARAYICI ÖN TEST: TEMİZ (iki sekme, Sıfırla geri al, gizli test, dev taslak, yeni veri denetimi)')


if __name__ == '__main__':
    main()
