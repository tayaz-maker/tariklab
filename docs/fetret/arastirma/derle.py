# Araştırma kayıtlarından (docs/fetret/arastirma/R*.md) docs/fetret/data/*.json üretir. Tek seferlik derleyici.
import json, re, sys, os
KOK = sys.argv[1]
AR = os.path.join(KOK, 'docs/fetret/arastirma')
CIKTI = os.path.join(KOK, 'docs/fetret/data')
B = 'https://belleten.gov.tr/tam-metin-pdf/%s/tur'
T = 'https://islamansiklopedisi.org.tr/'

# ---- kaynak kaydı: kimlik -> (tür, erişim, künye, url, not, eşleşme regex'i) ; sıra önemlidir (özel olan önce)
K = [
 ('INALCIK-KLASIK-CAG','monografi','kismi','Halil İnalcık, Osmanlı İmparatorluğu: Klasik Çağ (1300-1600), çev. Ruşen Sezer; "Fetret Dönemi ve Toparlanış" bölümü, s. 24-26.',None,'Yalnızca Fetret bölümü okundu (proje sahibinin sağladığı dijital nüsha).', r'Klasik Çağ'),
 ('TDV-FETRET','ansiklopedi','tam_metin','Fahameddin Başar, "Fetret Devri", TDV İslâm Ansiklopedisi, c. 12 (1995), s. 480-482.',T+'fetret-devri','Tamamı okundu.', r'(Başar[^;]*(DİA|TDV)[^;]*Fetret|(DİA|TDV)[^;]*"Fetret Devri"|Başar 1995|\bD2\b|Başar, "Fetret)'),
 ('TDV-MUSA','ansiklopedi','tam_metin','Fahameddin Başar, "Mûsâ Çelebi", TDV İslâm Ansiklopedisi, c. 31 (2020), s. 216-217.',T+'musa-celebi','Tamamı okundu.', r'(Mûsâ Çelebi"|Başar 2020|\bD1\b|Başar[^;]*Mûsâ)'),
 ('TDV-MEHMED1','ansiklopedi','tam_metin','Halil İnalcık, "Mehmed I", TDV İslâm Ansiklopedisi, c. 28 (2003), s. 391-394.',T+'mehmed-i','Tamamı okundu.', r'("Mehmed I"|İnalcık[^;]*(DİA|TDV)|\bD3\b|İnalcık →|İnalcık \(TDV\))'),
 ('TDV-SULEYMAN','ansiklopedi','tam_metin','Levent Kayapınar, "Süleyman Çelebi, Emîr", TDV İslâm Ansiklopedisi.',T+'suleyman-celebi-emir','Tamamı okundu; cilt ve sayfa kaydedilemedi.', r'(Kayapınar[^;]*(DİA|TDV)|"Süleyman Çelebi|\bD4\b)'),
 ('TDV-ISA','ansiklopedi','tam_metin','Nihat Aykut (madde yazarı araştırma notunda "Aykut" olarak geçer), "Îsâ Çelebi", TDV İslâm Ansiklopedisi.',T+'isa-celebi','Okundu; yazarın tam adı ve cilt/sayfa bu turda yeniden doğrulanmadı.', r'(Aykut|"Îsâ Çelebi")'),
 ('TDV-DIGER','ansiklopedi','kismi','TDV İslâm Ansiklopedisi, çeşitli maddeler (Çandarlı Ali Paşa, Çandarlı İbrâhim Paşa, Bayezid Paşa, Mihaloğulları, Evrenosoğulları, Cüneyd Bey, Gelibolu, Mustafa Çelebi (Düzme), Bedreddin Simâvî, Murad II, İsfendiyar Bey, Germiyanoğulları, Dulkadıroğulları, Eflak, Ankara Savaşı, Bayezid I, Timur ve diğerleri).','https://islamansiklopedisi.org.tr','Madde adı ilgili kaydın kaynak metninde yazılıdır; ilgili bölümler okundu.', r'(DİA|TDV|\bD\d+\b|Günal|Aktepe|Taneri|Yinanç|Dindar|Emecen, "Cüneyd)'),
 ('TTK-BELLETEN-KAYAPINAR-2009','ttk_makale','tam_metin','Levent Kayapınar, [tanıtma] Dimitris J. Kastritsis, The Sons of Bayezid (Brill 2007), Belleten LXXIII/268 (Aralık 2009), s. 795-800.',B%2776,'Tamamı okundu. Kastritsis\'in bölüm başlıklarını ve tarihlerini aktarır.', r'Kayapınar'),
 ('TTK-BELLETEN-WITTEK-1943','ttk_makale','tam_metin','Paul Wittek, "Ankara Bozgunundan İstanbul\'un Zaptına (1402-1455)", çev. Halil İnalcık, Belleten VII/27 (Temmuz 1943), s. 557-589.',B%719,'s. 557-587 okundu.', r'Wittek'),
 ('TTK-BELLETEN-KESKIN-2014','ttk_makale','tam_metin','Mustafa Çağhan Keskin, "Çağdaş Kaynaklarda Ankara Savaşı Sonrası Bursa Sarayı\'nın Yağmalanması", Belleten LXXVIII/283 (Aralık 2014), s. 891-906.',B%214,'Tamamı okundu.', r'Keskin'),
 ('TTK-BELLETEN-KOPRULU-1937','ttk_makale','tam_metin','M. Fuad Köprülü, "Yıldırım Beyazıd\'ın Esareti ve İntiharı Hakkında", Belleten I/2 (Nisan 1937), s. 591-603.',B%537,'s. 591-600 okundu.', r'Köprülü[^;]*(I/2|1937)'),
 ('TTK-BELLETEN-KOPRULU-1943','ttk_makale','tam_metin','M. Fuad Köprülü, "Yıldırım Bayezid\'in İntiharı Mes\'elesi", Belleten VII/27 (1943), s. 591-599.',B%720,'Tamamı okundu.', r'Köprülü'),
 ('TTK-BELLETEN-UZUNCARSILI-1941','ttk_makale','tam_metin','İ. H. Uzunçarşılı, "Çandarlı Zâde Ali Paşa Vakfiyesi 808 H. 1405/1406 M.", Belleten V/20 (Ekim 1941), s. 549-576.',B%675,'s. 549-575 okundu.', r'(Belleten (V/20|5/20)|Ali Paşa Vakfiyesi)'),
 ('TTK-BELLETEN-UZUNCARSILI-1939','ttk_makale','tam_metin','İ. H. Uzunçarşılı, "Çelebi Mehmed tarafından verilmiş bir Temliknâme ve Sasa Bey Ailesi", Belleten III/11-12 (1939), s. 389-399.',B%619,'s. 389-394 okundu.', r'Belleten (III/11|3/11)'),
 ('TTK-BELLETEN-UZUNCARSILI-1957A','ttk_makale','tam_metin','İ. H. Uzunçarşılı, "Osmanlı Tarihinin İlk Devrelerine Âid Bazı Yanlışlıkların Tashihi", Belleten XXI/81 (Ocak 1957), s. 173-188.',B%1253,'s. 176-185 okundu; IV. bölümün sonucu okunmadı.', r'Uzunçarşılı[^;]*XXI/81'),
 ('TTK-BELLETEN-UZUNCARSILI-1957B','ttk_makale','tam_metin','İ. H. Uzunçarşılı, "Çelebi Sultan Mehmed\'in Kızı Selçuk Hatun Kiminle Evlendi", Belleten XXI/82 (Nisan 1957), s. 253-260.',B%2994,'s. 253-255 okundu.', r'XXI/82'),
 ('TTK-BELLETEN-UZUNCARSILI-1953','ttk_makale','tam_metin','İ. H. Uzunçarşılı, "Memlûk Sultanları Yanına İltica Etmiş Olan Osmanlı Hanedanına Mensub Şehzadeler", Belleten XVII/68 (Ekim 1953), s. 519-535.',B%1133,'s. 519-523 okundu.', r'XVII/68'),
 ('TTK-BELLETEN-UZUNCARSILI-1975','ttk_makale','tam_metin','İ. H. Uzunçarşılı, "Sancağa Çıkarılan Osmanlı Şehzadeleri", Belleten XXXIX/156 (Ekim 1975), s. 659-696.',B%1392,'Yalnız bir sayfa okundu (sayımla s. 661; sayfa numarası kesin değil).', r'XXXIX/156'),
 ('TTK-BELLETEN-BASTAV-1957','ttk_makale','tam_metin','Şerif Baştav, "XVI. Asırda Yazılmış Grekçe Anonim Osmanlı Tarihinin Kaynakları (1374-1421)", Belleten XXI/81 (1957), s. 149-160.',B%1251,'s. 155 çevresi okundu.', r'Baştav[^;]*XXI/81'),
 ('TTK-BELLETEN-BASTAV-2004','ttk_makale','tam_metin','Şerif Baştav, "Osmanlı İmparatorluğu\'nun Kuruluşu Esnasında Bizans ve Avrupa", Belleten LXVIII/251 (Nisan 2004), s. 63-104.',B%29,'s. 73 ve 100 okundu.', r'Baştav'),
 ('TTK-BELLETEN-UNVER-1947','ttk_makale','tam_metin','A. Süheyl Ünver, tuğra ve vesika notları ("Emir Süleyman\'ın Tuğrası Hakkında" dahil), Belleten XI/42 (1947), s. 335-339.',B%842,'Okundu.', r'Ünver'),
 ('TTK-BELLETEN-INALCIK-1947','ttk_makale','tam_metin','Halil İnalcık, [tanıtma] M. M. Alexandrescu-Dersca, La Campagne de Timur en Anatolie (1402), Belleten XI/42 (Nisan 1947), s. 341-345.',B%843,'Tamamı okundu.', r'İnalcık[^;]*(XI/42|1947)'),
 ('TTK-BELLETEN-ARIKAN-1990','ttk_makale','tam_metin','Zeki Arıkan, "XIV-XVI. Yüzyıllarda Ayasuluğ", Belleten LIV/209 (Nisan 1990), s. 121-178.',B%2130,'İlgili bölümler okundu.', r'Arıkan'),
 ('TTK-BELLETEN-EMECEN-1996','ttk_makale','tam_metin','Feridun Emecen, "Beylikten Sancağa…", Belleten LX/227 (Nisan 1996), s. 81-92.',B%2369,'s. 88 ve 91 okundu.', r'Emecen'),
 ('TTK-BELLETEN-DELILBASI-1976','ttk_makale','tam_metin','Melek Delilbaşı, "Selânik\'in Venedik İdaresine Geçmesi ve Osmanlı-Venedik Savaşı", Belleten XL/160 (Ekim 1976), s. 573-588.',B%1431,'s. 573 ve 576 okundu.', r'Delilbaşı'),
 ('TTK-BELLETEN-IPSIRLI-1997','ttk_makale','tam_metin','Mehmet İpşirli, "Osmanlı Devleti\'nde Kazaskerlik (XVII. yüzyıla kadar)", Belleten LXI/232 (1997), s. 597-700.',B%2435,'s. 608-609 okundu.', r'İpşirli'),
 ('TTK-BELLETEN-UYANIK-1991','ttk_makale','tam_metin','M. Uyanık, Şeyh Bedreddin üzerine makale, Belleten LV/213 (1991), s. 341-350.',B%2185,'s. 346 okundu; makale başlığı kaydedilemedi.', r'Uyanık'),
 ('TTK-BELLETEN-TRIFONOV-1996','ttk_makale','tam_metin','A. Trifonov, "Tarih ve Söylentilerde Mihalbeyoğulları", Belleten LX/229 (1996), s. 801-818.',B%2403,'İlgili pasajlar okundu.', r'Trifonov'),
 ('TTK-BELLETEN-KILIC-2011','ttk_makale','tam_metin','Ayşegül Kılıç, "Evrenos Bey\'in Kökeni…", Belleten LXXV/274 (Aralık 2011), s. 745-768.',B%154,'s. 746, 756, 761 okundu.', r'Kılıç, Belleten'),
 ('TTK-BELGELER-AKA','ttk_makale','kismi','İsmail Aka, "Timur\'un Ankara Savaşı (1402) Fetihnâmesi", Belgeler XI/15 (1981-1986), s. 1-22.','https://belgeler.gov.tr/tam-metin-pdf/81/tur','Yalnız s. 1-4 okundu; Farsça metin ve çevirisi okunmadı.', r'Belgeler'),
 ('TTK-UZUNCARSILI-OT1','ttk_kitap','tam_metin','İsmail Hakkı Uzunçarşılı, Osmanlı Tarihi, c. I, Türk Tarih Kurumu Yayınları, Ankara (ilk baskı 1947; sonraki baskılar).',None,'İlgili bölümler (I 309-375: Ankara Savaşı, Fetret Devri, I. Mehmed) baştan sona okundu. Sayfa numaraları bölüm aralığıdır; tek tek sayfa verilmez. Önceki turdan kalan ve başka çalışmaların aktardığı tekil sayfa numaraları (ör. I 339, 362) ayrıca doğrulanmadı.', r'(OT I|Osmanlı Tarihi I)'),
 ('TTK-UZUNCARSILI-AB','ttk_kitap','ikincil','İsmail Hakkı Uzunçarşılı, Anadolu Beylikleri ve Akkoyunlu, Karakoyunlu Devletleri, Türk Tarih Kurumu Yayınları, Ankara (1. baskı 1937; 7. baskı).','https://www.ttk.gov.tr/karekod/anadolubeylikleri.pdf','Künye TTK sitesindeki ön sayfalardan doğrulandı; metin okunamadı, sayfa numaraları ikincil atıftır.', r'(\bAB\b|Anadolu Beylikleri)'),
 ('TTK-UZUNCARSILI-CVA','ttk_kitap','ikincil','İsmail Hakkı Uzunçarşılı, Çandarlı Vezir Ailesi, Türk Tarih Kurumu Yayınları VII. Dizi, Sayı 663, Ankara (1. baskı 1974; 4. baskı 2021).','https://www.ttk.gov.tr/karekod/candarlivezirailesi.pdf','Künye ve içindekiler TTK sitesindeki ön sayfalardan doğrulandı; metin okunamadı.', r'Çandarlı Vezir Ailesi'),
 ('TTK-AKA-TIMUR','ttk_kitap','ikincil','İsmail Aka, Timur ve Devleti, Türk Tarih Kurumu Yayınları, Ankara 1991.',None,'Okunamadı; yalnızca atıf yoluyla.', r'Timur ve Devleti'),
 ('TTK-SAMI-ZAFERNAME','ttk_kaynak_yayini','ikincil','Nizamüddin Şâmî, Zafernâme, çev. Necati Lugal, Türk Tarih Kurumu Yayınları, Ankara 1949.',None,'Okunamadı; yalnızca atıf yoluyla.', r'Şâmî'),
 ('TTK-NESRI','ttk_kaynak_yayini','ikincil','Mehmed Neşrî, Kitâb-ı Cihan-nümâ (Neşrî Tarihi), yay. Faik Reşit Unat - Mehmed A. Köymen, 2 cilt, Türk Tarih Kurumu Yayınları, Ankara.',None,'Okunamadı; yalnızca atıf yoluyla. Baskı yılları resmî kaynaktan doğrulanamadı.', r'Neşrî'),
 ('KASTRITSIS-2007','monografi','ikincil','Dimitris J. Kastritsis, The Sons of Bayezid: Empire Building and Representation in the Ottoman Civil War of 1402-13, Brill, Leiden-Boston 2007.',None,'Doğrudan okunamadı; bölüm başlıkları ve tarihleri Belleten\'deki tanıtmadan ve atıflardan.', r'Kastritsis'),
 ('DENNIS-1967','makale','tam_metin','George T. Dennis, "The Byzantine-Turkish Treaty of 1403", Orientalia Christiana Periodica 33 (1967), s. 72-88 (Türkçe çevirisi, antlaşma metniyle).','https://dergipark.org.tr','Türkçe çevirisi okundu; çevirinin künyesi araştırma dosyasındadır.', r'Dennis'),
 ('ELAM-2021','makale','tam_metin','Nilgün Elâm, "Bizans-Osmanlı İlişkilerinde Sözde Barış Dönemi (1413-1421)", History Studies 13/4 (2021), s. 1205-1237.','https://www.historystudies.net','Tamamı okundu.', r'(Elâm|Elam)[^;]*(2021|Sözde|M2)'),
 ('ELAM-2011','makale','tam_metin','Nilgün Elam, "Musa Çelebi\'nin Rumeli\'ye Geçişinde Hıristiyan Aktörlerin Rolü (1403-1410)", SDÜ Sosyal Bilimler Enstitüsü Dergisi 2011/1, sayı 13, s. 1-37.','https://dergipark.org.tr/en/download/article-file/215481','Tamamı okundu.', r'(Elam|Elâm|\bM1\b)'),
 ('KILIC-2012','makale','tam_metin','Ayşegül Kılıç, "Musa Çelebi 1403\'te \'Sultan\' Oldu mu?", U.Ü. Fen-Edebiyat Fakültesi Sosyal Bilimler Dergisi 13/23 (2012/2), s. 283-296.','https://dergipark.org.tr/en/download/article-file/214272','Tamamı okundu.', r'Kılıç'),
 ('MOLLAOGLU-2009','makale','tam_metin','F. Kırlıdökme Mollaoğlu, "\'Düzmece\' Olarak Anılan Mustafa Çelebi ve Bizans (1415-1416/17)", AÜ DTCF Dergisi 49/2 (2009), s. 173-185.','https://dergipark.org.tr/tr/download/article-file/2153301','Tamamı okundu.', r'(Mollaoğlu|\bM3\b|\bM4\b)'),
 ('YENI-2025','makale','tam_metin','H. Yeni, "\'Gine Rumilili Hâyin Oldılar\': 1402-1444 Arasında Osmanlı\'da Uç Beyleri ve Merkezileşme İlişkisi", Hacettepe Üniversitesi Türkiyat Araştırmaları Dergisi 42 (2025), s. 7-27.','https://dergipark.org.tr/tr/download/article-file/3878964','Tamamı okundu.', r'(Yeni,|\bM5\b)'),
 ('OZTURK-1999','makale','tam_metin','Necdet Öztürk, "Çelebi Mehmed\'e Saltanat Yolunu Açan Olay: Çamurlu-Ova Savaşı", Türk Kültürü İncelemeleri Dergisi 1 (1999/2000).','https://dergipark.org.tr/tr/download/article-file/3173322','Tamamı okundu; künyede yıl ve sayfa tutarsız.', r'(Öztürk|\bM6\b)'),
 ('ZACHARIADOU-1983','makale','ikincil','Elizabeth A. Zachariadou, "Süleyman Çelebi in Rumili and the Ottoman Chronicles", Der Islam 60 (1983), s. 268-296.',None,'Doğrudan okunamadı; yalnızca atıf yoluyla.', r'Zachariadou'),
 ('BIRINCIL-AKTARIM','birincil','ikincil','Dönem kaynakları (Clavijo, Dukas, Khalkokondyles, Konstantin Kostenečki, Âşıkpaşazâde, Enverî, anonim Tevârîh, Hoca Sâdeddin, Yezdî, İbn Arabşah, İbn Hacer, Sagredo ve Zeno raporları).',None,'Hiçbiri doğrudan okunmadı; yalnızca adı verilen çalışmaların aktarımıyla. Hangi kaynağın kim tarafından aktarıldığı kaydın kaynak metninde yazılıdır.', r'(Clavijo|Dukas|Khalkokondyl|Chalkokondyl|Kostene|APZ|Aşıkpaşazade|Âşıkpaşazâde|Enverî|Sâdeddin|Yezdî|Arabşah|İbn Hacer|Sagredo|Zeno|Ahvâl|anonim)'),
 ('OYUN-V1','makale','kismi','FETRET oyununun mevcut tarih veritabanı: public/games/fetret/veri/tarih_verisi.json (1 Aralık 2026; ağırlıkla TDV İslâm Ansiklopedisi ve Wikipedia\'ya dayanır).','https://github.com/tayaz-maker/tariklab','Bu turda yeniden doğrulanmayan kişi kayıtlarının devralındığı yer. TTK kaynağı değildir; bu kayıtlar C güvenlidir ve doğrulama bekler.', None),
 ('ON-ARASTIRMA','makale','kismi','Proje sahibinin ön araştırma derlemesi: docs/fetret/arastirma/KULLANICI-on-arastirma.md (Aralık 2026; kaynak adı verir, sayfa vermez).','https://github.com/tayaz-maker/tariklab','Yalnızca başka kayıtla doğrulanamayan kişilerde, kaydın nereden geldiğini göstermek için kullanılır. TTK kaynağı değildir; bu kayıtlar C güvenlidir.', None),
]
NUSHA = 'Proje sahibinin sağladığı dijital nüsha (yeniden dizilmiş metin). Bölüm sonlarında TTK baskısının sayfa aralığı yazılıdır; basılı nüsha görülmedi.'
KS = {k[0]: dict(tur=k[1], erisim=k[2], kunye=k[3], **({'url': k[4]} if k[4] else {}), **{'not': k[5]}) for k in K}

