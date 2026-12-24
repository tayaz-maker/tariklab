import { useRouterState } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import { useLang } from "@/lib/i18n";
import { BOOKS, BOOK_RATIO, bookFront, bookPhoto, gateOnFront, type Book } from "./books";
import "./opening.css";

/** A book on its way from the shelf to the hand, and what is needed to go into its picture. */
type Opening = {
  id: number;
  slug: string;
  title: string;
  href: string;
  /** Where the photograph stands on the page right now. */
  from: { left: number; top: number; width: number; height: number } | null;
  /** The picture that is already on the page; the one from the front takes over when it is there. */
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

/** Asks for the photograph from the front early, so that it is there when the book is wanted. */
export function warmBook(slug: string) {
  if (BOOKS[slug] && !wantsCalm()) new Image().src = bookFront(slug);
}

/** How long the lights of the home page take to go out; only then does the page change. */
export const LIGHTS_OUT = 150;

/**
 * Takes the book of a game off the shelf; it stays over both pages until the game can be seen.
 * False: no stage for this one, the page may change at once.
 */
export function openBook(game: { slug: string; title: string; href: string }, photo?: HTMLImageElement | null) {
  if (!BOOKS[game.slug] || wantsCalm() || typeof document.body.animate !== "function") return false;
  const box = photo?.getBoundingClientRect();
  current = {
    id: ++count,
    ...game,
    from: box && box.width > 0 && box.bottom > 0 && box.top < innerHeight ? { left: box.left, top: box.top, width: box.width, height: box.height } : null,
    poster: photo?.currentSrc || bookPhoto(game.slug, 480),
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

/** Size and place of the book in the hand and of the gate in its picture, in pixels of the window. */
function measure(book: Book) {
  const height = Math.min(innerHeight * 0.94, (innerWidth * 1.02) / BOOK_RATIO);
  const width = height * BOOK_RATIO;
  const left = (innerWidth - width) / 2;
  const top = (innerHeight - height) / 2;
  const points = gateOnFront(book).map(([x, y]) => [left + x * width, top + y * height] as const);
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const gate = { left: Math.min(...xs), top: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
  return { left, top, width, height, points, gate };
}

type Place = ReturnType<typeof measure>;

/** The whole room but the gate: one sheet with a hole in it. */
function sheetWithHole({ points }: Place) {
  return `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0Z M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z")`;
}

/** The gate's outline inside its own box. */
function gateShape({ points, gate }: Place) {
  return `polygon(${points.map(([x, y]) => `${(((x - gate.left) / gate.width) * 100).toFixed(2)}% ${(((y - gate.top) / gate.height) * 100).toFixed(2)}%`).join(", ")})`;
}

/** The lamp over the reader's table. */
const LAMP = "radial-gradient(70vmax 60vmax at 50% 30%, #2a190d 0, #150c07 46%, #0b0705 78%)";
const EASE = "cubic-bezier(0.3, 0, 0.15, 1)";
/** The photographs share one camera; on the shelf the book is turned by this much about the edge of its board. */
const TURN = 26;
const EDGE = { shelf: 16.1, front: 8.1 };

async function play(stage: HTMLElement, opening: Opening, book: Book, place: Place, alive: () => boolean) {
  const part = <T extends HTMLElement>(name: string) => stage.querySelector<T>(`.stage-${name}`)!;
  const front = new Image();
  front.src = bookFront(opening.slug);
  const frontReady = front.decode().then(
    () => true,
    () => false,
  );
  part("dark").animate([{ opacity: 0 }, { opacity: 1 }], { duration: LIGHTS_OUT - 10, easing: "ease-out", fill: "both" });
  const hand = part("hand");
  const { from } = opening;
  const start = from
    ? { transform: `translate(${from.left + from.width / 2 - (place.left + place.width / 2)}px, ${from.top + from.height / 2 - (place.top + place.height / 2)}px) scale(${from.height / place.height})`, opacity: 1 }
    : { transform: "scale(0.9)", opacity: 0 };
  hand.animate([start, { transform: "none", opacity: 1 }], { duration: 680, easing: EASE, fill: "both" });
  const seen = await Promise.race([frontReady, pause(1800).then(() => false)]);
  if (!alive()) return;
  const turned = part("turned");
  const face = part<HTMLImageElement>("face");
  const edge = EDGE.shelf - EDGE.front;
  if (seen) {
    // The two photographs meet on the plane of the cover: first the one from the front takes over there, then the book
    // turns to the reader, and the spine, which only the other one has, goes out of sight.
    const timing = { duration: 600, delay: 110, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "both" } as const;
    face.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130, fill: "both" });
    turned.animate([{ transform: "none", opacity: 1 }, { opacity: 0, offset: 0.6 }, { transform: `translateX(${-edge}%)`, opacity: 0 }], timing);
    await face.animate([{ transform: `translateX(${edge}%) rotateY(${TURN}deg)` }, { transform: "none" }], timing).finished.catch(() => {});
  }
  if (!alive()) return;
  if (seen) stage.dataset.step = "wait";
  await Promise.all([pause(120), until(() => gameStands(opening.href), 7000, alive)]);
  if (!alive()) return;
  // two frames for the game to show what it has
  await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
  const room = part("room");
  if (!seen) {
    await room.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, easing: "ease-in", fill: "both" }).finished.catch(() => {});
    return;
  }
  stage.dataset.step = "open";
  const { gate } = place;
  let wait = 260;
  if (book.kind === "eye") {
    // the pupil widens until it is all there is
    part("pupil").animate([{ transform: "scale(0.52)" }, { transform: "scale(0.44)", offset: 0.2 }, { transform: "scale(1.04)" }], { duration: 760, easing: "cubic-bezier(0.5, 0, 0.25, 1)", fill: "both" });
    part("iris").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 700, easing: "ease-in", fill: "both" });
    wait = 620;
  } else part("light").animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: 760, easing: "ease-in-out", fill: "both" });
  part("spill").animate([{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: 1100, easing: "ease-out", fill: "both" });
  const closer = Math.max(innerWidth / gate.width, innerHeight / gate.height) * 1.5;
  room.style.transformOrigin = `${gate.left + gate.width / 2}px ${gate.top + gate.height / 2}px`;
  await room
    .animate(
      [
        { transform: "none", opacity: 1 },
        { opacity: 1, offset: 0.7 },
        { transform: `scale(${closer})`, opacity: 0 },
      ],
      { duration: 950, delay: wait, easing: "cubic-bezier(0.6, 0, 0.5, 1)", fill: "both" },
    )
    .finished.catch(() => {});
}

