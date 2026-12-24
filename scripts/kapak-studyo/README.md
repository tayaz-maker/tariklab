# Cover studio

The ten doors and the hall of the home page are models in code, photographed with Blender's Cycles. No picture service, no
outside pictures: change a number here, photograph again, and the site has a new door.

| File | What is in it |
| --- | --- |
| `studyo.py` | Materials, simple bodies, lamps, sky, camera |
| `kapilar.py`, `kapilar2.py` | The ten doors, one function per game |
| `salon.py` | The hall, with the ten photographed doors on its walls |
| `paketle.py` | Photographs to web pictures: `public/brand/kapi/<game>-640.webp`, `-1440.webp`, `public/brand/salon-*.webp` |

## Photographing

Blender comes as a Python package; Python 3.13, no window, no graphics card needed.

```bash
python3.13 -m venv .blend && .blend/bin/pip install bpy==5.3.1 pillow
cd scripts/kapak-studyo
python kapilar.py hepsi 1440 60 /tmp/kapak        # ten doors, about five minutes each on two cores
python kapilar.py racon 320 24 /tmp/deneme        # one door as a quick look
python salon.py genis 2240 1260 72 /tmp/kapak /tmp/kapak/salon-genis.png
python salon.py dik 1080 1920 72 /tmp/kapak /tmp/kapak/salon-dik.png
python paketle.py /tmp/kapak
node ../ip/render-original-art.mjs                    # the pictures of shared links follow the doors
```

## A new game, a new door

1. Write a function in `kapilar2.py` that builds the door and returns the width and height of its opening in metres, and
   `register` it under the slug of the game. The wall is 4.4 m wide in the picture, the threshold stands 0.6 m above its lower edge.
2. Give it a line in `src/components/portal/doors.ts`: how it opens, how large the opening is, the colour of its light.
3. Put it on a wall of the hall in `salon.py` and in `src/components/portal/hall.ts`, and photograph the hall again.

`scripts/portal-kapilar.test.mjs` checks that every live game has its door in both sizes and that the opening lies where it should.
