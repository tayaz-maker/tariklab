#!/usr/bin/env python3
"""Rebuilds the fonts of HANEDANIAN (Alegreya, Alegreya Sans; SIL OFL 1.1) from their sources.

Run from the repository root (needs fonttools and brotli):
    python3 -I scripts/hanedanian-fonts.py [--source DIR] [--out DIR]

What it does:
  1. Takes the TTF files from --source, or downloads them from google/fonts, and checks every SHA-256.
  2. Stops if a licence file declares a Reserved Font Name (a changed copy could not keep the name then).
  3. Keeps the letters the game writes (Latin, Turkish, Polish, a few signs) and drops hinting.
  4. Makes the even-height numerals the default, so numbers stand level in the interface and on the map.
"""
import argparse
import hashlib
import io
import re
import urllib.parse
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

BASE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
SOURCES = {
    "alegreya/Alegreya[wght].ttf": "ba5564634b93a8f8ba57b48cd4f1ae7417d2b4656fbac779028679b00de3cf12",
    "alegreya/Alegreya-Italic[wght].ttf": "fa915eec76227935dc5fb678953c94b71287c360928013cfdb441dfe52f5a391",
    "alegreyasans/AlegreyaSans-Regular.ttf": "8fab634196007afca839f1e5a6fb300976daff55d8528b590ef032f01b14ea10",
    "alegreyasans/AlegreyaSans-Medium.ttf": "4b89fe7804fd1485ec2757795a53ffdb66e1206dd56f844c2d72b3c944815b43",
    "alegreyasans/AlegreyaSans-Bold.ttf": "a3055a1893759bdbd7504bb22abc583769e7974c49353176eac0b03792c9fb8e",
    "alegreyasans/AlegreyaSans-ExtraBold.ttf": "3861f08a77d5c1b3b311055913443b07337a4b7abaff21a8cdb51fc0ae980b9e",
}
OUTPUTS = {
    "alegreya.woff2": "alegreya/Alegreya[wght].ttf",
    "alegreya-italic.woff2": "alegreya/Alegreya-Italic[wght].ttf",
    "alegreya-sans-regular.woff2": "alegreyasans/AlegreyaSans-Regular.ttf",
    "alegreya-sans-medium.woff2": "alegreyasans/AlegreyaSans-Medium.ttf",
    "alegreya-sans-bold.woff2": "alegreyasans/AlegreyaSans-Bold.ttf",
    "alegreya-sans-extrabold.woff2": "alegreyasans/AlegreyaSans-ExtraBold.ttf",
}
LETTERS = (
    list(range(0x20, 0x7F)) + list(range(0xA0, 0x100))
    + [ord(c) for c in "ĞğİıŞşĄąĆćĘęŁłŃńŚśŹźŻżŒœŠšŽž–—‘’‚“”„†•…‹›€−×→←"]
)


def read(name, folder):
    if folder:
        return (Path(folder) / name.split("/")[-1]).read_bytes()
    with urllib.request.urlopen(BASE + urllib.parse.quote(name)) as answer:
        return answer.read()


def build(data):
    font = TTFont(io.BytesIO(data))
    options = subset.Options()
    options.layout_features = ["liga", "locl", "lnum", "onum", "pnum", "tnum", "kern", "mark", "mkmk", "ccmp"]
    options.name_IDs = ["*"]
    options.hinting = False
    options.notdef_outline = True
    cutter = subset.Subsetter(options)
    cutter.populate(unicodes=LETTERS)
    cutter.subset(font)
    lining = {}
    table = font["GSUB"].table
    for record in table.FeatureList.FeatureRecord:
        if record.FeatureTag != "lnum":
            continue
        for index in record.Feature.LookupListIndex:
            for sub in table.LookupList.Lookup[index].SubTable:
                lining.update(getattr(getattr(sub, "ExtSubTable", sub), "mapping", {}))
    for cmap in font["cmap"].tables:
        for code in range(0x30, 0x3A):
            if cmap.cmap.get(code) in lining:
                cmap.cmap[code] = lining[cmap.cmap[code]]
    font["head"].modified = font["head"].created
    font.recalcTimestamp = False
    font.flavor = "woff2"
    out = io.BytesIO()
    font.save(out)
    return out.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source")
    parser.add_argument("--out", default="public/games/hanedanian")
    args = parser.parse_args()
    files = {}
    for name, digest in SOURCES.items():
        files[name] = read(name, args.source)
        if hashlib.sha256(files[name]).hexdigest() != digest:
            raise SystemExit(f"source changed: {name}")
    if not args.source:
        for family in ("alegreya", "alegreyasans"):
            if re.search(rb"with Reserved Font Name", read(f"{family}/OFL.txt", None).split(b"-----")[0]):
                raise SystemExit(f"{family} declares a Reserved Font Name")
    total = 0
    for target, name in OUTPUTS.items():
        data = build(files[name])
        (Path(args.out) / target).write_bytes(data)
        total += len(data)
        print(f"{target:32} {len(data):6}  {hashlib.sha256(data).hexdigest()}")
    print("total", total)


if __name__ == "__main__":
    main()
