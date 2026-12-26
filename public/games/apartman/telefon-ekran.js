// Apartman · the manager's own phone: its screens as markup. The rules are in telefon.js.
//
// What used to be two more tabs lives here (the ledger and the group chat), together with
// everything the manager does as a private person: calls, the bank, buying and selling, a
// vehicle, a game of chance. Rows of words are [tr, en, pl].

import { escapeHtml as h } from "../next-wave/shared/runtime.js";
import { L, para, paraFark } from "./dil.js";
import { ikon } from "./cizim.js";
import { ad, BANT_AD, defterSayfalari, grup, surat } from "./ekran.js";
import { bant, KAPI_NO } from "./kisiler.js";
import { ETIKET } from "./mevsim.js";
import { AYLAR, hava, HAVA, takvim } from "./takvim.js";
import { SOHBET } from "./grup.js";
import * as M from "./motor.js";
import * as T from "./telefon.js";

export const UYGULAMALAR = [
  { id: "mesaj", simge: "sohbet", ad: ["Mesajlar", "Messages", "Wiadomości"] },
  { id: "rehber", simge: "rehber", ad: ["Rehber", "Contacts", "Kontakty"] },
  { id: "banka", simge: "banka", ad: ["Banka", "Bank", "Bank"] },
  { id: "bina", simge: "defter", ad: ["Bina", "Building", "Budynek"] },
  { id: "pazar", simge: "pazar", ad: ["Pazar", "Market", "Bazar"] },
  { id: "garaj", simge: "araba", ad: ["Garaj", "Garage", "Garaż"] },
  { id: "sans", simge: "zar", ad: ["Şans", "Luck", "Szczęście"] },
  { id: "vatandas", simge: "belge", ad: ["e-Vatandaş", "e-Citizen", "e-Obywatel"] },
  { id: "yardim", simge: "yardim", ad: ["Yardım", "Help", "Pomoc"] },
];
const dgm = (nitelik, ic, sinif = "", kapali = false) => `<button type="button" class="${sinif}" ${nitelik} ${kapali ? "disabled" : ""}>${ic}</button>`;
const kart = (ic, sinif = "") => `<div class="tel-kart ${sinif}">${ic}</div>`;
const mal = (id) => T.HEDIYE[id] || T.ESYA[id] || T.ARAC[id];
const malAdi = (id) => L(mal(id)?.ad || id);

/** What they say when the phone rings, coldest first. */
const ARAMA = [
  [["“Kim?” dedi. Söyledin. Sessizlik uzadı.", "“Who is it?” You told them. The silence grew.", "„Kto mówi?” Powiedziałeś. Cisza trwała."], ["“Yazılı bildirin,” dedi, kapattı.", "“Put it in writing,” they said, and hung up.", "„Proszę na piśmie” – i koniec rozmowy."], ["Açtı ama konuşan televizyondu.", "They picked up, but only the television spoke.", "Słuchawka podniesiona, ale mówił tylko telewizor."]],
  [["“İyiyiz,” dedi. Sesindeki nokta duyuldu.", "“We're fine.” You could hear the full stop.", "„Wszystko dobrze.” Kropkę było słychać."], ["Kısa konuştunuz. Kapatmadan önce teşekkür etti.", "It was short. There was a thank-you before the click.", "Krótko. Przed końcem padło „dziękuję”."], ["“Bir şey mi var?” dedi. Bir şey olmaması hoşuna gitti.", "“Is something wrong?” Nothing was, and that went down well.", "„Coś się stało?” Nic się nie stało i to się spodobało."]],
  [["On dakika havadan konuştunuz. Hava kapalıymış.", "Ten minutes about the weather. It's cloudy, apparently.", "Dziesięć minut o pogodzie. Podobno pochmurno."], ["“Aradığın iyi oldu,” dedi, sonra listeyi saydı.", "“Glad you called,” then came the list.", "„Dobrze, że dzwonisz” – i poszła lista."], ["Arkada çay kaşığı sesi vardı. “Bir ara uğra,” dedi.", "A teaspoon rang in the background. “Drop by some time.”", "W tle dzwoniła łyżeczka. „Wpadnij kiedyś.”"]],
  [["İlk çalışta açtı. Kapatmak istemedi.", "Picked up at the first ring and wouldn't hang up.", "Odebrane po pierwszym sygnale. Trudno było skończyć."], ["“Ben de seni arayacaktım,” dedi. Belki doğrudur.", "“I was about to call you.” It may even be true.", "„Właśnie miałem dzwonić.” Może to nawet prawda."], ["Torununu, tansiyonunu ve binayı anlattı. Bu sırayla.", "The grandchildren, the blood pressure, the building. In that order.", "Wnuki, ciśnienie, budynek. W tej kolejności."]],
];