KS['TTK-UZUNCARSILI-OT1']['nusha'] = NUSHA

def eslestir(parca):
    for k in K:
        if k[6] and re.search(k[6], parca): return k[0]
    return None

# ---- araştırma kayıtlarını oku
REC = {}
for kisa, dosya in [('R1','R1-belleten-ttk.md'),('R2','R2-kronoloji-1402-1405.md'),('R3','R3-kronoloji-1406-1421.md'),('R5','R5-uzuncarsili-ot1.md')]:
    t = open(os.path.join(AR, dosya), encoding='utf8').read()
    for i, r in enumerate(re.split(r'\n### ', t)[1:]):
        r = re.split(r'\n## ', r)[0]
        al = lambda a: ((re.search(r'- ' + a + r': *(.*)', r) or [None, ''])[1]).strip()
        REC[f'{kisa}.{i}'] = dict(baslik=r.split('\n', 1)[0], iddia=al('iddia'), tarih=al('tarih'), ttk=al('ttk_kaynak'), erisim=al('erisim'),
                                  tam=al('tamamlayici_kaynaklar'), fark=al('farkli_anlatimlar'), guven=al('guven')[:1], nott=al('not'), ham=r, dosya=dosya)

def parcalar(m):
    return [p.strip() for p in re.split(r';\s*', m) if p.strip() and not re.match(r'^yok\b', p.strip())]

