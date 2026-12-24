"""
The engraving on the black cards of Çete Savaşları: lines at equal distance from the shore of İstanbul,
cut out of the game's own map (src/game/sehir-veri.ts, © OpenStreetMap contributors, ODbL 1.0).

    pip install numpy opencv-python-headless
    python3 scripts/cete/desen.py
"""
import json
import re

import cv2
import numpy as np

kaynak = open("src/game/sehir-veri.ts", encoding="utf8").read()
kara = json.loads(re.search(r"^\s*kara: (\[.*\]),$", kaynak, re.M).group(1))


def coz(ham):
    p = np.array(ham, dtype=np.float64).reshape(-1, 2)
    return np.cumsum(p, axis=0) / 10


X, Y, W, H, INCE = 40, 170, 680, 530, 4
maske = np.zeros((H * INCE, W * INCE), np.uint8)
for parca in kara:
    halkalar = [((coz(h) - (X, Y)) * INCE * 16).round().astype(np.int32) for h in parca]
    cv2.fillPoly(maske, halkalar, 255, cv2.LINE_8, 4)
uzak = cv2.distanceTransform(maske, cv2.DIST_L2, 5) - cv2.distanceTransform(255 - maske, cv2.DIST_L2, 5)
uzak = cv2.GaussianBlur(uzak / INCE, (0, 0), 5)

# name: left, top and width in map units; every cut is 328 : 260 like a poster
KESIT = {
    "bogaz": (452, 300, 150),
    "halic": (356, 368, 118),
    "moda": (430, 420, 140),
    "adalar": (470, 540, 170),
    "karadeniz": (380, 178, 190),
    "sahil": (250, 400, 190),
}
OLCEK = 656
for ad, (x, y, en) in KESIT.items():
    boy = en * 260 / 328
    g = uzak[int((y - Y) * INCE) : int((y - Y + boy) * INCE), int((x - X) * INCE) : int((x - X + en) * INCE)]
    kat = OLCEK / g.shape[1]
    yol = []
    for sira in range(-16, 17):
        dis = np.pad((g > sira * en / 46).astype(np.uint8), 0)
        for c in cv2.findContours(dis, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)[0]:
            c = c[:, 0, :].astype(np.float64)
            kenar = (c[:, 0] <= 0) | (c[:, 0] >= g.shape[1] - 1) | (c[:, 1] <= 0) | (c[:, 1] >= g.shape[0] - 1)
            # open the ring where it runs along the frame
            if kenar.all():
                continue
            if kenar.any():
                c = np.roll(c, -int(np.argmax(kenar)), axis=0)
                kenar = np.roll(kenar, -int(np.argmax(kenar)))
                parcalar, son = [], []
                for n, k in zip(c, kenar):
                    if k:
                        if len(son) > 8:
                            parcalar.append(np.array(son))
                        son = []
                    else:
                        son.append(n)
                if len(son) > 8:
                    parcalar.append(np.array(son))
            else:
                parcalar = [np.vstack([c, c[:1]])]
            for p in parcalar:
                if len(p) < 24:
                    continue
                cek = np.ones(9) / 9
                q = np.stack([np.convolve(np.pad(p[:, i], 4, mode="edge"), cek, "valid") for i in (0, 1)], 1)
                q = cv2.approxPolyDP((q * kat).astype(np.float32)[:, None], 0.75, False)[:, 0].round().astype(int)
                adim = np.diff(q, axis=0)
                yol.append(f"M{q[0][0]} {q[0][1]}l" + " ".join(f"{a} {b}" for a, b in adim).replace(" -", "-"))
    d = "".join(yol)
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 656 520" fill="none" stroke="#dfe6f2" '
        f'stroke-width="1.15" stroke-linejoin="round"><path d="{d}"/></svg>\n'
    )
    open(f"src/components/game/doku/{ad}.svg", "w").write(svg)
    print(ad, len(svg))
