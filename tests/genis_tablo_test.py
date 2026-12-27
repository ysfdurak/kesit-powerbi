"""Genişletilmiş tablo: tablo filtresi, bire-çok ilişkinin "bir" tarafındaki boyutları da süzer (ders c21, altın kural).

Zor veri turu 27 Aralık 2026, kesit-08: CALCULATE(COUNTROWS(Urunler), Satislar) 38 yerine 40 veriyordu.
Beklenen değerler motorla değil, model satırlarından pandas ile hesaplanır; motorun sonucu tests/genis-tablo-dok.cjs'ten gelir.

İkinci tur (kesit-2-03, 27 Aralık 2026): bu testin ilk hâli "hedef" satırlarını Kategori.isin(...) & Tarih.isin(...) ile, yani iki boyutu AYRI AYRI
süzerek hesaplıyor ve motorun yanlış değerini (871.900) doğru sayıyordu. DAX'ta tablo filtresi genişletilmiş tablonun SATIRLARIDIR; Hedefler'in
bir satırı ancak (Kategori, Tarih) ÇİFTİ bir satışta birlikte geçiyorsa kalır. Elle hesap, CALCULATE(SUM(Hedefler[Hedef]), Satislar):
  1. Satislar 1.620 satır; her satırın kategorisi Urunler'den gelir. Ayrık (Kategori, Tarih) çifti 1.267.
  2. Hedefler 252 satır = 7 kategori x 36 ay başı. O gün o kategoride satış olan 34 satır kalır (ELLE sözlüğü, ay başı → hedefler).
  3. 34 satırın toplamı 318.200. (Ayrı ayrı süzülürse: 7 kategorinin hepsi x satış olan 17 ay başı = 119 satır, 871.900: yanlış.)
Koşum: python3 tests/genis_tablo_test.py   (node ve pandas ister)
"""
import json, pathlib, subprocess, sys
import pandas as pd