def kaynak_blogu(refs):
    """Kayıt(lar)dan ttk bloğu, tamamlayıcı kaynaklar ve farklı anlatımlar üretir."""
    ttk, diger, fark, notlar, ham = [], [], [], [], {'ttk': [], 'tamamlayici': [], 'farkli': []}
    for ref in refs:
        r = REC[ref]
        if r['ttk'] and not r['ttk'].startswith('yok'): ham['ttk'].append(r['ttk'])
        if r['tam'] and not r['tam'].startswith('yok'): ham['tamamlayici'].append(r['tam'])
        if r['fark'] and not r['fark'].startswith('yok'): ham['farkli'].append(r['fark'])
        for p in parcalar(r['tam']):
            k = eslestir(p)
            if k and not k.startswith('TTK-') and k not in [d['kaynak'] for d in diger]: diger.append({'kaynak': k, 'yer': p[:160]})
        for p in parcalar(r['ttk']):
            k = eslestir(p)
            if not k: continue
            if not k.startswith('TTK-'):
                if k not in [d['kaynak'] for d in diger]: diger.append({'kaynak': k, 'yer': p[:160]})
                continue
            if k in [a['kaynak'] for a in ttk]:
                if ref.startswith('R5'):
                    for a in ttk:
                        if a['kaynak'] == k: a['yer'] = p[:200]
                continue
            ttk.append({'kaynak': k, 'yer': p[:200]})
        if ref == refs[0] or ref.startswith('R5'):
            for p in parcalar(r['fark']):
                if '→' not in p: continue
                sol, sag = p.split('→', 1)
                ks = []
                for q in re.split(r',| ve |/', sol + ' '):
                    k = eslestir(q)
                    if k and k not in ks: ks.append(k)
                if not ks:
                    k = eslestir(p)
                    if k: ks = [k]
                if ks and sag.strip(): fark.append({'anlatim': (sol.strip() + ' → ' + sag.strip())[:420], 'kaynaklar': ks})
    # aktaran: tam metni okunmamış TTK kaynağına atıf, okunan bir çalışma üzerinden olmalı
    okunan = [a['kaynak'] for a in ttk if KS[a['kaynak']]['erisim'] == 'tam_metin'] + [d['kaynak'] for d in diger if KS[d['kaynak']]['erisim'] == 'tam_metin']
    temiz = []
    for a in ttk:
        if KS[a['kaynak']]['erisim'] != 'tam_metin':
            if not okunan: continue
            a['aktaran'] = okunan[0]
        temiz.append(a)
    ttk = temiz
    if any(KS[a['kaynak']]['erisim'] == 'tam_metin' for a in ttk): durum = 'tam_metin'
    elif ttk: durum = 'ikincil_atif'
    else: durum = 'dogrulanamadi'
    return dict(ttk={'durum': durum, 'atiflar': ttk}, kaynaklar=diger, fark=fark, ham=ham)