/** The answer to the last tap, for the app it belongs to. */
function cevap(s, uyg) {
  const x = s.apt.tel.son;
  if (!x || x.w !== s.week) return "";
  const yeri = { ara: "rehber", hediye: "rehber", al: "pazar", sat: "pazar", arac: "garaj", vade: "banka", bagis: "banka", hatirlat: "banka", kart: "sans", zar: "sans", muayene: "vatandas", ilaclama: "vatandas" };
  if ((x.a === "sat" || x.a === "al") && T.ARAC[x.x] ? uyg !== "garaj" : yeri[x.a] !== uyg) return "";
  const m = {
    ara: () => L(ARAMA[x.b][x.n]),
    hediye: () => L(x.sever ? ["{a} paketi açtı, gözü parladı. Tam istediği şeymiş.", "{a} opened it and lit up. Exactly the right thing.", "{a} otwiera paczkę i promienieje. Trafiony prezent."] : ["{a} teşekkür etti ve nereye koyacağını düşündü.", "{a} said thank you and wondered where to put it.", "{a} dziękuje i myśli, gdzie to postawić."]).replace("{a}", ad(x.kim)),
    al: () => L(["{m} senin. {v} ödedin.", "{m}: yours for {v}.", "{m}: twoje za {v}."]).replace("{m}", malAdi(x.x)).replace("{v}", para(x.v)),
    arac: () => L(["{m} senin. {v} ödedin.", "{m}: yours for {v}.", "{m}: twoje za {v}."]).replace("{m}", malAdi(x.x)).replace("{v}", para(x.v)),
    sat: () => `${L(["{m} gitti, {v} geldi.", "{m} went for {v}.", "{m} sprzedane za {v}."]).replace("{m}", malAdi(x.x)).replace("{v}", para(x.v))}${x.kar ? ` ${x.kar > 0 ? L(["Kârın", "Profit", "Zysk"]) : L(["Zararın", "Loss", "Strata"])}: ${para(Math.abs(x.kar))}.` : ""}`,
    vade: () => L(["{v} bir aylığına bankada.", "{v} is in the bank for a month.", "{v} leży w banku na miesiąc."]).replace("{v}", para(x.v)),
    "vade-boz": () => L(["Vade bozuldu. {v} kasada, faizi bankada kaldı.", "Deposit broken. {v} is back, the interest is not.", "Lokata zerwana. {v} wróciło, odsetki nie."]).replace("{v}", para(x.v)),
    "vade-doldu": () => L(["Vade doldu: {v} kasada, {f} getirisi.", "Deposit matured: {v} back, {f} of it interest.", "Koniec lokaty: {v} w kasie, w tym {f} odsetek."]).replace("{v}", para(x.v)).replace("{f}", para(x.f)),
    bagis: () => L(["{v} cebinden kasaya geçti. Fatma Teyze bunu herkese anlatır.", "{v} went from your pocket to the building. Fatma will tell everyone.", "{v} z twojej kieszeni do kasy. Fatma opowie wszystkim."]).replace("{v}", para(x.v)),
    odedi: () => L(["{a} mesajı gördü, {v} gönderdi.", "{a} saw the message and sent {v}.", "{a} odczytuje i przelewa {v}."]).replace("{a}", ad(x.kim)).replace("{v}", para(x.v)),
    gormedi: () => L(["{a}: iki mavi tik, sıfır lira.", "{a}: two blue ticks, no lira.", "{a}: odczytano, zero lir."]).replace("{a}", ad(x.kim)),
    kazandi: () => L(["Kazandın: {v}.", "You won {v}.", "Wygrana: {v}."]).replace("{v}", para(x.v)),
    kaybetti: () => `${L(["Olmadı. {v} gitti.", "No luck. {v} gone.", "Nic z tego. {v} przepadło."]).replace("{v}", para(x.v))}${x.duyuldu ? ` ${L(["Merdiven duydu: üç komşunun güveni düştü.", "The stairs have heard: three neighbours trust you less.", "Klatka już wie: trzy osoby ufają ci mniej."])}` : ""}`,
    "para-yok": () => L(["Cüzdanın buna yetmiyor.", "Your wallet can't take it.", "Portfel tego nie udźwignie."]),
    "yer-yok": () => L(["Koyacak yerin kalmadı. Önce bir şeyi elden çıkar.", "No room left. Get rid of something first.", "Brak miejsca. Najpierw coś oddaj albo sprzedaj."]),
    "once-bosalt": () => L(["Eşyalar bagajda. Önce onları sat.", "Your goods are in it. Sell them first.", "Rzeczy są w środku. Najpierw je sprzedaj."]),
    etiket: () => L(["Mühendis geldi, baktı, astı. {r}.", "The engineer came, looked and put it up. {r}.", "Inżynier przyszedł, obejrzał i powiesił. {r}."]).replace("{r}", L(ETIKET[x.r].ad)),
    ilaclandi: () => L(["Belediye ekibi geldi, bodrumu ve çöp yerini ilaçladı. Ücretsiz, ama saatini kimse bilmiyordu.", "The municipal crew treated the cellar and the bins. Free of charge, at an hour nobody had been told.", "Ekipa miejska odkaziła piwnicę i śmietnik. Za darmo, o godzinie, której nikt nie znał."]),
    "el-bitti": () => L(["Bu haftalık bu kadar.", "That's all for this week.", "Na ten tydzień wystarczy."]),
  }[x.k];
  const kotu = ["kaybetti", "para-yok", "yer-yok", "once-bosalt", "el-bitti", "gormedi", "vade-boz"].includes(x.k) || x.r === "kirmizi" || (x.k === "ara" && x.b === 0) || x.kar < 0;
  return m ? `<p class="tel-cevap ${kotu ? "kotu" : "iyi"}" role="status">${h(m())}</p>` : "";
}

