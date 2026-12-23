"""PNG sittings and sets in ./son -> the WebP files the game serves."""
import os
from PIL import Image

KAYNAK = os.environ.get('KLASOR', 'son')
HEDEF = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/games/apartman/gorsel')
for k in ('yuz/b', 'yuz/k'): os.makedirs(os.path.join(HEDEF, k), exist_ok=True)
for i in range(16):
    for m in range(4):
        im = Image.open(f'{KAYNAK}/r{i}-{m}.png').convert('RGBA')
        im.resize((720, 804), Image.LANCZOS).save(f'{HEDEF}/yuz/b/r{i}-{m}.webp', quality=80, method=6)
        im.resize((256, 286), Image.LANCZOS).save(f'{HEDEF}/yuz/k/r{i}-{m}.webp', quality=84, method=6)
for ad, q in (('lobi', 80), ('sahanlik', 82), ('koltuk', 84)):
    Image.open(f'{KAYNAK}/{ad}.png').save(f'{HEDEF}/{ad}.webp', quality=q, method=6)
os.makedirs(os.path.join(HEDEF, 'oda'), exist_ok=True)
for i in range(16):
    if os.path.exists(f'{KAYNAK}/oda-r{i}.png'): Image.open(f'{KAYNAK}/oda-r{i}.png').save(f'{HEDEF}/oda/r{i}.webp', quality=80, method=6)
