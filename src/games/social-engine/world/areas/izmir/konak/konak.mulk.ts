// A house with a bay window in the old streets of Alsancak: four rooms, let by the night.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "kon.mulk", ad: "Alsancak’ta cumbalı ev", kisa: "cumbalı ev", x: 111.5, y: 9.5, yer: "kon.cumba", fiyat: 460000, gelir: 1850,
  aylar: [0.6, 0.6, 0.8, 1, 1.2, 1.4, 1.5, 1.5, 1.35, 1, 0.7, 0.65], bakan: "kon.guniz",
  yatak: true,
  satilik: [
    "Cumbanın camında bir tül, tülün ardında bir “Satılık” kâğıdı. Kâğıt da sokağı seyrediyor.",
    "Ev yüz yirmi yaşında. Emlakçı “Genç gösteriyor,” dedi, bir panjur düştü.",
    "Kapı tokmağı bir el. Tutunca sen onu değil, o seni tutuyor.",
  ],
  tamir: [
    { ad: "Cumbayı ve panjurları onar", tl: 24000, gun: 12, oldu: "Cumba yerine oturdu. Karşı komşu da kendi cumbasına çıktı. İki ev yıllar sonra göz göze geldi." },
    { ad: "Dört odayı döşe", tl: 34000, gun: 10, oldu: "Dört oda hazır. Adlarını ben koydum: İmbat, Karayel, Poyraz, bir de Depo. Depo’yu da istiyorlar." },
    { ad: "Arka bahçeyi ve banyoları yap", tl: 48000, gun: 15, oldu: "Banyolar bitti. Bahçenin betonunu kırınca altından bir limon ağacının kökü çıktı. Sürgün verdi bile." },
  ],
  hafta: [
    "Dört oda da doluydu. Bir çift kavga edip geldi, barışıp gitti, kahvaltıyı iki kere yedi.",
    "Fuara gelen bir firma bütün evi tuttu. Toplantıyı cumbada yaptılar, sokak da katıldı.",
    "Bir misafir uyanınca “Kaçıncı yıldayız?” diye sormuş. Yastıktan memnun kalmış.",
  ],
  dertler: [
    { id: "marti", soz: "Bir misafir yazmış: “Her şey harikaydı, martı hariç.” Martıyla konuştum, oralı olmadı.", care: "Panjurlara keçe çektir", tl: 380, oldu: "Keçe çekildi. Martı artık bağırmıyor, camı tıklatıyor. Daha nazik.", boyle: "İki yazı daha geldi. Martının kendi hayranları var, odanın yok." },
    { id: "boru", soz: "Üst katın suyu alt katta kalan şairin üstüne damlıyor. İki mısra yazmış, silinmiş.", care: "Tesisatı yenilet", tl: 980, oldu: "Boru değişti. Şair ilhamının kesildiğini söyledi, yine de bir gece daha kaldı.", boyle: "Alt oda kapandı. Şair çıkarken tavana el salladı." },
    { id: "panjur", soz: "İmbat panjurun birini aldı. Vapurda görmüşler.", care: "Panjuru yenilet", tl: 520, oldu: "Yenisi takıldı. Eskisi Karşıyaka’da bir balkona tam uymuş, kalsın dediler.", boyle: "Rüzgâr ikinciyi de aldı. Ev bir gözünü kırpıyor gibiydi, şimdi ikisi de açık." },
  ],
  isler: [
    { id: "cumba", ad: "Cumbada otur", dk: 20, etki: "m4 v1", olur: ["Sokağın iki ucunu birden gördün. Kimin kimi beklediğini, kimin geç kaldığını.", "Aşağıdan geçen biri başını kaldırıp selam verdi. Cumbanın yarısı budur."] },
    { id: "kahvalti", ad: "Misafire kahvaltı hazırla", dk: 40, enerji: 7, saat: [hm(7), hm(11)], zar: ["zihin", 4], etki: "m4 ka1 i1 t4", olmazEtki: "m1",
      olur: ["Boyoz sıcak, çay demli, domates dilim dilim. Misafir bir saat yalnız fotoğraf çekti.", "Yumurtayı tam zamanında aldın. Titiz bir misafir saatine baktı, ayağa kalktı."],
      olmaz: ["Çaydanlığa kahve koymuşsun. Kimse itiraz etmedi, o gün herkes erken çıktı."] },
    { id: "yol", ad: "Misafire yol tarif et", dk: 15, etki: "m2 ka1 so1", olur: ["“Denize doğru yürüyün,” dedin. İzmir’de her tarif böyle başlar.", "Haritaya çizdin. Misafir çizimi çok beğendi, katladı, sakladı, yolu başkasına sordu."] },
  ],
  veda: "Kapı tokmağının elini sıktın. {tl} yattı. Sokağın köşesinde döndün, cumba hâlâ bakıyordu.",
};
