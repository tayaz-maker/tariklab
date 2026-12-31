// A look inside, on the page of a counter whose house is too narrow for a room to walk into: the barber's mirrors, the chemist's drawers, the clinic's bed, and
// whoever of the quarter works there, in their work clothes. The pieces are the ones the rooms are furnished with (render/shopfit.ts). It comes late.
import type { World } from "../../core/types.ts";
import { minuteOf } from "../../core/time.ts";
import { hashStr } from "../../core/rng.ts";
import { FEET, FW, person } from "../../render/folk.ts";
import { giydir } from "../../render/isgiysi.ts";
import { Pix, blend, dk, hex } from "../../render/pix.ts";
import { donanim } from "../../render/shopfit.ts";
import { roomCity } from "../../render/buildings.ts";
import { buradaki, odasiz } from "../../sim/street/burada.ts";
import { burasi } from "../../sim/yer.ts";
import { PH, PW, backdrop, keep } from "../scene.ts";

/** What each of them is furnished as (shopfit.ts), and whether the floor is of boards. */
const ODA: Record<string, [is: string, tahta: boolean]> = {
  berber: ["berber", false], eczane: ["eczane", false], saglik: ["saglik", false], terzi: ["terzi", true], giyim: ["giyim", true], nalbur: ["hirdavat", false], kutup: ["okuma", true], muhtar: ["buro", true], kahve: ["cay", false],
};
const DUVAR = ["#e9d8b8", "#d8e2d0", "#e6cfc0", "#cfdde6", "#e2d3e2", "#efe2c4"], YER = 40;
export function iceriPic(w: World, id: string): string {
  const [is, tahta] = ODA[id] ?? [];
  if (!is || !odasiz(w, id)) return "";
  const kim = buradaki(w, id), sehir = roomCity(), n = hashStr(burasi(w) + id) >>> 0, sayi = Math.floor(minuteOf(w) / 1440) % 2;
  return `<img class="masa" alt="" src="${keep(`iceri:${burasi(w)}:${id}:${kim?.id ?? ""}:${sayi}`, () => {
    const { back, desk, side, accent } = donanim(is, sehir), g = new Pix(PW, PH), duvar = hex(DUVAR[n % DUVAR.length]), zemin = tahta ? hex("#a97652") : blend(hex("#e4dccb"), accent, 0.12);
    // the wall with a rail along it, the skirting, and the floor in front
    g.r(0, 0, PW, YER, duvar).r(0, 0, PW, 3, dk(duvar, 1.4)).r(0, 24, PW, 2, accent).r(0, YER - 3, PW, 3, dk(accent)).r(0, YER, PW, PH - YER, zemin);
    for (let y = YER; y < PH; y += tahta ? 5 : 8) {
      g.r(0, y, PW, 1, dk(zemin, 0.6));
      for (let x = (y * 7 + n) % 22; x < PW; x += 22) g.r(x, y, 1, tahta ? 5 : 8, dk(zemin, 0.5));
    }
    // daylight through the shop window on the right
    g.r(142, 6, 28, 24, dk(accent)).r(144, 8, 24, 20, hex("#bfe4ee")).r(155, 8, 2, 20, dk(accent)).l(146, 24, 153, 12, hex("#ffffff")).l(159, 25, 165, 13, hex("#ffffff"));
    const cv = backdrop(g), c = cv.getContext("2d")!, sag = n % 2 === 1, bx = sag ? 74 : 8, dx = sag ? 22 : 92;
    c.drawImage(back.canvas(), bx, YER + 4 - back.h);
    c.drawImage(side.canvas(), sag ? 48 : 72, YER + 14 - side.h);
    if (kim) c.drawImage(person(giydir(kim.look, is), { dir: 0, pose: "idle", step: 0, elder: kim.age >= 62 }), dx + 21 - (FW >> 1), 58 - FEET);
    c.drawImage(desk.canvas(), dx, PH - 4 - desk.h);
    c.fillStyle = "rgba(27,16,36,.28)";
    c.fillRect(0, PH - 2, PW, 2);
    return cv;
  })}" />`;
}
