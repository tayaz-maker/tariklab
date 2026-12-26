// What gives up at home, and how one finds out what is the matter with it: a sound, a smell, a silence; three things it might be, one that it is, and a plug
// that ought to be out of the wall first. No text here tells anybody how to open anything; it tells them to pull the plug. It comes after the first
// screen (core/late.ts).
export interface Sebep {
  ad: string;
  /** What the part costs at the ironmonger's. */
  tl: number;
  /** Said when it was that. */
  oydu: string;
}
export const SEBEPLER: Record<string, Sebep> = {
  sigorta: { ad: "Sigorta", tl: 4, oydu: "Sigortaymış. Parmak kadar bir cam çubuk; üç gündür evin en önemli kişisi oydu." },
  kondansator: { ad: "Kondansatör", tl: 12, oydu: "Kondansatör şişmiş; insan gibi, içine ata ata. Değiştirdin, rahatladı." },
  isik: { ad: "Ekran ışığı", tl: 55, oydu: "Işığı gitmiş. Taktın; diziler kaldığı yerden, sen de." },
  toz: { ad: "Toz", tl: 0, oydu: "Tozmuş. İçinden bir kazak çıktı. Bir de kaybettiğin düğme." },
  bellek: { ad: "Gevşek bellek", tl: 0, oydu: "Yerinden oynamış. Çıkardın, üfledin, taktın. Bilim." },
  guc: { ad: "Güç kaynağı", tl: 70, oydu: "Güç kaynağı. Kutunun en ağır, en az teşekkür edilen parçası." },
  kayis: { ad: "Kayış", tl: 15, oydu: "Kayış. Kopmuş, dipte yatıyor, pişman değil." },
  pompa: { ad: "Pompa", tl: 42, oydu: "Pompada bir çorap vardı. Tek. Öbür teki ömür boyu arayacaksın sanıyordun." },
  ayak: { ad: "Denge ayağı", tl: 9, oydu: "Ayağı düzelttin. Makine artık yürümüyor; eve geldiğinde bıraktığın yerde." },
  igne: { ad: "İğne", tl: 24, oydu: "İğne. Küçücük bir şey; bütün konuşma onun ucundaymış." },
  lamba: { ad: "Lamba", tl: 22, oydu: "İçinde küçük bir lamba yandı, turuncu. Sonra uzaktan bir ses geldi: hava durumu, 1971'den gibi." },
  ip: { ad: "İbre ipi", tl: 3, oydu: "İbrenin ipi. İp dediğin iki karış. Artık düğmeyi çevirince bir şey oluyor; dünya geri geldi." },
  anten: { ad: "Anten ucu", tl: 6, oydu: "Anten. Kıpırdattın, türkü geldi. Kıpırdatma." },
  pedal: { ad: "Pedal", tl: 28, oydu: "Pedal. Artık basınca gidiyor, uçmuyor." },
};
/** By what it is (sim/family/house.ts: FURN): what one notices, what it is, and two things it is not. */
export const BELIRTILER: Record<string, { s: string; o: string; degil: [string, string] }[]> = {
  tv: [{ s: "Ses var, görüntü yok. Dizi artık radyo tiyatrosu.", o: "isik", degil: ["sigorta", "anten"] }, { s: "Hiçbir şey yok. Kırmızı lambası da sönmüş; kırgın gibi.", o: "sigorta", degil: ["isik", "kondansator"] }, { s: "Açılıyor, üç dakika bakıyor, kapanıyor. Seni tanıyınca.", o: "kondansator", degil: ["sigorta", "toz"] }],
  bilgisayar: [{ s: "Uçak gibi kalktı, bir dakika uçtu, indi.", o: "toz", degil: ["guc", "bellek"] }, { s: "Bip. Bip. Bip. Üç kere; ne dediğini biliyor, söylemiyor.", o: "bellek", degil: ["toz", "guc"] }, { s: "Düğmeye bastın. Düğme içeri girdi. Başka bir şey olmadı.", o: "guc", degil: ["bellek", "sigorta"] }],
  camasir: [{ s: "Su aldı, durdu, düşünüyor. Dönmüyor.", o: "kayis", degil: ["pompa", "sigorta"] }, { s: "Döndü, köpürttü, suyu boşaltmıyor. Kapaktan gömleğin bakıyor.", o: "pompa", degil: ["kayis", "ayak"] }, { s: "Sıkarken yürümüş; koridorda buldun, kapıya dönük.", o: "ayak", degil: ["kayis", "pompa"] }],
  pikap: [{ s: "Plak dönüyor, ses yok. Şarkıcı ağzını açıp kapıyor gibi.", o: "igne", degil: ["kayis", "sigorta"] }, { s: "Şarkı ağır çekimde. Kadın sesi erkek oldu, erkek sesi gemi.", o: "kayis", degil: ["igne", "toz"] }, { s: "Cızırtı. Plaktan değil; ateşin başında gibi, sürekli.", o: "toz", degil: ["igne", "lamba"] }],
  radyo: [{ s: "Isınmıyor. Eskiden elini üstüne koyardın; şimdi o senin elini bekliyor.", o: "lamba", degil: ["ip", "anten"] }, { s: "Düğme dönüyor, ibre dönmüyor. Hep aynı istasyon: hışırtı.", o: "ip", degil: ["lamba", "anten"] }, { s: "Hışırtının arkasında bir türkü var; yaklaşınca gidiyor.", o: "anten", degil: ["ip", "lamba"] }],
  konsol: [{ s: "Açıldı, ısındı, sustu. Tam bölüm sonunda; zamanlamasına saygı duyulur.", o: "toz", degil: ["guc", "sigorta"] }, { s: "Işığı yanıyor, gerisi yok. Üfledin, olmadı; eskiden olurdu.", o: "bellek", degil: ["toz", "guc"] }, { s: "Düğmeye bastın: ışık yok, ses yok. Siyah ekranda elinde kumandayla sen varsın; bölüm sonu gibi duruyorsun.", o: "guc", degil: ["bellek", "sigorta"] }],
  dikis: [{ s: "İğne üçüncü kere kırıldı. Kumaş masum.", o: "igne", degil: ["kayis", "pedal"] }, { s: "Motor dönüyor, kol dönmüyor. Lastik kokusu var.", o: "kayis", degil: ["igne", "pedal"] }, { s: "Pedala dokunduğun an makine karşı yakaya geçiyor.", o: "pedal", degil: ["kayis", "igne"] }],
};
export const FIS = {
  cek: "Fişi çektin. Duvarda iki küçük göz kaldı, zararsız.",
  salter: "Şalteri indirdin. Ev bir nefes tuttu; buzdolabı sustu, sen de.",
  takili: "Fişi takılı. Bir şey olmayabilir; bir şey olmayabilirdi diye başlayan çok hikâye var.",
  acik: "Şalter açık. Hasan Abi burada olsa elini tutardı.",
  carpti: ["Bir an her şey beyazdı. Sonra yerdeydin, tornavida perdede asılı. Kolun hâlâ konuşuyor.", "Elektrik elinden girdi, dirseğinde durdu, düşündü, çıktı. Saçların bir süre fikir ayrılığı yaşadı.", "Seni itti. Düşman gibi değil; hoca gibi. Yine de itti."],
  sansli: ["Kıvılcım çaktı, parmağının iki santim ötesinde. İki santim: bir ömrün genişliği.", "Bir \"tık\". Kalbin de \"tık\" dedi. Fişe baktın, takılıydı."],
};
export const YANLIS = ["O değilmiş. Parça sende kaldı; bir gün lazım olur. Olmaz.", "Taktın, bastın, bekledin. Aynı sessizlik, biraz daha pahalı.", "Değilmiş. Listeden biri eksildi; bu da bilgi."];
export const USTA_GELDI = "Hasan Abi geldi, dinledi, \"{ne}\" dedi. Kapağı açmadan. Sonra açtı: oydu.";
export const HURDA = "Eskici aldı. Götürürken bir kere çalıştı. Bir kere.";
