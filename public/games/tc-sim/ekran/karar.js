/**
 * How the weekly decisions are shown: a picture, a plain sentence, the effects as
 * short labels, a shelf to sit on, and what the player does in the room.
 * The rules, costs and results stay in js/time.js; this file only reads them.
 */
import { dil, kacir, sec, soz } from "./dil.js?v=10";

export const RAFLAR = {
  dosya: ["Bekleyen dosyalar", "Open files", "Otwarte sprawy"],
  toparlan: ["Dinlen ve toparlan", "Rest and recover", "Odpoczynek"],
  yakin: ["Yakınların", "People close to you", "Bliscy"],
  is: ["İş ve gelişim", "Work and skills", "Praca i rozwój"],
  ev: ["Ev ve para", "Home and money", "Dom i pieniądze"],
  risk: ["Riskli işler", "Risky moves", "Ryzykowne sprawy"],
};
// id: [icon, shelf, scene, tr, en, pl]
const KART = {
  rest: ["dinlen", "toparlan", "dinlen", "Uyu, uzan, hiçbir şey yapma.", "Sleep, lie down, do nothing.", "Wyśpij się i nic nie rób."],
  "quiet-evening": ["aksam", "toparlan", "ekran", "Erken yat, akşamı sakin geçir.", "Go to bed early after a calm evening.", "Spokojny wieczór i wczesny sen."],
  "reset-routine": ["cay", "toparlan", "cay", "Çayını al, haftayı yavaşlat.", "Have your tea and slow the week down.", "Zaparz herbatę i zwolnij tydzień."],
  exercise: ["spor", "toparlan", "spor", "Dört hafta üst üste yaparsan daha çok işe yarar.", "Four weeks in a row works even better.", "Cztery tygodnie z rzędu działają jeszcze lepiej."],
  "body-care": ["bakim", "toparlan", "disari", "Biriken yorgunluk için bir uzmana görün.", "See a professional about the strain that built up.", "Pójdź do specjalisty z nagromadzonym zmęczeniem."],
  family: ["aile", "yakin", "cay", "Annenlerle bir akşam otur.", "Sit with your parents for an evening.", "Spędź wieczór z rodzicami."],
  "call-anne": ["telefon", "yakin", "telefon", "Annenin sesini duy.", "Hear your mother's voice.", "Usłysz głos mamy."],
  friend: ["arkadas", "yakin", "disari", "Mehmet'le dışarı çıkın.", "Go out with Mehmet.", "Wyjdźcie gdzieś z Mehmetem."],
  "reconnect-mehmet": ["mesaj", "yakin", "telefon", "Bir süredir görüşmediniz, sen ara.", "It has been a while. You make the call.", "Dawno się nie widzieliście. Zadzwoń."],
  "help-friend": ["dosya", "yakin", "calis", "İş başvurusunu birlikte hazırlayın. Unutmaz.", "Prepare his application together. He will remember.", "Przygotujcie razem jego podanie. Zapamięta to."],
  "lend-friend": ["borc", "yakin", "hesap", "Dört hafta sonra geri ödemesi beklenir.", "He is expected to pay it back in four weeks.", "Powinien oddać za cztery tygodnie."],
  "partner-evening": ["kalp", "yakin", "cay", "İkinize ait bir akşam.", "An evening just for the two of you.", "Wieczór tylko we dwoje."],
  "parent-care": ["bebek", "yakin", "cocuk", "Bu haftanın bakımı sende.", "This week the care is on you.", "W tym tygodniu opieka należy do ciebie."],
  "parent-plan": ["bebek", "yakin", "cay", "Gelecek hafta bu konuyu yeniden konuşursunuz.", "You will talk about it again next week.", "Porozmawiacie o tym znowu za tydzień."],
  "parent-budget": ["hesap", "yakin", "hesap", "Gelecek hafta çocuğun bakım düzenini seçersin.", "Next week you choose how your child is cared for.", "Za tydzień wybierzesz opiekę nad dzieckiem."],
  "partner-file": ["kalp", "yakin", "cay", "Geçen ayın üstünden birlikte geçin.", "Go over the past month together.", "Omówcie razem miniony miesiąc."],
  "hatir-full": ["zarf", "yakin", "disari", "Âdet neyse onu verirsin.", "You give what custom asks.", "Dajesz tyle, ile wypada."],
  "hatir-small": ["zarf", "yakin", "disari", "Az da olsa geldiğin görülür.", "It is small, but they see that you came.", "Skromnie, ale widzą, że jesteś."],
  overtime: ["mesai", "is", "disari", "Üst üste yaparsan ödemesi azalır.", "Week after week it pays less.", "Tydzień po tygodniu płacą mniej."],
  "practice-skill": ["okul", "is", "calis", "Bu işte daha iyi ol.", "Get better at this job.", "Doskonal się w tej pracy."],
  "job-search": ["ara", "is", "calis", "İlanlara bak, birkaç yere yaz.", "Read the ads and write to a few places.", "Przejrzyj ogłoszenia i napisz w kilka miejsc."],
  "peer-shift": ["vardiya", "is", "disari", "Para yok ama Kerem bunu unutmaz.", "No money, but Kerem will not forget it.", "Bez pieniędzy, ale Kerem tego nie zapomni."],
  "march-overtime": ["mesai", "is", "disari", "Zam kadar fazladan çalışırsın.", "You work extra to cover the raise.", "Pracujesz więcej, by pokryć podwyżkę."],
  "asker-gitme": ["kalkan", "is", "disari", "Sekiz hafta sürer. İşin durur, yatağın aile evinde kalır.", "Eight weeks. Your job stops; your bed waits at your parents' home.", "Osiem tygodni. Praca staje, łóżko czeka u rodziców."],
  "asker-tecil": ["kalkan", "is", "hesap", "Bir kez ertelersin, sonra yine çağrılırsın.", "You postpone it once, then they call again.", "Odraczasz raz, potem wezwą cię znowu."],
  "asker-kacirma": ["kalkan", "risk", "disari", "Dosyan açılır, annen üzülür, sonra cezası gelir.", "A file opens, your mother is hurt, then comes the fine.", "Powstaną akta, mama się zmartwi, potem przyjdzie kara."],
  "home-routine": ["temizlik", "ev", "temizlik", "Çamaşır, bulaşık, alışveriş.", "Laundry, dishes, shopping.", "Pranie, zmywanie, zakupy."],
  "budget-check": ["hesap", "ev", "hesap", "Neyin nereye gittiğini yaz, için rahatlasın.", "Write down where it goes and feel calmer.", "Spisz wydatki i poczuj ulgę."],
  "pocket-gold": ["altin", "ev", "disari", "Kenardaki altını boz. Bir kez yapabilirsin.", "Sell the gold you kept aside. Only once.", "Sprzedaj odłożone złoto. Tylko raz."],
  "pocket-sell": ["dukkan", "ev", "disari", "Kullanmadığın birkaç parça gider.", "A few things you no longer use will go.", "Pozbędziesz się kilku rzeczy."],
  "pocket-family-debt": ["borc", "ev", "cay", "Faiz yok, on iki hafta vaden var. Hatırın azalır.", "No interest, twelve weeks to repay, less goodwill.", "Bez odsetek, dwanaście tygodni, mniej życzliwości."],
  "pocket-family-repay": ["tamam", "ev", "cay", "Borcun kapanır, hatırın yerine gelir.", "The debt closes and the goodwill returns.", "Dług znika, a życzliwość wraca."],
  "pocket-volunteer": ["gonul", "ev", "disari", "Dördüncü sefer küçük bir kapı açar.", "The fourth time opens a small door.", "Czwarty raz otworzy małe drzwi."],
  "march-move": ["kamyon", "ev", "disari", "Kiran düşer, annen daha az uğrar.", "The rent drops, and your mother visits less.", "Czynsz spadnie, mama wpadnie rzadziej."],
  "risk-disengage": ["kalkan", "risk", "cay", "On üç sakin hafta baskıyı bir kademe azaltır.", "Thirteen quiet weeks lower the pressure one step.", "Trzynaście spokojnych tygodni zmniejszy presję."],
  "risk-night": ["uyari", "risk", "disari", "Sağlığında iz bırakır. Partnerin varsa gerilir.", "It marks your health and strains your relationship.", "Odbije się na zdrowiu i na związku."],
  "risk-dose": ["ilac", "risk", "disari", "Paranı ve bedenini yer. İkincisinde dosya açılır.", "It eats your money and body. The second time opens a file.", "Zżera pieniądze i ciało. Drugi raz to akta."],
  "risk-fight": ["yumruk", "risk", "disari", "Ceza yazılır, annen duyar. Tekrarında tutuklanırsın.", "A fine, and your mother hears. Do it again and you are arrested.", "Grzywna i mama się dowie. Drugi raz to areszt."],
  "risk-shortcut": ["simsek", "risk", "disari", "Para hemen gelir ama bir gün geri tepebilir.", "The money comes now and may bite back later.", "Pieniądze od razu, ale mogą się zemścić."],
  "icra-evidence": ["dosya", "dosya", "hesap", "Borcun nereden geldiğini ve ne kadar kaldığını gör.", "See where the debt comes from and what is left.", "Zobacz, skąd dług i ile zostało."],
  "icra-counsel": ["tokmak", "dosya", "disari", "Bir ek inceleme hakkı verir. Borcu silmez.", "It allows one more review. It does not erase the debt.", "Daje jedną kontrolę więcej. Nie kasuje długu."],
  "icra-appeal": ["tokmak", "dosya", "disari", "İki hafta sürer. Yalnız bir kez istenir.", "It takes two weeks and can be asked once.", "Trwa dwa tygodnie, tylko raz."],
  "icra-wage": ["mesai", "dosya", "hesap", "Net maaşının beşte biri her ay borca gider.", "A fifth of your net pay goes to the debt each month.", "Piąta część pensji co miesiąc na dług."],
  "icra-object": ["tokmak", "dosya", "disari", "İki hafta incelenir. Geçerli borç silinmez.", "Two weeks of review. A valid debt stays.", "Dwa tygodnie kontroli. Ważny dług zostaje."],
  "icra-pay": ["tamam", "dosya", "hesap", "Kalanın hepsini ödersin, dosya kapanır.", "You pay all that is left and the file closes.", "Płacisz całość i sprawa się kończy."],
  "icra-installment": ["hesap", "dosya", "hesap", "Yüzde 40 peşin, kalanı dört ay. Yüzde 10 masrafı var.", "40 percent now, the rest over four months, plus a 10 percent fee.", "40 procent teraz, reszta w cztery miesiące, 10 procent opłaty."],
  "icra-ignore": ["uyari", "dosya", "dinlen", "Haciz gelir: nakit, ev, araç, eşya.", "Seizure follows: cash, home, car, belongings.", "Przyjdzie zajęcie: gotówka, dom, auto, rzeczy."],
  "icra-workaround": ["uyari", "dosya", "telefon", "Borç şişer, dosya kalınlaşır.", "The debt swells and the file grows.", "Dług puchnie, akta grubieją."],
};
const VARSAYILAN = ["yildiz", "ev", "ekran", "", "", ""];
export const kararKarti = (id) => { const [simge, raf, sahne, ...metin] = KART[id] || VARSAYILAN; return { id, simge, raf, sahne, metin: sec(metin) }; };
export const kararMetni = (id) => KART[id]?.slice(3) || null;
export const KARAR_IDLERI = Object.keys(KART);

