"""Kayıt ve tekrar (KGH-01, KGH-05). Çalıştırma: python3 tests/kayit_test.py [klasör] (varsayılan: kaynakta app/, main'de depo kökü).
Fikstür tests/veri/eski-kayit.json ortak kayıt parçasından önceki yayının kendi koduyla üretildi: 882 alıştırma, 54 ders, tekrar sırası,
taslak, rol, stüdyo. Yeni sürüm bu kaydı ve yedeği eksiksiz okumalı; tekrar davranışı eskisiyle aynı kalmalı."""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright

DEPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KOK = sys.argv[1] if len(sys.argv) > 1 else (DEPO + '/app' if os.path.isfile(DEPO + '/app/index.html') else DEPO)
ESKI = json.load(open(DEPO + '/tests/veri/eski-kayit.json', encoding='utf-8'))
K = 'pbipatika.v1'
SERBEST = {'_ts', 'pilot', 'welcomed'}   # welcomed: ilerlemesi olan kişide açılışta true olur, eski sürümde de böyleydi


class Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Sessiz, directory=KOK))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    adres = f'http://127.0.0.1:{srv.server_address[1]}/'
    hatalar, sorun = [], []
    eski = json.loads(ESKI['kayit'][K])

    def ayni(yeni, ad):
        for a, v in eski.items():
            if a not in SERBEST and yeni.get(a) != v: sorun.append(f'{ad}: {a} alanı değişti')

    with sync_playwright() as p:
        tarayici = p.chromium.launch()

        def sayfa(ctx=None, kayit=None, hash_='', ek=''):
            c = ctx or tarayici.new_context(service_workers='block')
            if ek: c.add_init_script(ek)
            s = c.new_page(); s.on('pageerror', lambda e: hatalar.append(str(e)))
            if kayit:
                s.goto(adres + ('favicon.svg' if os.path.exists(KOK + '/favicon.svg') else 'config.js'))
                s.evaluate('(k) => { for (const a in k) localStorage.setItem(a, k[a]); }', kayit)
            s.goto(adres + hash_); s.wait_for_function('() => window.PBI_SYNC && window.PBI_CORE && window.PBI_CORE.KAYIT', timeout=120000); s.wait_for_timeout(1200)
            return s
        oku = lambda s: json.loads(s.evaluate('(k) => localStorage.getItem(k)', K) or '{}')
        kaydet = lambda s: (s.evaluate('() => PBI_CORE.save()'), s.wait_for_timeout(400))

        # 1) Eski kayıt: aç, yeniden yaz, karşılaştır
        s = sayfa(kayit=ESKI['kayit']); kaydet(s); ayni(oku(s), 'eski kayıt')
        # 2) Eski yedek boş cihaza
        s = sayfa(); s.evaluate('(d) => PBI_CORE.replaceProgress(PBI_SYNC.merge(PBI_CORE.P, PBI_SYNC.parseBackup(JSON.stringify(d)).data))', ESKI['yedek']); s.wait_for_timeout(300)
        y = oku(s)
        for a in ('done', 'ex', 'rv', 'drafts', 'days', 'xp', 'rvc', 'name', 'goal', 'last', 'weak'):
            if y.get(a) != eski[a]: sorun.append(f'eski yedek: {a} alanı değişti')
        # 3) Tekrar kuralı eskisiyle aynı: aralıklar, 400 gün boyunca gün hesabı, ilk kayıt
        fark = s.evaluate("""() => { const C = PBI_CORE, G = [1, 3, 7, 16, 35], eski = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
          const f = []; if (JSON.stringify(C.RV_GAPS) !== JSON.stringify(G)) f.push('aralık'); G.forEach(n => { if (C.addDaysYmd(n) !== eski(Date.now(), n)) f.push('gün ' + n); });
          for (let i = 0; i < 400; i++) { const t = new Date(2026, 0, 1 + i, 12); G.forEach(n => { if (KESIT_TEKRAR.ekle(KESIT_TEKRAR.gun(t), n) !== eski(t, n)) f.push(i + '+' + n); }); }
          return f.slice(0, 5); }""")
        if fark: sorun.append('tekrar günleri eskisinden farklı: ' + ', '.join(fark))
        # 4) İki sekme: birinde yapılan tekrar öbürünün eski kaydıyla geri alınmaz
        c = tarayici.new_context(service_workers='block'); a = sayfa(c, ESKI['kayit']); b = sayfa(c)
        k = next(x for x in eski['rv'])
        a.evaluate("(k) => { const P = PBI_CORE.P; P.rv[k] = { b: 4, d: '2027-03-01', last: PBI_CORE.today(), s: Date.now() }; PBI_CORE.save(); }", k); a.wait_for_timeout(500)
        kaydet(b)
        if oku(b)['rv'][k]['d'] != '2027-03-01': sorun.append('öbür sekme yapılan tekrarı geri aldı')
        # 5) Yer dolunca taslaklar bırakılır, ilerleme yazılır; hiç yazılamazsa söylenir
        s = sayfa(kayit=ESKI['kayit'])
        s.evaluate("""(n) => { const koy = Storage.prototype.setItem; window.__koy = koy; Storage.prototype.setItem = function (k, v) { if (k === 'pbipatika.v1' && String(v).length > n) throw new DOMException('x', 'QuotaExceededError'); return koy.call(this, k, v); };
          PBI_CORE.P.drafts.buyuk = 'x'.repeat(90000); PBI_CORE.P.done.__yeni = true; PBI_CORE.save(); }""", len(ESKI['kayit'][K]) + 5000); s.wait_for_timeout(500)
        y = oku(s)
        if not y['done'].get('__yeni') or y['drafts'] or len(y['ex']) != len(eski['ex']): sorun.append('yer dolunca ilerleme yazılmadı ya da taslaklar bırakılmadı')
        if 'taslak' not in s.inner_text('body'): sorun.append('yer dolunca uyarı yok')
        s.evaluate("() => { Storage.prototype.setItem = function () { throw new DOMException('x', 'QuotaExceededError'); }; PBI_CORE.save(); }"); s.wait_for_timeout(500)
        if 'kaydedilemedi' not in s.inner_text('body'): sorun.append('hiç yazılamayınca uyarı yok')
        # 6) Yedek hatırlatması ve kalıcı saklama
        s = sayfa(kayit=dict(ESKI['kayit'], **{'kesit.yedek.powerbi': json.dumps({'ilk': 1700000000000})}),
                  ek="(() => { const d = navigator.storage; if (!d) return; d.persisted = () => Promise.resolve(false); d.persist = () => { window.__k = (window.__k || 0) + 1; return Promise.resolve(true); }; })()")
        if not s.locator('#kesit-yedek').count(): sorun.append('30 gündür yedek yok, hatırlatma çıkmıyor')
        else:
            if s.locator('.bkcard').count(): sorun.append('iki yedek hatırlatması birden çıkıyor')
            kaydet(s)
            with s.expect_download() as inen: s.click('#kesit-yedek >> text=Yedeği indir')
            y = json.load(open(inen.value.path(), encoding='utf-8'))
            if y['app'] != 'kesit-powerbi' or y['data']['ex'] != eski['ex']: sorun.append('hatırlatmadan indirilen yedek eksik')
            if s.evaluate('window.__k') != 1: sorun.append('kalıcı saklama bir kez istenmedi')
            s.reload(); s.wait_for_timeout(2500)
            if s.locator('#kesit-yedek').count(): sorun.append('yedek alındı, hatırlatma hâlâ çıkıyor')
        s = sayfa()
        if s.locator('#kesit-yedek').count(): sorun.append('ilerlemesi olmayana hatırlatma çıkıyor')
        tarayici.close()
    srv.shutdown()
    if hatalar: sorun.append('sayfa hatası: ' + hatalar[0][:200])
    if sorun:
        print('KAYIT TESTİ: KIRMIZI\n- ' + '\n- '.join(sorun)); sys.exit(1)
    print('KAYIT TESTİ: TEMİZ (eski kayıt ve yedek eksiksiz, tekrar kuralı aynı, dolu depo, iki sekme, yedek hatırlatması)')


if __name__ == '__main__':
    main()
