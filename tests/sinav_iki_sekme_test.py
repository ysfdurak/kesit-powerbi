"""Yarım sınav iki sekmede (1 Ocak 2027): iki sekme de 3 saniyede bir kendi hâlini yazıyordu; birinde işaretlenen cevaplar siliniyordu.
Çalıştırma: python3 tests/sinav_iki_sekme_test.py [klasör] (varsayılan: kaynak dalında app/, main'de depo kökü). Playwright Chromium ister."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright

DEPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KOK = sys.argv[1] if len(sys.argv) > 1 else (DEPO + '/app' if os.path.isfile(DEPO + '/app/index.html') else DEPO)
DURUM = """() => { const k = localStorage.getItem('pbipatika.exam'), o = k && JSON.parse(k); return !o ? null : [o.id, o.cur, o.ans.filter(a => Array.isArray(a) ? a.some(x => x !== null) : a && typeof a === 'object' ? a.pick !== null : a !== null).length]; }"""


class Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Sessiz, directory=KOK))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    adres = f'http://127.0.0.1:{srv.server_address[1]}/#sinavlar'
    hata, sorun = [], []

    def bekle(ad, bulunan, beklenen):
        print(('  tamam  ' if bulunan == beklenen else '  HATA   ') + ad + ('' if bulunan == beklenen else f': {bulunan!r}, beklenen {beklenen!r}'))
        if bulunan != beklenen: sorun.append(ad)

    with sync_playwright() as p:
        t = p.chromium.launch(args=['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'])
        ctx = t.new_context(service_workers='block'); ctx.set_default_timeout(60000)

        def sekme():
            s = ctx.new_page(); s.on('pageerror', lambda e: hata.append(str(e))); s.on('dialog', lambda d: d.accept())
            s.goto(adres); s.wait_for_function("window.PBI_EXAMUI && document.querySelector('#main [data-exstart], #main .exgrid')", timeout=120000); return s

        def baslat(s):   # tek seçmeli sorulardan oluşan ilk sınav
            s.evaluate("() => { const e = PBI_EXAMUI.EXAMS.find(e => e.kind !== 'code' && !e.adhoc && e.min && e.qs.length > 9 && e.qs.every(q => q.type === 'mc')); PBI_EXAMUI.start(e.id); }")
            s.wait_for_selector('.exgrid')

        def cevapla(s, i):
            s.click(f'.exgrid [data-exq="{i}"]'); s.click('[data-exa="1"]')

        a = sekme(); baslat(a); ad = a.evaluate('PBI_EXAMUI.cur().id')
        a.wait_for_function("localStorage.getItem('pbipatika.exam')")   # eski kod 3 saniyede bir yazıyordu
        b = sekme(); b.wait_for_selector('.exgrid')
        for i in range(4): cevapla(a, i)
        b.wait_for_timeout(4000)
        bekle('A sekmesinde verilen dört cevap durur', a.evaluate(DURUM), [ad, 3, 4])
        bekle('B sekmesi A’nın cevaplarını gösterir', b.locator('.exgrid .ans').count(), 4)
        cevapla(b, 5); a.wait_for_timeout(300); cevapla(a, 6); b.wait_for_timeout(4000)
        bekle('iki sekmede sırayla verilen cevapların hepsi durur', b.evaluate(DURUM), [ad, 6, 6])
        a.close(run_before_unload=False); b.wait_for_timeout(3500)
        c = sekme(); bekle('A kapanınca yeni sekme altı cevapla açılır', c.locator('.exgrid .ans').count(), 6)
        # Bitirme: öbür sekme sınavı geri getirmez, sonuç bir kez yazılır
        c.click('[data-exfin="ask"]'); c.click('[data-exfin="yes"]'); b.wait_for_timeout(4000)
        bekle('bitirilen sınav öbür sekmeden geri gelmez', [c.evaluate(DURUM), b.evaluate('PBI_EXAMUI.cur()'), b.locator('.exgrid').count()], [None, None, 0])
        bekle('sonuç bir deneme olarak yazılır', c.evaluate("id => JSON.parse(localStorage.getItem('pbipatika.v1')).exams[id].n", ad), 1)
        # B yeni sınava başlar; sonuç ekranındaki C onu silmez
        baslat(b); cevapla(b, 0); c.click('[data-exback]'); c.wait_for_timeout(3500)
        bekle('sonuç ekranından dönen sekme yeni sınavı silmez', b.evaluate(DURUM), [ad, 0, 1])
        baslat(c); bekle('süren sınavın üstüne yenisi yazılmaz', [c.locator('.exgrid .ans').count(), c.evaluate(DURUM)], [1, [ad, 0, 1]])
        # Depo doluyken yazılamayan cevap, öbür sekme yazınca ekrandan gitmez; yer açılınca kayda geçer
        b.close(run_before_unload=False); c.close(run_before_unload=False); ctx = t.new_context(service_workers='block'); ctx.set_default_timeout(60000)
        DOLU = "() => { window.asil = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'pbipatika.exam') throw new Error('QuotaExceededError'); return asil.call(this, k, v); }; }"
        a = sekme(); baslat(a); cevapla(a, 0); a.wait_for_timeout(300); b = sekme(); b.wait_for_selector('.exgrid')
        a.evaluate(DOLU); cevapla(a, 1); cevapla(a, 2); a.wait_for_timeout(300)
        cevapla(b, 5); a.wait_for_timeout(1500)
        bekle('depo doluyken verilen cevap ekranda kalır, öbür sekmeninki eklenir', a.locator('.exgrid .ans').count(), 4)
        a.evaluate("() => { Storage.prototype.setItem = asil; }"); a.wait_for_timeout(4000)
        bekle('yer açılınca hepsi kayda ve öbür sekmeye geçer', [b.evaluate(DURUM)[2], b.locator('.exgrid .ans').count()], [4, 4])
        a.evaluate(DOLU); cevapla(a, 3); a.wait_for_timeout(300); b.click('[data-exfin="ask"]'); b.click('[data-exfin="yes"]'); a.wait_for_timeout(1500)
        bekle('sınav öbür sekmede bitince kaydedilemeyen cevap söylenir', 'kaydedilemedi' in a.evaluate("document.getElementById('live').textContent"), True)
        t.close()
    srv.shutdown()
    if hata: sorun.append('sayfa hatası: ' + hata[0][:200])
    print('SINAV, İKİ SEKME: ' + ('KIRMIZI\n- ' + '\n- '.join(sorun) if sorun else 'TEMİZ')); sys.exit(1 if sorun else 0)


if __name__ == '__main__':
    main()
