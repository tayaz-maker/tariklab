// The wrist, looked at: a strap, a case, a small black screen with one page on it at a time, and what a thumb can do about it. What it says is
// worked out in sim/body/saat.ts. The case is this street's own pixels and nobody's real watch. It comes after the first screen.
import type { Saat, World } from "../../core/types.ts";
import { DAY, DAY_NAMES, clockText, dateText, dayOf, dowOf, minuteOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { agenda } from "../../sim/time/agenda.ts";
import { ageOf } from "../../sim/work/career.ts";
import { pills, visits } from "../../sim/body/clinic.ts";
import { fateDates } from "../../sim/body/fate.ts";
import { atHome } from "../../sim/family/house.ts";
import { sender, unread } from "../../sim/phone.ts";
import { KAYISLAR, SAATLER, SAYFALAR, iyiGelir, kademeOf, nabizSoz, olc, omurSatir, saatAct, saatOf, sessiz, stresSoz, type Kol, type Olcum } from "../../sim/body/saat.ts";
import { saati } from "../../sim/yer.ts";
import { esc } from "../esc.ts";
import { icon } from "../icons.ts";

/** Which page it was left on, and what it last said. */
export const kol = { sayfa: "yuz", said: "" };
/** Where the card at the corner points to: the compass points there as well. */
export type Yon = { at?: [number, number]; text: string } | null;
const sayi = (v: number): string => Math.round(v).toLocaleString("tr-TR"),
  ondalik = (v: number): string => v.toFixed(1).replace(".", ","),
  sure = (min: number): string => (min >= 60 ? `${Math.floor(min / 60)} sa${min % 60 ? ` ${min % 60} dk` : ""}` : `${min} dk`),
  satir = (list: [string, string][]): string => `<dl>${list.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`,
  cubuk = (v: number, cls = ""): string => `<span class="kol-cubuk ${cls}"><i style="transform:scaleX(${Math.max(0.02, Math.min(1, v / 100)).toFixed(2)})"></i></span>`,
  buyuk = (v: string, unit: string, cls = "", style = ""): string => `<p class="kol-buyuk ${cls}"${style ? ` style="${style}"` : ""}><b>${v}</b><small>${esc(unit)}</small></p>`,
  soz = (t: string, cls = ""): string => `<p class="kol-soz ${cls}">${esc(t)}</p>`;

const DUSUK = ["Omuzların yerinde duruyor.", "Gün gibi bir gün.", "Çeneni sıkıyorsun; bırak, dişler sana lazım.", "Bu tempo uzun sürmez. Nefes sayfası yanda."];
function sayfa(w: World, s: Saat, o: Olcum, yon: Yon): string {
  const p = w.player,
    m = minuteOf(w),
    lvl = kademeOf(s),
    d = SAYFALAR.find((q) => q.id === kol.sayfa);
  if (d && d.kademe > lvl) return soz(`Bu saat bunu ölçmez. ${SAATLER[d.kademe === 2 ? "kosu" : "usta"].ad} ölçer; Sahaf Pasajı'nda, merdiven altında.`);
  switch (kol.sayfa) {
    case "nabiz": {
      const ritim = lvl < 2 ? "bu saat ölçmez" : o.ritim;
      return `${buyuk(String(o.nabiz), `atım/dk · ${nabizSoz(o)}`, "atar", `--atim:${(60 / o.nabiz).toFixed(2)}s`)}${satir([["Dinlenik", String(o.dinlenik)], ["Bugün en yüksek", String(o.enYuksek)], ...(lvl >= 2 && o.ritim === "düzensiz" ? [] : [["Ritim", ritim] as [string, string]]), ...(o.neden.length ? [["Neden", o.neden.join(", ")] as [string, string]] : [])])}${lvl >= 2 && o.ritim === "düzensiz" ? soz("Ritim düzensiz görünüyor. Teşhis koyamam; bir doktora görünün.", "kotu") : ""}`;
    }
    case "stres": {
      const i = o.stres >= 72 ? 3 : o.stres >= 50 ? 2 : o.stres >= 28 ? 1 : 0;
      return `${buyuk(String(o.stres), `yüz üzerinden · ${stresSoz(o.stres)}`)}${cubuk(o.stres, i >= 2 ? "kotu" : "")}${soz(DUSUK[i])}`;
    }
    case "uyku": {
      if (!s.uyku.length) return soz("Daha bir gece görmedi. Bileğinde uyu, sabah söylesin.");
      const top = Math.max(480, ...s.uyku);
      return `${buyuk(sure(o.uyku), "dün gece", "uzun")}<div class="kol-geceler" role="img" aria-label="Son geceler: ${s.uyku.map(sure).join(", ")}">${s.uyku.map((v) => `<i class="${v < 360 ? "kotu" : ""}" style="height:${Math.round((v / top) * 100)}%"></i>`).join("")}</div>${satir([["Ortalama", sure(o.ortalama)]])}${soz(o.ortalama < 360 ? "Az. Gözlerin bunu öğleden sonra söylüyor." : o.ortalama > 560 ? "Çok. Yatak da yoruluyor." : "Yeterli. Rüyaları ölçemiyor.")}`;
    }
    case "adim":
      return `${buyuk(sayi(o.adim), "adım")}${cubuk(o.adim / 80)}${satir([["Hedef", "8.000"], ["Yaktığın", `${sayi(o.kalori)} kcal`], ["Hareketli", `${o.aktif} dk`]])}${o.adim >= 8000 ? soz("Hedef tamam. Baldırların haberdar.") : ""}`;
    case "oksijen":
      return `${buyuk(`%${o.oksijen}`, o.oksijen >= 95 ? "yerinde" : o.oksijen >= 91 ? "biraz düşük" : "düşük")}${cubuk((o.oksijen - 70) * 3.34, o.oksijen < 91 ? "kotu" : "")}${soz(o.oksijen >= 95 ? "Nefes alıyorsun; unutmuyorsun." : o.oksijen >= 91 ? "Pencere açmak iyi gelir." : "Pencere açın. Geçmezse bir doktora görünün.", o.oksijen < 91 ? "kotu" : "")}`;
    case "ates":
      return `${buyuk(`${ondalik(o.ates)}°`, o.ates >= 38.4 ? "yüksek" : o.ates >= 37.5 ? "ateşli" : "olağan")}${soz(o.ates >= 38.4 ? "Dinlenin. Düşmezse bir doktora görünün." : o.ates >= 37.5 ? "Alnına el koyan olsa anlardı." : "Çorbalık bir durum yok.", o.ates >= 38.4 ? "kotu" : "")}`;
    case "su":
      return `<p class="kol-ad">Su</p>${buyuk(`%${o.su}`, o.su < 30 ? "susuz" : o.su < 55 ? "bir bardak iyi gider" : "yerinde")}${cubuk(o.su, o.su < 30 ? "kotu" : "")}<p class="kol-ad">Tokluk</p>${cubuk(o.tok, o.tok < 25 ? "kotu" : "")}${soz(o.tok < 25 ? "Midenin sesi mikrofona geldi." : o.su < 30 ? "Dudakların söylüyor zaten." : "İçerisi idare ediyor.")}`;
    case "idman": {
      const a = s.ant;
      return a
        ? `${buyuk(String(o.nabiz), `nabız · ${m - a.m}. dakika`, "atar", `--atim:${(60 / o.nabiz).toFixed(2)}s`)}${satir([["Adım", sayi(o.adim - a.adim)], ["İyi yerde", `${a.zon} dk`], ["Aranan nabız", `${o.bolge[0]}–${o.bolge[1]}`]])}<button type="button" class="btn primary" data-kol="idman">Bitir</button>`
        : `${soz(`Başlat, kapat, koş. Nabzın ${o.bolge[0]} ile ${o.bolge[1]} arasında sekiz dakika kalırsa işe yarar.`)}<button type="button" class="btn primary" data-kol="idman">Başlat</button>`;
    }
    case "nefes": {
      const on = s.nefes > m;
      return `<div class="kol-nefes${on ? " on" : ""}" aria-hidden="true"><i></i></div>${soz(on ? "Al. Tut. Ver." : "Üç tur, bir dakika. Kare büyürken al, küçülürken ver.")}<button type="button" class="btn primary" data-kol="nefes">${on ? "Bir daha" : "Başla"}</button>`;
    }
    case "ilac": {
      const ills = visits(w),
        paid = pills(p.care);
      return ills.length || paid ? `${satir([...ills.map((q): [string, string] => [q.name, `kontrol ${dateText(q.m, false)}`]), ...(paid ? [["Kutular", `ayda ${tl(paid)}`] as [string, string]] : [])])}${soz("Kutu her ay kendiliğinden yenilenir; kontrole sen gidersin.")}` : soz("Kutun yok, kontrolün yok. Bir tahtaya vur.");
    }
    case "ajanda": {
      const l = agenda(w, 7).slice(0, 4);
      return l.length ? `<ul class="kol-liste">${l.map((q) => `<li><small>${dayOf(q.m) === dayOf(m) ? clockText(q.m) : dayOf(q.m) === dayOf(m) + 1 ? `yarın ${clockText(q.m)}` : `${DAY_NAMES[dowOf(q.m)]}, ${dateText(q.m, false)}`}</small>${esc(q.title)}</li>`).join("")}</ul>` : soz("Önün boş. Nadir bir manzara.");
    }
    case "mesaj": {
      const l = p.phone.msgs.filter((q) => !q.read).slice(-3).reverse();
      return l.length ? `<ul class="kol-liste">${l.map((q) => `<li><small>${esc(sender(w, q.from))}</small>${esc(q.text.length > 62 ? `${q.text.slice(0, 60)}…` : q.text)}</li>`).join("")}</ul><button type="button" class="btn" data-kol="telefon">Telefonda aç${unread(w) > 3 ? ` · ${unread(w)}` : ""}</button>` : soz("Kimse yazmamış. Belki sıra sendedir.");
    }
    case "pusula": {
      const to = yon?.at,
        dx = to ? to[0] - p.x : 0,
        dy = to ? to[1] - p.y : -1,
        far = Math.round(Math.hypot(dx, dy)),
        deg = Math.round((Math.atan2(dx, -dy) * 180) / Math.PI);
      return `<div class="kol-pusula" role="img" aria-label="${to ? `Hedef ${far} metre ötede` : "Kuzey"}"><span>K</span><i style="transform:rotate(${to && far > 2 ? deg : 0}deg)"></i></div>${to && far > 2 ? `${soz(yon!.text)}${satir([["Kuş uçuşu", `${far} m`]])}` : soz(to ? "Vardın. İğne de rahatladı." : "Gidecek bir yer yok; kuzey orada, dursun.")}`;
    }
    case "omur": {
      const { ben, herkes, eksi, arti } = omurSatir(w),
        age = ageOf(w);
      return `${buyuk(ondalik(age + ben), "yaş · böyle giderse")}${satir([["Bu yaşta herkes", ondalik(age + herkes)], ...(eksi.length ? [["Eksilten", eksi.slice(0, 3).join(", ")] as [string, string]] : []), ...(arti.length ? [["Artıran", arti.slice(0, 3).join(", ")] as [string, string]] : [])])}${soz("Ortalama bu; söz değil. Huyun değişirse o da değişir.")}`;
    }
  }
  // the face
  return `<p class="kol-saat">${clockText(m)}</p><p class="kol-gun">${DAY_NAMES[dowOf(m)]}, ${dateText(m, false)}</p><p class="kol-uc"><span class="atar" style="--atim:${(60 / o.nabiz).toFixed(2)}s">${icon("saglik", 1)}<b>${o.nabiz}</b></span><span>${icon("adim", 1)}<b>${sayi(o.adim)}</b></span><span>${icon("mesaj", 1)}<b>${unread(w) > 99 ? "99+" : unread(w)}</b></span></p>${iyiGelir(w, o) ? soz(`Şimdi iyi gelir: ${iyiGelir(w, o)}.`) : s.log[0] ? soz(s.log[0].text) : soz("Dokun; ne sorarsan onu söyler.")}`;
}
const buton = (id: string, label: string, cls = ""): string => `<button type="button" data-kol="${esc(id)}" class="${cls}">${label}</button>`;
/** The whole page. */
export function kolPage(w: World, yon: Yon): string {
  const s = saatOf(w),
    m = minuteOf(w),
    o = olc(w),
    home = atHome(w),
    why = sessiz(w),
    k = s.k as Kol | "",
    on = s.yer === "bilek" && !!k,
    here = s.yer !== "ev" || home,
    is: string[] = [];
  if (k && !/Emanette/.test(why)) {
    if (on) is.push(buton("cikar", home ? "Çıkar" : "Kapat, cebine koy"));
    else if (here) is.push(buton("tak", "Tak", "primary"));
    if (home && s.sarj < 97 && !s.f.sarjda) is.push(buton("sarj", "Şarja tak"));
    is.push(buton("gece", `Gece şarjı · ${s.gece ? "kendiliğinden" : "elle"}`));
  }
  const drawer = home ? s.cekmece.map((q, i) => `<div class="kol-goz"><span>${esc(SAATLER[q as Kol].ad)}</span>${buton(`degis:${i}`, "Bunu tak")}${buton(`elden:${i}`, "Elden'e koy")}</div>`).join("") : "",
    log = s.log.slice(0, 4);
  return `<div class="sheet card kolsayfa"><h2>${k ? esc(SAATLER[k].ad) : "Bileğin"}</h2>${kol.said ? `<p class="said" role="status">${esc(kol.said)}</p>` : ""}
    <div class="kol-iki"><div class="kolsaat" style="--kayis:${KAYISLAR[s.kayis]?.renk ?? "#2a2438"}">${k ? `<div class="kol-kasa"><div class="kol-ekran${why ? " kapali" : ""}">${why ? soz(why) : sayfa(w, s, o, yon)}</div></div>` : `<div class="kol-iz"></div>`}</div>
    <div class="kol-yan">${k ? `<p class="kol-sarj">${icon("enerji", 1)}Şarj %${Math.round(s.sarj)}${s.sarj < 97 && on ? ` · ${gunSoz(s, k)}` : ""}</p>` : ""}
      ${why && !k ? soz("Gitti. Saatçi Nubar, Sahaf Pasajı'nın merdiven altında; her bileğe bir şey bulur.") : `<div class="kol-say" role="group" aria-label="Saatin sayfaları">${[{ id: "yuz", ad: "Saat", kademe: 1 }, ...SAYFALAR].map((q) => `<button type="button" data-kol="sayfa:${q.id}" class="${kol.sayfa === q.id ? "on" : ""}${q.kademe > kademeOf(s) ? " yok" : ""}" aria-pressed="${kol.sayfa === q.id}">${esc(q.ad)}</button>`).join("")}</div>`}
      ${is.length ? `<div class="menu">${is.join("")}</div>` : ""}${drawer ? `<h3>Çekmecede</h3>${drawer}` : ""}
      ${log.length ? `<h3>Söyledikleri</h3><ul class="kol-liste">${log.map((q) => `<li><small>${dayOf(q.m) === dayOf(m) ? clockText(q.m) : `${dateText(q.m, false)} ${clockText(q.m)}`}</small>${esc(q.text)}</li>`).join("")}</ul>` : ""}
      ${fateDates(w).some((q) => q.id === "saathekim") ? soz("Kaydı doktora götürecektin: Köşe Han, giriş kat, hafta içi 09:00'dan sonra.") : ""}</div></div></div>`;
}
const gunSoz = (s: Saat, k: Kol): string => {
  const left = (s.sarj / 100) * SAATLER[k].gun;
  return left >= 1 ? `${Math.floor(left)} gün daha` : left * DAY >= 60 ? `${Math.floor((left * DAY) / 60)} saat daha` : "bitiyor";
};
/** A press on it. Returns another page of the game when that is what was asked for. */
export function kolPress(w: World, code: string): "phone" | "" {
  const [verb, arg = ""] = code.split(":");
  kol.said = "";
  if (verb === "telefon") return "phone";
  if (verb === "sayfa") kol.sayfa = arg;
  else kol.said = saatAct(w, code);
  return "";
}
/** The small one in the row at the foot of the screen: a pulse, and the time under it. */
export function kolDugme(w: World): { nabiz: string; alt: string; label: string; yeni: boolean } {
  const s = saatOf(w),
    why = sessiz(w),
    o = why ? null : olc(w);
  return { nabiz: o ? String(o.nabiz) : "", alt: o ? saati(w) : "Saat", label: o ? `Kolundaki saat: nabız ${o.nabiz}` : `Kolundaki saat: ${why}`, yeni: !!s.log[0] && s.log[0].m > (s.f.bakildi ?? 0) && minuteOf(w) - s.log[0].m < DAY };
}
export const kolBakildi = (w: World): void => void (saatOf(w).f.bakildi = minuteOf(w));