def guven_ayarla(g, blok, fark_var):
    n = len({a['kaynak'] for a in blok['ttk']['atiflar']} | {d['kaynak'] for d in blok['kaynaklar']})
    if g not in 'ABC' or not g: g = 'C'
    if g == 'A' and (n < 2 or fark_var): g = 'B'
    return g

exec(open(os.path.join(os.path.dirname(__file__), 'spec.py'), encoding='utf8').read())

# ---- kronoloji
kayitlar = []
for s in OLAYLAR:
    kid, refs, tarih, kes, kat, kap, tr, en, pl, kisiler, vars_ = s
    refs = refs.split(',') + [x for x in EK.get(kid, '').split(',') if x]
    r = REC[refs[0]]
    blok = kaynak_blogu(refs)
    fark = blok['fark'] if len(blok['fark']) >= 2 else None
    g = guven_ayarla(r['guven'], blok, bool(fark))
    if not blok['ttk']['atiflar'] and not blok['kaynaklar']:
        print('KAYNAKSIZ', kid); continue
    notu = r['nott'] or 'Ayrıntı araştırma kaydındadır.'
    if blok['ttk']['durum'] == 'dogrulanamadi': notu = 'TTK kaynağı doğrulanamadı. ' + notu
    k = dict(id=kid, tarih={'deger': tarih, 'kesinlik': kes}, kategori=kat, kapsam=kap, baslik={'tr': tr, 'en': en, 'pl': pl},
             ozet={'tr': ' '.join(REC[x]['iddia'] for x in refs if REC[x]['iddia'] and (not x.startswith('R5') or refs[0].startswith('R5')))}, guven=g, ttk=blok['ttk'], kaynaklar=blok['kaynaklar'])
    if fark:
        k['farkliAnlatimlar'] = fark
        k['varsayilan'] = vars_ or f'Oyun, özet alanındaki anlatımı ve {tarih} tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.'
    r5 = [REC[x]['iddia'] for x in refs if x.startswith('R5')]
    if r5 and not refs[0].startswith('R5'): k['ttkAnlatimi'] = {'tr': ' '.join(r5)}
    r5n = [REC[x]['nott'] for x in refs[1:] if x.startswith('R5') and REC[x]['nott'] and REC[x]['nott'] != 'yok']
    if r5n: notu = notu + ' Uzunçarşılı okuması: ' + ' '.join(r5n)
    if kisiler: k['kisiler'] = ['kisi.' + x for x in kisiler.split()]
    k['not'] = notu
    k['kaynakMetni'] = blok['ham']
    k['arastirmaKaydi'] = [f"{REC[x]['dosya']} › {REC[x]['baslik']}" for x in refs]
    kayitlar.append(k)

