# Racon Manager — neighbourhood network map (originality review)

Engineering review for the implementation gate. Not legal advice. Not counsel sign-off.

| Risk | Rating | Control in this change |
|---|---|---|
| Real city or street map | Avoided | The map is a schematic: six nodes on a 3×2 (wide) or 2×3 (narrow) ring, from each street's existing `komsular` list. No coordinates, outlines, tiles or geography. The page says: "Şema; gerçek konum ya da ölçek değil." A test fails on map-provider names or coordinate fields. |
| Third-party map art or another game's map language | Avoided | Plain CSS boxes and SVG lines drawn in code. No image, icon set or font file. Control is shown by a text label and border style (solid / dashed / dotted), not a borrowed visual system. |
| Sports-management screen skeleton (legacy finding 4 in `TRADEMARK_CLEARANCE.md`) | Not changed by this PR | This change only replaces the map screen. The rest of the Racon shell still needs the separate overall-appearance review recorded in the clearance log. |
| Street names | Existing product data | The six street labels already ship in `canonStreets()`. This change adds no new place names. Whether real district names may stay in a fictional crime setting is still a counsel question, recorded here and not assumed. |

The four decisions (Koru, Yatırım, Çekil, İlişki kur), their costs, durations and effects are original rules written for this change (`public/games/racon/network.js`).


## Living neighbourhood and portraits (2026-12-23)

Racon Manager now shows its six streets as one small 3D model behind every screen and draws each person as a flat
vector portrait. Same rules as above; additional points:

| Risk | Rating | Control in this change |
|---|---|---|
| A real quarter, building or shop | Avoided | The block is invented: six fictional streets on one slope with a harbour. Houses, mosque, market, station and coffeehouse are generic forms placed by code (`mahalle-yapi.js`); shop signs carry invented or generic words, plus the player's own nickname on one sign. No map, satellite or street image was opened. |
| Another game's models, textures or look | Avoided | Every shape is built from code at start-up (`mahalle-yapi.js`, `mahalle-canli.js`), colours and window light come from one shader (`mahalle-malzeme.js`). No model file, texture file or asset pack is shipped or was used as a reference. |
| Likeness of a real person | Avoided | Portraits (`portre.js`) are assembled from parameters (cap, moustache, collar, colours) for the game's own fictional names. No photo or actor was used as a reference. |
| Typeface rights | Cleared | League Gothic and Courier Prime under SIL OFL 1.1, unmodified, license text shipped; the lira sign is drawn in-house (register rows A046, A047). |
| Library rights | Cleared | three.js and anime.js, both MIT, reproducible subsets with their notices (A045). |

The schematic map described above stays in the game as the plain view for devices without WebGL.
