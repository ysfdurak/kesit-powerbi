"""Ölçülerim ve ayarlar iki sekmede (ileri hoyrat bulguları, 1 Ocak 2027). Silinen ölçü geri geliyor, düzeltilen ölçü eskisiyle birlikte iki kez
listeleniyordu; taslak, tema ve hedef de dokunulmamış sekmenin kaydıyla eski hâline dönüyordu. Yaz saatine geçilen haftada en iyi seri küçük çıkıyordu.
Çalıştırma: python3 tests/olcu_iki_sekme_test.py [klasör] (varsayılan: kaynak dalında app/, main'de depo kökü). Playwright Chromium ister."""
import functools, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright

DEPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KOK = sys.argv[1] if len(sys.argv) > 1 else (DEPO + '/app' if os.path.isfile(DEPO + '/app/index.html') else DEPO)
K = 'pbipatika.v1'


class Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Sessiz, directory=KOK))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    U = f'http://127.0.0.1:{srv.server_address[1]}/'
    hata, sorun = [], []

    def bekle(ad, bulunan, beklenen):
        print(('  tamam  ' if bulunan == beklenen else '  HATA   ') + ad + ('' if bulunan == beklenen else f': {bulunan!r}, beklenen {beklenen!r}'), flush=True)
        if bulunan != beklenen: sorun.append(ad)

    with sync_playwright() as p:
        t = p.chromium.launch(args=['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'])

        def ortam(**k): c = t.new_context(service_workers='block', **k); c.set_default_timeout(90000); return c

        def ac(c, h):
            s = c.new_page(); s.on('pageerror', lambda e: hata.append(str(e))); s.on('dialog', lambda d: d.accept()); s.goto(U + h, wait_until='domcontentloaded'); s.wait_for_function('window.PBI_CORE && window.PBI_SYNC', timeout=120000); s.wait_for_timeout(600); return s
        oku = lambda s: json.loads(s.evaluate('k => localStorage.getItem(k)', K) or '{}')
        olculer = lambda s: [(m['name'], m['expr'].replace(' ', '')) for m in oku(s).get('mine', [])]
        ders = lambda s: (s.evaluate("() => { const b = document.createElement('button'); b.dataset.lesson = PBI_CORE.LESSONS[Math.floor(Math.random() * 20)].id; document.querySelector('#main').append(b); b.click(); }"), s.wait_for_timeout(700))

        def olcu(s, ad, ifade):
            s.fill('#daxEditor', f'{ad} = {ifade}'); s.click('[data-act=st-save]'); s.wait_for_timeout(500)
        c = ortam(); a = c.new_page(); a.goto(U + 'favicon.svg')   # karşılama ekranı geçilmiş kullanıcı
        a.evaluate("k => localStorage.setItem(k, JSON.stringify({ done: {}, ex: {}, xp: 0, days: {}, welcomed: true }))", K); a.close(); a = ac(c, '#studyo'); a.wait_for_selector('#daxEditor')
        olcu(a, 'Prim', 'SUM(Satislar[Tutar])'); olcu(a, 'Deneme Olcum', 'SUM(Satislar[Adet])'); b = ac(c, '#dersler')
        olcu(a, 'Prim', 'SUM(Satislar[Tutar]) * 0'); ders(b); bekle('düzeltilen ölçü tek ve yeni', olculer(a), [('Prim', 'SUM(Satislar[Tutar])*0'), ('Deneme Olcum', 'SUM(Satislar[Adet])')])
        a.locator('[data-side=measures]').click(); a.locator('[data-act=mine-del]').nth(1).click(); a.wait_for_timeout(500); ders(b); bekle('silinen ölçü geri gelmez', olculer(a), [('Prim', 'SUM(Satislar[Tutar])*0')])
        a.reload(); a.wait_for_selector('#daxEditor'); a.locator('[data-side=measures]').click(); bekle('yenilenen sekmede liste', a.locator('#sideList .mm').count(), 1)
        # Ters yön ve açık liste: öbür sekmenin sildiği ölçü bu sekmedeki listeden de gider (Sil düğmesi sıra numarasıyla çalışır)
        b2 = ac(c, '#studyo'); b2.wait_for_selector('#daxEditor'); olcu(b2, 'Yeni Olcu', 'COUNTROWS(Satislar)'); a.wait_for_timeout(300); bekle('açık listeye yeni ölçü gelir', a.locator('#sideList .mm').count(), 2)
        b2.locator('[data-side=measures]').click(); b2.locator('[data-act=mine-del]').first.click(); b2.wait_for_timeout(400); a.locator('[data-act=mine-del]').first.click(); a.wait_for_timeout(400); bekle('iki sekmede sırayla silince ikisi de gider', olculer(a), [])
        # Silinip yeniden eklenen ölçü kalır
        olcu(a, 'Prim', 'SUM(Satislar[Adet])'); ders(b); bekle('yeniden eklenen ölçü durur', olculer(a), [('Prim', 'SUM(Satislar[Adet])')])
        # Taslak, tema ve hedef
        a.evaluate("() => { PBI_CORE.P.drafts['x:0'] = 'ESKI'; PBI_CORE.save(); }"); a.wait_for_timeout(400); a.evaluate("() => { PBI_CORE.P.drafts['x:0'] = 'YENI'; PBI_CORE.P.theme = 'dark'; PBI_CORE.P.goal = { path: 'analist', hours: 5 }; PBI_CORE.save(); }"); a.wait_for_timeout(400)
        bekle('tema öbür sekmede de görünür', b.evaluate("document.documentElement.getAttribute('data-theme')"), 'dark'); ders(b); y = oku(a); bekle('taslak, tema ve hedef', (y['drafts'].get('x:0'), y['theme'], (y['goal'] or {}).get('path')), ('YENI', 'dark', 'analist'))
        # Sıfırlama benimsenir
        a.evaluate("() => { const x = document.createElement('button'); x.dataset.act = 'reset-yes'; document.querySelector('#main').append(x); x.click(); }"); a.wait_for_timeout(500); ders(b); y = oku(a); bekle('sıfırlamadan sonra ölçü ve taslak gelmez', (y['mine'], y['drafts']), ([], {}))
        c.close()
        # Damgasız eski kayıt; hatadan kalan çift ölçü: hesapta kullanılan (sondaki) formül kalır. Yedek: cihazdaki ölçü kalır, çift olmaz
        c = ortam(); a = c.new_page(); a.goto(U + 'favicon.svg')
        a.evaluate("k => localStorage.setItem(k, JSON.stringify({ done: {}, ex: {}, xp: 5, days: {}, drafts: { 'y:0': 'eski taslak' }, theme: 'dark', mine: [{ name: 'Prim', expr: 'A' }, { name: 'Baska', expr: 'C' }, { name: 'Prim', expr: 'B' }] }))", K); a.close(); a = ac(c, '#dersler')
        bekle('eski kayıt', a.evaluate("() => [PBI_CORE.P.mine.map(m => m.name + m.expr).sort(), PBI_CORE.P.drafts['y:0'], document.documentElement.getAttribute('data-theme')]"), [['BaskaC', 'PrimB'], 'eski taslak', 'dark'])
        bekle('yedek birleşince aynı ad tek', a.evaluate("() => PBI_SYNC.merge(PBI_CORE.P, { mine: [{ name: 'prim', expr: 'Z' }, { name: 'Yedekteki', expr: 'Y' }] }).mine.map(m => m.name + m.expr).sort()"), ['BaskaC', 'PrimB', 'YedektekiY'])
        c.close()
        # Yaz saati
        c = ortam(timezone_id='Europe/Berlin'); a = c.new_page(); a.goto(U + 'favicon.svg')
        a.evaluate("k => { const g = {}; for (let i = 20; i < 32; i++) g['2026-03-' + i] = 10; localStorage.setItem(k, JSON.stringify({ done: {}, ex: {}, xp: 120, days: g })); }", K); a.close(); a = ac(c, '#profil')
        bekle('en iyi seri (Berlin, 20–31 Mart)', re.findall(r'en iyi (\d+)', a.inner_text('#main')), ['12'])
        t.close()
    srv.shutdown()
    if hata: sorun.append('sayfa hatası: ' + hata[0][:200])
    print('ÖLÇÜ VE İKİ SEKME: ' + ('KIRMIZI\n- ' + '\n- '.join(sorun) if sorun else 'TEMİZ')); sys.exit(1 if sorun else 0)


if __name__ == '__main__':
    main()
