// The shut house on Çankaya Caddesi: three wooden storeys, a tower, a gardener who has never sat down in the first chair. Full in August, frozen in January.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "adl.kosk", ad: "Kapanık Köşk", kisa: "ada köşkü", x: 96, y: 9.5, yer: "adl.kosk", fiyat: 760000, gelir: 3650,
  aylar: [0.25, 0.25, 0.4, 0.8, 1.3, 1.8, 2, 2, 1.5, 0.8, 0.5, 0.4], bakan: "adl.bahcivan",
  yatak: true,
  satilik: [
    "Üç kat ahşap, bir kule, on yıllık sessizlik. Kapıyı ittin, köşk içeriden “Kim o?” diye gıcırdadı.",
    "Bahçede mor salkım, çatıda martı, bodrumda su. Suavi Bey “Üçü de tapuya dâhil,” dedi.",
    "Salonda yirmi sandalye üst üste. Suavi Bey birini indirdi, tozunu aldı, sana verdi. Kendi oturmadı.",
  ],
  tamir: [
    { ad: "Çatıyı kapat, tahtayı sağlamlaştır", tl: 48000, gun: 14, oldu: "Çatı kapandı. Martı yeni kiremite baktı, biraz eşeledi, oturdu. Kabul etti yani." },
    { ad: "Oymaları oyma oyma boyat", tl: 36000, gun: 12, oldu: "Marangozun yüz yıl önce saçağa işlediği kuşlar boyandı. Gerçekleri gelip baktı, biri sesini kıskandı." },
    { ad: "Altı oda, mutfak, soba kur", tl: 62000, gun: 14, oldu: "Altı oda açıldı, yirmi sandalyenin hepsi yere indi. İlkini yine boş bıraktım, alışkanlık." },
  ],
  hafta: [
    "Bir aile dört gün kaldı: üç gün deniz, bir gün “Biz niye karşıda oturuyoruz?” kavgası.",
    "İki yazar kitap bitirmeye geldi. Biri bitirdi. Öteki mor salkımı yazıyor, daha ilk dalda.",
    "Eski sahiplerin torunu aradı, bir gece kalmak istedi. Gıcırdayan basamağı atlayarak çıktı, unutmamış.",
  ],
  dertler: [
    { id: "boru", mevsim: "kis", soz: "Borular dondu, patladı. Salonun ortası buz. Kediler kayıyor, çok memnunlar, ben değilim.", care: "Boruları sardır, sobayı yaktır", tl: 1900, oldu: "Borular paltolu, soba yanıyor. Kediler gösteriyi bitirip sobanın önüne geçti.", boyle: "İki hafta buz tuttu, sonra çözüldü. Alt katın tahtası kabardı, yürürken dalga geçiyoruz." },
    { id: "lodos", soz: "Lodos çıktı, vapur yok, misafir gidemiyor. Dördüncü gün. Bana “dayı” demeye başladılar.", care: "Erzak yolla, sofrayı büyüt", tl: 1100, oldu: "Erzak geldi, hepsi tek masada yedi. Vapur gelince iki kişi ağladı. Biri bendim.", boyle: "Kilerde ne varsa yendi, komşunun reçeli de. Komşu kapıda, elinde boş kavanozların listesi." },
    { id: "kurt", soz: "Merdivende tahta kurdu var. Gece başlıyorlar, sabaha kadar. Sofra adabı da yok.", care: "Merdivene usta çağır", tl: 1450, oldu: "Usta üç basamağı değiştirdi. Köşk ilk gece ses etmeden uyudu, ben uyuyamadım.", boyle: "Üçüncü basamak gitti. Misafir ona “sürpriz” diyor, biz “üçüncü basamak”." },
    { id: "bahce", mevsim: "yaz", soz: "Kuyu çekildi, mor salkım boynunu büktü. Yüzüme bakmıyor, ben de ona bakamıyorum.", care: "Bahçeye su tankeri çağır", tl: 950, oldu: "Tanker geldi. Salkım sabaha doğruldu, ikinci kez çiçek açtı. Teşekkürü biraz fazla kaçırdı.", boyle: "Salkımın yarısı kurudu. Öbür yarısı iki kişilik çiçek açıyor, yorulacak." },
  ],
  isler: [
    { id: "kule", ad: "Kulede otur", dk: 25, etki: "m5", olur: ["Vapur geldi, vapur gitti. Yukarıdan bakınca herkesin acelesi karınca boyunda.", "Dört pencere, dört deniz. Beşincisini aradın, merdivenmiş."] },
    { id: "salkim", ad: "Salkımı duvara bağla", dk: 45, enerji: 9, acik: true, mevsim: "yaz", zar: ["zihin", 4], etki: "m5 v2 zi1", olmazEtki: "m1",
      olur: ["Suavi Bey düğümüne baktı, bir şey demedi. Onda bu, alkış demek.", "Dal ince ince duvara yattı. Bir arı geldi, denetledi, geçti."],
      olmaz: ["Dal elinden kurtuldu, şapkanı aldı, duvarın öbür yanına geçti. Şapkan şimdi komşuda, çiçekli."] },
    { id: "soba", ad: "Sobayı yak, kestane koy", dk: 40, enerji: 4, mevsim: "kis", etki: "m5 t6", olur: ["Köşk ısındıkça tahtalar çıt çıt konuştu. Yazın dedikodusunu kışın yapıyorlar.", "Kestaneler patladı, kedi kalktı, sen oturdun. Kar başladı, vapur düdüğü yumuşadı."] },
    { id: "karsila", ad: "Misafiri iskelede karşıla", dk: 45, enerji: 6, biri: "adl.bahcivan", etki: "m3 i1 b3", saat: [hm(9), hm(19)], olur: ["Altı bavul, iki çocuk, bir akvaryum. Yokuşu en sakin çıkan balıktı.", "Suavi Bey tabelayı ters tutmuş. Misafir yine de buldu, çünkü ikiniz de el sallıyordunuz."] },
  ],
  veda: "Anahtarı Suavi Bey’e verdin, {tl} yattı. Kapı arkandan iki kere gıcırdadı. İkincisi sana değildi, demeye çalıştın.",
};
