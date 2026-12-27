// The counter and the remote book both show the last closed day. A discrepancy is discovered only by counting receipts.
import type { Sube, World } from "../../core/types.ts";
import { DAY, dateText, minuteOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { semtAdi } from "../../world/areas/index.ts";
import { MUDURLER, mudurOf } from "../../world/money/mudur.ts";
import { SUBE_MUDURU } from "../../world/work/sube.ts";
import { burasi } from "../yer.ts";
import type { View } from "../money/finance.ts";
import { whenWord } from "../time/agenda.ts";
import { inHours, shopName } from "./shop.ts";
import { subeAct, subeEngeli, subeHesap, subeOf } from "./sube.ts";
import { subeYeri } from "./subeyeri.ts";

export function subeDefteri(w: World, q: Sube): [string, string][] {
  const hesap = subeHesap(w, q.semt, q.mudur),
    rows: [string, string][] = [
      ["Kasada", tl(q.kasa)],
      ["Durum", q.kasa <= 0 ? "Para bekliyor" : minuteOf(w) < q.ready ? whenWord(w, q.ready) : inHours(w.player.shop!, minuteOf(w)) ? "Açık" : "Kapalı"],
      ["Aylık sabit gider", tl(hesap.sabit)],
      ["Son denetim", q.denetim < 0 ? "Yapılmadı" : dateText(q.denetim * DAY, false)],
    ];
  if (q.last >= 0) rows.push(
    [dateText(q.last * DAY, false), q.musteri + " müşteri"],
    ["Eksik ürün", String(q.yok)],
    ["Satış", tl(q.ciro)],
    ["Masraf", tl(q.gider)],
    ["Gün sonu", tl(q.ciro - q.gider)],
  );
  return rows;
}

export function subeView(w: World, sayfa: string): View {
  const semt = burasi(w), yer = subeYeri(semt), s = w.player.shop, q = subeOf(w, semt),
    sub = [semtAdi(semt), yer?.han.name, "08.00–20.00"].filter(Boolean).join(" · "),
    title = s ? shopName(s) + " · Şube" : "Boş dükkân";
  if (!s || !yer) return { title, sub, lines: [], groups: [{ title: "Kiralık", note: "Önce Daramcık’ta bir dükkân aç. Ustalar çıkınca burada ikinci tezgâhı kurabilirsin.", actions: [] }] };
  if (q) {
    const h = subeHesap(w, semt, q.mudur);
    if (sayfa === "devret") return { title: "Şubeyi devret", sub, lines: [["Kasada", tl(q.kasa)], [h.devir < 0 ? "Ödeyeceğin borç" : "Hesabına geçecek", tl(Math.abs(h.devir))]],
      groups: [{ title: mudurOf(q.mudur).ad, note: "Müdür anahtarı bırakır. Kasa ve demirbaşın yarısı sana kalır. Ana dükkânın açık kalır.",
        actions: [{ id: "devret:evet", label: "Evet, şubeyi devret", off: subeEngeli(w, semt, "devret") }] }] };
    return { title, sub, lines: subeDefteri(w, q), groups: [
      { title: mudurOf(q.mudur).ad, note: "Kasaya telefondan para koyup çekebilirsin. Fişleri burada sayarsın.",
        actions: [{ id: "denetle", label: "Fişleri denetle", not: "10 dk · 2 enerji", off: subeEngeli(w, semt, "denetle") },
          { id: "go:sube:devret", label: "Devir bedeline bak" }] },
    ] };
  }
  const x = MUDURLER.find((k) => k.id === sayfa);
  if (x) {
    const h = subeHesap(w, semt, x.id);
    return { title, sub, lines: [
      ["Kurulum", tl(h.kurulum)], ["Kasa · 10 günlük", tl(h.sermaye)], ["Bugün toplam", tl(h.toplam)],
      ["Aylık kira", tl(h.kira)], ["Aylık maaş", tl(h.maas)], ["Tüm sabit giderler", tl(h.sabit) + "/ay"], ["Hazır", whenWord(w, h.ready)],
    ], groups: [{ title: x.ad, note: SUBE_MUDURU[x.id].soz,
      actions: [{ id: "ac:" + x.id + ":evet", label: "Şubeyi aç", not: tl(h.toplam), off: subeEngeli(w, semt, "ac:" + x.id) }] }] };
  }
  return { title, sub, lines: [], groups: [{ title: "Anahtarı kime bırakırsın?",
    note: "Şubenin ayrı kasası olur. Buradaki komşular alışveriş eder. Saatlerin ve fiyatların ana dükkânla aynıdır. Hesap 23.55’te telefona düşer. Arada uğramazsan müşterin azalır.",
    actions: MUDURLER.map((k) => ({ id: "go:sube:" + k.id, label: k.ad + " · " + tl(subeHesap(w, semt, k.id).maas) + "/ay", not: SUBE_MUDURU[k.id].soz })),
  }] };
}

// Recheck the decision on the page where it was offered, even for a repeated click.
export function subePress(w: World, sayfa: string, action: string): string {
  const semt = burasi(w);
  if (action === "denetle" && subeOf(w, semt)) return subeAct(w, semt, action);
  if (sayfa === "devret" && action === "devret:evet") return subeAct(w, semt, action);
  if (MUDURLER.some((m) => m.id === sayfa) && action === "ac:" + sayfa + ":evet") return subeAct(w, semt, action);
  return "";
}