const ETIKET = { enerji: ["Enerji", "Energy", "Energia"], stres: ["Stres", "Stress", "Stres"], saglik: ["Sağlık", "Health", "Zdrowie"], bag: ["Bağ", "Bond", "Więź"], guven: ["Güven", "Trust", "Zaufanie"], gerilim: ["Gerilim", "Tension", "Napięcie"], isgucu: ["İş", "Work", "Praca"], hatir: ["Hatır", "Goodwill", "Życzliwość"] };
export const etiketAdi = (key) => sec(ETIKET[key] || [key, key, key]);
const OLCU = [[/^enerji ([+−-]\d+)/i, "enerji"], [/^stres ([+−-]\d+)/i, "stres"], [/^sağlık ([+−-]\d+)/i, "saglik"], [/(?:ilişkisi|ilişki|yakınlık|yakınlığı?) ([+−-]\d+)/i, "bag"], [/^güven ([+−-]\d+)/i, "guven"], [/^gerilim ([+−-]\d+)/i, "gerilim"], [/performans ([+−-]\d+)/i, "isgucu"]];
const say = (raw) => Number(String(raw).replace("−", "-").replace(/\./g, ""));
/**
 * Reads the numbers out of a rule text such as "+₺1.250 · enerji −16 · stres +12".
 * Returns money first, then body, then people: [{ tur, deger }].
 */
