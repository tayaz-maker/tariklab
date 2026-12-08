# FETRET sürüm 2: Tarihî Senaryo tarih denetimi (hafif)

Tarih: 8 Aralık 2026. Kapsam: `veri/kartlar.json` içinde `tarihRef` taşıyan ve bir zaman penceresi olan kartlar
(`kosul.tarih` ya da `kosul.tur`; tur 1 = 1 Eylül 1402, her tur üç ay). Karşılaştırılan: `docs/fetret/data/kronoloji.json`
kaydının tarihi (gün, ay, yıl ya da aralık). Betik: `node scripts/fetret-tarih-pencere-denetle.mjs`.

Sonuç: **tarih hatası bulunmadı.** Pencereli 124 kartın 113'ünün penceresi dayandığı kaydın tarihiyle doğrudan
örtüşüyor. Kalan 11 kart aşağıda; hiçbiri veri düzeltmesi gerektirmiyor. Motora ve kartlara dokunulmadı.

| Kart | Kartın penceresi | Kronoloji kaydı | Değerlendirme |
|---|---|---|---|
| `t1_kacis_yolu`, `t1_bogazi_gecmek`, `t1_bursa_hazinesi`, `t1_bursa_yagmasi` | Eylül-Ekim 1402 | Temmuz sonu-Ağustos 1402 (kaçış, Bursa, yağma) | Oyun 1 Eylül 1402'de başlar; kartlar olanın haberini ve ardını oynatır. Tasarım gereği |
| `emanet_sehzade` | Haziran 1403'ten | `kr.musa_serbest` Mart-Mayıs 1403 | Bir gün fark; olayın hemen ardı |
| `uc_beyleri_homurdaniyor` | Mart 1403'ten | `kr.gelibolu_hukumleri` Ocak-Şubat 1403 | Antlaşmanın tepkisi; ardından gelmesi doğru |
| `b_gelibolu_baskini` | Mart-Ağustos 1410 | `kr.yanbolu` 13 Şubat 1410 | 16 gün fark; Yanbolu'nun ardı |
| `b_sigismund_golgesi` | Aralık 1404-Şubat 1406 | `kr.stefan_belgrad` 1403 | Kart Belgrad'ın başkent yapılmasını (1405 başı, kartın kaynak notu) oynatır; kayıt alınışı verir. Tutarlı |
| `b_sivrihisar` | Mart 1409-Kasım 1410 | `kr.suleyman_bati_anadolu` 1405..1407 | Kartın notu olayı Musa'nın Rumeli'ye geçişine (1409-1410) bağlar; kayıt geniş bir sefer dönemini toplar. Kart kendi kaynağıyla tutarlı |
| `b_ohri_sancagi` | Eylül 1409-Ağustos 1410 | `kr.suleyman_bati_anadolu` 1405..1407 | Kartın notu atamayı 1410'a koyar (Dukas üzerinden); kaydın özeti aynı atamayı 1405-1407 başlığında anar. **Kaynaklar ayrışıyor**; kart kendi notuyla tutarlı |
| `c_meh_beylerbeyi_kapinda` | Mart 1411-Mayıs 1413 | `kr.musa_adamlari` Temmuz-Aralık 1413 | Kart 1411'deki saf değiştirmeyi oynatır; kayıt Musa'nın adamlarının sonraki akıbetini verir. Tutarlı |

Öneri (zorunlu değil, veri işi): `b_ohri_sancagi`, `b_sivrihisar` ve `c_meh_beylerbeyi_kapinda` kartlarının `tarihRef`
alanı olayın kendi tarihini taşıyan ayrı kronoloji kayıtlarına bağlanabilir (Cüneyd'in Ohri'ye atanması, Karaman'ın
Sivrihisar'ı alması, Mihaloğlu'nun 1411'de saf değiştirmesi). Böyle kayıtlar bugün kronolojide yok; uydurulmadı.

Sınır: zaman penceresi olmayan tarihî kartlar (koşulu bayrak, sahiplik ya da kişi durumuna bağlı olanlar) bu
denetimin dışında; onların sırası motorun bayraklarıyla korunur (`scripts/fetret-motor-tarihref.test.mjs`).
