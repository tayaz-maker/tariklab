import sys, glob, os
from PIL import Image
d, out = sys.argv[1], sys.argv[2]
fs = sorted(f for f in glob.glob(d + '/**/*', recursive=True) if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')) and '__MACOSX' not in f)
cols = 4; S = Image.new('RGB', (cols * 480, ((len(fs) + cols - 1) // cols) * 330), (30, 30, 30))
from PIL import ImageDraw
D = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    im = Image.open(f); print(i, os.path.relpath(f, d), im.size, im.mode, os.path.getsize(f) // 1024, 'KB')
    im = im.convert('RGB'); im.thumbnail((470, 290)); S.paste(im, (i % cols * 480, i // cols * 330 + 22)); D.text((i % cols * 480 + 4, i // cols * 330 + 4), f'{i}: {os.path.basename(f)[:60]}', fill=(255, 255, 0))
S.save(out, quality=88)
