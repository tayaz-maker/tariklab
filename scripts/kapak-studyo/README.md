# Cover studio

Every game on the home page is a leather-bound book. Its picture is drawn from a written description, printed in the colours of
the game, pressed into the leather as coloured foil, and photographed. The look: deep leathers that keep the hue of the
game, old gold and old silver as foil, inks a little faded, dark walnut. Change a word, a colour or a number here, go through the
steps again, and the shelf has a new book.

| Step | File | What it makes |
| --- | --- | --- |
| 1 | `gravur.py`, `gravur.json` | The engravings: an open image model (FLUX.2 klein 4B, Apache 2.0) follows the written descriptions; seeds included |
| 2 | `rotus.py`, `rotus.json` | Small corrections, each one written down (a green horse, a second blade) |
| 3 | `boya.py` | Two plates from a print: where the foil goes, and in which colour |
| 4 | `levha.mjs`, `kitaplar.json`, `yer.mjs` | Front and spine with title, frame and engraving; leather and foil colours of every game |
| 5 | `grain.c` | The skin of the leather, once for all books |
| 6 | `kitap.py` | The binding in Blender's Cycles, photographed taken out of the shelf (`yan`), as a spine among the others (`sirt`) and from the front (`on`) |
| 7 | `raf.py` | The walnut cabinet with its lamp, its crown (the bar of the page), a drawer front and the brass plate |
| 8 | `paketle.py` | Web pictures in `public/brand/kitap/` |

The prints of step 1 are kept in the branch `assets/kapak-gravurleri` (that of Son 100 Gün in `scripts/son100-gravur/kapak.png`), so
steps 2 to 8 need no image model.

## From print to shelf

Blender and the image model come as Python packages (3.13; no window, no graphics card). Two cores need about four minutes for a book.

```bash
python3.13 -m venv .blend && .blend/bin/pip install bpy==5.3.1 opencv-python-headless pillow
cd scripts/kapak-studyo && mkdir -p /tmp/k/{baski,gravur,levha,foto}
python rotus.py /tmp/k/ham /tmp/k/baski                             # /tmp/k/ham holds the prints
for s in racon fetret; do python boya.py /tmp/k/baski/$s.png $s /tmp/k/gravur; done
node levha.mjs racon,fetret /tmp/k/gravur /tmp/k/levha
cc -O3 -march=native -ffast-math grain.c -lm -o /tmp/k/grain         # then: grain 2432 3680 160 3 on.pgm, grain 832 3680 160 8 sirt.pgm
python paketle.py deri /tmp/k                                        # the two sheets become levha/deri-on.png and deri-sirt.png
python kitap.py racon /tmp/k/foto/racon-yan.png 1412 40 yan /tmp/k/levha
python kitap.py racon /tmp/k/foto/racon-on.png 1412 40 on /tmp/k/levha
python kitap.py racon /tmp/k/foto/racon-sirt.png 1100 40 sirt /tmp/k/levha
python raf.py raf /tmp/k/foto/raf.png 28 48 && python raf.py plaka /tmp/k/foto/plaka.png 30 48
python raf.py tac /tmp/k/foto/tac.png 28 32 && python raf.py cekmece /tmp/k/foto/cekmece.png 28 32
python paketle.py /tmp/k/foto
node ../ip/render-original-art.mjs                                   # the pictures of shared links follow the books
```

## A new game, a new book

1. Describe its picture in `gravur.json`: one scene, one light, black ground, no letters. Print it, then print it again in the
   game's own colours (`style: colour`, `from`).
2. Give it leather, foil and title in `kitaplar.json`, and make its plates and photographs.
3. Give it an entry in `src/components/portal/books.ts` (where the light of the picture is, one enters there) and a scene in
   `src/components/portal/life.tsx` (what comes to life under a hand). Both count in pixels of the engraving, 768 x 896.

`scripts/portal-kitaplar.test.mjs` checks that every live game has its photographs, that they are light enough, and that
page and studio agree about camera, engraving and gate.

The home page loads the two visible covers first. Taking out another book loads its shelf, so the previous cover can slide
back during the transition. On Sources the catalogue keeps space for every cover and requests them near the viewport.
Check touch selection and all three languages with `node scripts/portal-covers-browser.mjs http://127.0.0.1:8789` against a local build.