/** Little red numbers on the home screen, and on the tab that opens it. */
export function telBildirim(s) {
  const b = {};
  if (s.apt.grupSoru && !s.apt.grupSoru.cevap) b.mesaj = 1;
  if (s.apt.tel.son?.k === "vade-doldu" && s.apt.tel.son.w === s.week) b.banka = 1;
  return b;
}

function ev(s) {
  const b = telBildirim(s);
  const t = s.apt.tel;
  const son = s.apt.grup.at(-1);
  const m = son && SOHBET.find((x) => x.id === son.id)?.m.at(-1);
  return `<div class="tel-ev"><div class="tel-ozet">
      ${dgm('data-uyg="banka"', `<small>${h(L(["Bina kasası", "Building's cash", "Kasa budynku"]))}</small><b>${para(s.finance.cash)}</b>`)}
      ${dgm('data-uyg="banka"', `<small>${h(L(["Kendi cüzdanın", "Your own wallet", "Twój portfel"]))}</small><b>${para(t.cuzdan)}</b>`)}</div>
    <div class="tel-uygular">${UYGULAMALAR.map((x) => dgm(`data-uyg="${x.id}"`, `<i class="tel-simge ${x.id}">${ikon(x.simge)}${b[x.id] ? `<em>${b[x.id]}</em>` : ""}</i><span>${h(L(x.ad))}</span>`)).join("")}</div>
    ${m ? dgm('data-uyg="mesaj"', `<i>${surat(s, m[0])}</i><span><b>${h(ad(m[0]))}</b>${h(L(m.slice(1)))}</span>`, "tel-son-mesaj") : ""}</div>`;
}

function rehber(s) {
  const kisiler = Object.keys(KAPI_NO).filter((id) => M.kisi(s, id));
  const aranir = s.apt.tel.arama !== s.week;
  return `${cevap(s, "rehber")}<p class="tel-not">${h(aranir ? L(["Haftada bir arama hakkın var, akşam harcamaz.", "One call a week; it doesn't cost an evening.", "Jeden telefon w tygodniu, nie zabiera wieczoru."]) : L(["Bu haftaki aramanı yaptın.", "You've made this week's call.", "Telefon w tym tygodniu już był."]))}</p>
    <ul class="tel-liste">${kisiler.map((id) => { const r = M.kisi(s, id); const m = bant(r.trust); return `<li>${dgm(`data-uyg="kisi-${id}"`, `${surat(s, id)}<span><b>${h(ad(id))}</b><small class="g${m}">${h(L(BANT_AD[m]))} · ${Math.round(r.trust)}</small></span>`, "tel-kisi")}${dgm(`data-tel="ara:${id}" aria-label="${h(ad(id))}: ${h(L(["ara", "call", "zadzwoń"]))}"`, ikon("telefon"), "tel-yuvarlak", !aranir)}</li>`; }).join("")}</ul>`;
}

