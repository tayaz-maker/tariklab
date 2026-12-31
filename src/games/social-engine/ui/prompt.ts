// The wording and pictures on the action button and the clock that takes its place.
import { buradaAd } from "../sim/street/burada.ts";
import { allHere } from "../core/late.ts";
import { mekanBul, ozelBul } from "../world/areas/index.ts";
import { KAPIDA, SIMGE } from "../world/areas/kapida.ts";
import { yoldaSoz } from "../sim/gecis.ts";
import { karakol } from "../sim/crime/karakol.ts";
import type { World } from "../core/types.ts";
import { tl } from "../core/money.ts";
import type { Target } from "../sim/player.ts";
import type { Lead } from "../sim/time/guide.ts";
import { duraklar } from "../sim/street/tram.ts";

/** What is on the dark while the player is out of the world for a while. */
const AWAY: Record<string, string> = {
  denetim: "Şubenin fişlerini sayıyorsun…",
  nobet: "Koridordasın, saat ilerlemiyor…", gorus: "Görüş günü…", dans: "Pisttesin…", semt: "Bir süre buradasın…", nezaret: "İçeridesin…", tutuklu: "Duruşmayı bekliyorsun…", cezaevi: "İçeridesin…", hastane: "Hastanedesin…", kaldirim: "Olduğun yerde sızdın…", gece: "Gece…", ibadet: "Huzur içinde…", dugun: "Düğün…", kurek: "Kar kürüyorsun…", yemek: "Yemek pişiyor…",
  sokakta: "Kaldırımda kalabalık…", yati: "Başka bir tavanın altında gece…", cekcek: "Kapağı açtın, ayırıyorsun…",
  oyun: "Bir el daha…", pota: "Top sende, güneş yüzünde…", mac: "Düdük çaldı…", kar: "Kar, eldiven, kahkaha…",
  salon: "Demir ağır, müzik kötü…", dovme: "İğne konuşuyor, sen susuyorsun…", tirnak: "Kurumasını bekliyorsun…", gezi: "Işıklar söndü…", ring: "Zil sesi, ter, alkış…", poligon: "Kulaklık, nefes, kâğıt…", kitap: "Sayfa çevriliyor…",
  bakim: "Kendine bir dakika…", mutfak: "Tencerenin kapağı konuşuyor…", ariza: "Tornavida nerede? Elinde…", hobi: "Ellerin meşgul, kafan değil…", kacis: "Yol seni götürüyor…", kesif: "Etrafa bakıyorsun, etraf da sana…", kulak: "Vitrine bakıyorsun; kulağın başka yerde…", kulup: "Toplantıdasın…", parti: "Evin kalabalık; ses de ışık da taşıyor…", gun: "Altın günündesin…", takvim: "Kalabalığın içindesin…", hekim: "Köşe Han'dasın…", tamir: "Elden geçiriyorsun…", ortu: "Örtüyü serdin, bağırıyorsun…", hamam: "Hamamdasın…", halisaha: "Maçtasın…", idman: "İdmandasın…", okey: "Masadasın…", pazar: "Pazarda tezgâh başındasın…", vardiya: "Vardiyadasın…", mesai: "Mesaidesin…", ders: "Ders çalışıyorsun…", sinav: "Sınavdasın…", asker: "Askerdesin…", memleket: "Memlekettesin…", uzak: "Mahalleden uzaktasın…", deniz: "Denizdesin…", cocuk: "Birliktesiniz…", evis: "Masanın başındasın…", boya: "Rulo gidip geliyor…", temizlik: "Bez, kova, sabır…", onarim: "Tornavida elinde…",
};

