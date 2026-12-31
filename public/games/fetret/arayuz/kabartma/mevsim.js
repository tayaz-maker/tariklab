import { aydakiGunSayisi, gundenTarihe } from "../../motor/cekirdek/gun.js";

// Map the game's Julian months onto the existing 30-day colour ramp.
// Sample once per game day even while the camera is moving.
let sonGun, sonDeger;
export function mevsimGunu(gun) {
  if (sonGun !== gun) {
    const d = gundenTarihe(Math.floor(gun));
    sonDeger = ((d.ay + 3) % 12 + (d.gun - 1) / aydakiGunSayisi(d.yil, d.ay)) * 30;
    sonGun = gun;
  }
  return sonDeger;
}

// September is day zero. The colour is warm in autumn and cool green
// after the thaw. Both ends of the year meet at the same summer colour.
export function mevsimTonu(gun) {
  const g = ((gun % 360) + 360) % 360;
  const dalga = (merkez, yari) => {
    const u = Math.max(0, 1 - Math.abs(g - merkez) / yari);
    return u * u * (3 - 2 * u);
  };
  return dalga(42, 52) + dalga(402, 52) - dalga(228, 62);
}

export function mevsimGecisi() {
  let hedef, ilk, simdi, bas;
  return (t, kar, ton, hareket) => {
    if (!simdi || !hareket) {
      ilk = simdi = hedef = { kar, ton, surer: false };
      bas = t - 900;
    } else if (hedef.kar !== kar || hedef.ton !== ton) {
      ilk = simdi;
      hedef = { kar, ton, surer: false };
      bas = t;
    }
    const u = Math.min(1, Math.max(0, (t - bas) / 900));
    if (u === 1) return (simdi = hedef);
    const e = u * u * (3 - 2 * u);
    simdi = { kar: ilk.kar + (kar - ilk.kar) * e, ton: ilk.ton + (ton - ilk.ton) * e, surer: true };
    return simdi;
  };
}