function kisi(s, id) {
  const r = M.kisi(s, id);
  const t = s.apt.tel;
  if (!r) return "";
  const m = bant(r.trust);
  const bekle = 6 - (s.week - (t.hediye[id] ?? -9));
  const borc = s.apt.borc[id] || 0;
  return `<div class="tel-profil">${surat(s, id, { buyuk: true })}<div><h4>${h(ad(id))}</h4><p>${h(L(["Kapı", "Door", "Drzwi"]))} ${KAPI_NO[id]} · ${h(r.owner ? L(["ev sahibi", "owner", "właściciel"]) : L(["kiracı", "tenant", "najemca"]))}</p><p class="g${m}">${h(L(BANT_AD[m]))} · ${Math.round(r.trust)}</p></div></div>${cevap(s, "rehber")}
    <div class="tel-isler">${dgm(`data-tel="ara:${id}"`, `${ikon("telefon")}<span>${h(L(["Ara", "Call", "Zadzwoń"]))}</span>`, "", t.arama === s.week)}${dgm(`data-kapi="${id}"`, `${ikon("zil")}<span>${h(L(["Kapısına git", "Go to the door", "Idź do drzwi"]))}</span>`)}${borc > 0 && !s.apt.taksit[id] ? dgm(`data-tel="hatirlat:${id}"`, `${ikon("para")}<span>${h(L(["Borcu hatırlat", "Remind of the debt", "Przypomnij o długu"]))}</span>`, "", t.hatir === s.week) : ""}</div>
    ${kart(`<h4>${h(L(["Hediye ver", "Give a present", "Daj prezent"]))}</h4>${t.sevdi[id] ? `<p class="tel-not">${h(L(["Bunu çok sevmişti: {m}.", "Loved this one: {m}.", "Strzał w dziesiątkę: {m}."]).replace("{m}", malAdi(t.sevdi[id])))}</p>` : ""}${bekle > 0 ? `<p class="tel-not">${h(L(["Daha yeni verdin. {n} hafta sonra yine olur.", "Too soon. Try again in {n} weeks.", "Za wcześnie. Spróbuj za {n} tyg."]).replace("{n}", bekle))}</p>` : t.canta.length ? `<div class="tel-canta">${[...new Set(t.canta)].map((x) => dgm(`data-tel="hediye:${id}:${x}"`, `${ikon(mal(x).simge)}<span>${h(malAdi(x))}</span>`)).join("")}</div>` : `<p class="tel-not">${h(L(["Çantan boş.", "Your bag is empty.", "Torba jest pusta."]))}</p>${dgm('data-uyg="pazar"', h(L(["Pazara bak", "Go to the market", "Idź na bazar"])), "is-kucuk")}`}`)}`;
}

