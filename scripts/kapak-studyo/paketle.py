"""Photographs from the studio to pictures for the web. usage: python paketle.py <folder with the .png files>
Each door in two sizes (shelf 640, opening 1440), the hall wide and tall."""
import os
import sys

from PIL import Image, ImageChops, ImageFilter

BRAND = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/brand")
QUALITY = {640: 88, 1440: 90, "salon": 88}  # below this, dark walls show bands


def glow(im, amount):
    """Bright parts glow a little, as through a lens."""
    small = im.resize((im.width // 4, im.height // 4), Image.BOX).point(lambda v: max(0, v - 188) * 3)
    r = max(4, small.width // 46)
    near, far = (small.filter(ImageFilter.GaussianBlur(k)) for k in (r, r * 3))
    halo = ImageChops.add(near, far).resize(im.size, Image.BICUBIC).point(lambda v: int(v * amount * 2))
    return ImageChops.screen(im, halo)


def save(im, name, quality):
    path = os.path.join(BRAND, name + ".webp")
    im.save(path, quality=quality, method=6)
    print(name, im.size, os.path.getsize(path) // 1024, "KB")


if __name__ == "__main__":
    folder = sys.argv[1]
    for file in sorted(os.listdir(folder)):
        name, kind = os.path.splitext(file)
        if kind != ".png":
            continue
        im = Image.open(os.path.join(folder, file)).convert("RGB")
        if name.startswith("salon-"):
            save(glow(im, 0.34), name, QUALITY["salon"])
            continue
        im = glow(im, 0.28)
        for px in (640, 1440):
            save(im.resize((px, px), Image.LANCZOS), f"kapi/{name}-{px}", QUALITY[px])
