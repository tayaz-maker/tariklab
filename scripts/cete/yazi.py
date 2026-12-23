"""
Cuts the typefaces of Çete Savaşları down to the letters the game uses (Turkish, Polish, English).

    pip install fonttools brotli
    npm i @fontsource-variable/mona-sans @fontsource/kolker-brush      # in an empty folder
    python3 scripts/cete/yazi.py <that folder>/node_modules src/components/game/yazi

Mona Sans (SIL OFL 1.1, reserved name "Mona") and Kolker Brush (SIL OFL 1.1). The cut versions carry
names of their own, as the licence asks; the licence texts lie beside them.
"""
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

KAYNAK, HEDEF = sys.argv[1:3]
MONA = KAYNAK + "/@fontsource-variable/mona-sans/files/mona-sans-%s-wdth-normal.woff2"
KOLKER = KAYNAK + "/@fontsource/kolker-brush/files/kolker-brush-%s-400-normal.woff2"
TEMEL = (
    list(range(0x20, 0x7F))
    + [0xA0, 0xA3, 0xA7, 0xA9, 0xAB, 0xB0, 0xB1, 0xB7, 0xBB, 0xD7]
    + [c for c in range(0xC0, 0x100) if c not in (0xD7, 0xF7)]
    + [0x131, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x201E, 0x2022, 0x2026, 0x2212]
)
EK = [0x104, 0x105, 0x106, 0x107, 0x118, 0x119, 0x11E, 0x11F, 0x130, 0x141, 0x142, 0x143, 0x144]
EK += [0x15A, 0x15B, 0x15E, 0x15F, 0x179, 0x17A, 0x17B, 0x17C, 0x20BA]
LIRA = [0x20BA]
RAKAM = [ord(c) for c in "0123456789.,:%+-–−/×K M\u00a0"]


def kes(kaynak, eksen, harfler, dosya, ad):
    f = TTFont(kaynak)
    if "fvar" in f and harfler not in (RAKAM, LIRA):
        f = instancer.instantiateVariableFont(f, eksen)
    o = subset.Options()
    o.flavor = "woff2"
    o.layout_features = ["kern", "mark", "mkmk", "ccmp", "locl", "tnum", "calt"]
    o.hinting = False
    o.notdef_outline = True
    o.name_IDs = ["*"]
    s = subset.Subsetter(o)
    s.populate(unicodes=harfler)
    s.subset(f)
    if "fvar" in f and harfler in (RAKAM, LIRA):  # so few signs that the axes have to be cut after them
        f = instancer.instantiateVariableFont(f, eksen)
    n = f["name"]
    for r in list(n.names):
        if r.nameID in (1, 3, 4, 6, 16, 21, 25):
            n.setName(ad.replace(" ", "") if r.nameID in (3, 6, 25) else ad, r.nameID, r.platformID, r.platEncID, r.langID)
        elif r.nameID not in (0, 2, 5, 13, 14):
            n.removeNames(nameID=r.nameID)
    f.flavor = "woff2"
    f.save(os.path.join(HEDEF, dosya))
    print(f"{os.path.getsize(os.path.join(HEDEF, dosya)):6d}  {dosya}")


for parca, harf, son in (("latin", TEMEL, ""), ("latin-ext", EK, "-ek")):
    kes(MONA % parca, {"wdth": 86, "wght": (430, 700)}, harf, f"metin{son}.woff2", "Kara Metin")
    kes(MONA % parca, {"wdth": 117, "wght": 760}, harf, f"genis{son}.woff2", "Kara Genis")
    kes(MONA % parca, {"wdth": 119, "wght": (310, 520)}, RAKAM if not son else LIRA, f"rakam{son}.woff2", "Kara Rakam")
    kes(KOLKER % parca, {}, harf, f"imza{son}.woff2", "Kara Imza")