const HAREKET = { harclik: ["Haftalık harçlık", "Weekly pay", "Tygodniówka"], al: ["Alış", "Bought", "Zakup"], sat: ["Satış", "Sold", "Sprzedaż"], yakit: ["Yakıt, sigorta", "Fuel, insurance", "Paliwo, ubezpieczenie"], bagis: ["Binaya bağış", "Gift to the building", "Dar dla budynku"], sans: ["Şans oyunu", "Game of chance", "Gra losowa"] };
function banka(s) {
  const d = defterSayfalari(s);
  const t = s.apt.tel;
  const v = T.vadeler(s);
  return `${cevap(s, "banka")}<div class="defter">${d.hafta}
    <div class="defter-sayfa"><h4>${h(L(["Vadeli hesap", "Fixed deposit", "Lokata"]))}<small>${h(L(["yıllık %38", "38% a year", "38% rocznie"]))}</small></h4>${t.vade ? `<ul class="hesap"><li><span>${h(L(["Bankada", "In the bank", "W banku"]))}</span><b>${para(t.vade.v)}</b></li><li><span>${h(L(["{n} hafta sonra getirisi", "Interest in {n} weeks", "Odsetki za {n} tyg."]).replace("{n}", t.vade.w - s.week))}</span><b class="arti">${paraFark(t.vade.f)}</b></li></ul>${dgm('data-tel="vade:boz"', h(L(["Vadeyi boz, faizden vazgeç", "Break it, lose the interest", "Zerwij i strać odsetki"])), "is-kucuk")}`
    : v.length ? `<p class="dipnot">${h(L(["Kasadan bir aylığına ayır. O para bu sürede harcanamaz. Stopaj düşülmüş getiri:", "Put some of the cash away for a month. It can't be spent meanwhile. Interest after tax:", "Odłóż część kasy na miesiąc. W tym czasie nie można jej wydać. Odsetki po podatku:"]))}</p><div class="tel-ikili">${v.map((x, i) => dgm(`data-tel="vade:${i}"`, `<b>${para(x)}</b><small>${paraFark(T.vadeFaizi(x))}</small>`)).join("")}</div>` : `<p class="dipnot">${h(L(["Kasada ayıracak para yok.", "There's nothing to spare in the box.", "W kasie nie ma nic do odłożenia."]))}</p>`}</div>
    ${d.borc}
    <div class="defter-sayfa"><h4>${h(L(["Kendi hesabın", "Your own account", "Twoje konto"]))}<small>${para(t.cuzdan)}</small></h4><p class="dipnot">${h(L(["Bina parası değildir, sana kalan haftalık {v}.", "Not the building's money: what you have left, {v} a week.", "To nie pieniądze budynku: zostaje ci {v} tygodniowo."]).replace("{v}", para(T.harclik(s))))}</p>
      ${t.hareket.length ? `<ul class="hesap">${t.hareket.slice(-6).reverse().map((x) => `<li><span>${h(L(HAREKET[x.k]))}${x.x ? `<small>${h(malAdi(x.x))}</small>` : ""}</span><b class="${x.v > 0 ? "arti" : "eksi"}">${paraFark(x.v)}</b></li>`).join("")}</ul>` : ""}
      <p class="dipnot">${h(s.week - t.bagis < 4 ? L(["Bu ay binaya cebinden verdin.", "You've already given to the building this month.", "W tym miesiącu już coś dałeś budynkowi."]) : L(["Cebinden binaya ver, herkesin güveni biraz artar:", "Give the building some of your own; everyone trusts you a little more:", "Daj budynkowi z własnej kieszeni, zaufanie trochę wzrośnie:"]))}</p>${s.week - t.bagis < 4 ? "" : `<div class="tel-ikili">${T.BAGISLAR.map((x, i) => dgm(`data-tel="bagis:${i}"`, `<b>${para(x)}</b>`, "", t.cuzdan < x)).join("")}</div>`}</div></div>`;
}
const bina = (s) => { const d = defterSayfalari(s); return `<div class="defter">${d.sistem}${d.gerisi}</div>`; };

