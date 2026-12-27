// The signs of everything one can leave a street by: one shape for all the cities, a colour and a word for each kind. The street (render/durak.ts), both
// maps (ui/citymap.ts), the arrows at the edge of the picture and the page of the quarters (ui/street/semtler.ts) all take them from here.
import type { Kapi } from "../areas/semt.ts";

export type Isaret = Kapi["tur"] | "tramvay" | "scooter";
/** The word on the sign, its colour, and how it is said of a journey ("otobüsle"). */
export const ISARET: Record<Isaret, { yazi: string; renk: string; ile: string }> = {
  durak: { yazi: "OTOBÜS", renk: "#159a5b", ile: "otobüsle" },
  metro: { yazi: "METRO", renk: "#d2263f", ile: "metroyla" },
  metrobus: { yazi: "METROBÜS", renk: "#e0761a", ile: "metrobüsle" },
  iskele: { yazi: "VAPUR", renk: "#1b74d8", ile: "vapurla" },
  otogar: { yazi: "OTOGAR", renk: "#7a46d6", ile: "şehirlerarası otobüsle" },
  havalimani: { yazi: "UÇAK", renk: "#0f93b8", ile: "uçakla" },
  tramvay: { yazi: "TRAMVAY", renk: "#e23a8e", ile: "tramvayla" },
  scooter: { yazi: "SCOOTER", renk: "#4d7f1f", ile: "scooterla" },
  yaya: { yazi: "YÜRÜ", renk: "#6b5a45", ile: "yürüyerek" },
};
/** White on the colour, thirteen by eleven. */
export const SEKIL: Record<Isaret, string[]> = {
  durak: ["..#########..", ".###########.", ".#.........#.", ".#.........#.", ".#.........#.", ".###########.", ".##.#####.##.", ".###########.", ".###########.", "..##.....##..", "..##.....##.."],
  metro: ["##.........##", "###.......###", "####.....####", "#####...#####", "##.###.###.##", "##..#####..##", "##...###...##", "##....#....##", "##.........##", "##.........##", "##.........##"],
  metrobus: ["#...#..####..", "##.##..#...#.", "#.#.#..#...#.", "#...#..####..", "#...#..#...#.", "#...#..#...#.", "#...#..####..", ".............", "#############", "#############", "..##.....##.."],
  iskele: [".....##......", ".....##......", "...#######...", "...#.#.#.#...", "...#######...", "#############", "#############", ".###########.", "..#########..", ".............", "##..##..##..#"],
  otogar: [".############", "#############", "#..#..#..#..#", "#..#..#..#..#", "#############", "#############", "#############", "#############", "##..#####..##", "...##...##...", ".............",],
  havalimani: ["......#......", ".....###.....", ".....###.....", ".....###.....", "...#######...", ".###########.", "#############", ".....###.....", ".....###.....", "....#####....", "...##.#.##..."],
  tramvay: ["....#...#....", ".....###.....", "..#########..", "..#.......#..", "..#.......#..", "..#########..", "..##.###.##..", "..#########..", "...#######...", "...#.....#...", ".###########."],
  scooter: ["........###..", "..........#..", "..........#..", ".........##..", ".........#...", "........##...", "#########....", "#########....", ".##....##....", "####..####...", ".##....##...."],
  yaya: [".....##......", ".....##......", "....###......", "...#####.....", "..#.###.#....", ".#..###..#...", "....###......", "....#.##.....", "...##..##....", "..##....##...", ".##......##.."],
};
