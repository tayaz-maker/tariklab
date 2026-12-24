import { useRouterState } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import { useLang } from "@/lib/i18n";
import { DOORS, LEAVES, doorPhoto, doorStyle, leafStyle, type Door } from "./doors";
import "./opening.css";

/** The door of a game on its way from the shelf to the whole screen, and what is needed to open it. */
type Opening = {
  id: number;
  slug: string;
  title: string;
  href: string;
  /** Where the photograph stands on the page right now. */
  from: { left: number; top: number; width: number; height: number } | null;
  /** The picture that is already on the page; the large one takes over when it is there. */
  poster: string;
};

let current: Opening | null = null;
let count = 0;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

function wantsCalm() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(connection?.saveData);
}

/** Asks for the large photograph early, so that it is there when the door is wanted. */
export function warmDoor(slug: string) {
  if (DOORS[slug] && !wantsCalm()) new Image().src = doorPhoto(slug, 1440);
}

/** How long the lights of the home page take to go out; only then does the page change. */
export const LIGHTS_OUT = 150;

/**
 * Puts the door of a game over the page; it stays over both pages until the game can be seen.
 * False: no stage for this one, the page may change at once.
 */
export function openDoor(game: { slug: string; title: string; href: string }, photo?: HTMLImageElement | null) {
  if (!DOORS[game.slug] || wantsCalm() || typeof document.body.animate !== "function") return false;
  const box = photo?.getBoundingClientRect();
  current = {
    id: ++count,
    ...game,
    from: box && box.width > 0 && box.bottom > 0 && box.top < innerHeight ? { left: box.left, top: box.top, width: box.width, height: box.height } : null,
    poster: photo?.currentSrc || doorPhoto(game.slug, 640),
  };
  tell();
  return true;
}

function close(id: number) {
  if (current?.id !== id) return;
  current = null;
  tell();
}

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** The page of the game has drawn something: its frame has loaded, or its own screen stands. */
function gameStands(href: string) {
  if (location.pathname !== href) return false;
  const frame = document.querySelector<HTMLIFrameElement>('iframe[src^="/games/"]');
  if (!frame) return href === "/cete-savaslari" && Boolean(document.querySelector(".cete-dunya"));
  try {
    const page = frame.contentDocument;
    return Boolean(page && page.readyState === "complete" && page.location.pathname.startsWith("/games/"));
  } catch {
    return true;
  }
}

async function until(test: () => boolean, patience: number, alive: () => boolean) {
  const start = performance.now();
  while (alive() && !test() && performance.now() - start < patience) await pause(50);
}

/** Size and place of the photograph and of the opening in it, in pixels of the window. */
function measure(door: Door) {
  const w = innerWidth;
  const h = innerHeight;
  const wide = door.kind === "eye" ? 0.4 : door.width;
  const side = Math.min(h * 1.12, (w * 0.86) / wide);
  const middle = door.top + door.height / 2;
  const spare = Math.max(0, side - h) / 2;
  const shift = Math.max(-spare, Math.min(spare, (0.5 - middle) * side));
  const left = (w - side) / 2;
  const top = (h - side) / 2 + (side > h ? shift : 0);
  return {
    side,
    left,
    top,
    gap: { left: left + door.left * side, top: top + door.top * side, width: door.width * side, height: door.height * side },
  };
}

type Place = ReturnType<typeof measure>;

/** Everything but the opening: the wall as one sheet with a hole in it. */
function sheetWithHole(door: Door, { gap }: Place) {
  const { left, top, width, height } = gap;
  const outline = door.outline ?? [[0, 0], [100, 0], [100, 100], [0, 100]];
  const hole = outline.map(([x, y]) => `${(left + (x / 100) * width).toFixed(1)} ${(top + (y / 100) * height).toFixed(1)}`);
  return `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0Z M${hole.join("L")}Z")`;
}

const EASE = "cubic-bezier(0.3, 0, 0.15, 1)";