function pazar(s) {
  const t = s.apt.tel;
  const yer = T.dolapYeri(s);
  return `${cevap(s, "pazar")}<p class="tel-cuzdan">${ikon("cuzdan")}${h(L(["Cüzdanın", "Your wallet", "Portfel"]))}<b>${para(t.cuzdan)}</b></p>
    ${t.dolap.length ? `${kart(`<h4>${h(L(["Sendekiler", "What you have", "Twoje rzeczy"]))}<small>${t.dolap.length}/${yer}</small></h4><ul class="tel-mallar">${t.dolap.map((m, i) => { const v = T.esyaSatis(s, m.x); return `<li>${ikon(mal(m.x).simge)}<span><b>${h(malAdi(m.x))}</b><small>${h(L(["Alışın {v}", "You paid {v}", "Kupione za {v}"]).replace("{v}", para(m.v)))} · <em class="${v >= m.v ? "arti" : "eksi"}">${paraFark(v - m.v)}</em></small></span>${dgm(`data-tel="sat:${i}"`, `${h(L(["Sat", "Sell", "Sprzedaj"]))}<small>${para(v)}</small>`)}</li>`; }).join("")}</ul>`)}` : ""}
    ${kart(`<h4>${h(L(["İkinci el", "Second-hand", "Z drugiej ręki"]))}<small>${h(L(["fiyat her hafta değişir", "prices change weekly", "ceny co tydzień inne"]))}</small></h4><ul class="tel-mallar">${Object.keys(T.ESYA).map((id) => { const v = T.esyaFiyat(s, id); const olagan = T.ESYA[id].b * M.endeks(s); const f = Math.round((v / olagan - 1) * 100); return `<li>${ikon(T.ESYA[id].simge)}<span><b>${h(malAdi(id))}</b><small class="${f <= -8 ? "arti" : f >= 8 ? "eksi" : ""}">${h(f <= -8 ? L(["piyasanın %{n} altında", "{n}% under the usual", "{n}% poniżej średniej"]) : f >= 8 ? L(["piyasanın %{n} üstünde", "{n}% over the usual", "{n}% powyżej średniej"]) : L(["piyasa fiyatı", "the usual price", "zwykła cena"])).replace("{n}", Math.abs(f))}</small></span>${dgm(`data-tel="al:${id}"`, `${h(L(["Al", "Buy", "Kup"]))}<small>${para(v)}</small>`, "", t.cuzdan < v || t.dolap.length >= yer)}</li>`; }).join("")}</ul>`)}
    ${kart(`<h4>${h(L(["Hediyelik", "Presents", "Prezenty"]))}<small>${h(L(["çantada", "in your bag", "w torbie"]))} ${t.canta.length}/4</small></h4><p class="tel-not">${h(L(["Rehberden komşuna verirsin. Herkesin sevdiği başka.", "Give them from your contacts. Everyone likes something different.", "Dasz je z kontaktów. Każdy lubi co innego."]))}</p><ul class="tel-mallar">${Object.keys(T.HEDIYE).map((id) => { const v = T.hediyeFiyat(s, id); return `<li>${ikon(T.HEDIYE[id].simge)}<span><b>${h(malAdi(id))}</b></span>${dgm(`data-tel="al:${id}"`, `${h(L(["Al", "Buy", "Kup"]))}<small>${para(v)}</small>`, "", t.cuzdan < v || t.canta.length >= 4)}</li>`; }).join("")}</ul>`)}`;
}

function garaj(s) {
  const t = s.apt.tel;
  return `${cevap(s, "garaj")}<p class="tel-cuzdan">${ikon("cuzdan")}${h(L(["Cüzdanın", "Your wallet", "Portfel"]))}<b>${para(t.cuzdan)}</b></p>
    <p class="tel-not">${h(L(["Aracın varsa parçayı toptancıdan sen getirirsin: bina onarımları ucuzlar, pazarda daha çok eşya tutarsın.", "With a vehicle you fetch the parts yourself: repairs get cheaper and you can hold more goods.", "Mając pojazd, sam przywozisz części: naprawy tanieją, a na handel jest więcej miejsca."]))}</p>
    ${Object.entries(T.ARAC).map(([id, x]) => { const benim = t.arac === id; const v = T.aracFiyat(s, id); const fark = v - (t.arac ? T.aracSatis(s, t.arac) : 0); return kart(`<div class="tel-arac">${ikon(id)}<span><b>${h(L(x.ad))}</b><small>${h(L(x.alt))}</small></span></div><ul class="tel-ozellik"><li>${h(L(["Onarımlar", "Repairs", "Naprawy"]))}<b class="arti">−${h(L(["%{n}", "{n}%", "{n}%"])).replace("{n}", Math.round(x.ind * 100))}</b></li><li>${h(L(["Eşya yeri", "Room", "Miejsce"]))}<b>+${x.yer}</b></li><li>${h(L(["Haftalık gider", "Weekly cost", "Koszt tyg."]))}<b>${para(Math.round(x.h * M.endeks(s)))}</b></li></ul>${benim ? `${t.yatti ? `<p class="tel-cevap kotu">${h(L(["Yakıt parası çıkmadı, otoparkta yatıyor.", "No money for fuel; it's sitting in the car park.", "Brak na paliwo, stoi na parkingu."]))}</p>` : ""}${dgm('data-tel="arac:sat"', `${h(L(["Sat", "Sell", "Sprzedaj"]))} · ${para(T.aracSatis(s, id))}`, "is-kucuk")}` : dgm(`data-tel="arac:${id}"`, `${h(t.arac ? L(["Takas et", "Trade in", "Wymień"]) : L(["Satın al", "Buy", "Kup"]))} · ${fark < 0 ? `+${para(-fark)}` : para(fark)}`, "is-kucuk ana", t.cuzdan < fark)}`, benim ? "benim" : ""); }).join("")}`;
}

