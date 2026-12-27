# Yayın ve işletme

## Kısaca

`main` dalına giren değişiklik, denetimler yeşilse, kendiliğinden yayına çıkar. Tek yer var: Cloudflare Workers, `tariklab`
adlı Worker. İkinci bir Worker açılmaz. `main` geçmişi ezilmez; hata olursa geri alan yeni bir commit atılır.

| Adres | Ne |
| --- | --- |
| `https://www.tariklab.com` | Site. Çıplak `tariklab.com` buraya yönlenir |
| `https://tariklab.tayaz29.workers.dev` | Aynı site, yedek adres |

Dalların kendi önizleme adresi yok; 24 Aralık 2026'da kapatıldı.

## Cloudflare Workers Builds

| Ayar | Değer |
| --- | --- |
| Depo, dal | `tayaz-maker/tariklab`, `main` |
| Kurma komutu | `npm run build` |
| Yayın komutu | `npm run deploy:cloudflare` |
| Diğer dallar | Kurulmaz; önizlemeler 24 Aralık 2026'da kapatıldı |

`deploy:cloudflare` yayına çıkmadan önce aynı commit için `ci`, `tc-job-start-outcome` ve `boardworld-quality` denetimlerinin
geçtiğini, bir de `main`'in o arada ilerlemediğini kontrol eder; biri eksikse yayını durdurur. O zaman denetim bitince Cloudflare'de
aynı kurulum bir kez yeniden başlatılır. Yayından sonra **Cloudflare production acceptance** iş akışı, commit numarası verilerek
çalıştırılabilir: iki adreste de oyun dosyalarını tek tek karşılaştırır ve oyunları gerçekten oynar.

`wrangler.json` kök ayardır, kurulum onu `.output/server/wrangler.json` içine katar. `keep_vars: true` panelde yazılı değişkenleri korur.
`vercel.json` yalnız eski Vercel bağlantısının bu depoyu kurmasını engeller; o bağlantı Vercel'den kesilirse silinebilir.

## Cloudflare dakikaları

Sahibin bütün projeleri ayda 3.000 kurulum dakikasını paylaşır. Bu depoda dakikayı yalnız `main`'e giren yayın yer, her biri
yaklaşık bir buçuk dakika; dala gönderim yemez, dal önizlemeleri 24 Aralık 2026'da kapatıldı. Dakikalar biterse site açık kalır, yalnız yeni
yayınlar ay dönene kadar çıkmaz. Bunun için biten işe tek yayın yapılır. Açık bir PR'a giden her gönderi GitHub testlerini baştan
koşturur; onlar da boşuna koşmasın diye işler önce kendi bilgisayarında denenir, dala bitince tek seferde gönderilir. Kural
`AGENTS.md` içinde.

## Telefondaki kopya

Derlemenin son adımı (`scripts/release-files.mjs`) yayına giden her oyun klasörünün özetini `surum.json` içine, dosya listesini
`surum/<oyun>.json` içine yazar. Sitenin arka plan işçisi (`public/sw.js`) açılışta yalnız `surum.json`'u sorar; yayın değişmediyse
oyunu telefondaki kopyadan açar, değiştiyse yeni dosyaları yeni bir depoya alır. İki yayının dosyaları birbirine karışmaz. Cevap
1,2 saniyede gelmezse eldeki tam kopya açılır. `surum.json` yoksa işçi eskisi gibi her dosyayı ağdan sorar.

## Eski dallar

GitHub'da **Actions → Eski dalları sil → Run workflow**. Yalnızca işi `main`'de ya da kapanmış PR'ında duran, bir gündür dokunulmamış
dalları siler; `archive/` ve `assets/` dallarına, açık PR'lara ve başka yerde olmayan işlere dokunmaz (`scripts/old-branches.mjs`).
Kendiliğinden hiç çalışmaz. Silinen bir dal, PR sayfasındaki **Restore branch** ile geri gelir.

## Gizli anahtarlar

Hepsi Cloudflare panelinde durur, depoda yoktur, hiçbiri zorunlu değildir.

| Değişken | Ne işe yarar |
| --- | --- |
| `ANTHROPIC_API_KEY`, `XAI_API_KEY` | Oyunlarda kısa yapay zekâ sözleri ve FETRET'in anlatısı. Yoksa oyunlar kendi yazılı sözlerini kullanır |
| `AI_MODEL`, `AI_DISABLED`, `AI_DAILY_LIMIT` | Model seçimi, tamamen kapatma, günlük sınır |

`DATABASE_URL` ve `BETTER_AUTH_SECRET` artık okunmuyor; panelden silinebilir.

## Çete Savaşları hesabı

İsteğe bağlı e-posta hesabı ve bulut kaydı Supabase'dedir: adres ve herkese açık anahtar `src/lib/supabase.ts` içinde, tablolar
`supabase/schema.sql` dosyasında. Yönetici anahtarı siteye hiçbir zaman girmez. Tarayıcıdaki oturum anahtarının adı
(`cete-sb-auth`) değişirse herkes hesabından düşer. Dönüş adresleri yalnız `www.tariklab.com` ve `workers.dev` olabilir.
E-postalar Supabase üzerinden `noreply@tariklab.com` adresiyle gider.

## Ziyaretçi sayımı

Yok. `src/lib/analytics.ts` olayları yalnız oyuncunun kendi tarayıcısında tutar; sayfaya bir gün Plausible eklenirse ona da iletir.