/** What the action button says about a target: a picture, a verb and whom or what it is about. */
export function deed(t: Target, touch: boolean, w?: World): { icon: string; verb: string; of: string } {
  if (t.kind === "npc") return { icon: "konus", verb: "Konuş", of: touch ? t.label.replace(/ ile konuş$/, "") : t.label };
  if (t.kind === "aile") return / · uyuyor$/.test(t.label) ? { icon: "uyu", verb: "Uyuyor", of: t.label.split(" · ")[0] } : { icon: "konus", verb: "Konuş", of: touch ? t.label.replace(/ ile konuş$/, "") : t.label };
  if (t.kind === "zil") return { icon: "zil", verb: "Zili çal", of: touch ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "cat") return { icon: "pati", verb: "Sev", of: touch ? t.label.split(" · ")[0] : t.label };
  if (t.kind === "seat") return { icon: "otur", verb: "Otur", of: touch ? "" : t.label };
  if (t.kind === "stand") return t.label === "Kalk" ? { icon: "kalk", verb: "Kalk", of: touch ? "" : t.label } : { icon: "olta", verb: "Topla", of: touch ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "bed") return { icon: "uyu", verb: t.label.split(" · ")[0], of: touch ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "fish") return /^Kova/.test(t.label) ? { icon: "olta", verb: "Dolu", of: touch ? "önce balığı sat" : t.label } : { icon: "olta", verb: "Olta at", of: touch ? "" : t.label };
  if (t.kind === "cook") return { icon: "pisir", verb: "Pişir", of: touch ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "job") return { icon: "is", verb: t.label.split(" · ")[0].replace(/^(Paketi |Eşyaları |Teslim )/, "").replace(/^./, (x) => x.toLocaleUpperCase("tr")), of: touch ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "dolap") return { icon: "dolap", verb: "Giyin", of: touch ? "dolap" : t.label };
  if (t.id.startsWith("kopek:")) return { icon: "pati", verb: /çıkar$/.test(t.label) ? "Gezdir" : / ver$/.test(t.label) ? "Doyur" : "Sev", of: touch ? t.label.split(" · ")[0] : t.label };
  if (t.id === "otomat" || t.id === "bostan") return { icon: t.id === "otomat" ? "pati" : "cicek", verb: t.id === "otomat" ? "Şişe at" : "Topla", of: touch ? (t.id === "otomat" ? "mama al" : "bostan") : t.label };
  if (t.id === "yukle") return { icon: "cep", verb: "Yükle", of: touch ? t.label.split(" · ")[1] + " kasa" : t.label };
  if (t.kind === "use" && t.id === "not") return { icon: "mercek", verb: "Buraya bak", of: touch ? "" : t.label.split(" · ")[1] };
  if (t.kind === "use" && t.id === "kiyi") return { icon: "mercek", verb: "Kıyıda ara", of: touch ? "" : "yağmurdan sonra" };
  if (t.kind === "use" && t.id === "sokak") return { icon: /salla/.test(t.label) ? "hsalla" : /oyna/.test(t.label) ? "hdans" : "halkis", verb: /salla/.test(t.label) ? "El salla" : /oyna/.test(t.label) ? "Oyna" : "Alkışla", of: touch ? (/salla/.test(t.label) ? "vapura" : "Ozan'a") : t.label };
  if (t.id === "tezgah") return { icon: "konus", verb: "Seslen", of: t.label.split(" · ")[1] ?? "" };
  if (t.id === "kulak") return { icon: "kulak", verb: "Kulak ver", of: touch ? "iki kişi konuşuyor" : t.label.split(" · ")[1] ?? "" };
  if (t.id === "taksi") return { icon: "arac", verb: "Bin", of: touch ? t.label.split(" · ")[1] : t.label };
  if (t.id.startsWith("kareli:")) return { icon: "arac", verb: "Kirala", of: touch ? "dakikalık moped" : t.label };
  if (t.id === "isbasi" || t.id === "kesif") return { icon: t.id === "kesif" ? "mercek" : "gece", verb: t.id === "kesif" ? "Bak" : "Gir", of: touch ? (t.id === "kesif" ? "etrafa" : "işe başla") : t.label };
  if (t.kind === "use" && t.id === "dal") return { icon: "git", verb: "Dal", of: touch ? t.label.split(" · ")[1] : t.label };
  if (t.id === "olay") return { icon: "gozac", verb: "Yaklaş", of: touch ? t.label.split(" · ")[1] : t.label };
  if (t.id.startsWith("cop:")) return { icon: "cekcek", verb: "Ayır", of: touch ? "çöpün başı" : t.label };
  if (t.kind === "use" && t.id === "garaj") return { icon: "kilit", verb: "Garaj", of: touch ? "içeri" : t.label };
  if (t.kind === "use") return { icon: "koltuk", verb: touch ? t.label.split(" ").pop()!.replace(/^./, (x) => x.toLocaleUpperCase("tr")) : "Kullan", of: touch ? t.label.split(" ").slice(0, -1).join(" ") : t.label };
  if (t.kind === "wheels") return { icon: "arac", verb: "Bin", of: touch ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "steal") return { icon: "cal", verb: "Zorla", of: touch ? t.label.split(" · ")[0] : t.label };
  if (t.kind === "off") return { icon: "kalk", verb: "İn", of: touch ? "" : t.label };
  if (t.id.startsWith("cocuk:")) return / · uyuyor$/.test(t.label) ? { icon: "uyu", verb: "Uyuyor", of: t.label.split(" · ")[0] } : /^Salıncak/.test(t.label) ? { icon: "hayat", verb: "Salla", of: t.label.split(" · ")[1] } : { icon: "hayat", verb: "İlgilen", of: touch ? t.label.replace(/ (ile ilgilen|yanında)$/, "") : t.label };
  if (t.id.startsWith("yer:")) return { icon: "dukkan", verb: "Bak", of: touch ? "boş dükkân" : t.label };
  if (t.id.startsWith("hane:")) return { icon: "zil", verb: "Çal", of: touch ? "kapıyı" : t.label };
  if (t.id.startsWith("mulk:")) return { icon: "hayat", verb: "Oku", of: touch ? "satılık, kiralık" : t.label };
  const yer = mekanBul(t.id);
  if (yer) return { icon: SIMGE[yer.tur], verb: KAPIDA[yer.tur].split(" ").at(-1)!.replace(/^./, (c) => c.toLocaleUpperCase("tr")), of: yer.ad };
  const ozel = ozelBul(t.id);
  if (ozel) return { icon: "anahtar", verb: "Bak", of: ozel.kisa };
  if (t.id.startsWith("tezgah:")) return { icon: "dukkan", verb: "Bak", of: touch ? "tezgâha" : t.label };
  if (t.id === "sube") return { icon: "dukkan", verb: "Şube", of: touch ? "tezgâha bak" : t.label };
  if (t.id === "dukkan") return { icon: "defter", verb: "Defter", of: touch ? "dükkânın" : t.label };
  const svcDeed: Record<string, [string, string]> = { kayip: ["koltuk", "Masaya geç"], yerkose: ["tayfa", "Köşe"], kapi: ["bin", "Yola çık"], benzin: ["benzin", "Benzin"], bufe: ["tokluk", "Ye"], mutfak: ["pisir", "Dolap"], kiralik: ["arac", "Kirala"], galeri: ["arac", "Gir"], kaporta: ["arac", "Gir"], garaj: ["kilit", "Garaj"], sandik: ["kilit", "Aç"], bulusma: ["arac", "Karış"], giyim: ["dolap", "Gir"], mobilya: ["koltuk", "Gir"], terzi: ["dolap", "Gir"], berber: ["otur", "Otur"], atm: ["atm", "ATM"], tramvay: ["bin", "Bin"], keten: ["cal", "Çal"], halisaha: ["hedef", "Git"], kose: ["tayfa", "Köşe"], cicekci: ["cicek", "Çiçek"], cesme: ["damla", "İç"], agac: ["otur", "Otur"], sikkale: ["git", "Çık"], kangele: ["otur", "Dur"], motor: ["bin", "Bin"], deniz: ["git", "Yüz"], amivar: ["dukkan", "Bak"], gorus: ["bin", "Bin"], salon: ["demir", "İn"], program: ["afis", "Bak"], kutup: ["kitap", "Çık"], jeton: ["istaka", "İn"], pota: ["top", "Geç"], sandal: ["kurek", "Bak"], luna: ["cark", "Gir"], kar: ["kar", "Oyna"], deste: ["haber", "Al"], hurda: ["cekcek", "Uğra"], acente: ["bavul", "Gir"], nalbur: ["kilit", "Gir"] };
  const [ic, verb] = svcDeed[t.id] ?? ["gir", "Gir"];
  return { icon: ic, verb, of: touch ? (yerinAdi(w, t.id) || (SVC_SHORT[t.id] ?? "")) : t.label };
}
/** What a counter is called in the quarter one is in, where that is not Daramcık (sim/street/burada.ts). */
const yerinAdi = (w: World | undefined, id: string): string => (w && allHere() ? buradaAd(w, id) : "");
const SVC_SHORT: Record<string, string> = { kapi: "başka semte", ucak: "uçak bileti", daire: "Yabancılar Dairesi", pasaj: "Sahaf Pasajı", eczane: "Eczane", keten: "arka kapı", gece: "Yıldız Pavyon", kahve: "Kıraathane", karakol: "Karakol", ibadet: "Cami", hamam: "Çifte Hamam", muhtar: "Muhtarlık", halisaha: "halı saha", tramvay: "tramvaya", kiralik: "scooter", galeri: "Oto Galeri", kaporta: "kaportacı", garaj: "kepenk", sandik: "yeşil kapı", bulusma: "buluşmaya", benzin: "pompa", bufe: "gece büfesi", mutfak: "boş", giyim: "Değirmen Giyim", mobilya: "Tepe Mobilya", terzi: "Terzi Arif", berber: "Berber Cemil", kose: "kimin?", "yer:selvi": "boş dükkân", "yer:cinar": "boş dükkân", "yer:kosk": "boş dükkân", dukkan: "dükkânın", sokhane: "Sokhane", amhane: "Amhane", salon: "spor salonu", program: "Köşk'ün afişi", kutup: "kütüphane", jeton: "Jeton'a", pota: "potaya", sandal: "sandala", luna: "lunaparka", kar: "karda", deste: "gazete destesi", hurda: "hurdacıya", acente: "Rüzgâr Turizm", nalbur: "Nalburiye", cicekci: "Amgülü", cesme: "Ampınar'dan", agac: "Amağacı", amivar: "Amıvar Tekel", sikkale: "Sikkale'ye", kangele: "Kangele", motor: "motora", deniz: "merdiven", gorus: "görüşe" };

