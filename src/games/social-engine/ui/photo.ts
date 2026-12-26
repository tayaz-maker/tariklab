// Photograph mode paints a different hour, season and frame without changing the life underneath.
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, dayOf, minuteOf, todOf } from "../core/time.ts";
import { showSeason } from "../core/season.ts";
import type { View } from "../render/renderer.ts";
import { W, H } from "../world/district.ts";
import { sendPhoto } from "./pages.ts";

type Photo = { tod: number; weather: "clear" | "cloudy" | "rain"; season: number; x: number; y: number; zoom: number; save: "" | "foto" | "gif"; people: boolean };
type CameraHooks = {
  canvas: HTMLCanvasElement;
  view: View;
  grid: () => { k: number };
  tile: () => [number, number];
  send: () => void;
  exit: () => void;
};

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const PHOTO_SEASONS: [number, number][] = [[0, 0], [4, 22], [7, 15], [10, 28], [1, 15]];

export function mountPhoto({ canvas, view, grid, tile, send, exit }: CameraHooks) {
  let photo: Photo | null = null;
  const keys = new Set<string>();

  function open(world: World): void {
    photo = { tod: todOf(minuteOf(world)), weather: world.weather.kind === "rain" ? "cloudy" : world.weather.kind, season: 0, x: world.player.x, y: world.player.y, zoom: 1, save: "", people: true };
    document.body.classList.add("in-photo");
    $("photo").hidden = false;
    sync();
  }

  function close(): void {
    if (!photo) return;
    photo = null;
    keys.clear();
    showSeason(0, 0);
    exit();
    document.body.classList.remove("in-photo");
    $("photo").hidden = true;
  }

  function sync(): void {
    if (!photo) return;
    $<HTMLInputElement>("photo-tod").value = String(photo.tod);
    $("photo-clock").textContent = `${String(Math.floor(photo.tod / 60)).padStart(2, "0")}:${String(photo.tod % 60).padStart(2, "0")}`;
    for (const b of $("photo-weather").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.w === photo.weather));
    for (const b of $("photo-season").querySelectorAll("button")) b.setAttribute("aria-pressed", String(Number(b.dataset.s) === photo.season));
    $("photo-people").setAttribute("aria-pressed", String(photo.people));
    const [mo, d] = PHOTO_SEASONS[photo.season];
    showSeason(mo, d);
  }

  function frame(w: World, dt: number, base: number): World {
    if (!photo) return w;
    const step = (dt / 1000) * 9 / photo.zoom;
    if (keys.has("KeyW")) photo.y -= step;
    if (keys.has("KeyS")) photo.y += step;
    if (keys.has("KeyA")) photo.x -= step;
    if (keys.has("KeyD")) photo.x += step;
    photo.x = Math.max(-4, Math.min(W + 4, photo.x));
    photo.y = Math.max(-2, Math.min(H + 2, photo.y));
    view.x = photo.x;
    view.y = photo.y;
    view.zoom = base * photo.zoom;
    const m0 = minuteOf(w);
    return Object.assign(Object.create(w) as World, {
      tick: (dayOf(m0) * DAY + photo.tod - START_MIN) * TPM,
      weather: { kind: photo.weather, from: 0, to: photo.weather === "rain" ? Number.MAX_SAFE_INTEGER : 0 },
      ...(photo.people ? {} : { npcs: [], cats: [], dogs: [] }),
    });
  }

  function zoom(k: number): void {
    if (photo) photo.zoom = Math.max(0.45, Math.min(2.6, photo.zoom * k));
  }
  function drag(dx: number, dy: number): void {
    if (!photo) return;
    const [tw, th] = tile();
    photo.x -= dx / tw;
    photo.y -= dy / th;
  }

  /** Hand the player the picture on screen: a file on a desk, the sheet it is sent from on a telephone, and the same sheet
   *  for a moving one. Runs straight after a draw, while the frame is still there; `shown` is the world as it was drawn. */
  function save(shown: World, now: number): void {
    if (!photo?.save) return;
    const kind = photo.save;
    photo.save = "";
    const k = grid().k,
      take = { world: shown, x: view.x, y: view.y, w: Math.ceil(canvas.width / k), h: Math.ceil(canvas.height / k), people: photo.people, t: now };
    canvas.toBlob((blob) => {
      if (!blob) return;
      if (kind === "gif" || matchMedia("(pointer: coarse)").matches) {
        sendPhoto(blob, take, kind);
        send();
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `daramcik-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, "image/png");
  }

  $("photo-tod").addEventListener("input", (e) => {
    if (!photo) return;
    photo.tod = Number((e.target as HTMLInputElement).value);
    sync();
  });
  $("photo-weather").addEventListener("click", (e) => {
    const w0 = (e.target as HTMLElement).dataset?.w;
    if (!photo || !w0) return;
    photo.weather = w0 as "clear" | "cloudy" | "rain";
    sync();
  });
  $("photo-season").addEventListener("click", (e) => {
    const s0 = (e.target as HTMLElement).dataset?.s;
    if (!photo || s0 === undefined) return;
    photo.season = Number(s0);
    sync();
  });
  $("photo-save").addEventListener("click", () => {
    if (photo) photo.save = "foto";
  });
  $("photo-gif").addEventListener("click", () => {
    if (photo) photo.save = "gif";
  });
  $("photo-people").addEventListener("click", () => {
    if (!photo) return;
    photo.people = !photo.people;
    sync();
  });
  $("photo-exit").addEventListener("click", close);
  document.addEventListener("keyup", (e) => keys.delete(e.code));

  return { get current(): Readonly<Photo> | null { return photo; }, keys, open, close, frame, save, drag, zoom };
}
