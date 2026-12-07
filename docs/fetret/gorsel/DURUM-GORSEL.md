# FETRET · Kol B durumu (görsel tasarım, harita, arayüz)

Kol B'nin durum kaydı. `docs/fetret/DURUM.md` motor ve içerik kolunundur; Kol B oraya yazmaz.
Her PR yalnız kendi bölümünü günceller.

## Tasarım sistemi (#372, PR-2a)

| İş | Dosya | Durum |
|---|---|---|
| Tasarım jetonları, temel sınıflar, şehzade desenleri | `public/games/fetret/tasarim/` | Oyuna henüz bağlı değil |
| Yazı tipleri (Spectral, Cormorant Garamond; OFL, kendi sunucumuzda) | `varlik/yazi/` | TR ve PL harf testi geçiyor |
| Arayüz simgeleri (89), sancaklar (21), süsler (4), dokular (4) | `varlik/ikon/`, `simge/`, `sus/`, `doku/` | Grok sürümleriyle karşılaştırıldı (K-117) |
| Önizleme sayfası ve testler | `onizleme/tasarim.html`, `scripts/fetret-tasarim*.mjs` | Tarayıcı testi CI'a eklenmedi (iş akışı değişikliği proje sahibinde) |
| Merkezî varlık kaydı | `docs/ip/ASSET_REGISTER.csv`, `docs/fetret/IHTILAL_ARCHIVE_CONTINUITY_2026-10-20.json` | A004 güncellendi, A027-A030 eklendi; IHTILAL arşiv testi süreklilik kaydıyla (Racon'daki gibi) |

## Görseller (#374)

| İş | Dosya | Durum |
|---|---|---|
| Grok görsellerinin denetimi ve WebP dönüşümü | `docs/fetret/gorsel/`, `varlik/portre`, `olay` | İki tur denetim (batch 1-34; PARTİ 7 ve `ffc02ebc`). 100 görsel geçti ve dönüştürüldü: 69 portre, 31 olay, 269 dosya |
| PARTİ 8 portreleri (`06a7785f`) | `docs/fetret/gorsel/DENETIM.md`, `varlik/portre` | 9 portre denetlendi: 6 geçti ve dönüştürüldü (18 dosya; portre toplamı 75), 3 portre sonraki partiye (tek satırlık düzeltmeler yazılı) |
| PARTİ 8 (Grok'a gidecek) | `docs/fetret/gorsel/DENETIM.md` | 24 dosya, metin hazır; `kr.musa_culus` Fable'ın tarih denetimini bekliyor; kapak PARTİ 8'de, og kapaktan kırpılacak |
| Ham klasör ile dönüştürülmüş set | `docs/fetret/gorsel/DENETIM.md` | Fazla dosya 0, eksik boy 0, eski hamdan üretilmiş dosya 0; dönüştürülmeyen 26 boyalı görselin her birinin nedeni yazılı |
| Kontak sayfaları | `docs/fetret/gorsel/kontak/portreler.png`, `olaylar.png`, `parti9.jpg` | Yenilendi; rozetler `denetim.json`'dan |
| Merkezî varlık kaydı | `docs/ip/ASSET_REGISTER.csv` (A031) | 269 görsel ve kaynak kaydı; süreklilik kaydındaki `currentSha256` güncellendi |
| İkinci ham parti (PR #379, `varlik/ham2/`) | `varlik/menu`, `sahne`, `son`; `docs/fetret/gorsel/DENETIM.md` | PARTİ 9 tek geçişte denetlendi: 12 geçti ve dönüştürüldü (24 dosya; A033). PARTİ 10 (5 dosya): 3 geçti ve dönüştürüldü (6 dosya), `sahne.suleyman_edirne` ve `sahne.mehmed_amasya` yeniden çizime (cümleler DENETIM.md'de). Son görselleri arayüz v2'nin oyun sonu penceresinde |

## Harita sürüm 2 (#377)

| İş | Dosya | Durum |
|---|---|---|
| Harita sürüm 2 (`?harita=v2`; sürüm 1'e dek `?v2=1`) | `arayuz/harita-v2.*`, `veri/harita-v2.json` | PR-2b (K-118); komşuluk ve alan testi, tarayıcı testi (etiket çakışması 0), ölçüm `docs/fetret/gorsel/harita/` (kaydırma, çimdik, teker 60 fps; 4 kat yavaş işlemci); Fable'ın tarih denetimi (14 madde) uygulandı (K-119): yaklaşık sınırlar kesik-noktalı, kaydı olmayan yerler "?", notlar ve kaynaklar `veri/harita-v2-tarih.json` ve açılır lejantta; ekran görüntüleri `docs/fetret/gorsel/harita/tarih-*.jpg`. Varlık kaydı A006 notu ve A032 |

## Arayüz sürüm 2

| İş | Dosya | Durum |
|---|---|---|
| Arayüz kabuğu: üst çubuk ve HUD portresi, senaryo ve şehzade seçimi, olay penceresi, ipucu sistemi, alt çekmece, sekmeler, v3 harita | `arayuz/v2/` (ayrı sayfa) | Sürüm 1'den beri varsayılan (K-120): eski sayfa bayraksız ziyareti buraya yollar, eski arayüz `?v2=0` ile. Divan kararları salt okunur, yedi panel boş, kayıt ve anlatıcı yok. Sözleşme ve sapmalar: `docs/fetret/gorsel/ARAYUZ-V2.md` |
| Durum bağdaştırıcısı (durumu okuyan tek dosya) | `arayuz/v2/durum-adaptoru.js` | Bugünkü motorla ve motor yığınıyla (`e34b29f2`) çalışıyor; 20 test iki motorda da geçiyor |
| Başlangıç akışı (Senaryo seç → Şehzade seç → Başla) ve `senaryo.json` | `arayuz/v2/secim.js`, `arayuz/v2/senaryo.json` | Motorun senaryosuna bağlandı (PR #393/#394): ad, açıklama, Sıkı/Esnek akış seçimi, rozet ve zafer oranı, kısa özet, tarih özeti, saray dilinde tanıtım; Divan kartında motorun karar sözü. Motor senaryo vermezse senaryo.json'daki ad ve açıklama; yer tutucu yok (ARAYUZ-V2.md §10) |
| Divan karar kartları (sade başlık, tek satır etki, bedel, "Eski adı") | `arayuz/v2/sekme.js`, `arayuz/v2/metin.js` | Kuruldu; salt okunur (ARAYUZ-V2.md §11) |
| Mobil test matrisi (9 boy + incelemeden 568x320 ve 480x320, × 6 durum + 2 yük durumu; davranış denetimleri) | `scripts/fetret-mobil-matris.mjs` | İki motorda da 66/66 durum ve 2 yük durumu temiz, davranış denetimleri geçiyor; öz sınama 12/12. Çok ajanlı incelemenin 16 bulgusu ve iki doğrulama turunun 11 + 10 bulgusu ve dördüncü turun 4 ipucu bulgusu (artı dokunmatikte açık kalan ipucu) düzeltildi; açık kalanlar ARAYUZ-V2.md §8.3'te. CI'a eklenmedi (iş akışı proje sahibinde) |
| Bağlama (eski arayüzün yerine) ve Fable'ın panellerini şıklaştırma | — | Motor yığını main'e birleşince |

## Sürüm 2 (dal `fetret/surum-2`): nerede kaldım

Son güncelleme: 7 Aralık 2026. Yeni oturum buradan devam eder.

| Faz | Durum |
|---|---|
| Faz 0 ölçüm | Tamam. `scripts/fetret-harita-perf.mjs`, sonuç `docs/fetret/gorsel/surum-2/faz0-olcum-svg.json`. SVG haritada hareket sırasında kare p95 17,6-18,6 ms (hedefte); donma teker/çimdik BİTİNCE: 112-124 ms uzun görev (yazı ölçümü, zorunlu yerleşim) ve yeniden rasterleme; ilk boyama 2416 ms; 2329 DOM öğesi |
| Faz 1 harita motoru | Sürüyor. Pişirme betiği hazır (`scripts/fetret-harita-pisir.mjs`): statik katmanlar 3 düzeyde 512 px WebP döşeme (`varlik/harita/doseme/`, 164 dosya, 2,7 MB), `onizleme.webp`, işaret atlası `isaret.webp`, `veri/harita-tuval.json` (244 KB; yazı ölçüleri, sancak yolları, süs engelleri içinde). SIRADAKİ: `arayuz/harita-tuval.js` (Canvas 2D çizici; tasarım aşağıda), bağdaştırıcıda varsayılan yapma (`?harita=v3` SVG'ye geri dönüş yolu olarak kalır), testler, perf kapısı |
| Faz 2-4 | Başlamadı. Alt ajanlar kota sınırına takıldı (7 Aralık), hiçbir dosya değişmedi |
| Faz 5 | Başlamadı |

Tuval çizici tasarımı (kararlar): her karede yeniden çizim (CSS dönüşümü yok); döşemeler `createImageBitmap` ile, en çok
~48 döşeme bellekte; siyasi katman (boya, desen, bant, sınır) ayrı tuvale çizilip `multiply` ile basılır, görünüm
değişmedikçe önbellekten; yazılar ekranda sabit boyda, kutuları pişirilmiş harf genişliklerinden hesaplanır (ölçüm yok),
çakışma çözümü salt aritmetik; il seçimi 0,5 px/birim gizli kimlik ızgarasından; klavye ve ipucu için görünmez
`[data-il]` düğmeleri (erişilebilirlik çapaları). Mantık yardımcıları `harita-v3-guc.js`'ten aynen kullanılır.

Grok teslimleri (7 Aralık): `assets/fetret-gorseller-3` (ham3, PARTİ 11, 50), `-6` (ham6, 22; yeniden çizimler
`ham6/yeniden/`), `-7` (ham7, 73), `-8` (ham8, PARTİ 16). `-9` (ham9, PARTİ 17 düzeltmeleri) bekleniyor. Gelene kadar
KULLANILMAYACAKLAR: ham3 `kr.manuel_doner`, `kr.rehineler`, `kr.suleyman_rumeliye_doner`, `kr.isa_donusu`; ham6
`kr.son_gecis`, `yeniden/kapak.2` (Viking görünümlü gemi); `genel.yangin`; `minyatur.tahtta.3`; `kr.musa_culus`;
`panel.cerceve.1`; `dugme.1/.2`; `doku.ipek_lacivert`, `doku.ceviz`; `muhur.2`. Ayrıca denetlenecek: ham3
`kr.stefan_belgrad`, ham6 `genel.iddiaci`. ham7 ikonlarının zemini hafif degrade (anahtarlamada hesaba kat).
Faz 5'ten önce: `data/kronoloji.json` ile Tarihî Senaryo olay/karar tarihlerinin hafif denetimi.

## Kural

Motor yığını (#357 ve sonrası) birleşene dek `arayuz/` ve `stil.css` altındaki var olan dosyalara dokunulmaz.
