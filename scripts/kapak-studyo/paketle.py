"""Photographs to web pictures: python paketle.py <folder with the photographs> [slug,slug] [--deneme]

<slug>-yan.png  -> public/brand/kitap/<slug>-480.webp, -740.webp   (taken out of the shelf, transparent, with its shadow)
<slug>-sirt.png -> public/brand/kitap/<slug>-sirt.webp             (its spine among the others)
<slug>-on.png   -> public/brand/kitap/<slug>-on.webp               (from the front)
raf.png, plaka.png, tac.png, cekmece.png -> the cabinet

    python paketle.py deri <folder>    <folder>/on.pgm and sirt.pgm of grain.c -> <folder>/levha/deri-on.png, deri-sirt.png
"""
import json, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "public/brand/kitap"


def grade(picture, rich=1.24, contrast=0.12, light=0.95, green=1.0):
    """The film of the renderer keeps lights soft and takes colour out; this gives the colour back."""
    c = picture[..., :3].astype(np.float32) / 65535
    y = (c * np.array([0.0722, 0.7152, 0.2126], np.float32)).sum(-1, keepdims=True)
    c = np.clip((y + (c - y) * rich) * light * np.array([1, green, 1], np.float32), 0, 1)
    return np.clip(c + (c * c * (3 - 2 * c) - c) * contrast * 2, 0, 1)


def small(colour, alpha, wide):
    """Shrink with the transparency in mind, then a touch of sharpness for the fine lines."""
    tall = round(colour.shape[0] * wide / colour.shape[1])
    a = alpha[..., None]
    both = np.concatenate([colour * a, a], axis=2)
    if wide < colour.shape[1]:
        both = cv2.resize(both, (wide, tall), interpolation=cv2.INTER_AREA)
    a = np.clip(both[..., 3:], 0, 1)
    c = np.where(a > 0.003, both[..., :3] / np.maximum(a, 0.003), 0)
    soft = cv2.GaussianBlur(c, (0, 0), 0.8)
    c = np.clip(c + (c - soft) * 0.45 * (a > 0.98), 0, 1)
    return c, a[..., 0]


# a light leather, or many pores, weighs more: a little less quality keeps every book within its share of the shelf
LIGHT_LEATHER = {"irrevocable-480": 73, "irrevocable-on": 76, "irrevocable-sirt": 85, "clocked-sirt": 84}


def save(name, colour, alpha, quality):
    quality = LIGHT_LEATHER.get(name, quality)
    c = (colour[..., ::-1] * 255 + 0.5).astype(np.uint8)
    if alpha is None:
        picture = Image.fromarray(c, "RGB")
    else:
        picture = Image.fromarray(np.dstack([c, (alpha * 255 + 0.5).astype(np.uint8)]), "RGBA")
    OUT.mkdir(parents=True, exist_ok=True)
    picture.save(OUT / f"{name}.webp", quality=quality, method=6, alpha_quality=92)
    print(f"{name:28} {picture.width} x {picture.height}  {(OUT / f'{name}.webp').stat().st_size / 1024:6.1f} KB")


def standing(slug, path):
    p = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
    colour, alpha = grade(p), p[..., 3].astype(np.float32) / 65535
    h, w = alpha.shape
    # the shadow on the board runs out before the picture ends
    dark = colour.max(axis=2) < 0.02
    x = np.minimum(np.arange(w), w - 1 - np.arange(w)) / (0.07 * w)
    y = (h - 1 - np.arange(h)) / (0.035 * h)
    fade = np.clip(np.minimum(x[None, :], y[:, None]), 0, 1)
    fade = fade * fade * (3 - 2 * fade)
    alpha = np.where(dark, alpha * fade, alpha)
    for wide, quality in ((740, 85), (480, 86)):
        save(f"{slug}-{wide}", *small(colour, alpha, min(wide, w)), quality)


def front(slug, path):
    p = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
    save(f"{slug}-on", *small(grade(p), p[..., 3].astype(np.float32) / 65535, min(960, p.shape[1])), 78)


def spine(slug, path):
    p = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
    save(f"{slug}-sirt", *small(grade(p), p[..., 3].astype(np.float32) / 65535, p.shape[1]), 86)


# the cabinet, its plate, its crown and the drawer under a shelf: dark walnut and old brass
CABINET = (("raf", (0.95, 0.05, 1.12, 0.94), 94), ("plaka", (0.62, 0.1, 0.88), 90), ("tac", (1.0, 0.04, 0.8, 0.96), 93), ("cekmece", (1.0, 0.04, 0.8, 0.96), 93))


def joined(picture):
    """The crown was made a little wide: its ends are blended into each other, so that it can be repeated sideways."""
    wide = round(picture.shape[1] * 39.1 / 46)
    over = picture.shape[1] - wide
    out = picture[:, :wide].copy()
    k = np.linspace(0, 1, over, dtype=np.float32)[None, :, None]
    out[:, :over] = picture[:, wide:] * (1 - k) + out[:, :over] * k
    return out


def leather(folder):
    for part in ("on", "sirt"):
        sheet = cv2.imread(str(folder / f"{part}.pgm"), cv2.IMREAD_UNCHANGED)
        h = sheet.shape[0] // 2
        cv2.imwrite(str(folder / "levha" / f"deri-{part}.png"), np.dstack([np.full((h, sheet.shape[1]), 65535, np.uint16), sheet[h:], sheet[:h]]))


if __name__ == "__main__":
    if sys.argv[1] == "deri":
        leather(Path(sys.argv[2]))
        sys.exit()
    folder = Path(sys.argv[1])
    slugs = sys.argv[2].split(",") if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else list(json.loads((HERE / "kitaplar.json").read_text()))
    for slug in slugs:
        for view, pack in (("yan", standing), ("sirt", spine), ("on", front)):
            if (folder / f"{slug}-{view}.png").exists():
                pack(slug, folder / f"{slug}-{view}.png")
    if len(sys.argv) < 4:
        for name, look, quality in CABINET:
            if (folder / f"{name}.png").exists():
                p = grade(cv2.imread(str(folder / f"{name}.png"), cv2.IMREAD_UNCHANGED), *look)
                save(name, joined(p) if name == "tac" else p, None, quality)
