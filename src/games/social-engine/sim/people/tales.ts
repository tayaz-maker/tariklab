// Five more stories of the street, told the way the first six are (story.ts): Emre's guitar, Songül's jar, Cansu's cats,
// Feride Teyze's wireless, and the man at the back table. They touch what the player has built: money, a name, a crew, a
// home, and the quarter the pavyon stands in.
import type { World } from "../../core/types.ts";
import { DAY, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { rint2 } from "../../core/rng.ts";
import { bump } from "../stats.ts";
import { train } from "../rpg.ts";
import { pay, rel, rel0, type Scene, type Tale } from "./story.ts";
import { rememberId } from "./memory.ts";
import { hasNumber, text } from "../phone.ts";

const night = (w: World): boolean => todOf(minuteOf(w)) >= hm(20) || todOf(minuteOf(w)) < hm(2, 30);
const racon = (w: World, v: number): void => void (w.player.law.racon = Math.max(0, Math.min(100, w.player.law.racon + v)));
const kin = (w: World, v: number): void => void (w.rivals.keten.kin = Math.max(0, Math.min(100, w.rivals.keten.kin + v)));
const peace = (w: World, days: number): void => void (w.rivals.keten.sulh = Math.max(w.rivals.keten.sulh, minuteOf(w) + days * DAY));
const shake = (w: World, grip: number, men: number): void => {
  const t = w.turf.degirmen,
    r = w.rivals.keten;
  if (t.who === "keten") t.grip = Math.max(4, t.grip - grip);
  r.men = Math.max(1, r.men - men);
};
export const purse = (v: number) => (w: World): string | null => (w.player.money >= v ? null : `${tl(v)} lazım`);
const f = (t: Tale, k: string): number => t.f[k] ?? 0;
/** How ready Songül's place is for its first morning. */
const ready = (t: Tale): number => f(t, "hesap") + f(t, "zeki") + f(t, "halk") + f(t, "ortak") + f(t, "tabela") + f(t, "el");

export const MORE_SCENES: Scene[] = [
  // EMRE — the grocer's boy who keeps an empty guitar case under the counter
  {
    id: "emre1", who: "emre", hook: "📖 Emre tezgâhın altına bir şey saklıyor.", when: (w) => rel0(w, "emre") >= 10,
    say: () => "Tezgâhın altında bir gitar kılıfı; içi boş. \"Kılıfı aldım, sıra gitarda\" dedi Emre. \"Pasajın vitrininde kırmızı bir tane var, altı yüz lira. Cemo 'ben alırım, pavyonda çalarsın, ödeşiriz' diyor. Annem ne der biliyor musun? Hiçbir şey demez. O daha fena.\"",
    choices: [
      { id: "borc", label: "Ben alırım, haftalık ödersin · ₺600", can: purse(600),
        run: (w, ok, t) => { pay(w.player, 600); t.f.bizim = 1; rel(w, "emre", 14); rememberId(w, "emre", "borc", 7); return "Emre kılıfın fermuarını üç kere açıp kapadı. \"Yazıyorum\" dedi. \"Altı yüz. Otuz hafta.\" Veresiye defteri tutmayı annesinden öğrenmiş."; },
        next: () => "emre2", after: 3 * DAY },
      { id: "anne", label: "Annene söyle. Gerçekten söyle.", check: { attr: "karizma", diff: 5 },
        run: (w, ok, t) => { if (ok) { t.f.anne = 1; rel(w, "hatice", 4); return "Ertesi sabah Hatice Abla bakkalın kapısında yolunu kesti. \"Sen mi dedin ona?\" Kızgındı. Sonra önlüğünü düzeltti. \"Babası da çalardı\" dedi, içeri girdi. Öğlen vitrindeki kırmızı gitar yoktu."; } t.f.cemo = 1; return "\"Söylerim\" dedi Emre. Söylemeyeceğini ikiniz de biliyordunuz. Akşam Cemo'nun arabası bakkalın önündeydi."; },
        next: () => "emre2", after: 3 * DAY },
      { id: "al", label: "Al gitsin. On dokuz yaş bir kere.",
        run: (w, ok, t) => { t.f.cemo = 1; rel(w, "emre", 6); return "Emre'nin gözü parladı. Sen de bir anlığına on dokuz yaşındaydın. Cemo'nun yaşını kimse sormadı."; },
        next: () => "emre2", after: 3 * DAY },
    ],
  },
  {
    id: "emre2", who: "emre", hook: "📖 Emre gitarla kapıda; yüzü asık.",
    say: (w, t) => (f(t, "cemo") ? "\"Cemo bu gece sahnen var dedi. Sahneden önce bir çantayı Selvili'ye götürecekmişim. 'Ne var içinde' dedim, 'nota' dedi. Güldüler.\" Emre'nin omzunda gitar, elinde çanta vardı. Çanta daha ağırdı." : "\"Ozan Abi cuma akşamı rıhtımda bana on dakika verdi. Kendi şarkım. Bakkalda çalıyorum, ayranlar dinliyor; ama insan… Ellerim terliyor. Bir de annem gitarı görmüyormuş gibi yapıyor. Üstüne süpürge dayadı.\""),
    choices: [
      { id: "canta", label: "O çantayı bana ver.", check: { attr: "sokak", diff: 5 }, show: (t) => !!t.f.cemo,
        run: (w, ok, t) => { if (ok) { t.f.temiz = 1; racon(w, 3); rel(w, "cemo", -6); rel(w, "emre", 10); return "Çantayı Cemo'nun kapısına bıraktın. \"Çocuk çalacak, taşımayacak\" dedin. Cemo güldü: \"Racon mu kesiyorsun bana?\" Kesiyordun."; } t.f.rehin = 1; return "Cemo'nun adamı çantayı aldı. Gitarı da aldı. \"Geri isteyen sekiz yüz getirir\" dedi, telleri başparmağıyla yokladı."; },
        next: () => "emre3", after: 2 * DAY },
      { id: "polis", label: "Kenan Komiser'e gidiyoruz. Şimdi.", check: { attr: "irade", diff: 5 }, show: (t) => !!t.f.cemo,
        run: (w, ok, t) => { if (ok) { t.f.temiz = 1; rel(w, "cemo", -15); rel(w, "kenan", 8); rel(w, "emre", 4); return "Emre karakolda iki saat oturdu; çıkınca dizleri titriyordu. Çantada nota yokmuş. Kenan Komiser \"Aferin\" demiş. Emre bir daha kimse aferin demesin istiyor."; } t.f.tasidi = 1; return "Karakolun kapısına kadar gittiniz. Emre mavi ışığa baktı, döndü. \"Yapamam.\" Çantayı götürdü. Gece kimse alkışlamamış."; },
        next: () => "emre3", after: 2 * DAY },
      { id: "gotur", label: "Götür, sonra konuşuruz.", show: (t) => !!t.f.cemo,
        run: (w, ok, t) => { t.f.tasidi = 1; bump(w.player, "maneviyat", -2); return "Götürdü. Sonra konuşmadınız."; },
        next: () => "emre3", after: 2 * DAY },
      { id: "prova", label: "Bana çal. Kötüyse söylerim.", check: { attr: "zihin", diff: 4 }, show: (t) => !t.f.cemo,
        run: (w, ok, t) => { t.f.hazir = ok ? 1 : 0; rel(w, "emre", ok ? 8 : 3); return ok ? "İkinci kıtada acele ediyordu; söyledin. Bir daha çaldı, etmedi. Kepengin altından bir kedi girdi, sonuna kadar oturdu." : "\"Güzel\" dedin. \"Neresi?\" dedi. Bilemedin. Bir daha çaldı, daha hızlı."; },
        next: () => "emre3", after: 2 * DAY },
      { id: "hatice", label: "Annen ön sıraya oturacak. Ben söylerim.", check: { attr: "karizma", diff: 6 }, show: (t) => !t.f.cemo,
        run: (w, ok, t) => { t.f.on = ok ? 1 : 0; return ok ? "Hatice Abla hesap makinesine bastı, bastı, durdu. \"Cuma günü saat kaçta?\" Sonra ekledi: \"Dükkânı kapatmam ama. Yarım saat. Kapatmam.\"" : "Hatice Abla hesap makinesine bastı, bastı. \"Cuma günü sayım var\" dedi. Cuma günü hiç sayım olmaz."; },
        next: () => "emre3", after: 2 * DAY },
    ],
  },
  {
    id: "emre3", who: "emre", hook: "📖 Cuma akşamı; Emre'nin sırası.",
    say: (w, t) => (f(t, "tasidi") ? "Emre'nin sesi kısık. \"Pavyonda çalıyorum artık. Haftada üç çanta, üç şarkı. Şarkıları kimse dinlemiyor. Çantaları herkes bekliyor.\"" : f(t, "rehin") ? "\"Gitar Cemo'da. Bu akşam sahnede olacaktım. Ozan Abi 'benim yerime de çalarım' dedi. İnsanın yerine şarkı çalınır mı?\"" : "Rıhtımda on beş kişi, iki kedi, bir vapur. Emre mikrofona eğildi. \"Bu benim\" dedi; sesi çatladı. Sonra gitarın bir teli koptu. Rıhtım sustu; en kötüsü, nazikçe sustu."),
    choices: [
      { id: "cikar", label: "O çantaları bırakıyorsun. Cemo'yla ben konuşurum.", check: { attr: "sokak", diff: 6 }, show: (t) => !!t.f.tasidi,
        run: (w, ok) => { racon(w, ok ? 5 : -2); rel(w, "cemo", -10); if (!ok) bump(w.player, "saglik", -10); return ok ? "Cemo uzun uzun sigarasına baktı. \"Çocuğu al\" dedi. \"Zaten notaları yanlış basıyordu.\" Emre o cuma rıhtımdaydı; elleri titriyordu, çantadan değil." : "Cemo'nun adamları seni kapıya kadar geçirdi, sonra kapıdan da geçirdi. Emre pencereden bakıyordu."; },
        next: () => null, end: (w, ok) => (ok ? "rihtim" : "pavyon") },
      { id: "birak", label: "Senin hayatın, Emre.", show: (t) => !!t.f.tasidi,
        run: () => "\"Biliyorum\" dedi Emre. On dokuz yaşında biri bu kelimeyi böyle söylememeli.",
        next: () => null, end: () => "pavyon" },
      { id: "ode", label: "Sekiz yüzü ben veririm · ₺800", show: (t) => !!t.f.rehin, can: purse(800),
        run: (w) => { pay(w.player, 800); rel(w, "emre", 16); rememberId(w, "emre", "yardim", 8); return "Gitar geri geldi; bir teli eksik, akordu bozuk, kırmızısı aynı. Emre çalmadan önce üstünü sildi. Sonra çaldı."; },
        next: () => null, end: () => "rihtim" },
      { id: "ozan", label: "Ozan'ın gitarını al, çık.", check: { attr: "karizma", diff: 5 }, show: (t) => !!t.f.rehin,
        run: (w, ok) => { if (ok) rel(w, "ozan", 5); return ok ? "Ozan gitarını omzundan çıkarıp Emre'ninkine geçirdi. \"Bozma\" dedi. Bozmadı." : "\"Başkasının gitarıyla kendi şarkım olmaz\" dedi Emre. Haklıydı. Haklı olmak o akşam işe yaramadı."; },
        next: () => null, end: (w, ok) => (ok ? "rihtim" : "gizli") },
      { id: "alkis", label: "(İlk alkışı sen başlat.)", show: (t) => !t.f.tasidi && !t.f.rehin,
        run: (w, ok, t) => { rel(w, "emre", 10); bump(w.player, "moral", 4); return f(t, "on") || f(t, "anne") ? "Alkışladın. Yalnız değildin: ön sırada biri daha başlamıştı bile. Hatice Abla ayaktaydı, önlüğüyle. Emre beş telle bitirdi." : "Alkışladın; iki kişi, beş kişi, kaptan düdük çaldı. Emre beş telle bitirdi. Bitince kimse kalkmadı."; },
        next: () => null, end: (w, ok, t) => (f(t, "on") || f(t, "anne") ? "anne" : "rihtim") },
      { id: "tel", label: "(Yedek teli yetiştir, bakkalda var.)", check: { attr: "beden", diff: 4 }, show: (t) => !t.f.tasidi && !t.f.rehin,
        run: (w, ok, t) => { rel(w, "emre", ok ? 14 : 4); if (ok) bump(w.player, "moral", 4); return ok ? `Koştun. Dört dakika. ${f(t, "on") || f(t, "anne") ? "Teli çekmecenin başında bekleyen Hatice Abla uzattı; seninle birlikte koştu, terlikle." : "Teli taktı, bir kere akort etti, gözünü kapadı."} Şarkı baştan başladı.` : "Koştun. Kepenk inikti. Döndüğünde Emre gitarı kılıfına koymuştu; insanlar ona iyi geceler diyordu, sesleri çok yumuşaktı."; },
        next: () => null, end: (w, ok, t) => (!ok ? "gizli" : f(t, "on") || f(t, "anne") ? "anne" : "rihtim") },
    ],
  },
  // SONGÜL — the cook's sister, a jar of money, and six tables on a paper napkin
  {
    id: "songul1", who: "songul", hook: "📖 Songül peçeteye bir dükkân çizmiş.", when: (w) => rel0(w, "songul") >= 12,
    say: () => "Peçetede altı masa, bir tezgâh, bir soba. \"Rıhtımdaki eski balıkhane kiralık\" dedi Songül. \"Kahvaltıcı olur orası. Kavanozda bin dört yüz var, depozito iki bin. Ağabeyime söylemedim. Söylersem ya 'olmaz' der ya 'ben de gelirim'. İkisi de felaket.\"",
    choices: [
      { id: "ortak", label: "Kalanı ben koyayım, ortak olalım · ₺600", can: purse(600),
        run: (w, ok, t) => { pay(w.player, 600); t.f.ortak = 1; rel(w, "songul", 12); return "Songül peçeteyi ikiye böldü, yarısını sana verdi. \"Sözleşme\" dedi. Senin yarında üç masa ve sobanın borusu var."; },
        next: () => "songul2", after: 3 * DAY },
      { id: "hesap", label: "Şu hesabı bir daha yapalım.", check: { attr: "zihin", diff: 5 },
        run: (w, ok, t) => { t.f.hesap = ok ? 1 : 0; rel(w, "songul", ok ? 8 : 2); return ok ? "Altı masa değil, dört. Soba değil, kapının önü. İki bin değil, pazarlıkla bin dört yüz. Songül peçeteye baktı, baktı. \"Oluyor\" dedi. Sesi, olacağından korkan birinin sesiydi." : "Peçete yetmedi, ikincisini aldınız. Rakamlar büyüdü, dükkân küçüldü. Songül peçeteyi buruşturup cebine koydu. Atmadı ama."; },
        next: () => "songul2", after: 3 * DAY },
      { id: "zeki", label: "Zeki Usta'ya söyle. Duyacaksa senden duysun.", check: { attr: "karizma", diff: 5 },
        run: (w, ok, t) => { if (ok) { t.f.zeki = 1; return "Zeki Usta kepçeyi indirdi. Uzun sustu. \"Annemin tavası sende kalsın\" dedi sonunda. \"Yumurta onsuz olmaz.\" Mutfağa döndü; kapıyı bu sefer açık bıraktı."; } t.f.kustu = 1; return "Zeki Usta kepçeyi bıraktı, mutfağa girdi, kapıyı kapattı. O kapı on iki yıldır kapanmamıştı; menteşesi gıcırdadı."; },
        next: () => "songul2", after: 3 * DAY },
    ],
  },
  {
    id: "songul2", who: "songul", hook: "📖 Songül'ün anahtarı var artık, uykusu yok.",
    say: (w, t) => `${f(t, "kustu") ? "\"Ağabeyim benimle tabakların arkasından konuşuyor. 'Yedi numaraya iki çorba.' Kardeşine söyler gibi değil.\" Anahtarı masaya bıraktı. " : ""}"Yarın sabah açıyorum. Yedi çeşit reçel, kırk yumurta, bir semaver. Tabelayı yazdıramadım bile. Kimse gelmezse o kırk yumurtayla ne yaparım?"`,
    choices: [
      { id: "tabela", label: "Tabelayı biz yazarız. Fırça nerede?", check: { attr: "zihin", diff: 3 },
        run: (w, ok, t) => { t.f.tabela = 1; rel(w, "songul", 6); return ok ? "SONGÜL'ÜN YERİ. Harfler düz, noktalar yerinde. Bir martı kondu, beğendi, gitti." : "SONGÜL'N YERİ. Ü sonradan araya sıkıştı, biraz ezik. Songül geri çekilip baktı. \"Böyle daha bana benziyor\" dedi."; },
        next: () => "songul3", after: DAY },
      { id: "davet", label: "Mahalleyi ben toplarım.", check: { attr: "karizma", diff: 5 },
        run: (w, ok, t) => { t.f.halk = ok ? 1 : 0; return ok ? "Sekiz kapı, sekiz söz. Şükran Hanım \"Ben zaten gidecektim\" dedi; nereye olduğunu yeni öğrenmişti." : "\"Bakarız\" dediler. Mahallede 'bakarız', kapının kapanma sesidir."; },
        next: () => "songul3", after: DAY },
      { id: "bulasik", label: "Bulaşığa ben girerim.",
        run: (w, ok, t) => { t.f.el = 1; w.player.energy = Math.max(5, w.player.energy - 18); rel(w, "songul", 10); return "Gece ikiye kadar bardak sildiniz. Songül bir ara güldü, durduk yere. \"Hiç\" dedi. \"Bardaklar benim de ondan.\""; },
        next: () => "songul3", after: DAY },
    ],
  },
  {
    id: "songul3", who: "songul", hook: "📖 Songül'ün ilk sabahı nasıl geçti?",
    say: (w, t) => (ready(t) >= 2 ? "\"Sekizi çeyrek geçe vapurunu bekleyenler kuyruk oldu\" dedi Songül. Ellerini nereye koyacağını bilmiyordu. \"Kırk yumurta dokuzda bitti. Halil Amca 'az tuzlu' demeden az tuzlu götürdüm; ağladı. Yumurtaya ağlanır mı? Bir tek ağabeyim gelmedi.\"" : "\"Dokuzda hâlâ boştu\" dedi Songül. \"Bir kedi geldi. Bir de yol soran. Kırk yumurtanın otuz altısı duruyor. Semaver kaynıyor, kaynıyor, kimse duymuyor.\""),
    choices: [
      { id: "zeki", label: "(Zeki Usta'yı kolundan tut, getir.)", check: { attr: "karizma", diff: 5 }, show: (t) => !t.f.zeki,
        run: (w, ok, t) => { if (ok) { t.f.zeki = 1; t.f.halk = 1; rel(w, "zeki", 8); return "Zeki Usta kapıda durdu, tavana baktı, sobaya baktı, bakacak yer kalmayınca kardeşine baktı. Oturdu. \"Bir yumurta\" dedi. Yedi. \"Tuzu…\" dedi. \"Tamam.\" Arkasından bütün lokanta geldi."; } return "Zeki Usta soğan doğruyordu. \"Çok işim var\" dedi. Gözleri kırmızıydı; soğandandı, belki."; },
        next: () => null, end: (w, ok, t) => (ready(t) >= 2 ? (f(t, "ortak") ? "ortak" : "acildi") : "zor") },
      { id: "otur", label: "(Cam kenarına otur, kahvaltı söyle, herkes görsün.)",
        run: (w) => { pay(w.player, 12); w.player.hunger = Math.max(0, w.player.hunger - 45); bump(w.player, "moral", 3); rel(w, "songul", 8); return "Yedi reçelin yedisini de tattın, ağır ağır, cam kenarında. İkinci çayda içeri iki kişi girdi. Üçüncüde altı."; },
        next: () => null, end: (w, ok, t) => (ready(t) >= 1 ? (f(t, "ortak") ? "ortak" : "acildi") : "zor") },
      { id: "kapat", label: "Kapat. Kavanozu yeniden doldururuz.", show: (t) => ready(t) < 2,
        run: (w, ok, t) => { if (f(t, "ortak")) pay(w.player, -300); return `Kepengi birlikte indirdiniz. Yumurtaları mahalleye dağıttı; ev ev, tuzsuz.${f(t, "ortak") ? " Senin payından üç yüzü geri verdi. \"Peçete sende kalsın\" dedi." : ""}`; },
        next: () => null, end: () => "kavanoz" },
    ],
  },
  // CANSU — fourteen cats, a publisher, and a wall with a moustache on it
  {
    id: "cansu1", who: "cansu", hook: "📖 Cansu defterini masaya kapaklamış.", when: (w) => rel0(w, "cansu") >= 10,
    say: () => "\"Yayınevi aradı\" dedi Cansu, defteri açmadan. \"Kitabı basacaklarmış. Yalnız Tekir 'fazla sıradan'mış. 'Kediyi turuncu yapalım, gözlük takalım, konuşsun.' Tekir gözlük takmaz. Tekir konuşsa küfreder.\"",
    choices: [
      { id: "diren", label: "Tekir neyse o. Yayınevi çok.", check: { attr: "karizma", diff: 4 },
        run: (w, ok, t) => { t.f.oz = ok ? 1 : 0; if (!ok) t.f.turuncu = 1; rel(w, "cansu", ok ? 8 : 2); return ok ? "Cansu telefonu açtı, tek cümle kurdu, kapattı. \"Ne dedim biliyor musun? 'Kedi değişmiyor.'\" Elleri buz gibiydi, gülüyordu." : "\"Yayınevi çok da kira bir tane\" dedi Cansu. Turuncu kalemi eline aldı, tuttu öyle."; },
        next: () => "cansu2", after: 3 * DAY },
      { id: "sergi", label: "Önce duvara as. Sergi aç.", check: { attr: "zihin", diff: 4 },
        run: (w, ok, t) => { t.f.sergi = ok ? 1 : 0; rel(w, "cansu", 6); return ok ? "\"Kitap bekler, duvar beklemez\" dedin; nereden geldi, sen de bilmiyorsun. Cansu bunu defterin ilk sayfasına yazdı." : "\"Hangi duvar?\" dedi Cansu. Sustunuz. İkiniz de Keten Sokak'taki duvarı düşünüyordunuz."; },
        next: () => "cansu2", after: 3 * DAY },
      { id: "bas", label: "Bastır gitsin. Kirayı kedi mi ödüyor?",
        run: (w, ok, t) => { t.f.turuncu = 1; rel(w, "cansu", -2); return "\"Doğru\" dedi Cansu. Bazı doğrular insanın omzunu düşürür."; },
        next: () => "cansu2", after: 3 * DAY },
    ],
  },
  {
    id: "cansu2", who: "cansu", hook: "📖 Cansu seni duvar resminin önüne çağırıyor.",
    say: (w, t) => `Biri martıya bıyık, vapura boynuz eklemiş. "Gülüyorum" dedi Cansu; gülmüyordu. "Muhtar sergi için alt kattaki depoyu verdi: rutubetli, lambasız, bedava.${f(t, "turuncu") ? " Yayınevi de turuncuyu bekliyor." : ""} On dört çerçeve lazım. Ya da hiçbir şey lazım değil, vazgeçerim."`,
    choices: [
      { id: "cerceve", label: "Çerçeveler benden · ₺280", can: purse(280),
        run: (w, ok, t) => { pay(w.player, 280); t.f.cerceve = 1; rel(w, "cansu", 12); rememberId(w, "cansu", "yardim", 7); return "On dört çerçeve, ince, siyah. Cansu birini boş astı ilk önce, karşısına geçti. \"Şu an\" dedi, \"her şey olabilir içinde.\""; },
        next: () => "cansu3", after: 3 * DAY },
      { id: "topla", label: "Mahalleden eski çerçeve toplarız.", check: { attr: "karizma", diff: 5 },
        run: (w, ok, t) => { t.f.cerceve = ok ? 1 : 0; t.f.mahalle = ok ? 1 : 0; rel(w, "cansu", ok ? 10 : 4); return ok ? "On dört ev, on dört çerçeve; hiçbiri ötekine benzemiyor. Şükran Hanım'ınkinin içinde hâlâ düğünü vardı. \"Çıkarma\" dedi. \"Kediyi yanına koy.\"" : "Üç çerçeve, bir tepsi, bir ayna. Cansu aynayı da astı. \"On beşinci kedi, gelen kim olursa\" dedi."; },
        next: () => "cansu3", after: 3 * DAY },
      { id: "biyik", label: "Şu bıyığı çizeni bulalım.", check: { attr: "sokak", diff: 5 },
        run: (w, ok, t) => { t.f.biyik = ok ? 1 : 0; if (ok) t.f.cerceve = 1; rel(w, "cansu", 7); return ok ? "On iki yaşında, kapüşonlu, parmakları boyalı. Cansu kızmadı. \"Bıyık iyi\" dedi, \"boynuz ezbere.\" Çocuk ertesi gün babasının marangozhanesinden on dört çerçeveyle geldi." : "Kimse görmemiş. Berber Cemil \"Bıyık düzgün ama\" dedi. \"Benim çırak olsun isterdim.\""; },
        next: () => "cansu3", after: 3 * DAY },
    ],
  },
  {
    id: "cansu3", who: "cansu", hook: "📖 Sergi akşamı; Cansu kapıda bekliyor.",
    say: (w, t) => `Depoda lamba yok; herkes telefonunun ışığıyla bakıyor. ${f(t, "cerceve") ? "On dört kedi duvarda, sırayla aydınlanıp sönüyor." : "Kediler çamaşır mandalıyla ipe asılı, ışık değdikçe sallanıyor."} ${f(t, "biyik") ? "Köşede on beşinci bir resim var: bıyıklı bir martı, imzası çocuk yazısı. " : ""}Tekir kapıdan girdi, kendi resminin altında durdu, oturdu. Arkada ceketli biri not alıyor. "Yayınevinden" diye fısıldadı Cansu.`,
    choices: [
      { id: "fisilda", label: "(Ceketlinin yanına git, iki laf et.)", check: { attr: "karizma", diff: 5 },
        run: (w, ok, t) => { rel(w, "cansu", 10); return ok ? "\"Turuncu olsaydı bu kedi burada oturur muydu?\" dedin. Adam Tekir'e baktı. Tekir de ona baktı. Adam defterini kapattı: \"Olduğu gibi basıyoruz.\"" : f(t, "turuncu") ? "\"Turuncu daha çok satar\" dedi adam. Kibardı, haklıydı, gözü saatindeydi." : "Adam gülümsedi, kartını bıraktı, gitti. Kartın arkasına Cansu sonra bir kedi çizdi."; },
        next: () => null, end: (w, ok, t) => (ok ? "kitap" : f(t, "turuncu") ? "turuncu" : "sergi") },
      { id: "al", label: "Tekir'i ben alıyorum · ₺120", can: purse(120),
        run: (w) => { pay(w.player, 120); w.player.house.box.push("sovale"); w.player.house.rev++; rel(w, "cansu", 12); return "Cansu satmak istemedi, sonra istedi, sonra ağladı, sonra paketledi. Tablo evine kutuyla geliyor; Tekir'in kendisi kapıya kadar geçirdi."; },
        next: () => null, end: (w, ok, t) => (f(t, "turuncu") && !f(t, "cerceve") ? "turuncu" : "sergi") },
      { id: "izle", label: "(Köşede dur, bakanlara bak.)",
        run: (w) => { bump(w.player, "moral", 5); bump(w.player, "maneviyat", 1); rel(w, "cansu", 5); return "Müzeyyen Teyze her kediyi adıyla selamladı. Bir çocuk Pamuk'u öptü; camda dudak izi kaldı. Cansu silmedi."; },
        next: () => null, end: (w, ok, t) => (f(t, "turuncu") && !f(t, "cerceve") ? "turuncu" : "sergi") },
    ],
  },
  // FERİDE TEYZE — a door that was never locked, and a wireless worth nothing
  {
    id: "feride1", who: "feride", hook: "📖 Feride Teyze'nin yüzü bembeyaz.", when: (w) => minuteOf(w) > 4 * DAY,
    say: () => "\"Pazardaydım\" dedi Feride Teyze. \"Kapıyı kilitlemem ben, elli yıldır. Rahmetlinin radyosunu almışlar. Para etmez. Cuma günü hamamdan gelir, açar, karşısında uyurdu. Ben hâlâ cumaları tozunu alıyordum.\"",
    choices: [
      { id: "iz", label: "Kapıya bir bakayım teyze.", check: { attr: "zihin", diff: 5 },
        run: (w, ok, t) => { t.f.iz = ok ? 1 : 0; rel(w, "feride", 6); return ok ? "Eşikte siyah, minik taneler: halı sahanın dolgusu. Küçük bir ayak, otuz yedi numara. Hırsız değil bu, çocuk." : "Kapı, eşik, halı. Bir iz vardı galiba; üstünden geçtin."; },
        next: () => "feride2", after: 2 * DAY },
      { id: "kilit", label: "Önce şu kapıya bir kilit · ₺60", can: purse(60),
        run: (w, ok, t) => { pay(w.player, 60); t.f.kilit = 1; rel(w, "feride", 10); return "Hasan abiden bir kilit aldın, taktın. Feride Teyze anahtarı eline aldı, evirdi çevirdi. \"Bunu nereye koyacağım ben?\" dedi. Boynuna astı."; },
        next: () => "feride2", after: 2 * DAY },
      { id: "polis", label: "Derya'ya haber verelim.",
        run: (w, ok, t) => { t.f.polis = 1; rel(w, "derya", 4); return "Memur Derya tutanağı önce kurşun kalemle yazdı, sonra üstünden tükenmezle geçti. \"Radyo\" dedi, \"kırk yıllık. Bu bulunacak.\""; },
        next: () => "feride2", after: 2 * DAY },
    ],
  },
  {
    id: "feride2", who: "feride", hook: "📖 Feride Teyze radyoyu soruyor.",
    say: (w, t) => (f(t, "iz") ? "Halı sahadaki çocuklardan biriymiş: on üç yaşında, adı Cihan. Eskiciye otuz liraya satmış; parayı sorunca \"Ekmek aldım\" dedi, başka bir şey demedi. Eskici şimdi yüz elli istiyor. Feride Teyze bunların hiçbirini bilmiyor. \"Var mı bir haber evladım?\"" : `${f(t, "polis") ? "Derya radyoyu eskicinin vitrininde bulmuş; ama eskicinin elinde bir fatura varmış." : "Radyo eskicinin vitrininde; kulpundaki dikiş onun dikişi."} Yüz elli lira diyor eskici. Feride Teyze pencerede bekliyordu. "Var mı bir haber evladım?"`),
    choices: [
      { id: "al", label: "Radyoyu geri alırım · ₺150", can: purse(150),
        run: (w, ok, t) => { pay(w.player, 150); t.f.radyo = 1; rel(w, "feride", 14); return "Eskici parayı saydı, radyoyu gazeteye sardı. Yolda bir kere açtın; cızırtının arkasında biri saz çalıyordu."; },
        next: () => "feride3", after: 2 * DAY },
      { id: "eskici", label: "Eskiciye bu malın kimin olduğunu anlatırım.", check: { attr: "sokak", diff: 5 },
        run: (w, ok, t) => { t.f.radyo = ok ? 1 : 0; if (ok) racon(w, 2); return ok ? "Eskici radyoyu tezgâha koydu, elini çekti. \"Otuz verdim, otuz ver\" dedi. Vermedin. Israr etmedi." : "\"Faturası var\" dedi eskici. Vardı da: dünkü tarihli, kendi yazısıyla. Radyo ertesi gün vitrinde yoktu."; },
        next: () => "feride3", after: 2 * DAY },
      { id: "cocuk", label: "Cihan'ı alıp gelirim. Kendisi versin.", check: { attr: "karizma", diff: 4 }, show: (t) => !!t.f.iz,
        run: (w, ok, t) => { t.f.radyo = 1; t.f.cocuk = ok ? 1 : 0; bump(w.player, "maneviyat", 2); rel(w, "feride", 10); return ok ? "Cihan kapıda durdu, radyoyu iki eliyle uzattı. Feride Teyze önce radyoyu aldı. Sonra çocuğun karnına baktı. \"Aç mısın sen?\" dedi." : "Cihan radyoyu kapıya bıraktı, zile bastı, kaçtı. Feride Teyze arkasından \"Ayakkabın açık!\" diye bağırdı."; },
        next: () => "feride3", after: 2 * DAY },
    ],
  },
  {
    id: "feride3", who: "feride", hook: "📖 Feride Teyze çay koymuş, seni bekliyor.",
    say: (w, t) => (f(t, "radyo") ? "Radyo yerinde, tozu alınmış. Arkasındaki kapaktan bir tomar mektup çıkmış. \"Bunları hiç görmemiştim\" dedi Feride Teyze. \"Bana yazmış, vermemiş. Hangi adam karısına mektup yazar da vermez? Gözlüğüm yetmiyor evladım. Sen oku.\"" : "\"Boş ver radyoyu\" dedi Feride Teyze. Rafta dört köşe bir iz kalmıştı, tozsuz. \"Cumaları ev sessiz oldu. Alışılır. Neye alışılmıyor ki?\""),
    choices: [
      { id: "oku", label: "(Mektubu oku.)", check: { attr: "irade", diff: 4 }, show: (t) => !!t.f.radyo,
        run: (w, ok) => { rel(w, "feride", 14); bump(w.player, "maneviyat", 4); train(w, "zihin", 4); return ok ? "\"Feride'm\" diye başlıyordu. Sesin titremeden sonuna kadar okudun. O titredi. Bitince pencereyi açtı. \"Bir tane yeter bugüne\" dedi." : "Üçüncü satırda sesin gitti. Kalanını Feride Teyze tamamladı, bakmadan. Meğer biliyormuş; hepsini, yıllardır. Yalnız birinden duymak istemiş."; },
        next: () => null, end: () => "mektup" },
      { id: "cihan", label: "Cihan okusun. Kapının önünde, yine.", show: (t) => !!t.f.radyo && !!t.f.cocuk,
        run: (w) => { rel(w, "feride", 12); bump(w.player, "maneviyat", 5); bump(w.player, "itibar", 2); return "Cihan heceleyerek okudu; bazı kelimeleri yanlış, bazılarını iki kere. Feride Teyze düzeltmedi. \"Rahmetli de böyle okurdu\" dedi."; },
        next: () => null, end: () => "torun" },
      { id: "yalniz", label: "Bunları siz okuyun teyze. Yalnız.", show: (t) => !!t.f.radyo,
        run: (w) => { rel(w, "feride", 8); return "Gözlüğünü sildin, eline verdin, lambayı yaklaştırdın. Kapıyı çekerken radyo açıldı."; },
        next: () => null, end: () => "radyo" },
      { id: "yeni", label: "Size yeni bir radyo · ₺120", show: (t) => !t.f.radyo, can: purse(120),
        run: (w) => { pay(w.player, 120); rel(w, "feride", 8); return "Yenisi ışıklı, düğmesiz. Feride Teyze ekranına parmağıyla dokundu, geri çekti. \"Sıcak değil bu\" dedi. Yine de rafa koydu, izin tam üstüne."; },
        next: () => null, end: () => "yeni" },
      { id: "otur", label: "(Otur, çayını iç. Cuma yine gel.)", show: (t) => !t.f.radyo,
        run: (w) => { rel(w, "feride", 10); bump(w.player, "maneviyat", 3); return "Konuşmadınız. Bir ara uyuyakaldı koltukta; karşısında sen vardın. Çayın soğudu, kalkmadın."; },
        next: () => null, end: () => "sessiz" },
    ],
  },
  // YILDIZ HANIM — twenty years on the stage, and whose book her name is in
  {
    id: "yildiz1", who: "yildiz", hook: "📖 Yıldız Hanım sana göz ediyor.", when: (w) => night(w) && (w.player.law.racon >= 16 || w.player.crew.hands.length > 0 || Object.values(w.turf).some((t) => t.who === "sen")),
    say: () => "\"Arka masadakini görüyor musun? Görme\" dedi Yıldız Hanım, aynasına bakarak. \"Keten Necmi. Seni soruyor. Gidersen gittiğini ben söylemem. Gitmezsen gitmediğini o söyler.\"",
    choices: [
      { id: "otur", label: "(Git, karşısına otur.)", check: { attr: "irade", diff: 5 },
        run: (w, ok, t) => { t.f.saygi = ok ? 1 : 0; racon(w, ok ? 4 : 1); return ok ? "Necmi bir fındığı avucunda kırdı, içini sana uzattı. \"Adını duydum\" dedi. \"Duymak istemiyordum.\" Fındığı aldın. Çürük değildi." : "Sesin bir yerde inceldi. Necmi duydu, gülümsemedi. Gülümsemesi daha iyiydi."; },
        next: () => "yildiz2", after: 3 * DAY },
      { id: "selam", label: "Selam söyle, işim var.",
        run: (w) => { kin(w, 5); return "\"Söylerim\" dedi Yıldız Hanım. Rujunu tazeledi. \"O selamı nasıl alır, onu söyleyemem.\""; },
        next: () => "yildiz2", after: 3 * DAY },
      { id: "sor", label: "Sen ona neden bakmıyorsun?", check: { attr: "zihin", diff: 4 },
        run: (w, ok, t) => { t.f.senet = ok ? 1 : 0; rel(w, "yildiz", ok ? 10 : 2); return ok ? "\"Çünkü defterinde adım var.\" Yirmi yıl önce bir elbise, bir ev kirası, bir hastane. \"Faiz, sahnede de birikiyormuş\" dedi. Aynayı kapattı." : "\"Işık gözümü alıyor\" dedi Yıldız Hanım. O masada ışık yoktu."; },
        next: () => "yildiz2", after: 3 * DAY },
    ],
  },
  {
    id: "yildiz2", who: "yildiz", hook: "📖 Necmi'nin masasında bir sandalye çekilmiş, sana.", when: night,
    say: (w, t) => `${f(t, "saygi") ? "Bu sefer ayağa kalktı, yarım. " : ""}Necmi konuşurken önündeki defteri kapatmadı. "Çarşı senin olsun, Rıhtım senin olsun. Sen Değirmenaltı'na bakma, ben de karşıya bakmam. Şu üç yüzü de al; dostluk parası." Defterin açık sayfasında bir isim gördün: Yıldız Sönmezer.`,
    choices: [
      { id: "kabul", label: "Anlaştık.",
        run: (w, ok, t) => { t.f.anlasma = 1; pay(w.player, -300); peace(w, 45); w.rivals.keten.kin = 0; bump(w.player, "itibar", -4); bump(w.player, "maneviyat", -3); return "El sıkıştınız. Eli kuruydu, yüzük soğuktu. Sahnede şarkı bir an durdu, sonra kaldığı yerden devam etti."; },
        next: () => "yildiz3", after: 4 * DAY },
      { id: "reddet", label: "Ben mahalleyi bölüşmem.", check: { attr: "karizma", diff: 6 },
        run: (w, ok) => { if (ok) { peace(w, 12); racon(w, 4); return "Necmi defterin kenarına bir çizgi çekti. \"Dik duruyorsun\" dedi. \"Dik duran çabuk yorulur. On gün bakarım.\""; } kin(w, 20); return "\"Bölüşmezsin\" dedi Necmi. \"Peki. O zaman hepsini alırım.\" Fındık tabağını önüne çekti."; },
        next: () => "yildiz3", after: 4 * DAY },
      { id: "defter", label: "(Defterdeki sayfayı ezberle.)", check: { attr: "maske", diff: 5 },
        run: (w, ok, t) => { t.f.defter = ok ? 1 : 0; if (!ok) kin(w, 12); return ok ? "Yüzün fındıkta, gözün rakamlarda. Ana para, faiz, faizin faizi. Bir yerde toplam kendini yiyor; ama hangi satırda, onu evde bulursun. \"Düşüneyim\" dedin." : "Necmi defteri kapattı. \"Gözün bozulur\" dedi. Kapanan defterin sesi, bütün masaların sesinden yüksekti."; },
        next: () => "yildiz3", after: 4 * DAY },
    ],
  },
  {
    id: "yildiz3", who: "yildiz", hook: "📖 Yıldız Hanım bu gece makyajsız.", when: night,
    say: (w, t) => `"Borç bitti, dedi Necmi. 'Artık sesini satın aldım.' O nereye yollarsa orada söyleyecekmişim. Yirmi yıl kendi şarkımı bekledim; şimdi mikrofon da onun."${f(t, "defter") ? " Sayfayı hatırlıyorsun: hesabı evde üç kere yaptın. Ana para on bir yıl önce bitmiş." : f(t, "senet") ? " Elbise, kira, hastane; hepsi yirmi yılda on kere ödenmiştir, diye düşünüyorsun. Ama elinde sayfa yok." : ""}`,
    choices: [
      { id: "ode", label: "O defteri kapatalım · ₺1.500", can: purse(1500),
        run: (w, ok, t) => { pay(w.player, 1500); t.f.ozgur = 1; rel(w, "yildiz", 25); rememberId(w, "yildiz", "yardim", 9); return "Necmi parayı saydı, sayfayı yırttı, ortadan ikiye. \"Kadın sesine para verilmez\" dedi. \"Verdin.\" Yarım sayfayı Yıldız Hanım'a götürdün; öbür yarısını Necmi cebine koydu, âdetindenmiş."; },
        next: () => "yildiz4", after: 3 * DAY },
      { id: "hesap", label: "On bir yıl önce bitmiş bu borç. Masaya hesabı koyarım.", check: { attr: "zihin", diff: 5 }, show: (t) => !!t.f.defter,
        run: (w, ok, t) => { t.f.ozgur = ok ? 1 : 0; if (ok) { racon(w, 6); rel(w, "yildiz", 22); shake(w, 8, 0); return "Peçeteye yazdın, satır satır. Masadakiler eğildi, okudu, geri çekildi. Necmi'nin adamlarından biri kendi borcunu hesaplıyordu, dudakları kıpırdıyordu. Necmi sayfayı yırttı. Kendi eliyle."; } kin(w, 16); return "Dördüncü satırda takıldın. Necmi bekledi, kibarca. \"Okumuş çocuk\" dedi masaya. Güldüler."; },
        next: () => "yildiz4", after: 3 * DAY },
      { id: "polis", label: "Bunun adı tefecilik. Kenan Komiser'e gidelim.", check: { attr: "irade", diff: 5 },
        run: (w, ok, t) => { if (ok) { t.f.ozgur = 1; t.f.polis = 1; racon(w, -5); shake(w, 22, 2); rel(w, "yildiz", 16); rel(w, "kenan", 10); return "Yıldız Hanım ifadesini makyajsız verdi. Kenan Komiser defteri bir hafta sonra aldı; içinde otuz bir isim daha varmış. Necmi iki adamıyla kaldı. Sokak bunu kimin yaptığını biliyor; kimse yüzüne söylemiyor."; } kin(w, 22); return "Kapıya kadar gittiniz. \"Yarın\" dedi Yıldız Hanım. Yarın Necmi karakolun karşısında çay içiyordu, size bardağını kaldırdı."; },
        next: () => "yildiz4", after: 3 * DAY },
      { id: "cal", label: "(Bu gece o defteri al.)", check: { attr: "maske", diff: 6 },
        run: (w, ok, t) => { t.f.ozgur = ok ? 1 : 0; kin(w, 24); if (ok) { racon(w, 7); rel(w, "yildiz", 22); return "Mutfak kapısı, karanlık koridor, sandalyenin altındaki çanta. Defter sandığından hafifti. Sabaha karşı rıhtımda yaktınız; sayfalar martı gibi kalktı, kondu, söndü."; } bump(w.player, "saglik", -16); return "Koridorun ışığı yandı. Uzun boylu olan kapıyı kapattı. Kaburgan üç hafta sana o geceyi hatırlatacak."; },
        next: () => "yildiz4", after: 3 * DAY },
    ],
  },
  {
    id: "yildiz4", who: "yildiz", hook: "📖 Yıldız Hanım seni sahnenin önüne çağırıyor.", when: night,
    say: (w, t) => (f(t, "ozgur") ? "Işıklar yandı. Yıldız Hanım mikrofonu kendine çekti. \"Bu gece kimsenin istediğini söylemiyorum\" dedi. Orkestra bakıştı. Arka masa boştu; sandalyeler ters çevrilmiş." : "Işıklar yandı; Yıldız Hanım oynak bir şey söyledi. Gözü arka masadaydı. Arka masadaki seni gösterdi, kadehini kaldırdı."),
    choices: [
      { id: "dinle", label: "(Ayağa kalk, dinle.)", show: (t) => !!t.f.ozgur,
        run: (w) => { rel(w, "yildiz", 10); bump(w.player, "moral", 6); return "Annesinin türküsüydü. Çatal sesleri kesildi, sonra nefesler. Bitince kimse para takmadı. Herkes ayaktaydı; ilk kalkan sendin."; },
        next: () => null, end: () => "ozgur" },
      { id: "rihtim", label: "Burayı bırak. Rıhtımda söyle, gün ışığında.", check: { attr: "karizma", diff: 5 }, show: (t) => !!t.f.ozgur,
        run: (w, ok) => { rel(w, "yildiz", ok ? 14 : 8); bump(w.player, "moral", 5); return ok ? "\"Gündüz mü?\" dedi Yıldız Hanım. Yirmi yıldır kimse ona gündüzü teklif etmemişti. Ertesi akşamüstü rıhtımdaydı; güneş gözlüğüyle, Ozan'ın yanında." : "\"Ben gece insanıyım\" dedi, güldü. \"Ama teklifin güzeldi. Onu saklarım.\" Mikrofona döndü."; },
        next: () => null, end: (w, ok) => (ok ? "rihtim" : "ozgur") },
      { id: "kadeh", label: "(Sen de kadehini kaldır.)", show: (t) => !t.f.ozgur,
        run: () => "Kaldırdın. Cam cama değmedi, arada iki masa vardı; ama sesini duydun.",
        next: () => null, end: (w, ok, t) => (f(t, "anlasma") ? "ortak" : "sustu") },
      { id: "devir", label: "(O masayı devir.)", check: { attr: "beden", diff: 6 }, show: (t) => !t.f.ozgur,
        run: (w, ok) => { kin(w, 25); if (ok) { racon(w, 12); shake(w, 34, 2); rel(w, "yildiz", 20); return "Masa sandığından hafifti; ya da sen sandığından öfkeliydin. Fındıklar pistte yuvarlandı. Defter açık düştü; Yıldız Hanım sahneden indi, sayfasını kendi eliyle kopardı, sobaya attı."; } bump(w.player, "saglik", -20); return "Masa devrilmedi. Sen devrildin. Şarkı durmadı; durdurmadılar."; },
        next: () => null, end: (w, ok) => (ok ? "devirdi" : "sustu") },
    ],
  },
];
export const MORE_FIRST: Record<string, string> = { emre: "emre1", songul: "songul1", cansu: "cansu1", feride: "feride1", yildiz: "yildiz1" };
export const MORE_NAMES: Record<string, string> = { emre: "Emre'nin gitarı", songul: "Songül'ün kavanozu", cansu: "On dört kedi", feride: "Feride Teyze'nin radyosu", yildiz: "Arka masadaki" };
export const MORE_ENDINGS: Record<string, Record<string, string>> = {
  emre: { anne: "Emre cumaları rıhtımda çalıyor. Ön sırada Hatice Abla oturuyor; alkışlamıyor, mendilini katlıyor.", rihtim: "Emre cumaları rıhtımda çalıyor. Şarkının adı \"Veresiye\"; içinde senin adın geçmiyor ama sen biliyorsun.", gizli: "Emre gitarı kepenk indikten sonra çalıyor. Hatice Abla üst katta televizyonun sesini kısıyor.", pavyon: "Emre haftada üç gece Yıldız Pavyon'da çalıyor. Öğlene kadar uyuyor; tezgâhta annesi yalnız." },
  songul: { acildi: "Songül'ün Yeri rıhtımda. Halil Amca'nın yumurtası az tuzlu geliyor, sormadan. Zeki Usta her sabah \"bakmaya\" uğruyor, iki tabak yiyor.", ortak: "Songül'ün Yeri'nin bir köşesi senin. Her pazar bir zarf: üstünde yağ lekesi, içinde payın.", zor: "Songül'ün Yeri açık; bazı sabahlar tek müşterisi sensin. İskeleye bir menü asmış, el yazısıyla.", kavanoz: "Kavanoz yeniden dolmaya başladı. Kapağının altında bir peçete: altı masa, bir soba." },
  cansu: { kitap: "Kedi kitabı pasajın vitrininde. Tekir kapakta, gözlüksüz; arka kapakta \"küfretmez\" yazıyor, yalan.", sergi: "Depo bir ay açık kaldı. On dört kediden on üçünün altında kırmızı nokta vardı. Muhtar depoya lamba taktırdı, geç de olsa.", turuncu: "Kitap çıktı: kapakta turuncu, gözlüklü bir kedi. Tekir vitrinin önünde bir an durdu, sonra kuyruğunu kaldırıp cama ne düşündüğünü yazdı." },
  feride: { mektup: "Cumaları Feride Teyze'ye bir mektup okuyorsun. Otuz bir tane var; acele etmiyorsunuz.", torun: "Cihan cumaları Feride Teyze'ye mektup okuyor. Ekmeği de o alıyor. Kapı artık kilitli; bir anahtarı onda.", radyo: "Radyo cumaları çalıyor. Feride Teyze karşısında uyuyor, rahmetli gibi.", yeni: "Yeni radyoda bütün istasyonlar net. Feride Teyze arada cızırtı arıyor.", sessiz: "Rafta dört köşe bir iz var, tozlanmasına izin vermiyor. Cumaları uğruyorsun; konuşmuyorsunuz." },
  yildiz: { ozgur: "Yıldız Hanım geceleri annesinin türküsüyle açıyor. Arka masaya kimse oturmuyor; sebebini de kimse sormuyor.", rihtim: "Yıldız Hanım artık gündüz de görülüyor. Akşamüstü rıhtımda söylüyor, Ozan çalıyor. Güneş hâlâ gözüne batıyor; alışıyor.", devirdi: "O masa o geceden beri üç ayaklı. Necmi başka yerde içiyor. Yıldız Hanım'ın sayfası küldür.", ortak: "Necmi'nin masasında adının yazılı olduğu bir bardak var. Yıldız Hanım sahneden sana bakmıyor.", sustu: "Yıldız Hanım oynak bir şey söylüyor. Her gece aynı yerde sesi çatallanıyor; neresi olduğunu biliyorsun." },
};
export const MORE_WHERE: Record<string, string> = {
  emre: "Öğleden sonra ve akşam bakkalın tezgâhında.",
  songul: "Gündüz lokantanın salonunda, akşam rıhtımda.",
  cansu: "Öğleden sonra çay bahçesinde çizer; Martı'da oturur.",
  feride: "Selvili'de, Lale Apartmanı'nda; salı günü pazarda.",
  yildiz: "Gündüz uyur. Akşam kıraathanenin üstünden pavyona geçer.",
};
export const MORE_WAITS: Record<string, string> = {
  emre1: "Emre'yle biraz ahbap ol; öğleden sonra tezgâhta.",
  songul1: "Songül'le biraz ahbap ol; lokantada garson.",
  cansu1: "Cansu'yla biraz ahbap ol; çay bahçesinde çizer.",
  feride1: "Feride Teyze'yi Selvili'de bulursun; birkaç gün sonra yine uğra.",
  yildiz1: "Adın gecede duyulunca Yıldız Hanım seni bulur. Racon ya da bir tayfa gerek.",
  yildiz2: "Gece olunca Yıldız Hanım'ı bul.",
  yildiz3: "Gece olunca Yıldız Hanım'ı bul.",
  yildiz4: "Gece olunca Yıldız Hanım'ı bul.",
};
/** What some of the endings go on doing: a partner's envelope on Sundays, a week's money off a guitar. */
export function talesMinute(w: World, m: number): void {
  if (dowOf(m) !== 6 || todOf(m) !== hm(12)) return;
  const p = w.player,
    s = p.story.songul,
    e = p.story.emre;
  if (s?.end === "ortak") {
    const v = rint2(w, 28, 52);
    p.fin.bank = r2(p.fin.bank + v);
    if (hasNumber(w, "songul")) text(w, "songul", `Bu haftanın payı ${tl(v)}, hesabına yatırdım. ${["Çilek reçeli bitti, onu düştüm.", "Halil Amca iki kere geldi.", "Vapur gecikti, yumurta yetmedi.", "Ağabeyim yine \"bakmaya\" geldi, üç tabak."][rint2(w, 0, 3)]}`, { read: false, kind: "hos" });
  }
  if (e?.f.bizim && (e.f.odendi ?? 0) < 600 && e.end && e.end !== "pavyon") {
    e.f.odendi = (e.f.odendi ?? 0) + 20;
    p.money = r2(p.money + 20);
    if ((e.f.odendi ?? 0) === 20 || e.f.odendi === 600) w.toast = { text: e.f.odendi === 600 ? "Emre son yirmi lirayı uzattı, defterindeki satırın üstünü çizdi." : "Emre bakkalın önünde yirmi lira uzattı: \"Haftanın taksiti.\"", tick: w.tick };
  }
}
