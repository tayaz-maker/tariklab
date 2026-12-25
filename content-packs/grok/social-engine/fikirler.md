# SOCIAL ENGINE — fikirler

D8c’nin (PR #550) yaptığı işler burada yok: kedi, köpek, kulüp, seçim, meclis, aidat, Q, kurye hediyesi, taş-kâğıt-makas, rozet. Hepsi D9 ya da mevcut iş/para/hukuk üstüne biner. Süs olanı yazmadım.

## [en iyi] 1. Boş günün faturası

**Ne.** Ajandadaki “boş” cumartesi sabahı boş değildir. Tutulan yer (sinema, salon, Sikkale) ile o gün gelecek tek iş (Şükran’ın kira saati, Zeki’nin dolu salon, Kadir’in düğün tepsisi) aynı saate düşer. Oyun ikisini birden göstermez; biri seçilince diğeri akşam kapıda durur.

**Oyuncu ne yaşar.** Bileti alır, deniz iyidir, akşam kapıda ya Şükran ya da patron vardır. Bahane hazırdır, tutmaz. Gitmeyen yer de birini boşa çıkarmıştır: çağırdığın kişi tek sandalyede kalır.

**Sistem.** D1 boş zaman + ajanda + kira (`RENT`) + iş anları (`moments`). İki takvim çakışınca biri `n` (patron), biri ilişki yer.

**Zorluk.** Orta.

**Risk.** Ceza her boş güne yapışırsa oyuncu evden çıkmaz. Kural: çakışma seyrek, önceden bir ipucu (ajandada ince yazı), kaçırılan günün bedeli para değil bir cümle.

## [en iyi] 2. Bedenin yalanı

**Ne.** Salon ve diyet portreyi düzeltir (`folk.ts`: omuz, bel, göz altı). Aynı hafta uyku ve sabır düşer. İş anındaki zar, görünen kasla değil uykusuz elle atılır. Ayna yalan söyler, tepsi söylemez.

**Oyuncu ne yaşar.** Hoca Basri “bir set daha” der. Kabul: pazartesi fotoğraf iyi, salı kasa on dört lira şaşar. Ret: beden yerinde sayar, Basri üyeliği “boşa” yazar, ay sonu konuşması gelir.

**Sistem.** D9 beden + iş anı zarı + uyku + ayna/portre. Üyelik parası 2017 bandı; kesin rakamı Claude kaynak göstermeden kilitlemesin.

**Zorluk.** Orta.

**Risk.** Diyet ve ilaç ödüllendirilirse paket metnine ters. Abartı antrenman ödül değil, ertesi günkü elin titremesi.

## [en iyi] 3. Seyirci kalmak da seçim

**Ne.** Sokakta üç iş kendiliğinden olur: Halil fenalaşır, iki kişi itişir, bir el çantaya gider. Kimse görev vermez. Karışmak kadar geçmek de deftere yazılır. Geçen, ertesi gün o kişinin `OWN` cümlesini duymaz; duyan başkasıdır.

**Oyuncu ne yaşar.** Rıhtımda Halil oturağa yaslanır. Yetişirsen Zeki’nin saatine geç kalırsın, Halil akşam tavlada senin adını anmaz, İsmet anlar. Geçersen vaktinde iştesin; akşam “gören olmuş” diye bir cümle, kimseden selam eksik.

**Sistem.** D9 sokak olayı + `REMARK` + işe geç kalma + İsmet/Halil ilişkisi. Polis çağrısı (Kenan) ayrı kapı: ifade iki saat, dosya açılmaz, sokak “giden” der.

**Zorluk.** Zor. Üç olay aynı gün gelirse gürültü olur; haftada en çok bir.

**Risk.** Vicdan dersine dönerse çöpe. Metin “iyi ettin” demesin. Sonuç bir kişinin bir cümlesi eksik kalsın, madalya değil.

## 4. Ozan’ın akşamı tek

**Ne.** Gitar dersi Ozan’da. Aynı saat Emre’nin. İkinizden biri tabureye oturur.

**Oyuncu.** Dersi alırsın, Emre akşam tezgâhta çalmaz, Hatice “iyi oldu” der, Emre demez. Bırakırsan Ozan küser ama küslüğü şarkının sözüne koyar; ertesi akşam meydanda duyarsın.

**Sistem.** D9 hobi basamağı + Emre/Hatice/Ozan üçgeni + akşam `work_busk`.

**Zorluk.** Kolay.

**Risk.** Ozan’ı kıskanç hoca klişesine düşürmek. O kıskanmaz; saati yoktur, onu böler.

## 5. Avcı Kemal’in düzgün kapısı

**Ne.** Ruhsatı olan poligonda bir el atar. Yanındaki adam “sen temizsin, bir gece bende dursun” der. Silah oyunda zaten var; bu sahne yasal kapıdan yasadışı cümleye bir eşik.

**Oyuncu.** Seyretmek bedava, ruhsatla atışın bedeli fişek ve Kemal’in defteri. Adamın teklifini almak gece aranma zarına yazılır. Reddetmek Kemal’i değil adamı hatırlar; bir daha poligonda o kulvar kapalı.

**Sistem.** Avcı Kemal ruhsatı + `law` + D9 atış. Arka kapıdaki tezgâhın kopyası değil: buraya ruhsatsız girilmez, mal da satılmaz.

**Zorluk.** Zor.

**Risk.** Ruhsatı “suç anahtarı” yapmak temiz yolu öldürür. Teklif seyrek, Kemal teklifi duymaz; duyarsa senin dosyan değil onun dükkânı yanar, onu yazma.

## 6. Yanlış hediye, doğru fiyat

**Ne.** Çiçek (Amgülü) herkese yaramaz. Halil az tuz ister (`lines.ts` Songül). Tuzlu poğaça “düşündüm” diye gider, Halil bir lokma alır, ikinciyi martıya atar. Para azdır, cümle kalır.

**Oyuncu.** Hazır paketten seçmek ile sormak arasında. Sormak bir gün geciktirir; gününde giden yanlış, geç giden doğru. İkisi de ilişkiyi başka yana iter.

**Sistem.** D9 hediye seçimi + Songül’ün ezberi + Amgülü. D8c kurye hediyesinin üstüne binmez; yüz yüze, tezgahta.

**Zorluk.** Kolay.

**Risk.** Herkesin gizli sevdiği eşya listesi ansiklopedi olur. Üç kişi yeter: Halil tuz, Emre tel, Şükran fatura (çiçek değil).

## 7. Pasaport günü iş günüdür

**Ne.** Randevu bir sabah yer. `nufuz` sırayı kısaltır, kısaltmazsa vardiya gider. Vize dönüşü “olmadı” denebilir; dosya parası dönmez, giden kişi bir hafta selamı kısa keser.

**Oyuncu.** Patrona önceden söylemek (`n` hafif düşer, günün kurtulur) ya da sabah kaybolmak (gün kurtulmaz, akşam yalan gerekir, `maske`).

**Sistem.** D9 pasaport/vize + bürokrasi + iş devamı. Yurt dışı haritası W serisine kadar yaşanmaz; kapı, dönüş, boş sandalye yaşanır.

**Zorluk.** Orta.

**Risk.** Vize simülasyonu evrak oyunu olursa Daramcık durur. Tek sabah, tek ret, tek cümle.

## 8. Dövme annede birikir

**Ne.** Cemil dövme yapmaz, adres verir (kurgu dükkân, ad yok bu pakette). Yer seçimi: bilek iş görüşmesinde, sırt evde. Anne arar; çünkü fotoğraf değil, Cemil’in koltuğu konuşur. O “ben görmedim” dese de mahalle görür.

**Oyuncu.** Yaptırmak, yerini seçmek, görüşmeden önce kolu indirmek (sıcak, `maske` zarları) ya da açık bırakmak (Okan’ın banka cümlesi).

**Sistem.** D9 görünüş + `look` + iş başvurusu + Cemil dedikodusu. Anne karakteri yoksa “memleketteki ana” telefonu, D5 ailesine bağlanır; uydurma anne sahnesi açma.

**Zorluk.** Orta.

**Risk.** Anne nutku. Telefon iki cümle: “Kolun.” “Evet.” Kapatır.

## 9. Tarif defteri kavga çıkarır

**Ne.** Evde yemek 0–5. Eşin sevdiği bir şey ilk kez olur. Tuz kaçar, duman Şükran’ın sahanlığına çıkar. Söylemek aidat gününden önce bir konuşma açar. Gizlemek yangın zarını büyütür (E1-A ile bağlı plan).

**Oyuncu.** Tencereyi indirip kapıyı çalmak, ya da camı açıp “yok bir şey” demek. İkincisi tutarsa moral artar. Tutmazsa itfaiye yok; Şükran ve bir kova var. Para değil, duvar lekesi ve kira cümlesi.

**Sistem.** D9 yemek + ev yangın planı + Şükran + evlilik huzuru.

**Zorluk.** Orta.

**Risk.** Yangını sık çıkarmak oyuncuyu mutfaktan kovar. İlk sefer duman, ikinci sefer (aynı kayıtta, haftalar sonra) alev. Üçüncü yok.

## 10. Turnuva dizinden pahalı

**Ne.** Erkan eksik görür, seni yazar. Aynı akşam lokanta doluysa Zeki de seni ister. Diz (beden) ile masa (para, `n`) aynı bacaktır.

**Oyuncu.** Sahaya çıkmak: çaylar sende bitebilir, sokak adı bir hafta “kaleci”. Çıkmamak: Erkan “yazdım, gelmedin” der, bir dahaki maç kadrosu senden önce dolar.

**Sistem.** D9 halı saha + `work` lokanta + Erkan + itibar kısa lakap (D7d lakap sistemine bir haftalık ek, kalıcı unvan değil).

**Zorluk.** Kolay.

**Risk.** Lakap üst üste binerse D7d’nin sokağın taktığı adıyla kavga eder. Bu lakap yedi gün, sonra düşer.

## 11. Bilardo bahsi Sedat’ın masasına değer

**Ne.** Kıraathanede yabancı “bir el, ortaya çay” der. İkinci elde ortaya para iner. Sedat bakar, oynamaz.

**Oyuncu.** Çayı kabul, parayı reddetmek: yabancı kalkar, Sedat “iyi” demez, akşam okeye çağırır. Parayı almak: kazanırsan cep, kaybedersen borç cümlesi, Sedat o masaya bir daha oturtmaz.

**Sistem.** D9 bilardo + Sedat ilişkisi + küçük kumar (ganyan ile karışmasın; burası tek masa, tek gece).

**Zorluk.** Orta.

**Risk.** Kumar ekonomisi şişmesin. Tavan bir akşam çayları, ya da bir maaş değil bir hesap: 2017’de bir masa yemeği bandı. Kesin rakam yok.

## 12. Gazete şafağı fırın şafağına değer

**Ne.** Sabah gazete turu, cebi boş olanın kapısı (D9). Kadir’in hamuru da gece üçte. İkisi birden seçilirse öğlen ayaktasın, ikisi de “yarım” dersin.

**Oyuncu.** Birini bırakmak. Bırakılan usta cümlesini keser, bıraktığın kapı ertesi hafta başkasında.

**Sistem.** D9 küçük iş + fırın vardiyası + yorgunluk zarı.

**Zorluk.** Kolay.

**Risk.** Fakirlik cezası gibi hissettirmek. Tur, açlığın tek kapısı olmasın; balık ve ayak işi durur.
