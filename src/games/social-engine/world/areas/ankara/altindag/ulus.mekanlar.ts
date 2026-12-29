import { hm } from "../../../../core/time.ts";
import { SIX } from "../../../kisi.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "uls.morcep", tur: "pavyon", ad: "Mor Cep", x: 46.5, y: 10.5, yer: "morcep", saat: [hm(21), hm(4)],
    karsila: [
      "Çankırı Caddesi’nde bir saçak dolusu ampul. Sonuncusunu Hüsnü Abi arada bir parmağıyla dürtüp yakıyor.",
      "İçeride bağlamacı tek teli çekip bekliyor. Bir daha çekti. Kapıda Hüsnü Abi “Şimdi oldu,” dedi.",
      "“Palton varsa alayım.” “Yok.” “İyi düşün,” dedi Hüsnü Abi. “Geçen kıştan dört tane var.”",
    ],
    kadro: { assolist: "Şükran Moray", garson: "Bahri", kapi: "Hüsnü Abi", parcalar: ["Kantarcı Han’da Bir Oda", "İki Yakam Ulus’ta", "Pulun Kaldı Dilimde", "Dönüşü Cebime Koy", "Balgat’a Ay Düştü"] },
    isler: [
      { id: "terzi", ad: "Bahri’ye mor cebi sor", dk: 10, etki: "m3 so1",
        olur: ["Bahri ceketini araladı. İçinde mor bir cep, cebin içinde de koca bir terzi makbuzu. “Hâlâ ödüyoruz.”", "“Eski patron terziydi.” Bahri önüne bir peçete serdi. Kenarı ilikli, köşesinde sedef düğme."] },
      { id: "kasik", ad: "Saz arasına kaşıkla gir", dk: 20, enerji: 4, zar: ["karizma", 5], etki: "m7 ka2 i2", olmazEtki: "m-2 ka1",
        olur: ["Şükran elini kaldırdı, saz sustu. Bir sen devam ettin. İşte o zaman anladın alkışın sana geldiğini.", "Bağlamacı gözünü elinden ayırmadı. Sen ha bire hızlandın. En sonunda ikiniz de gülmekten bıraktınız."],
        olmaz: ["Biri elinden fırladı, Bahri havada yakaladı. Alkışı da o aldı.", "“Pilav mı geldi?” diye seslendi arkadan biri. Kaşıkları usulca dizine indirdin."] },
      { id: "karanfil", ad: "Sahneye karanfil yolla", dk: 15, tl: 25, etki: "m4 i1",
        olur: ["Şükran çiçeği saçına taktı. Bahri kulağına eğildi. “Saksı da deseydin onu da götürürdüm.”", "Şükran karanfili bağlamanın sapına iliştirdi. Her tezene vuruşunda çiçek başıyla sana selam verdi."] },
    ],
    dedikodu: ["{ad} dün gece Mor Cep’ten çıkmış. Bahri elinde ceketle ta meydana kadar arkasından koşmuş.", "Çankırı Caddesi’nde {ad} için “Bizim terziye de bir uğrasın,” diyorlarmış."],
  },
  {
    id: "uls.hamam", tur: "hamam", ad: "Çifte Tas Hamamı", x: 96.5, y: 20.5, yer: "uls.hamamonu", saat: [hm(7), hm(22)], giris: 25,
    karsila: [
      "Hamamönü’nde cumbanın altından eğilerek girdin. İçerisi kubbe kubbe. Bir tas yere düştü, sesini hâlâ duyuyorsun.",
      "Nalınlar çift çift dizili. Tepede ufacık camlardan düşen ışık mermerde bozuk para gibi.",
    ],
    isler: [
      { id: "tas", ad: "Göbek taşına uzan", dk: 20, etki: "e8 m4",
        olur: ["Önce omuzların indi, sonra kaşların. Onları ne zamandır çatıyordun acaba?", "Kubbede bir damla birikti. Nereye düşecek diye beklerken tam alnına düştü."] },
      { id: "kese", ad: "Kese yaptır", dk: 25, tl: 15, etki: "m5 e3",
        olur: ["“Sırtında ne taşıdın sen böyle?” dedi keseci. Anlatmaya başlayınca öbür omza da vakit ayırdı.", "Son tası dökerken “Sıhhatler olsun,” dedi. Kubbede üç kişi birden sana iyi dilekte bulundu."] },
      { id: "gazoz", ad: "Soğuklukta gazoz iç", dk: 15, tl: 3, etki: "m3 t4",
        olur: ["Gazoz kapağı nalınların arasına kaçtı. Ararken üç tane daha buldun. Biri çoktan yeşillenmiş.", "Saçını kurutana kadar şişenin üstü terledi. Parmağınla bir ev çizdin, cumbalı."] },
    ],
    dedikodu: ["{ad} Çifte Tas’a uğramış. Hamamönü’nden meydana inene kadar üç defa sıhhatler olsun demişler.", "{ad} hamamda ne anlattıysa keseci işi bitince yanına bir tabure çekmiş."],
  },
  {
    id: "uls.gunes", tur: "muze", ad: "Anadolu Medeniyetleri Müzesi", x: 88, y: 9.5, yer: "bedesten", saat: [hm(8, 30), hm(17, 30)], giris: 20,
    karsila: [
      "Eski bedestenin kapısı ağır. Sen içeri girene kadar arkanda biriken okul kafilesi de geçti.",
      "Bir rehber elindeki şemsiyeyi kaldırdı. Kubbelerin altında bir sürü ayak sesi birden kesildi.",
    ],
    isler: [
      { id: "kurs", ad: "Hitit güneşini deftere çiz", dk: 35, etki: "m4 zi2",
        olur: ["Sıhhiye’de her gün önünden geçtiğin geyiği çizecektin. Boynuzları karşı sayfaya taştı.", "Çemberin içindeki boşlukları karaladın. Defteri biraz uzak tutunca geyik birden ortaya çıktı."] },
      { id: "yazi", ad: "Kil tabletteki mektubu oku", dk: 25, etki: "m3 zi2 v1",
        olur: ["Vitrinin altındaki çeviriye eğildin. Evdekiler yine haber bekliyormuş. Sen en son ne zaman aradın?", "Mektubun sonu kırık. Yanındakiyle iki ayrı son uydurdunuz. İkinizde de para istiyor."] },
      { id: "satis", ad: "Nedime’yle eski kaplara bak", dk: 30, biri: "uls.nedime", etki: "m5 b4 zi1",
        olur: ["“Şuna el kaldırırdım,” dedi Nedime Hanım. Testinin öbür yanına geçtiniz. “Ha, kulpu kırıkmış.”", "Nedime Hanım küçücük bir kabın önünde kaldı. Annesi de iğnelerini öyle bir kapta tutarmış."] },
    ],
  },
  {
    id: "uls.burc", tur: "manzara", ad: "Ankara Kalesi’nin burcu", x: 94.5, y: 9.5, yer: "uls.kale", saat: [hm(8), hm(20)],
    karsila: [
      "Son yokuşu çıktın. Evinin önünde halı silkeleyen kadının tozu bile senden önce tepeye varmış.",
      "Kale’nin taşları arasında tek dal ot. Eğildiği yana baktın, Gençlik Parkı’nın havuzu parlıyor.",
    ],
    isler: [
      { id: "ucurtma", ad: "Düzlükte uçurtma uçur", dk: 35, tl: 8, enerji: 6, acik: true, zar: ["beden", 4], etki: "m7 be2", olmazEtki: "m1 be1",
        olur: ["Makarayı gevşettin. Uçurtmanın kuyruğu aşağıdaki bütün damların üstünü tek tek süpürdü.", "İp bir an gevşedi, sonra gerildi. Yokuşta soluklananlar şimdi başlarını kaldırmış bakıyor."],
        olmaz: ["Koştun, koştun. Arkana döndüğünde uçurtma hâlâ sana doğru koşuyordu.", "Kuyruğu kısa gelmiş. Yandaki dükkândan bir avuç kırpıntıyla, koltuğunda uçurtmayla döndün."] },
      { id: "catilar", ad: "Damların arasından garı bul", dk: 15, acik: true, etki: "m3 so1",
        olur: ["Önce rayları buldun. Parmağınla takip edince gar da çıktı, hemen önünde bir otobüs sırası.", "Garın yerini havuza bakıp kestirdin. Şuradan şuraya dediğin yolda kaç kere dinlendin bugün?"] },
      { id: "ses", ad: "Fulya’yla aşağıyı dinle", dk: 25, biri: "uls.fulya", saat: [hm(10), hm(13, 30)], acik: true, etki: "m5 b4 zi1",
        olur: ["“O ses kalaycı,” dedin. Fulya başını salladı. “Hidayet Usta. Kalaycı iki kere vurur.”", "Fulya gözünü yumup parmağıyla bir dolmuşu takip etti. “Şimdi yolcu alıyor.” Korna kesildi."] },
    ],
    dedikodu: ["{ad} Kale’ye çıkmış da Ulus’ta kimin damında ne kurutuluyor öğrenmiş.", "{ad} burçtan aşağıya el sallamış. Üç ayrı evden sofra hazır diye seslenmişler."],
  },
  {
    id: "uls.donme", tur: "lunapark", ad: "Gençlik Parkı Lunaparkı", x: 18.5, y: 19.5, yer: "havuz", saat: [hm(11), hm(23)],
    karsila: [
      "Gişedeki adam camın deliğinden elini uzattı. Avucunda bir sıra jeton, tırnaklarında kırmızı boya.",
      "Dönme dolabın her kabini başka renkte. Kuyrukta iki koca adam ille de maviye bineceğiz diye sıra veriyor.",
    ],
    isler: [
      { id: "dolap", ad: "Dönme dolaba bin", dk: 15, tl: 5, acik: true, etki: "m5",
        olur: ["Tepede durdunuz. Aşağıda simitçi arabasının başında tek bir susam tanesi kadar görünüyor.", "Gişedeki adamı her geçişinde selamladın. Son turda yerinden kalktı, iki koluyla birden el salladı."] },
      { id: "halka", ad: "Şişelere halka at", dk: 10, tl: 3, kere: 2, zar: ["beden", 6], etki: "m6 be1", olmazEtki: "m-1 be1",
        olur: ["Halka oturdu. Vitrindeki koca ayıyı gösterdin. Adam onun avucundaki minik ayıyı çıkarıp sana verdi.", "Üçüncü atışta tutturdun. Ödülün bir düdük. İlk öttürende gişeden iki kişi dışarı fırladı."],
        olmaz: ["Halka şişenin ağzında uzun uzun döndü. İkiniz de nefesinizi tuttunuz. Adam senden önce üzüldü.", "Üç halka da aynı yere düştü. “Oraya bir şişe koysak,” dedin. Adam eliyle sırayı gösterdi."] },
      { id: "tampon", ad: "Tamer’le çarpışan arabaya bin", dk: 15, tl: 10, saat: [hm(19, 30), hm(23)], biri: "uls.tamer", etki: "m6 b3",
        olur: ["Tamer süre tuttu. “Bize on iki saniye az verdiler.” Gişeye gitti, kolundaki saati ayarlayıp döndü.", "Tamer’le burun buruna geldiniz. İkiniz de yol vermeye çalışırken süre doldu."] },
    ],
    dedikodu: ["{ad} Gençlik Parkı’nda jetonları bozuk para diye uzatmış. Büfeci nereyi gösterse beğenirsin, gişeyi.", "Lunaparkta {ad} için bir tur daha derken ışıkları kapatmışlar."],
  },
  {
    id: "uls.iskele", tur: "sandal", ad: "Gençlik Parkı İskelesi", x: 21, y: 19.5, yer: "havuz", saat: [hm(10), hm(22)],
    karsila: [
      "İskeledeki tahta kulübenin camında koca bir saat var. Akrebi yelkovanı sudan da görünüyor.",
      "Sandallar yan yana, burunları kıyıda. Birinin adı silinmiş. İskeleci ona da “İsimsiz” diye sesleniyor.",
    ],
    isler: [
      { id: "tevfik", ad: "Tevfik Bey’le kıyıda otur", dk: 25, biri: "uls.tevfik", acik: true, etki: "m4 b4 v1",
        olur: ["Tevfik Bey sarı sandalı gösterdi. “Hanım bana orada evlenelim demiş. Ben başım dönüyor diye gözümü yummuşum.”", "“Hanım şurada şapkasını düşürdü, ben de bastonu.” İskeleci sizi duydu. “Bastonu bulduk, gel al!”"] },
      { id: "ay", ad: "Sandalla ışıklara açıl", dk: 20, tl: 5, saat: [hm(20), hm(22)], acik: true, etki: "m4 e3",
        olur: ["Sandalın burnundan dönme dolabın ışıkları geçti. Elini suya daldırdın, kolun dirseğe kadar mor.", "Havuzun ortasında sandal döndü. Ankara’nın ışıklarını ilk defa oturduğun yerden böyle çepeçevre gördün."] },
      { id: "ip", ad: "İskeleciden düğüm öğren", dk: 20, enerji: 3, acik: true, zar: ["zihin", 4], etki: "m4 zi2", olmazEtki: "zi1",
        olur: ["İskeleci ipi elinden alıp bir çekti. “Tamamdır. Artık sana burada bir sandal emanet edilir.”", "İlkini ağır ağır yaptın. İkincisinde parmakların senden daha çabuk hatırladı."],
        olmaz: ["İskeleci gözlüğünü taktı. “Bunu da ben senden öğreneyim. Nasıl çözüyoruz?”"] },
    ],
  },
  {
    id: "uls.tezgah", tur: "atolye", ad: "İki Kulp’un işlik kapısı", x: 85.5, y: 9.5, yer: "uls.kalay", saat: [hm(8), hm(18)], gunler: SIX,
    karsila: [
      "Hidayet Usta çekici önüne koydu. Sapı bir tek avucun geleceği yerde bal rengi olmuş.",
      "Dükkânın bu yanında satış yok. Kapıya bir bakır tabak asmışlar. Tokmak yerine kaşık.",
    ],
    isler: [
      { id: "iz", ad: "Reyhan’la bakıra gül işle", dk: 45, tl: 10, enerji: 5, biri: "uls.reyhan", zar: ["zihin", 5], etki: "m6 b4 zi2", olmazEtki: "m1 b2 zi1",
        olur: ["Reyhan bir yaprak işledi, sen bir yaprak. Usta gözlüğünü takıp baktı. Hangisi kimin, bilemedi.", "“Bir yaprak daha sığar.” Kalemi azıcık yatırdın, sığdı. Reyhan da defterine bu gülün bir örneğini çizdi."],
        olmaz: ["Elin kaydı. Sapı neredeyse tabağı dolanan bir gül oldu. Reyhan yanına bir diken koydu, bir de tarih."] },
      { id: "ses", ad: "Ustayla çatlak tası bul", dk: 15, biri: "uls.hidayet", etki: "m3 b3 zi1",
        olur: ["Hepsine sırayla vurdunuz. Sonuncusunun sesi daha ağzından çıkmadan bitti. Çatlak kulpun altındaymış.", "Hidayet Usta “Kulağını ver,” dedi. Kapıdan bir dolmuş geçti. İkiniz de sabırla başa döndünüz."] },
      { id: "cila", ad: "Eski bir tepsiyi parlat", dk: 35, enerji: 8, etki: "m4 be1 v1",
        olur: ["Karartının altından iki harf çıktı. Tepsiyi getiren adam parmağını birinin üstüne koydu. “Bu annem.”", "Tepsinin yarısı parlayınca bir gözün göründü. Öbürünü görene kadar kolunu değiştirdin."] },
    ],
    dedikodu: ["{ad} İki Kulp’un işliğine girmiş. Hidayet Usta önlüğü geri istememiş.", "Samanpazarı’nda {ad} için “Eli yatkın da çayı soğutuyor,” demişler."],
  },
  {
    id: "uls.avlu", tur: "ziyaret", ad: "Hacı Bayram’da ziyaret", x: 65.5, y: 8.5, yer: "uls.cami", saat: [hm(7), hm(20)],
    karsila: [
      "Avluda sıra türbeye doğru kıvrılıyor. Önündeki kadın yanındakinin omzundan kayan şalı düzeltti.",
      "Bir yanında caminin tuğlası, öbür yanında tapınağın taşı. Meydandan beri peşinde gelen sesler burada dindi.",
    ],
    isler: [
      { id: "dua", ad: "Türbeyi ziyaret et", dk: 20, etki: "m4 v3",
        olur: ["İçinden tek tek sevdiklerinin adını geçirdin. En son kendi adını da ekledin.", "Sıra sana gelinceye kadar ne diyeceğini düşündün. Sonra bir süre sessizce durmak yetti."] },
      { id: "su", ad: "Sırada bekleyenlere su dağıt", dk: 25, tl: 5, enerji: 3, etki: "m4 v2 i1",
        olur: ["Bir bardak su elden ele ta gölgede oturan adama kadar gitti. Başını kaldırıp seni aradı.", "Son bardağı doldururken bileğine bir el dokundu. “Sen içtin mi yavrum?”"] },
      { id: "yol", ad: "Ziyaretçileri meydana indir", dk: 20, enerji: 4, acik: true, etki: "m3 v2 so1",
        olur: ["“Atın orada buluşacağız,” dediler. Hangi yanında diye sordun. İyi ki sordun, geri dönüp telefon ettiler.", "İki kardeş kol kola, adımlarını birbirine uydura uydura indi. Sen de yolun en az basamaklı yerini öğrendin."] },
    ],
  },
];