KOK = pathlib.Path(__file__).resolve().parent.parent
# (Kategori, ay başı) çifti satışta geçen Hedefler satırları, tablodan elle toplandı
ELLE = {'2022-11': [4900, 1900], '2023-02': [3700], '2023-04': [3200], '2023-06': [4200, 2900], '2023-07': [6200], '2023-09': [7400],
        '2023-11': [18800, 4000, 9900], '2023-12': [4400, 7200], '2024-01': [11500], '2024-03': [9000, 18900], '2024-04': [7100, 2100],
        '2024-05': [9200, 8400], '2024-06': [7500, 4800], '2024-07': [21300, 3300], '2024-09': [14700], '2024-11': [12100, 11100, 11300],
        '2024-12': [14300, 9800, 18500, 18900, 15300, 10400]}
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
        'hedef_satis': 'CALCULATE(SUM(Hedefler[Hedef]), Satislar)',
        'hedef_satir': 'CALCULATE(COUNTROWS(Hedefler), Satislar)',
        'stok_gorunum_web': f'CALCULATE(COUNTROWS(StokGorunum), {WEB})',
        'satin_alma': 'CALCULATE(COUNTROWS(SatinAlmalar), Satislar)',
        'talep_web': f'CALCULATE(COUNTROWS(Talepler), {WEB})',
        # parçalardan biri kaldırılınca birleşim kalan sütuna iner; yıl filtresi kaldırılmaz, birleşimle birlikte uygulanır
        'hedef_all_tarih': f'CALCULATE(CALCULATE(SUM(Hedefler[Hedef]), ALL(Tarih)), FILTER(Satislar, Satislar[UrunNo] = 27))',
        'hedef_all_kategori': f'CALCULATE(CALCULATE(SUM(Hedefler[Hedef]), ALL(Kategoriler)), {WEB})',
        'hedef_ay': f'CALCULATE(CALCULATE(SUM(Hedefler[Hedef]), Tarih[Yil] = 2024), {WEB})',
        # birden çok tabloya yayılan sanal tablo filtresi: olgu tablosunu birlikte süzer
        'capraz_kat_ay': 'CALCULATE(SUM(Satislar[Tutar]), FILTER(CROSSJOIN(VALUES(Kategoriler[Kategori]), VALUES(Tarih[YilAy])), CALCULATE(SUM(Satislar[Tutar])) > 10000))',
        'capraz_sehir_ay': 'CALCULATE(COUNTROWS(Satislar), FILTER(CROSSJOIN(VALUES(Musteriler[Sehir]), VALUES(Tarih[YilAy])), CALCULATE(COUNTROWS(Satislar)) >= 5))',
        'ozet_urun_gun': 'CALCULATE(COUNTROWS(Urunler), FILTER(SUMMARIZE(Satislar, Urunler[UrunNo], Tarih[Tarih]), Urunler[UrunNo] = 27))',
        # süzülmüş tablonun SUMMARIZE'ı: grup sütunu ilişkiyle kendi tablosundan okunur (kesit-4-08)
        'ozet_web_urun': f'CALCULATE(COUNTROWS(Urunler), SUMMARIZE({WEB}, Urunler[UrunNo]))',
        'ozet_web_hedef': f'CALCULATE(COUNTROWS(Hedefler), SUMMARIZE({WEB}, Tarih[Tarih]))',
        'ozet_tek_stok': f'SUMX(SUMMARIZE({TEK_URUN}, Urunler[UrunNo]), CALCULATE(SUM(Urunler[Stok])))',
        'ozet_web_kategori_yil': f'COUNTROWS(SUMMARIZE({WEB}, Urunler[Kategori], Tarih[Yil]))',
        'ozet_web_topla': f'SUMX(SUMMARIZE({WEB}, Urunler[Kategori], "x", SUM(Satislar[Tutar])), [x])',
        'ozet_web_enbuyuk': f'MAXX(SUMMARIZE({WEB}, Urunler[Kategori], "x", SUM(Satislar[Tutar])), [x])',
        'ozet_web_kendi': f'SUMX(SUMMARIZE({WEB}, Satislar[Kanal], "x", SUM(Satislar[Tutar])), [x])',
        'ozet_topn': 'CALCULATE(COUNTROWS(Urunler), SUMMARIZE(TOPN(1, Satislar, Satislar[Tutar]), Urunler[UrunNo]))',
        # aynı ölçüde iki ayrı birleşim filtresi: önbellek ikisini karıştırmaz (kesit-4-09)
        'iki_birlesim': '10000 * CALCULATE(COUNTROWS(Satislar), TREATAS({("Elektronik","Web"),("Kitap","Mobil")}, Urunler[Kategori], Satislar[Kanal])) + CALCULATE(COUNTROWS(Satislar), TREATAS({("Elektronik","Mobil"),("Kitap","Web")}, Urunler[Kategori], Satislar[Kanal]))',
        # ALLEXCEPT koruduğu sütunların birlikte süzme bağını koparmaz (kesit-4-09)
        'allexcept_bag': f'CALCULATE(CALCULATE(SUM(Hedefler[Hedef]), ALLEXCEPT(Satislar, Kategoriler[Kategori], Tarih[Tarih])), {WEB})',
        # Urunler[Kategori] korunur ama Kategoriler'in filtresi kalkar: Hedefler'e yalnız gün ulaşır
        'allexcept_gun': f'CALCULATE(CALCULATE(SUM(Hedefler[Hedef]), ALLEXCEPT(Satislar, Urunler[Kategori], Tarih[Tarih])), {WEB})',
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
        'kategoriye_gore_hedef': {'t': 'Urunler', 'c': 'Kategori', 'e': 'CALCULATE(SUM(Hedefler[Hedef]), Satislar)'},
        'yila_gore_hedef': {'t': 'Tarih', 'c': 'Yil', 'e': f'CALCULATE(SUM(Hedefler[Hedef]), {WEB})'},
        'kategoriye_gore_web_musteri': {'t': 'Urunler', 'c': 'Kategori', 'e': f'CALCULATE(COUNTROWS(Musteriler), {WEB})'},
    },
}

