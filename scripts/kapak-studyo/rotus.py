"""Small corrections of the printed engravings before they become plates: python rotus.py <folder with the prints> <folder for the results>.

The prints come out of the press with a green horse or a scratched number plate now and then. Every correction is written
down here: an outline in pixels of the engraving, the ink it should have, and which inks may be replaced."""
import json, sys
from pathlib import Path

import cv2
import numpy as np

ANY = (0, 360)


def ink(picture, outline, colour, hues=ANY, least=0.16, light=1.0, soft=0.7):
    """Give the shapes inside an outline another ink; their own light and all black lines stay."""
    h, w = picture.shape[:2]
    area = np.zeros((h, w), np.uint8)
    cv2.fillPoly(area, [np.array(outline, np.int32)], 255, cv2.LINE_AA)
    area = cv2.GaussianBlur(area, (0, 0), soft).astype(np.float32) / 255
    hsv = cv2.cvtColor(picture.astype(np.float32) / 255, cv2.COLOR_BGR2HSV)
    a, b = hues
    inside = (hsv[..., 0] >= a) & (hsv[..., 0] <= b) if a <= b else (hsv[..., 0] >= a) | (hsv[..., 0] <= b)
    if hues != ANY:
        inside &= hsv[..., 1] > 0.18
    take = cv2.GaussianBlur((inside & (hsv[..., 2] > least)).astype(np.float32), (0, 0), 0.6) * area
    strong = hsv[..., 2][(area > 0.5) & inside]
    top = np.percentile(strong, 92) if strong.size else 1
    target = np.array([int(colour[i : i + 2], 16) for i in (4, 2, 0)], np.float32)
    new = target * np.clip(hsv[..., 2] / max(top, 0.05), 0, 1.15)[..., None] * light
    return np.clip(picture * (1 - take[..., None]) + new * take[..., None], 0, 255).astype(np.uint8)


def turn(picture, outline, hues, by, rich=1.0):
    """Turn one range of inks round the colour wheel, a little less at its ends."""
    hsv = cv2.cvtColor(picture.astype(np.float32) / 255, cv2.COLOR_BGR2HSV)
    a, b = hues
    area = np.zeros(picture.shape[:2], np.uint8)
    cv2.fillPoly(area, [np.array(outline or [[0, 0], [9999, 0], [9999, 9999], [0, 9999]], np.int32)], 255)
    k = np.clip(np.minimum(hsv[..., 0] - a, b - hsv[..., 0]) / 8, 0, 1) * (area / 255)
    hsv[..., 0] = (hsv[..., 0] + by * k) % 360
    hsv[..., 1] = np.clip(hsv[..., 1] * (1 + (rich - 1) * k), 0, 1)
    return np.clip(cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR) * 255, 0, 255).astype(np.uint8)


def black(picture, outline, soft=0.8):
    """Take the ink away."""
    area = np.zeros(picture.shape[:2], np.uint8)
    cv2.fillPoly(area, [np.array(outline, np.int32)], 255, cv2.LINE_AA)
    return (picture * (1 - cv2.GaussianBlur(area, (0, 0), soft).astype(np.float32)[..., None] / 255)).astype(np.uint8)


def copy(picture, outline, dx, dy, soft=0.8):
    """Cover something with what lies beside it."""
    area = np.zeros(picture.shape[:2], np.uint8)
    cv2.fillPoly(area, [np.array(outline, np.int32)], 255, cv2.LINE_AA)
    a = cv2.GaussianBlur(area, (0, 0), soft).astype(np.float32)[..., None] / 255
    return (picture * (1 - a) + np.roll(picture, (-dy, -dx), (0, 1)) * a).astype(np.uint8)


def flat(picture, outline, colour, soft=0.6):
    """Lay one even ink."""
    area = np.zeros(picture.shape[:2], np.uint8)
    cv2.fillPoly(area, [np.array(outline, np.int32)], 255, cv2.LINE_AA)
    a = cv2.GaussianBlur(area, (0, 0), soft).astype(np.float32)[..., None] / 255
    return (picture * (1 - a) + np.array([int(colour[i : i + 2], 16) for i in (4, 2, 0)], np.float32) * a).astype(np.uint8)


def rings(picture, outline, centre, stops):
    """Ink a print that came out in one colour: a colour for every distance from a point, the light of the print stays."""
    y, x = np.mgrid[: picture.shape[0], : picture.shape[1]].astype(np.float32)
    away = np.hypot(x - centre[0], y - centre[1])
    at = [stop[0] for stop in stops]
    inks = [[int(stop[1][i : i + 2], 16) for stop in stops] for i in (4, 2, 0)]
    colour = np.dstack([np.interp(away, at, channel) for channel in inks])
    light = picture.max(axis=2, keepdims=True).astype(np.float32) / 255
    area = np.zeros(picture.shape[:2], np.uint8)
    cv2.fillPoly(area, [np.array(outline or [[0, 0], [9999, 0], [9999, 9999], [0, 9999]], np.int32)], 255, cv2.LINE_AA)
    a = cv2.GaussianBlur(area, (0, 0), 0.6).astype(np.float32)[..., None] / 255
    return np.clip(picture * (1 - a) + np.clip(colour * light, 0, 255) * a, 0, 255).astype(np.uint8)


def lift(picture, outline, by):
    """Move the whole print up on its black ground, so that it stands in the middle of its place."""
    moved = np.zeros_like(picture)
    moved[:-by] = picture[by:]
    return moved


if __name__ == "__main__":
    source, target = Path(sys.argv[1]), Path(sys.argv[2])
    steps = json.loads((Path(__file__).resolve().parent / "rotus.json").read_text())
    only = sys.argv[3].split(",") if len(sys.argv) > 3 else steps
    for slug in only:
        picture = cv2.imread(str(source / steps[slug]["print"]))
        for name, outline, *rest in steps[slug].get("steps", []):
            picture = {"ink": ink, "turn": turn, "black": black, "flat": flat, "copy": copy, "rings": rings, "lift": lift}[name](picture, outline, *[tuple(r) if isinstance(r, list) and r and not isinstance(r[0], list) else r for r in rest])
        cv2.imwrite(str(target / f"{slug}.png"), picture)
        print(slug, len(steps[slug].get("steps", [])), "corrections")
