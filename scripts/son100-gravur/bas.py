"""The scenes and portraits of Son 100 Gün: written descriptions, drawn by an open image model on an ordinary processor.

    python bas.py <folder with the model> <folder for the prints> [print,print]
    python bas.py paket <folder with the prints>          -> public/games/son-100-gun/resim/*.webp

The model and the way it runs are those of the covers (scripts/kapak-studyo/gravur.py). tarifler.json holds every description
with its seed. No picture from anywhere goes in. One scene takes about two minutes on two cores.
"""
import json, sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
BOOK = json.loads((HERE / "tarifler.json").read_text())


def correct(picture, name):
    """Small corrections by hand: letters nobody can read, a banknote that looks like a real one."""
    for shape, colour in BOOK.get("corrections", {}).get(name, []):
        k = 4
        mask = Image.new("L", (picture.width * k, picture.height * k))
        ImageDraw.Draw(mask).polygon([(x * k, y * k) for x, y in shape], fill=255)
        picture.paste(Image.new("RGB", picture.size, f"#{colour}"), mask=mask.resize(picture.size, Image.LANCZOS))
    return picture


def trim(picture, size):
    """Some prints come with a margin of paper; the game wants the picture alone."""
    grey, (w, h) = picture.convert("L"), picture.size

    def paper(box):
        low, high = grey.crop(box).getextrema()
        return low > 205

    x0, y0, x1, y1 = 0, 0, w, h
    while x0 < w // 10 and paper((x0, h // 3, x0 + 1, 2 * h // 3)): x0 += 1
    while w - x1 < w // 10 and paper((x1 - 1, h // 3, x1, 2 * h // 3)): x1 -= 1
    while y0 < h // 10 and paper((w // 3, y0, 2 * w // 3, y0 + 1)): y0 += 1
    while h - y1 < h // 10 and paper((w // 3, y1 - 1, 2 * w // 3, y1)): y1 -= 1
    if (x0, y0, x1, y1) == (0, 0, w, h): return picture
    x0, y0, x1, y1 = x0 + 3 * (x0 > 0), y0 + 3 * (y0 > 0), x1 - 3 * (x1 < w), y1 - 3 * (y1 < h)
    k = max(size[0] / (x1 - x0), size[1] / (y1 - y0))
    wide, tall = round((x1 - x0) * k), round((y1 - y0) * k)
    big = picture.crop((x0, y0, x1, y1)).resize((wide, tall), Image.LANCZOS)
    left, top = (wide - size[0]) // 2, (tall - size[1]) // 2
    return big.crop((left, top, left + size[0], top + size[1]))


if sys.argv[1] == "paket":
    out = HERE.parents[1] / "public/games/son-100-gun/resim"
    out.mkdir(parents=True, exist_ok=True)
    for name, p in BOOK["prints"].items():
        trim(correct(Image.open(Path(sys.argv[2]) / f"{name}.png").convert("RGB"), name), BOOK["size"][p["style"]]).save(out / f"{name}.webp", quality=84, method=6)
    sys.exit()

import torch

sys.path.insert(0, str(HERE.parent / "kapak-studyo"))
from gravur import press, words

model, folder = Path(sys.argv[1]), Path(sys.argv[2])
folder.mkdir(parents=True, exist_ok=True)
names = [n for n in (sys.argv[3].split(",") if len(sys.argv) > 3 else BOOK["prints"]) if not (folder / f"{n}.png").exists()]
texts = words(model, [BOOK["prints"][n]["text"].join(BOOK["styles"][BOOK["prints"][n]["style"]]) for n in names])
pipe = press(model)
for name, text in zip(names, texts):
    p = BOOK["prints"][name]
    wide, tall = BOOK["size"][p["style"]]
    with torch.inference_mode():
        picture = pipe(prompt_embeds=text, width=wide, height=tall, num_inference_steps=BOOK["steps"], guidance_scale=1.0,
                       generator=torch.Generator().manual_seed(p["seed"]), output_type="pil").images[0]
    picture.save(folder / f"{name}.png")
    print(name, flush=True)