def bas(d):
    m = re.match(r'(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?', d); return int(m[1]) * 10000 + int(m[2] or 1) * 100 + int(m[3] or 1)
kayitlar.sort(key=lambda k: bas(k['tarih']['deger']))

# ---- karakterler
oyun = json.load(open(os.path.join(KOK, 'public/games/fetret/veri/oyun_verisi.json'), encoding='utf8'))
eski = {k['id']: k for k in json.load(open(os.path.join(KOK, 'public/games/fetret/veri/tarih_verisi.json'), encoding='utf8'))['kisiler']}
sehz = {s['id']: s for s in oyun['sehzadeler']}
kisiler, dusen = [], []
for p in KISILER:
    pid, tr, en, pl, grup, desen, dogum, olum, rol, ek = p
    refs_ttk = [ref for ref, r in REC.items() if re.search(desen, r['iddia'] + ' ' + r['ttk'] + ' ' + r['baslik'])]
    refs_hep = [ref for ref, r in REC.items() if re.search(desen, r['ham'])]
    eskid = ek.get('eski')
    b1 = kaynak_blogu(refs_ttk[:6]) if refs_ttk else dict(ttk={'durum': 'dogrulanamadi', 'atiflar': []}, kaynaklar=[], fark=[], ham={})
    b2 = kaynak_blogu(refs_hep[:8]) if refs_hep else dict(kaynaklar=[], ttk={'atiflar': []})
    diger = b1['kaynaklar'][:]
    for d in b2['kaynaklar']:
        if d['kaynak'] not in [x['kaynak'] for x in diger]: diger.append(d)
    if eskid and eskid in eski and not refs_hep: diger.append({'kaynak': 'OYUN-V1', 'yer': f'kisiler › {eskid}'})
    if not diger and not b1['ttk']['atiflar']:
        diger.append({'kaynak': 'ON-ARASTIRMA', 'yer': 'Bölüm 3-4 (kişiler)'}); refs_hep = []
    n = len({a['kaynak'] for a in b1['ttk']['atiflar']} | {d['kaynak'] for d in diger})
    g = ek.get('guven') or ('C' if not refs_hep else ('A' if len(refs_ttk) >= 3 and n >= 2 else 'B'))
    k = dict(id='kisi.' + pid, adlar={'tr': tr, 'en': en, 'pl': pl}, grup=grup,
             dogum={'tarih': dogum, **({'guven': 'C'} if dogum else {})},
             olum=({'tarih': olum[0], 'tip': olum[1], 'yer': olum[2], 'guven': olum[3]} if olum else {'tarih': None}),
             rol={'tr': rol}, oynanabilir=pid in sehz)
    for a in ('baba', 'anne', 'esler', 'cocuklar', 'taraf'):
        if a in ek: k[a] = ek[a]
    if eskid: k['mevcutOyunKimligi'] = eskid
    if pid in sehz:
        b = sehz[pid]['beceri']
        k['oyun'] = dict(istatistik=dict(diplomasi=ek['dip'], idare=b['yonetim'], askerlik=b['savas'], entrika=b['entrika'], ilim=b['ilim']),
                         ozellikler=sehz[pid].get('ozellikler', []) or ['belirsiz'], gerekce=ek['gerekce'])
    k.update(guven=g, ttk=b1['ttk'], kaynaklar=diger)
    kayit_no = sorted(set(refs_hep))[:12]
    k['not'] = ek.get('not', '') + (' ' if ek.get('not') else '') + (
        'Kaynaklar, kişinin adının geçtiği araştırma kayıtlarından toplanmıştır (kayıt eşleşmesi); kişi düzeyinde ayrı sayfa eşlemesi yapılmamıştır.' if refs_hep
        else 'TTK kaynağı doğrulanamadı. Bu kayıt mevcut oyun verisinden devralındı ve bu turda yeniden doğrulanmadı; doğrulama bekliyor.')
    if kayit_no: k['arastirmaKaydi'] = kayit_no
    kisiler.append(k)

