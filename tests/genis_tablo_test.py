"""Genişletilmiş tablo: tablo filtresi, bire-çok ilişkinin "bir" tarafındaki boyutları da süzer (ders c21, altın kural).

Zor veri turu 27 Aralık 2026, kesit-08: CALCULATE(COUNTROWS(Urunler), Satislar) 38 yerine 40 veriyordu.
Beklenen değerler motorla değil, model satırlarından pandas ile hesaplanır; motorun sonucu tests/genis-tablo-dok.cjs'ten gelir.
Koşum: python3 tests/genis_tablo_test.py   (node ve pandas ister)
"""
import json, pathlib, subprocess, sys
import pandas as pd

KOK = pathlib.Path(__file__).resolve().parent.parent
WEB = 'FILTER(Satislar, Satislar[Kanal] = "Web")'
TEK_URUN = 'FILTER(Satislar, Satislar[UrunNo] = 27)'
ISTEK = {
    'tek': {
        'urun': 'CALCULATE(COUNTROWS(Urunler), Satislar)',
        'urun_ayrik': 'CALCULATE(DISTINCTCOUNT(Urunler[Urun]), Satislar)',
        'musteri': 'CALCULATE(COUNTROWS(Musteriler), Satislar)',
        'musteri_web': f'CALCULATE(COUNTROWS(Musteriler), {WEB})',
        'stok': 'CALCULATE(SUM(Urunler[Stok]), Satislar)',
        'stok_web': f'CALCULATE(SUM(Urunler[Stok]), {WEB})',
        # ilişki zinciri: Satislar → Urunler → Kategoriler
        'kategori_tek_urun': f'CALCULATE(COUNTROWS(Kategoriler), {TEK_URUN})',
        'kategori_adi_tek_urun': f'CALCULATE(SELECTEDVALUE(Kategoriler[Kategori]), {TEK_URUN})',
        'urun_tek_urun': f'CALCULATE(COUNTROWS(Urunler), {TEK_URUN})',
        # boyut tablosu filtre olunca kendi "bir" tarafı: Urunler → Kategoriler
        'kategori_pahali': 'CALCULATE(COUNTROWS(Kategoriler), FILTER(Urunler, Urunler[Fiyat] > 3000))',
        # zincirin ucundaki boyuttan öteki olgu tablosuna: Satislar → Urunler → Kategoriler → Hedefler (ve Satislar → Tarih → Hedefler)
        'hedef_tek_urun': f'CALCULATE(SUM(Hedefler[Hedef]), {TEK_URUN})',
        'hedef_web': f'CALCULATE(SUM(Hedefler[Hedef]), {WEB})',
        'hedef_hepsi': 'SUM(Hedefler[Hedef])',
        # değişmemesi gerekenler
        'urun_hepsi': 'COUNTROWS(Urunler)',
        'satir': 'CALCULATE(COUNTROWS(Satislar), Satislar)',
        'satir_web': f'CALCULATE(COUNTROWS(Satislar), {WEB})',
        'tutar_web': f'CALCULATE(SUM(Satislar[Tutar]), {WEB})',
        'esdeger': 'COUNTROWS(FILTER(Urunler, CALCULATE(COUNTROWS(Satislar)) > 0))',
    },
    'grup': {
        'kategoriye_gore_urun': {'t': 'Urunler', 'c': 'Kategori', 'e': 'CALCULATE(COUNTROWS(Urunler), Satislar)'},
        'kategoriye_gore_web_musteri': {'t': 'Urunler', 'c': 'Kategori', 'e': f'CALCULATE(COUNTROWS(Musteriler), {WEB})'},
    },
}

def main():
    r = subprocess.run(['node', str(KOK / 'tests/genis-tablo-dok.cjs'), json.dumps(ISTEK)], check=True, capture_output=True, text=True)
    D = json.loads(r.stdout)
    S, U, M, K, H = (pd.DataFrame(D['tablolar'][t]) for t in ['Satislar', 'Urunler', 'Musteriler', 'Kategoriler', 'Hedefler'])
    web = S[S.Kanal == 'Web']; tek = S[S.UrunNo == 27]
    satilan = U[U.UrunNo.isin(S.UrunNo)]
    tek_kat = U[U.UrunNo.isin(tek.UrunNo)].Kategori
    B = {
        'urun': len(satilan),
        'urun_ayrik': satilan.Urun.nunique(),
        'musteri': int(M.MusteriNo.isin(S.MusteriNo).sum()),
        'musteri_web': int(M.MusteriNo.isin(web.MusteriNo).sum()),
        'stok': int(satilan.Stok.sum()),
        'stok_web': int(U[U.UrunNo.isin(web.UrunNo)].Stok.sum()),
        'kategori_tek_urun': int(K.Kategori.isin(tek_kat).sum()),
        'kategori_adi_tek_urun': tek_kat.iloc[0],
        'urun_tek_urun': 1,
        'kategori_pahali': int(K.Kategori.isin(U[U.Fiyat > 3000].Kategori).sum()),
        'hedef_tek_urun': float(H[H.Kategori.isin(tek_kat) & H.Tarih.isin(tek.Tarih)].Hedef.sum()),
        'hedef_web': float(H[H.Kategori.isin(U[U.UrunNo.isin(web.UrunNo)].Kategori) & H.Tarih.isin(web.Tarih)].Hedef.sum()),
        'hedef_hepsi': float(H.Hedef.sum()),
        'urun_hepsi': len(U),
        'satir': len(S),
        'satir_web': len(web),
        'tutar_web': float(web.Tutar.sum()),
        'esdeger': len(satilan),
    }
    hata = []
    for ad, bek in B.items():
        v = D['tek'][ad]
        if v is None and bek == 0: continue  # boş toplam: DAX'ta BLANK
        ayni = (v == bek) if isinstance(bek, str) else (isinstance(v, (int, float)) and abs(v - bek) < 1e-6)
        if not ayni: hata.append(f"{ad}: {ISTEK['tek'][ad]} motor={v!r} pandas={bek!r}")
    SU = S.merge(U, on='UrunNo')
    G = {
        'kategoriye_gore_urun': SU.groupby('Kategori').UrunNo.nunique().to_dict(),
        'kategoriye_gore_web_musteri': SU[SU.Kanal == 'Web'].groupby('Kategori').MusteriNo.nunique().to_dict(),
    }
    T = {'kategoriye_gore_urun': len(satilan), 'kategoriye_gore_web_musteri': B['musteri_web']}
    for ad, bek in G.items():
        g = D['grup'][ad]
        if isinstance(g, str): hata.append(f'{ad}: {g}'); continue
        motor = {k: v for k, v in g['satirlar'] if v is not None}
        if motor != bek: hata.append(f"{ad}: motor={motor} pandas={bek}")
        if g['toplam'] != T[ad]: hata.append(f"{ad} toplam: motor={g['toplam']} pandas={T[ad]}")
    # testin kendisi anlamlı mı: süzülen ile süzülmeyen ayrı sayılar olmalı
    assert B['urun'] < B['urun_hepsi'] and B['musteri_web'] < B['musteri'] < len(M) and B['kategori_tek_urun'] == 1 < len(K) and 0 < B['hedef_web'] < B['hedef_hepsi'], 'veri bu testi artık ayırt etmiyor'
    for h in hata: print('FARK', h)
    print(f"genişletilmiş tablo: {len(B)} tekil + {sum(len(x) + 1 for x in G.values())} gruplu değer, fark {len(hata)}")
    sys.exit(1 if hata else 0)

if __name__ == '__main__':
    main()