/** Whom or what the card points at, in a word or two, for the big button. */
export function goWhere(w: World, lead: Lead): string {
  const n = lead.npc ? w.npcs.find((q) => q.id === lead.npc) : undefined;
  return n ? (w.player.met[n.id] ? n.title : "hedefe") : lead.svc ? (mekanBul(lead.svc)?.ad ?? ozelBul(lead.svc)?.kisa ?? (yerinAdi(w, lead.svc) || SVC_SHORT[lead.svc] || "hedefe")) : "hedefe";
}

/** What replaces the prompt during an activity that advances the clock. */
export function waitLabel(w: World, m: number, far: { ad: string; alt: string } | null): string {
  const p = w.player;
  if (p.held === "yolda") return yoldaSoz(w);
  if (p.held === "nezaret" && w.place) {
    const station = karakol(w.place);
    if (station) return `${station.ad} · Nezaret`;
  }
  return p.held === "tramvay" ? (p.ride && m < p.ride.m0 ? `Durakta tramvayı bekliyorsun · ${p.ride.m0 - m} dk` : `Tramvaydasın · Sonraki durak: ${p.ride ? duraklar()[p.ride.b].name : ""}`) : p.held === "taksi" && w.taksi ? `Taksidesin · ${w.taksi.ad} · ${tl(w.taksi.ucret)}` : far ? `${far.ad} · ${far.alt}` : (AWAY[p.held ?? ""] ?? "Uyuyorsun…");
}
