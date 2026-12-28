// Mokotów'un hikâyeleri. Haritadan bağımsızdır; semt dosyası `hikayeler: HIKAYELER` diye alır (biçim: areas/hikaye.ts).
import { hm } from "../../../../core/time.ts";
import type { Hikaye } from "../../hikaye.ts";

export const HIKAYELER: Hikaye[] = [
  {
    kim: "mok.wiesia", ad: "Çorba defteri", nerede: "Pani Wiesia pazar dışında sekizden üçe kadar Süt Barı Kepçe’nin kasasında.",
    sonlar: {
      duvar: "Defter artık duvarda, cam çerçevede, yalnız çorbaların yazdığı sayfası açık. Eski öğrenciler gelip kendi çorbasını parmağıyla gösteriyor.",
      kepce: "Kasanın yanına ikinci bir kepçe asıldı. Üstünde Ödenmiş yazıyor. Kimin yazdığını sormuyorlar, kimin aldığını da.",
      yeni: "Pani Wiesia yeni bir defter aldı. İlk sayfaya bir tek kelime yazdı: Domates. Karşısına da senin payını.",
    },
    sahneler: [
      { id: "mok.defter", ac: "O defterde ne yazıyor?", saat: [hm(8, 30), hm(14, 30)], bekle: "Pani Wiesia’yı kasada, sekiz buçukla iki buçuk arasında bul.",
        anlat: "“Çorbalar.” Defteri açtı. Mercimek, 2009. Arpa, 2011. “Parası çıkışmayanın çorbası. Adını yazmam, utanır. Dariusz hesap makinesiyle toplamış. İki bin zloty. Bu ay kira arttı, defteri kapat diyor.”",
        yollar: [
          { id: "ode", soz: "Birazını ben kapatayım.", olur: "Parayı aldı, defterde üç çorbanın üstünü çizdi. “Bunlar artık senin,” dedi. “Ye demiyorum. Senin.”", etki: { bag: 9, para: -60, maneviyat: 4, iz: "pay" }, sonra: "mok.eski", gun: 2 },
          { id: "ilan", soz: "Camına yazalım, eskiler gelir belki.", zar: ["karizma", 4], olur: "Cama bir kâğıt astınız: 2009’daki mercimek, seni arıyoruz. Akşama biri fotoğrafını çekmişti.", etki: { bag: 9, itibar: 2, iz: "ilan" }, olmaz: "İlk gün yalnız postacı okudu. İkinci gün postacı birine anlattı.", olmazEtki: { bag: 7, iz: "ilan" }, sonra: "mok.eski", gun: 2 },
        ] },
      { id: "mok.eski", ac: "Gelen oldu mu?", saat: [hm(8, 30), hm(14, 30)], bekle: "İki gün bekle, sonra yine kasada sor.",
        anlat: "Kasanın önünde takım elbiseli bir adam. “2009,” dedi. “Domatesti.” Wiesia deftere baktı, mercimek yazıyor. Adam cüzdanını açtı, bütün defteri ödeyecek kadar kalın. Wiesia sana baktı. Ne diyeceğini sormuyor, ne diyeceğini biliyor.",
        ek: { ilan: "Adamın elinde camın fotoğrafı, telefonda.", pay: "Defterde üç çorbanın üstü çizili. Adam onlara da baktı." },
        yollar: [
          { id: "hepsi", soz: "Bırak ödesin. Defteri de duvara asalım.", olur: "Adam ödedi, sonra tepsi alıp sıraya girdi. Domates yoktu, mercimek vardı. İlk kaşıkta durdu.", etki: { bag: 9, moral: 5 }, son: "duvar" },
          { id: "ileri", soz: "Eskileri değil, bundan sonrakini ödesin.", olur: "Wiesia başını salladı. Adam kepçeye baktı, sonra kapıdan giren öğrenciye. “Olur,” dedi. “Anladım.”", etki: { bag: 10, maneviyat: 5 }, son: "kepce" },
          { id: "az", soz: "Yalnız kendi çorbasını ödesin.", olur: "Beş zloty. Adam bozuğu saydı, tam çıktı. Bu ona hepsinden zor geldi, belli.", etki: { bag: 9, moral: 3 }, son: "yeni" },
        ] },
    ],
  },
  {
    kim: "mok.helena", ad: "Dördüncü parmak", nerede: "Pani Helena sarmaşıklı villada oturur. Öğleden sonraları bahçede ya da piyanonun başındadır.",
    sonlar: {
      konser: "Pencere açıktı, çitin önünde on yedi kişi birikmişti. Pani Helena bitince eğilmedi. “Dördüncü parmak yine geç kaldı,” dedi. Alkış daha geçti.",
      mektup: "Cerrahın cevabı bir haftada geldi, içinde bir ses kaydı vardı. Hastanenin bekleme odasında, akortsuz bir piyanoda aynı parça. Dördüncü parmak zamanında.",
      kapak: "Pani Helena kapağı kapattı, üstüne gülleri koydu. Bazı akşamlar kapağın üstünde parmaklarıyla çalıyor. Ses çıkmıyor, komşular yine de susuyor.",
    },
    sahneler: [
      { id: "mok.akort", ac: "Piyanoyu kim akort ediyor?",
        anlat: "“Kimse. Akortçum öldü, ben de yerine kimseyi bulmadım.” Bir tuşa bastı, ses eğri geldi. “Ayın sonunda yetmiş yedi oluyorum. Bir kere daha doğru dürüst duymak isterdim. Bir kere yeter.”",
        yollar: [
          { id: "roman", soz: "Radyocu Pan Roman’ın kulağı iyidir.", olur: "Roman bir gün boyunca hiç konuşmadan çalıştı. Giderken tek kelime etti: “La.”", etki: { bag: 10, iz: "akort" }, sonra: "mok.pencere", gun: 2 },
          { id: "kendim", soz: "Ben denerim, anahtar nerede?", zar: ["zihin", 6], olur: "Seksen sekiz tuş, dört saat, bir bardak ıhlamur. Pani Helena son tuşta gözünü kapattı.", etki: { bag: 12, ogret: ["zihin", 4], iz: "akort" }, olmaz: "Eskisinden eğri oldu. Pani Helena güldü, uzun zamandır ilk defa. “Şimdi modern,” dedi.", olmazEtki: { bag: 8, iz: "egri" }, sonra: "mok.pencere", gun: 2 },
          { id: "birak", soz: "Böyle de güzel aslında.", olur: "“Yalan ama nazik,” dedi. Kapağı yavaşça indirdi.", etki: { bag: 4 }, son: "kapak" },
        ] },
      { id: "mok.pencere", ac: "Bugün çalacak mısın?", saat: [hm(14), hm(20)], bekle: "İki gün sonra, ikiyle sekiz arasında villaya uğra.",
        anlat: "Notayı açmış, gözlüğünü bulamamış. Gözlük saçında. “Cerrah olan öğrencim aradı,” dedi. “Elleri titriyormuş ameliyattan önce. Bana ne yapayım diyor. Ben piyano öğretmeniyim.”",
        ek: { akort: "La sesi hâlâ odanın içinde bir yerde duruyor.", egri: "Bir tuş hiç ses vermiyor. O tuşu atlayan bir parça seçmiş." },
        yollar: [
          { id: "ac", soz: "Pencereyi açayım, mahalle de duysun.", olur: "Pencere kolu yıllardır dönmemişti. Döndü. İlk notada sokaktan bir bisiklet durdu.", etki: { bag: 10, moral: 6 }, son: "konser" },
          { id: "yolla", soz: "Çal, kaydedelim. Ona yollarız.", olur: "Telefonu piyanonun üstüne koydun. Üç dakika sürdü. Sonunda “Dördüncü parmak,” dedi, kayda girdi.", etki: { bag: 10, maneviyat: 4 }, son: "mektup" },
        ] },
    ],
  },
  {
    kim: "mok.gosia", ad: "İade kutusu", nerede: "Gosia, 34 yaşında. Pazar dışında dokuzdan beşe kadar SGH Kütüphanesi’nde.",
    sonlar: {
      sevgili: "Gosia’yla sevgili oldunuz. Kutudaki kâğıdı birlikte yerine koydunuz, cevap satırına bir şey yazmadınız. Artık sizin değil.",
      dost: "Kutu şimdi giriş masasında, üstünde Sizin mi yazıyor. İlk hafta dört bilet ve bir eldiven sahibini buldu. Kâğıt hâlâ bekliyor.",
      ayri: "Gosia kâğıdı kitabın arasına geri koydu, kitabı rafa. Yıllar sonra birisi açar. O zamana kadar konuşmaya devam ediyorsunuz.",
    },
    sahneler: [
      { id: "mok.kutu", ac: "O kutuda ne saklıyorsun?",
        anlat: "Kapağını araladı. Biletler, yapraklar, bir reçete. En altta katlanmış bir kâğıt: Benimle evlenir misin, altında iki kutucuk. “Dokuz yıl önce bu kitabı ben almışım,” dedi fısıltıyla. “Görmemişim. Sayfa yetmişte bırakmıştım.”",
        yollar: [
          { id: "ara", soz: "Kim yazmış, bulalım mı?", olur: "El yazısını üç gün boyunca eski kartlarla karşılaştırdınız. Fısıldayarak kavga ettiniz, fısıldayarak barıştınız.", etki: { bag: 10, iz: "aradik" }, sonra: "mok.yetmisbir", gun: 3 },
          { id: "sen", soz: "Sen görseydin ne işaretlerdin?", olur: "Uzun durdu. “Bilmiyorum. Yetmiş birinci sayfayı okumadım ki.” Kitabı çantasına koydu.", etki: { bag: 10, iz: "sorduk" }, sonra: "mok.yetmisbir", gun: 3 },
          { id: "as", soz: "Kutuyu kapıya koy, sahipleri gelsin.", olur: "“Kütüphane yönetmeliğinde yeri yok,” dedi. Sonra gülümsedi. “Yasağı da yok.”", etki: { bag: 8, itibar: 1 }, son: "dost" },
        ] },
      { id: "mok.yetmisbir", ac: "Kitabı bitirdin mi?", bag: 15, bekle: "Üç gün geçsin. Gosia’yla biraz daha konuşmuş ol.",
        anlat: "“Bitirdim. Kötü bir romanmış.” Güldü, sonra etrafa baktı, kimse yoktu. “Onu yazan evlenmiş, Gdynia’da üç çocuğu var. Bakkalda çalışıyormuş, mutluymuş. Ben de rahatladım. Şimdi akşam altıda ne yapacağımı bilmiyorum.”",
        ek: { aradik: "Önünde üç günün kartları, alfabetik.", sorduk: "Yetmiş birinci sayfanın köşesi kıvrık. Kütüphaneci köşe kıvırmış." },
        yollar: [
          { id: "aksam", soz: "Altıda benimle yürü. Senden hoşlanıyorum.", olur: "“Fısıldamana gerek yoktu,” dedi. “Ama iyi fısıldadın.” Altıya beş vardı, ışıkları erken söndürdü.", etki: { bag: 12, moral: 6 }, son: "sevgili" },
          { id: "kitap", soz: "Daha iyi bir roman seçelim, sana okurum.", olur: "Rafların arasında bir saat geçti. Üç kitap seçtiniz, hepsi iade edilmemiş gibi duruyordu.", etki: { bag: 9, moral: 4 }, son: "ayri" },
          { id: "dost", soz: "Bu kutunun sahiplerini bulalım. İkimiz.", olur: "“Dost işi,” dedi, bir liste çıkardı. Liste zaten hazırdı.", etki: { bag: 9 }, son: "dost" },
        ] },
    ],
  },
];