/** e-Vatandaş: a made-up public service, no sign-in and nothing to type. Every line is read from the save. */
function vatandas(s) {
  const t = s.apt.tel, sahip = s.residents.filter((r) => r.owner).length, kiraci = s.residents.length - sahip, borclu = M.borclular(s).length, e = s.apt.etiket, kapali = (s.apt.kapali.asansor || 0) >= s.week;
  const satirlar = [
    [["Yönetici kaydı", "Manager on record", "Wpis zarządcy"], L(["{b}, {n}. hafta", "{b}, week {n}", "{b}, tydzień {n}"]).replace("{b}", s.apt.bina).replace("{n}", s.week)],
    [["Oturanlar", "Residents", "Mieszkańcy"], L(["{a} ev sahibi, {k} kiracı", "{a} owners, {k} tenants", "właściciele: {a}, najemcy: {k}"]).replace("{a}", sahip).replace("{k}", kiraci)],
    [["Asansör etiketi", "Lift label", "Etykieta windy"], e ? L(ETIKET[e.renk].ad) : L(["Henüz muayene yok", "Not inspected yet", "Jeszcze bez kontroli"]), kapali || e?.renk === "kirmizi"],
    [["Aidat borcu", "Unpaid dues", "Zaległe opłaty"], borclu ? L(["{n} daire, {v}", borclu === 1 ? "{n} flat, {v}" : "{n} flats, {v}", "mieszkania: {n}, {v}"]).replace("{n}", borclu).replace("{v}", para(M.toplamBorc(s))) : L(["Borçlu daire yok", "No flat owes", "Nikt nie zalega"]), borclu > 0],
    [["Araç tescili", "Vehicle registration", "Rejestracja pojazdu"], t.arac ? malAdi(t.arac) : L(["Üstüne kayıtlı araç yok", "No vehicle in your name", "Brak pojazdu na ciebie"])],
  ];
  const kotu = satirlar.filter((x) => x[2]).length, m = T.muayeneBekle(s), i = T.ilaclamaBekle(s);
  const sonra = (n) => L(["{n} hafta sonra", "in {n} weeks", "za {n} tyg."]).replace("{n}", n);
  return `${cevap(s, "vatandas")}<p class="tel-not">${h(kotu ? L(["Bakman gereken {n} kayıt var.", kotu === 1 ? "One entry needs your attention." : "{n} entries need your attention.", "Wpisy wymagające uwagi: {n}."]).replace("{n}", kotu) : L(["Kuyruk yok, sıra no yok. Kayıtların temiz.", "No queue, no ticket. Your records are in order.", "Bez kolejki i numerka. Wszystko w porządku."]))}</p>
    <div class="defter"><div class="defter-sayfa"><h4>${h(L(["Belgelerin", "Your papers", "Twoje dokumenty"]))}</h4><ul class="hesap belge-satir">${satirlar.map(([a, d, k]) => `<li><span>${h(L(a))}</span><b class="${k ? "eksi" : ""}">${h(d)}</b></li>`).join("")}</ul></div></div>
    ${kart(`<h4>${h(L(["Başvurular", "Applications", "Wnioski"]))}</h4>
      <p class="tel-not">${h(L(["Asansör muayenesi: etiket neyse o asılır. Kırmızı çıkarsa asansör kapanır.", "Lift inspection: the label is what it is. A red one closes the lift.", "Kontrola windy: etykieta powie prawdę. Czerwona zamyka windę."]))}</p>${dgm('data-tel="muayene"', `${ikon("alet")}<span>${h(L(["Muayene iste", "Ask for an inspection", "Zamów kontrolę"]))}${m ? ` · ${h(sonra(m))}` : ""}</span>`, "tel-genis", m > 0)}
      <p class="tel-not">${h(L(["Belediye ilaçlaması: ücretsiz, bina biraz temizlenir.", "Municipal pest control: free, and the building gets a little cleaner.", "Miejska dezynsekcja: za darmo, budynek trochę czystszy."]))}</p>${dgm('data-tel="ilaclama"', `${ikon("belge")}<span>${h(L(["Belediyeye başvur", "Apply to the municipality", "Złóż wniosek w gminie"]))}${i ? ` · ${h(sonra(i))}` : ""}</span>`, "tel-genis", i > 0)}`)}`;
}