const GELIR = new Set(["pocket-gold", "pocket-sell", "pocket-family-debt"]);
export function etkiler(detail, id = "") {
  const out = [];
  for (const part of String(detail || "").split(" · ")) {
    const cash = /^([+−-]?)\s*₺\s?(-?[\d.]+)(?:\s(al|öde))?/.exec(part) || /^()(\d[\d.]*) TL\b/.exec(part);
    if (cash) { const n = say(cash[2]), plus = cash[1] === "+" || cash[3] === "al" || GELIR.has(id); if (n) out.push({ tur: "para", deger: plus ? n : -n }); continue; }
    for (const [re, tur] of OLCU) { const m = re.exec(part.trim()); if (m) { out.push({ tur, deger: say(m[1]) }); break; } }
  }
  return out;
}
/** Is a rise of this measure good news? Stress and tension are the two that are not. */
export const iyiMi = (tur, deger) => (tur === "stres" || tur === "gerilim" ? deger < 0 : deger > 0);
/** Effects as small labels: a colour, a sign and a word, never colour alone. */
export function etkiHtml(list, money, limit = 4) {
  return list.slice(0, limit).map(({ tur, deger, kim }) => tur === "para"
    ? `<span class="etki ${deger > 0 ? "iyi" : "bedel"}">${deger > 0 ? "+" : "−"}${money(Math.abs(deger))}</span>`
    : `<span class="etki ${iyiMi(tur, deger) ? "iyi" : "kotu"}">${kim ? `${kacir(kim)}: ${etiketAdi(tur).toLocaleLowerCase(dil())}` : etiketAdi(tur)} ${deger > 0 ? "+" : "−"}${Math.abs(deger)}</span>`).join("");
}
export const rafAdi = (raf) => sec(RAFLAR[raf] || RAFLAR.ev);
export const bedava = () => soz("Ücretsiz", "Free", "Za darmo");

