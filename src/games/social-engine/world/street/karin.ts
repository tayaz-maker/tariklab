// The lit window at the petrol station: the one counter that is never shut. What is handed out of it at what price, and what is said at a small pane of glass
// in the middle of the night; and the bread somebody else has paid for. The rules are in sim/street/karin.ts.

/** What a window sells: the names of the goods (world/people.ts, world/areas/varsova/yemek.ts), the most filling first. A little dearer than by day. */
export const BUFE: Record<"tr" | "pl", string[]> = { tr: ["corba", "tost", "sandvic", "simit", "cay", "su"], pl: ["zapiekanka", "sandvic", "barszcz", "cay", "su"] };
export const BUFE_ZAM = 1.2;
export const PENCERE = {
  sub: ["Küçük bir cam, içeride sarı bir ampul. Yirmi dört saat.", "Cam yarıya kadar açılıyor. Para girer, yemek çıkar.", "Radyo kısık, tezgâh sıcak. Kapı yok, pencere var."],
  verdi: ["Cam kalktı, buhar çıktı, cam indi.", "Peçeteyi kendisi seçti, iki tane verdi.", "“Acıysa ben yapmadım,” dedi içerideki ses.", "Ayakta yedin. Pompanın ışığı masa oldu.", "Bir kamyoncu yer açtı. İkiniz de konuşmadınız, iyi oldu.", "Sıcağı avucuna geçti, sonra içine."],
  askida: ["Listede on dört ekmek yazılı, altında isim yok. Birini üstünden çizdi, sana uzattı.", "“Bugün biri iki ekmek ödedi, birini aldı,” dedi. Öbürü sensin.", "Sormadı, sardı, verdi. Poşete iki zeytin de girmiş."],
  dolap: ["Sokaktaki ortak buzdolabını açtın. Etikette tarih var, isim yok. Doydun.", "Dolapta bir tencere çorba, yanında kaşık. “Kaşığı geri koy,” yazıyordu. Koydun.", "Kapağında “al ya da bırak” yazıyor. Bugün aldın."],
  astin: ["Listeye bir çizgi daha çekti. Kime gideceğini ikiniz de bilmiyorsunuz.", "“Hayırlısı,” dedi, ekmeği rafın sol yanına koydu. Sol yan sahipsizlerin."],
  biraktin: ["Etikete tarihi yazdın. İsmini yazacaktın, vazgeçtin.", "Ekmeği ikinci rafa bıraktın. Dolabın ışığı yandı, söndü."],
};
/** When the last of the groceries at home is gone. */
export const DOLAP_BOS = ["Evde erzak bitti. Dolapta ışık var, başka bir şey yok.", "Son öğünlük de gitti. Evde erzak kalmadı.", "Dolabı açtın, hardal sana baktı. Evde erzak bitti."];