/** Each kind of door in its own manner. Returns how long to wait before one steps in. */
function swing(kind: Door["kind"], leaves: HTMLElement[], pupil: HTMLElement | null) {
  const go = (node: HTMLElement | undefined | null, frames: Keyframe[], duration: number, easing = EASE, delay = 0) =>
    node?.animate(frames, { duration, easing, delay, fill: "both" });
  const [a, b] = leaves;
  if (kind === "swing" || kind === "single") {
    const turn = kind === "single" ? -80 : 80;
    go(a, [{ transform: "rotateY(0deg)" }, { transform: `rotateY(${turn}deg)` }], 1050, "cubic-bezier(0.45, 0, 0.2, 1)");
    go(b, [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-80deg)" }], 1050, "cubic-bezier(0.45, 0, 0.2, 1)", 40);
    for (const leaf of leaves) go(leaf.firstElementChild as HTMLElement, [{ opacity: 0 }, { opacity: 0.72 }], 900);
    return 420;
  }
  if (kind === "unfold") {
    go(a, [{ transform: "rotateY(0deg)", opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: "rotateY(-96deg)", opacity: 0 }], 1000, "cubic-bezier(0.5, 0, 0.2, 1)");
    go(b, [{ transform: "rotateY(0deg)", opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: "rotateY(96deg)", opacity: 0 }], 1000, "cubic-bezier(0.5, 0, 0.2, 1)");
    return 460;
  }
  if (kind === "slide") {
    go(a, [{ transform: "translateX(0)" }, { transform: "translateX(-101%)" }], 980, "cubic-bezier(0.6, 0, 0.2, 1)");
    go(b, [{ transform: "translateX(0)" }, { transform: "translateX(101%)" }], 980, "cubic-bezier(0.6, 0, 0.2, 1)");
    return 460;
  }
  if (kind === "shutter") {
    // it sticks for a moment before it runs
    go(a, [{ transform: "translateY(0)" }, { transform: "translateY(-7%)", offset: 0.22 }, { transform: "translateY(-8%)", offset: 0.34 }, { transform: "translateY(-101%)" }], 1150, "cubic-bezier(0.5, 0, 0.3, 1)");
    return 620;
  }
  if (kind === "draw") {
    go(a, [{ transform: "scaleX(1)" }, { transform: "scaleX(0.13)" }], 1050, "cubic-bezier(0.4, 0, 0.1, 1)");
    go(b, [{ transform: "scaleX(1)" }, { transform: "scaleX(0.13)" }], 1050, "cubic-bezier(0.4, 0, 0.1, 1)", 50);
    return 440;
  }
  // the eye: the pupil widens until it is all there is
  go(pupil, [{ transform: "scale(0.315)" }, { transform: "scale(0.27)", offset: 0.18 }, { transform: "scale(1.03)" }], 720, "cubic-bezier(0.5, 0, 0.25, 1)");
  go(pupil?.parentElement, [{ opacity: 1 }, { opacity: 0 }], 300, "ease-in", 680);
  return 620;
}

async function play(stage: HTMLElement, opening: Opening, door: Door, place: Place, alive: () => boolean) {
  const part = <T extends HTMLElement>(name: string) => stage.querySelector<T>(`.stage-${name}`)!;
  const picture = part<HTMLImageElement>("photo");
  const large = new Image();
  large.src = doorPhoto(opening.slug, 1440);
  const largeReady = large.decode().then(
    () => large.src,
    () => opening.poster,
  );
  const travelled: Array<Promise<unknown>> = [pause(520)];
  part("dark").animate([{ opacity: 0 }, { opacity: 1 }], { duration: LIGHTS_OUT - 10, easing: "ease-out", fill: "both" });
  if (opening.from) {
    const { left, top, width, height } = opening.from;
    const size = height / place.side;
    const x = left + width / 2 - (place.left + place.side / 2);
    const y = top + height / 2 - (place.top + place.side / 2);
    const crop = Math.max(0, (1 - width / height) / 2) * 100;
    travelled.push(
      picture.animate(
        [
          { transform: `translate(${x}px, ${y}px) scale(${size})`, clipPath: `inset(0 ${crop}% 0 ${crop}% round ${4 / size}px)` },
          { transform: "none", clipPath: "inset(0 0% 0 0% round 0px)" },
        ],
        { duration: 620, easing: EASE, fill: "both" },
      ).finished,
    );
  } else travelled.push(picture.animate([{ opacity: 0, transform: "scale(0.94)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: EASE, fill: "both" }).finished);
  await Promise.all([...travelled, Promise.race([largeReady, pause(1800)]), until(() => gameStands(opening.href), 7000, alive)]).catch(() => {});
  if (!alive()) return;
  // two frames for the game to show what it has
  await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
  const photo = await Promise.race([largeReady, pause(0).then(() => opening.poster)]);
  for (const node of stage.querySelectorAll<HTMLElement>("[data-photo]")) node.style.backgroundImage = `url(${photo})`;
  stage.dataset.step = "open";
  const wait = swing(door.kind, [...stage.querySelectorAll<HTMLElement>(".stage-leaf")], stage.querySelector<HTMLElement>(".stage-pupil"));
  part("light").animate([{ opacity: 1 }, { opacity: 0.9, offset: 0.3 }, { opacity: 0 }], { duration: 820, delay: 100, easing: "ease-in-out", fill: "both" });
  part("spill").animate([{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1200, easing: "ease-out", fill: "both" });
  const { gap } = place;
  const closer = Math.max(innerWidth / gap.width, innerHeight / gap.height) * 1.04;
  const room = part("room");
  room.style.transformOrigin = `${gap.left + gap.width / 2}px ${gap.top + gap.height / 2}px`;
  await room
    .animate(
      [
        { transform: "none", opacity: 1 },
        { opacity: 1, offset: 0.62 },
        { transform: `scale(${closer})`, opacity: 0 },
      ],
      { duration: 900, delay: wait, easing: "cubic-bezier(0.55, 0, 0.35, 1)", fill: "both" },
    )
    .finished.catch(() => {});
}

/** Mounted once, around all pages. Draws nothing until a door is opened. */
export function OpeningStage() {
  const opening = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
  return opening ? <Stage key={opening.id} opening={opening} /> : null;
}

function Stage({ opening }: { opening: Opening }) {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const place = useRef<Place | null>(null);
  const door = DOORS[opening.slug];
  place.current ??= measure(door);
  const { side, left, top, gap } = place.current;
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const arrived = useRef(false);

  useLayoutEffect(() => {
    const stage = ref.current;
    if (!stage || !place.current) return;
    let alive = true;
    void play(stage, opening, door, place.current, () => alive).then(() => {
      if (alive) close(opening.id);
    });
    return () => {
      alive = false;
    };
  }, [opening, door]);

  // Whoever turns round before the door is open is not kept.
  useEffect(() => {
    if (pathname === opening.href) arrived.current = true;
    else if (arrived.current) close(opening.id);
  }, [pathname, opening]);

  const hurry = () => {
    if (ref.current?.dataset.step === "open") close(opening.id);
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(opening.id);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [opening]);

  const box = { left, top, width: side, height: side } satisfies CSSProperties;
  const photo = opening.poster;
  return (
    <div ref={ref} className="stage" data-kind={door.kind} style={doorStyle(door) as CSSProperties} onPointerDown={hurry}>
      <p className="stage-say" role="status">
        {t("portal.opening", `${opening.title} açılıyor`, { title: opening.title })}
      </p>
      <div className="stage-room">
        <div className="stage-dark" />
        <img className="stage-photo" src={photo} alt="" style={box} />
        <div
          className="stage-wall"
          data-photo=""
          style={{ backgroundImage: `url(${photo})`, backgroundSize: `${side}px ${side}px`, backgroundPosition: `${left}px ${top}px`, clipPath: sheetWithHole(door, place.current) }}
        />
        <div className="stage-spill" style={{ left: gap.left + gap.width / 2, top: gap.top + gap.height / 2 }} />
        <div className="stage-gap" style={{ left: gap.left, top: gap.top, width: gap.width, height: gap.height, perspective: gap.height * 1.7 }}>
          <div className="stage-light" />
          {LEAVES[door.kind].map(([x, width]) => (
            <div key={x} className="stage-leaf" data-photo="" style={leafStyle(door, photo, x, width)}>
              <span />
            </div>
          ))}
          {door.kind === "eye" ? (
            <div className="stage-iris" data-photo="" style={leafStyle(door, photo, 0, 1)}>
              <div className="stage-pupil" />
            </div>
          ) : null}
        </div>
        <div className="stage-edges" style={box} />
      </div>
    </div>
  );
}