// What the week remembers of a choice, said the way a person would say it.
const YAPILDI = {
  "parent-plan": ["Aile planını konuştunuz.", "You talked about having a family.", "Rozmowa o powiększeniu rodziny za wami."], "parent-budget": ["Bakım bütçesini konuştunuz.", "You went over the care budget.", "Budżet opieki omówiony."], "parent-care": ["Çocuğunla vakit geçirdin.", "You spent time with your child.", "Czas spędzony z dzieckiem."],
  overtime: ["Ek mesaiye kaldın.", "You worked overtime.", "Nadgodziny zrobione."], family: ["Ailenle vakit geçirdin.", "You spent time with your family.", "Czas spędzony z rodziną."], friend: ["Mehmet'le buluştun.", "You met Mehmet.", "Spotkanie z Mehmetem."], rest: ["Dinlendin.", "You rested.", "Udało się odpocząć."], "body-care": ["Bedenine baktırdın.", "You had your body looked after.", "Wizyta u specjalisty za tobą."],
  exercise: ["Spor yaptın.", "You exercised.", "Trening zaliczony."], "help-friend": ["Mehmet'in başvurusuna yardım ettin.", "You helped Mehmet with the application.", "Mehmet ma już gotowe podanie."], "lend-friend": ["Mehmet'e borç verdin.", "You lent Mehmet money.", "Pożyczka dla Mehmeta."], "quiet-evening": ["Sakin bir akşam geçirdin.", "You had a quiet evening.", "Spokojny wieczór za tobą."], "reset-routine": ["Düzenini toparladın.", "You put your routine back in order.", "Rytm dnia znów w porządku."],
  "budget-check": ["Hesabını gözden geçirdin.", "You went over your money.", "Budżet przejrzany."], "job-search": ["İş aradın.", "You looked for a job.", "Szukanie pracy na dziś zrobione."], "call-anne": ["Anneni aradın.", "You called your mother.", "Telefon do mamy."], "reconnect-mehmet": ["Mehmet'e yazdın.", "You wrote to Mehmet.", "Wiadomość do Mehmeta wysłana."], "partner-evening": ["Akşamı birlikte geçirdiniz.", "You spent the evening together.", "Wspólny wieczór."], "home-routine": ["Evi toparladın.", "You sorted out the house.", "Dom ogarnięty."], "practice-skill": ["İşine çalıştın.", "You practised your trade.", "Praca nad umiejętnościami."],
  "pocket-gold": ["Altın bozdurdun.", "You sold some gold.", "Złoto sprzedane."], "pocket-sell": ["Eski eşyalarını sattın.", "You sold your old things.", "Stare rzeczy sprzedane."], "pocket-volunteer": ["Gönüllü işe gittin.", "You volunteered.", "Dzień wolontariatu za tobą."], "partner-file": ["Partnerinin iş meselesine zaman ayırdın.", "You made time for your partner's trouble at work.", "Czas na sprawę partnera w pracy."],
};
export const yapildi = (id) => (YAPILDI[id] ? soz(...YAPILDI[id]) : "");