def main():
    r = subprocess.run(['node', str(KOK / 'tests/genis-tablo-dok.cjs'), json.dumps(ISTEK)], check=True, capture_output=True, text=True)
    D = json.loads(r.stdout)
    S, U, M, K, H, SG, SA, TL, G0 = (pd.DataFrame(D['tablolar'][t]) for t in ['Satislar', 'Urunler', 'Musteriler', 'Kategoriler', 'Hedefler', 'StokGorunum', 'SatinAlmalar', 'Talepler', 'Tarih'])
    web = S[S.Kanal == 'Web']; tek = S[S.UrunNo == 27]
    satilan = U[U.UrunNo.isin(S.UrunNo)]
    tek_kat = U[U.UrunNo.isin(tek.UrunNo)].Kategori
    kat = dict(zip(U.UrunNo, U.Kategori)); sehir = dict(zip(M.MusteriNo, M.Sehir)); ay = dict(zip(G0.Tarih, G0.YilAy)); yil = dict(zip(G0.Tarih, G0.Yil))
    def birlikte(X, xs, s, ss):  # X'in, sütun birleşimi s'nin bir satırında BİRLİKTE geçen satırları
        c = set(zip(*[ss[i] for i in range(len(ss))])); return X[[t in c for t in zip(*xs)]]
    hed = lambda s, h=None: birlikte(H if h is None else h, [(H if h is None else h).Kategori, (H if h is None else h).Tarih], s, [s.UrunNo.map(kat), s.Tarih])
    ka = S.assign(k=S.UrunNo.map(kat), a=S.Tarih.map(ay), s=S.MusteriNo.map(sehir)); kat_ay = ka.groupby(['k', 'a']).Tutar.sum(); seh_ay = ka.groupby(['s', 'a'], dropna=False).size()
    elle = [x for v in ELLE.values() for x in v]
    assert (len(elle), sum(elle)) == (34, 318200) and sorted(elle) == sorted(hed(S).Hedef), 'elle hesap ile satırlar tutmuyor'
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
        'hedef_tek_urun': float(hed(tek).Hedef.sum()),
        'hedef_web': float(hed(web).Hedef.sum()),  # 554 çift, 15 satır, 134.700
        'hedef_satis': 318200.0,
        'hedef_satir': 34,
        'stok_gorunum_web': len(birlikte(SG, [SG.UrunNo, SG.Tarih], web, [web.UrunNo, web.Tarih])),
        'satin_alma': len(birlikte(SA, [SA.UrunNo, SA.Tarih], S, [S.UrunNo, S.Tarih])),
        'talep_web': len(birlikte(TL, [TL.MusteriNo, TL.Tarih], web, [web.MusteriNo, web.Tarih])),
        'hedef_all_tarih': float(H[H.Kategori.isin(tek_kat)].Hedef.sum()),
        'hedef_all_kategori': float(H[H.Tarih.isin(web.Tarih)].Hedef.sum()),
        'hedef_ay': float(hed(web)[hed(web).Tarih.map(yil) == 2024].Hedef.sum()),
        'capraz_kat_ay': round(float(kat_ay[kat_ay > 10000].sum()), 2),
        'capraz_sehir_ay': int(seh_ay[seh_ay >= 5].sum()),
        'ozet_urun_gun': 1,
        'ozet_web_urun': int(web.UrunNo.nunique()),  # 37 (sütun adıyla aranınca 40)
        'ozet_web_hedef': int(H.Tarih.isin(web.Tarih).sum()),  # 70 (252)
        'ozet_tek_stok': int(U[U.UrunNo == 27].Stok.sum()),  # 9 (311)
        'ozet_web_kategori_yil': len(set(zip(web.UrunNo.map(kat), web.Tarih.map(yil)))),
        'ozet_web_topla': float(web.Tutar.sum()),
        'ozet_web_enbuyuk': float(web.groupby(web.UrunNo.map(kat)).Tutar.sum().max()),
        'ozet_web_kendi': float(web.Tutar.sum()),  # 510.773 (süzgeçsiz genel toplam çıkıyordu)
        'ozet_topn': int(S[S.Tutar == S.Tutar.max()].UrunNo.nunique()),
        'iki_birlesim': 10000 * int((((ka.k == 'Elektronik') & (ka.Kanal == 'Web')) | ((ka.k == 'Kitap') & (ka.Kanal == 'Mobil'))).sum()) + int((((ka.k == 'Elektronik') & (ka.Kanal == 'Mobil')) | ((ka.k == 'Kitap') & (ka.Kanal == 'Web'))).sum()),  # 2.840.267
        'allexcept_bag': float(hed(web).Hedef.sum()),  # 134.700
        'allexcept_gun': float(H[H.Tarih.isin(web.Tarih)].Hedef.sum()),  # 519.200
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
    hs, hw = hed(S), hed(web)
    G = {
        'kategoriye_gore_hedef': hs.groupby('Kategori').Hedef.sum().to_dict(),
        'yila_gore_hedef': hw.groupby(hw.Tarih.map(yil)).Hedef.sum().to_dict(),
        'kategoriye_gore_urun': SU.groupby('Kategori').UrunNo.nunique().to_dict(),
        'kategoriye_gore_web_musteri': SU[SU.Kanal == 'Web'].groupby('Kategori').MusteriNo.nunique().to_dict(),
    }
    T = {'kategoriye_gore_hedef': 318200, 'yila_gore_hedef': B['hedef_web'], 'kategoriye_gore_urun': len(satilan), 'kategoriye_gore_web_musteri': B['musteri_web']}
    for ad, bek in G.items():
        g = D['grup'][ad]
        if isinstance(g, str): hata.append(f'{ad}: {g}'); continue
        motor = {k: v for k, v in g['satirlar'] if v is not None}
        if motor != bek: hata.append(f"{ad}: motor={motor} pandas={bek}")
        if g['toplam'] != T[ad]: hata.append(f"{ad} toplam: motor={g['toplam']} pandas={T[ad]}")
    # testin kendisi anlamlı mı: süzülen ile süzülmeyen ayrı sayılar olmalı
    assert B['urun'] < B['urun_hepsi'] and B['musteri_web'] < B['musteri'] < len(M) and B['kategori_tek_urun'] == 1 < len(K) and 0 < B['hedef_web'] < B['hedef_satis'] < B['hedef_hepsi'], 'veri bu testi artık ayırt etmiyor'
    for h in hata: print('FARK', h)
    print(f"genişletilmiş tablo: {len(B)} tekil + {sum(len(x) + 1 for x in G.values())} gruplu değer, fark {len(hata)}")
    sys.exit(1 if hata else 0)

if __name__ == '__main__':
    main()