kullanilan = set()
for k in kayitlar + kisiler:
    for a in k['ttk']['atiflar'] + k['kaynaklar']:
        kullanilan.add(a['kaynak']); kullanilan.add(a.get('aktaran'))
    for f in k.get('farkliAnlatimlar', []): kullanilan.update(f['kaynaklar'])
for kid in KS:
    if kid not in kullanilan: KS[kid]['kullanim'] = 'kunye_dogrulama'

os.makedirs(CIKTI, exist_ok=True)
yaz = lambda ad, v: open(os.path.join(CIKTI, ad), 'w', encoding='utf8').write(json.dumps(v, ensure_ascii=False, indent=2) + '\n')
ust = dict(surum=1, uretim='2026-12-03', kaynakKurali='Esas kaynak Türk Tarih Kurumu yayınlarıdır; diğer kaynaklar tamamlayıcıdır. TTK ile başka kaynak çelişirse TTK anlatımı varsayılandır ve fark farkliAnlatimlar alanına yazılır. Okunmayan kaynak okunmuş gibi gösterilmez.')
yaz('kaynaklar.json', dict(**ust, kaynaklar=KS))
yaz('kronoloji.json', dict(**ust, kayitlar=kayitlar))
yaz('karakterler.json', dict(**ust, kisiler=kisiler))
print('olay', len(kayitlar), 'kisi', len(kisiler), 'dusen', dusen)