const NOKTA = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const zarCiz = (n) => `<svg class="zar" viewBox="-12 -12 24 24" role="img" aria-label="${n}"><rect x="-11" y="-11" width="22" height="22" rx="4"/>${NOKTA[n].map(([x, y]) => `<circle cx="${x * 5.6}" cy="${y * 5.6}" r="2"/>`).join("")}</svg>`;
function sans(s, ui) {
  const t = s.apt.tel;
  const kaldi = T.elKaldi(s);
  const bahis = ui.bahis ?? 0;
  const son = t.son?.w === s.week && t.son.z ? t.son.z : [3, 4];
  return `${cevap(s, "sans")}<p class="tel-cuzdan">${ikon("cuzdan")}${h(L(["Cüzdanın", "Your wallet", "Portfel"]))}<b>${para(t.cuzdan)}</b></p>
    ${kart(`<h4>${h(L(["İki zar", "Two dice", "Dwie kości"]))}<small>${h(L(["bu hafta {n} el kaldı", "{n} goes left this week", "zostało gier: {n}"]).replace("{n}", kaldi))}</small></h4><div class="tel-zarlar">${son.map(zarCiz).join("")}<b>${son[0] + son[1]}</b></div>
      <div class="tel-bahis" role="group" aria-label="${h(L(["Bahis", "Stake", "Stawka"]))}">${T.BAHISLER.map((x, i) => dgm(`data-bahis="${i}" aria-pressed="${i === bahis}"`, para(x))).join("")}</div>
      <div class="tel-uclu">${[["kucuk", ["2–6", "2–6", "2–6"]], ["yedi", ["Tam 7", "Seven", "Siedem"]], ["buyuk", ["8–12", "8–12", "8–12"]]].map(([id, a]) => dgm(`data-tel="zar:${id}:${bahis}"`, `<b>${h(L(a))}</b><small>×${T.ZAR[id][2]}</small>`, "", kaldi <= 0 || t.cuzdan < T.BAHISLER[bahis])).join("")}</div>`)}
    ${kart(`<div class="tel-arac">${ikon("kart")}<span><b>${h(L(["Kazı kazan", "Scratch card", "Zdrapka"]))}</b><small>${h(L(["En büyük ikramiye {v}", "Top prize {v}", "Główna wygrana {v}"]).replace("{v}", para(T.KART.odul[0][1])))}</small></span></div>${dgm('data-tel="kart"', `${h(L(["Kazı", "Scratch", "Zdrap"]))} · ${para(T.KART.b)}`, "is-kucuk", kaldi <= 0 || t.cuzdan < T.KART.b)}`)}
    <p class="tel-not">${h(L(["Uzun vadede hep masa kazanır: ₺100'ün zarda ₺83'ü, kazı kazanda ₺68'i döner.", "The house always wins in the end: of ₺100, dice return ₺83 and cards ₺68.", "Na dłuższą metę wygrywa kasyno: ze 100 ₺ kości oddają 83, zdrapki 68."]))} ${t.oyunNet ? `${h(L(["Bugüne kadar", "So far", "Dotąd"]))}: <b class="${t.oyunNet > 0 ? "arti" : "eksi"}">${paraFark(t.oyunNet)}</b>` : ""}</p>`;
}

const SAYFA = { mesaj: grup, rehber, banka, bina, pazar, garaj, sans, vatandas };
export function telefon(s, ui) {
  const t = takvim(s.week);
  const h0 = hava(s.meta.seed, s.week);
  const kim = ui.uyg?.startsWith("kisi-") ? ui.uyg.slice(5) : null;
  const uyg = kim ? "rehber" : SAYFA[ui.uyg] ? ui.uyg : null;
  const a = UYGULAMALAR.find((x) => x.id === uyg);
  return `<section class="telefon ${uyg ? "acik" : ""}" data-uygulama="${uyg || "ev"}"><header class="tel-durum"><span>${h(L(AYLAR[t.ay]))}, ${h(L(["{n}. hafta", "week {n}", "tydzień {n}"]).replace("{n}", t.ayHafta))}</span><span title="${h(L(HAVA[h0]))}">${ikon(h0)}${h(L(HAVA[h0]))}</span></header>
    ${uyg ? `<div class="tel-bas">${dgm(`data-uyg="${kim ? "rehber" : ""}" aria-label="${h(L(["Geri", "Back", "Wstecz"]))}"`, ikon("geri"))}<h3>${h(L(a.ad))}</h3></div><div class="tel-ic">${kim ? kisi(s, kim) : SAYFA[uyg](s, ui)}</div>` : ev(s)}</section>`;
}