/** Mounted once, around all pages. Draws nothing until a book is taken off the shelf. */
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
  const book = BOOKS[opening.slug];
  place.current ??= measure(book);
  const { left, top, width, height, gate } = place.current;
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const arrived = useRef(false);

  useLayoutEffect(() => {
    const stage = ref.current;
    if (!stage || !place.current) return;
    let alive = true;
    void play(stage, opening, book, place.current, () => alive).then(() => {
      if (alive) close(opening.id);
    });
    return () => {
      alive = false;
    };
  }, [opening, book]);

  // Whoever turns round before the book is open is not kept.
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

  const photo = `url(${bookFront(opening.slug)})`;
  const cut = { backgroundImage: photo, backgroundSize: `${width}px ${height}px` };
  return (
    <div ref={ref} className="stage" data-kind={book.kind} style={{ "--light": book.light } as CSSProperties} onPointerDown={hurry}>
      <p className="stage-say" role="status">
        {t("portal.opening", `${opening.title} açılıyor`, { title: opening.title })}
      </p>
      <div className="stage-room">
        <div className="stage-dark" style={{ backgroundImage: LAMP }} />
        <div className="stage-hand" style={{ left, top, width, height, perspective: height * 3.2 }}>
          <img className="stage-turned" src={opening.poster} alt="" />
          <img className="stage-face" src={bookFront(opening.slug)} alt="" />
        </div>
        <div
          className="stage-wall"
          style={{ backgroundImage: `${photo}, ${LAMP}`, backgroundSize: `${width}px ${height}px, auto`, backgroundPosition: `${left}px ${top}px, 0 0`, clipPath: sheetWithHole(place.current) }}
        />
        <div className="stage-spill" style={{ left: gate.left + gate.width / 2, top: gate.top + gate.height / 2 }} />
        <div className="stage-gate" style={{ ...gate, clipPath: gateShape(place.current) }}>
          {book.kind === "eye" ? (
            <div className="stage-iris" style={{ ...cut, backgroundPosition: `${left - gate.left}px ${top - gate.top}px` }}>
              <div className="stage-pupil" />
            </div>
          ) : (
            <div className="stage-light" />
          )}
        </div>
      </div>
    </div>
  );
}
