"""A printed picture (coloured inks on black) becomes two plates: where the foil goes, and in which colour.

    python boya.py <picture.png> <slug> <folder> [options as key=value]

<slug>.png       the lines, white on black, three times as large, smooth and sharp
<slug>-renk.png  the ink of every place, spread under the black lines, so that the foil never runs out of colour at an edge
"""
import sys

import cv2
import numpy as np


def lines(picture, scale=3, cut=0.54, sharp=11.0, speck=10, soft=0.6, dark=0.17, reach=7):
    """Ink against the black around it. A deep colour is ink however dark it is; a grey is only the rim of a line."""
    h, w = picture.shape[:2]
    big = lambda a: cv2.resize(a, (w * scale, h * scale), interpolation=cv2.INTER_CUBIC)
    v = picture.max(axis=2).astype(np.float32) / 255
    v = np.clip((v - np.percentile(v, 3)) / 0.97, 0, 1)
    # the strongest ink in the neighbourhood is what a grey line has to reach
    around = cv2.GaussianBlur(cv2.dilate(cv2.GaussianBlur(v, (0, 0), 0.8), np.ones((2 * reach + 1,) * 2, np.uint8)), (0, 0), reach)
    near = cv2.GaussianBlur(big(cv2.GaussianBlur(v / np.maximum(around, dark * 1.6), (0, 0), soft)), (0, 0), scale * 0.42)
    plain = cv2.GaussianBlur(big(cv2.GaussianBlur(v, (0, 0), soft)), (0, 0), scale * 0.42)
    smooth = cv2.GaussianBlur(picture, (0, 0), 1.2).astype(np.float32) / 255
    deep = big(np.clip(((smooth.max(axis=2) - smooth.min(axis=2)) / np.maximum(smooth.max(axis=2), 0.08) - 0.3) / 0.25, 0, 1))
    deep = np.clip(deep, 0, 1) * np.clip((0.75 - big(smooth.max(axis=2))) / 0.2, 0, 1)
    step = lambda x, at, k: 1 / (1 + np.exp(-k * 2 * (x - at)))
    m = step(near, cut, sharp) * (1 - deep) + step(plain, dark, sharp * 2.4) * deep
    m = np.clip((m - 0.02) / 0.96, 0, 1) * np.clip((plain - dark * 0.55) / (dark * 0.6), 0, 1)
    count, label, stats, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8), connectivity=8)
    crumbs = np.where(stats[:, 4] < speck * scale * scale / 3)[0]
    m[cv2.dilate(np.isin(label, crumbs[crumbs > 0]).astype(np.uint8), np.ones((2 * scale + 1,) * 2, np.uint8)) > 0] = 0
    return (m * 255).astype(np.uint8)


def carve(mask, scale=3, seed=5, deep=24, sides=None):
    """Where a scene ends in a straight edge, the gouge leaves wedges, as at the rim of a cut block."""
    h, w = mask.shape
    solid = mask > 110
    columns, rows = np.where(solid.mean(axis=0) > 0.02)[0], np.where(solid.mean(axis=1) > 0.02)[0]
    x0, x1, y0, y1 = columns[0], columns[-1], rows[0], rows[-1]
    rng = np.random.default_rng(seed)
    out = mask.copy()
    found = ""
    for name, edge, line in (("l", x0, solid[y0:y1, x0 + 2 * scale]), ("r", x1, solid[y0:y1, x1 - 2 * scale]), ("t", y0, solid[y0 + 2 * scale, x0:x1]), ("b", y1, solid[y1 - 2 * scale, x0:x1])):
        if (sides is None and line.mean() < 0.22) or (sides is not None and name not in sides):
            continue
        found += name
        size = h if name in "lr" else w
        cut, at = np.zeros(size, np.float32), 0
        while at < size:
            step = int(rng.uniform(4.5, 11) * scale)
            reach = rng.uniform(0.15, 1) ** 1.7 * (deep * 0.3 if name == "b" else deep) * scale
            u = np.linspace(-1, 1, step)
            cut[at : at + step] = (reach * (1 - np.abs(u) ** 0.75))[: max(0, size - at)]
            at += step
        grid = np.arange(w if name in "lr" else h, dtype=np.float32)
        far = grid - edge if name in "lt" else edge - grid
        keep = np.clip(((far[None, :] if name in "lr" else far[:, None]) - (cut[:, None] if name in "lr" else cut[None, :])) / scale + 0.5, 0, 1)
        out = (out * keep).astype(np.uint8)
    return out, found


def inks(picture, mask, spread=(1.1, 3, 9, 30, 90)):
    """The colour of the ink at every point; between the lines the nearest ink goes on. Twice as large as the picture."""
    h, w = picture.shape[0] * 2, picture.shape[1] * 2
    rgb = np.clip(cv2.resize(picture, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255, 0, 1)
    weight = cv2.resize(mask, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    weight = np.clip(weight - 0.35, 0, 1) ** 1.5 * rgb.max(axis=2) ** 1.5
    out = np.zeros_like(rgb)
    filled = np.zeros((h, w), np.float32)
    for sigma in spread:
        a = cv2.GaussianBlur(weight, (0, 0), sigma)
        c = cv2.GaussianBlur(rgb * weight[..., None], (0, 0), sigma) / np.maximum(a, 1e-6)[..., None]
        part = np.clip(a / 0.02, 0, 1) * (1 - filled)
        out += c * part[..., None]
        filled += part
    return out / np.maximum(filled, 1e-6)[..., None]


def foil(colour, light=1.0, rich=1.0, old=0.0):
    """The inks as foils: how bright, how pure, and how much of the old gold of the binding lies in all of them."""
    hsv = cv2.cvtColor(np.clip(colour, 0, 1).astype(np.float32), cv2.COLOR_BGR2HSV)
    hsv[..., 1] = np.clip(hsv[..., 1] * rich, 0, 1)
    hsv[..., 2] = np.clip(hsv[..., 2] * light, 0, 1)
    out = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)
    return out * (1 - old) + hsv[..., 2:] * np.array([0.62, 0.84, 0.97], np.float32) * old


if __name__ == "__main__":
    source, slug, folder = sys.argv[1:4]
    o = dict(a.split("=") for a in sys.argv[4:])
    picture = cv2.imread(source)
    mask = lines(picture, cut=float(o.get("cut", 0.54)), dark=float(o.get("dark", 0.17)))
    colour = foil(inks(picture, mask), float(o.get("light", 1.04)), float(o.get("rich", 0.72)), float(o.get("old", 0.16)))
    mask, rim = carve(mask, deep=float(o.get("deep", 24)), sides=o.get("sides"))
    cv2.imwrite(f"{folder}/{slug}.png", mask)
    cv2.imwrite(f"{folder}/{slug}-renk.png", (np.clip(colour, 0, 1) * 255).astype(np.uint8))
    print(slug, mask.shape, "ink", round(float((mask > 127).mean()), 3), "carved", rim or "none")
