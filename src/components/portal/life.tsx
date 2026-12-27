import type { CSSProperties, ReactNode } from "react";
import { BOOKS, engravingBox } from "./books";
import "./life.css";

/**
 * What comes to life in the picture on a cover when a hand is over it: lamps, smoke, steam, a pupil.
 * Everything is placed in pixels of the engraving (768 x 896); books.ts lays them on the photograph.
 */
const step = (delay: number, more?: CSSProperties) => ({ "--wait": `${delay}s`, ...more }) as CSSProperties;

function Glow({ id, x, y, r, tall = r, colour, delay = 0, name = "swell" }: { id: string; x: number; y: number; r: number; tall?: number; colour: string; delay?: number; name?: string }) {
  return (
    <>
      <radialGradient id={id}>
        <stop offset="0" stopColor={colour} stopOpacity="1" />
        <stop offset="0.28" stopColor={colour} stopOpacity="0.62" />
        <stop offset="0.62" stopColor={colour} stopOpacity="0.16" />
        <stop offset="1" stopColor={colour} stopOpacity="0" />
      </radialGradient>
      <ellipse className={`life-${name}`} style={step(delay)} cx={x} cy={y} rx={r} ry={tall} fill={`url(#${id})`} />
    </>
  );
}

const RAYS = Array.from({ length: 30 }, (_, i) => i * 12);
/** A sheet with four rows of days: the rows are cut out, so the picture shows through like the ink of a print. */
const PAGE = `M0 0H76V92Q38 84 0 92Z${[30, 43, 56, 69].map((y) => [8, 21, 34, 47, 60].map((x) => `M${x} ${y}h8v6h-8Z`).join("")).join("")}`;
const PAGES = [
  { x: 610, y: 60, turn: 24, delay: 0 },
  { x: 700, y: 210, turn: -18, delay: 0.45 },
  { x: 520, y: 20, turn: 40, delay: 0.95 },
];

/** Where the wheels throw up dust. */
const DUST = [[206, 716, 0], [424, 734, 0.35], [236, 722, 0.8], [410, 738, 1.15], [196, 712, 1.6], [432, 730, 1.95]];

const SCENES: Record<string, ReactNode> = {
  fetret: (
    <>
      <Glow id="l-fetret" x={392} y={164} r={190} colour="#ffe9b4" />
      <g className="life-gleam">
        <path d="M184 556L214 560L306 798L292 802Z" fill="#fff" style={step(0.15)} />
        <path d="M584 556L554 560L462 798L476 802Z" fill="#fff" style={step(0.4)} />
      </g>
    </>
  ),
  "cete-savaslari": (
    <>
      <linearGradient id="l-cete-road" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#8ff6e8" stopOpacity="0.5" />
        <stop offset="1" stopColor="#8ff6e8" stopOpacity="0.05" />
      </linearGradient>
      <path className="life-flash" d="M280 670L130 850H410L312 670ZM452 670L372 850H650L486 670Z" fill="url(#l-cete-road)" />
      <Glow id="l-cete-a" x={294} y={648} r={150} colour="#d8fffa" name="flash" />
      <Glow id="l-cete-b" x={468} y={648} r={150} colour="#d8fffa" name="flash" />
      <Glow id="l-cete-c" x={393} y={175} r={170} colour="#c9f4ff" delay={0.35} />
    </>
  ),
  hanedanian: (
    <>
      <g transform="translate(382 290)">
        <g className="life-rays">
          {RAYS.map((turn) => (
            <path key={turn} d="M0 -64L4 -250H-4Z" transform={`rotate(${turn})`} fill="#ffb257" />
          ))}
        </g>
      </g>
      <Glow id="l-hanedanian" x={382} y={290} r={230} colour="#ffe2a0" />
    </>
  ),
  racon: (
    <>
      <linearGradient id="l-racon-cone" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#ffdc7c" stopOpacity="0.5" />
        <stop offset="0.55" stopColor="#ffcf5e" stopOpacity="0.2" />
        <stop offset="1" stopColor="#ffcf5e" stopOpacity="0" />
      </linearGradient>
      <path className="life-flicker" d="M420 140H566L724 372L724 470H290V372Z" fill="url(#l-racon-cone)" />
      <Glow id="l-racon" x={490} y={134} r={120} colour="#ffe9a8" name="flicker" />
      <g className="life-steam" fill="none" stroke="#fff6e4" strokeWidth="7" strokeLinecap="round">
        <path d="M458 452C438 420 478 396 456 360S470 306 452 270" style={step(0)} />
        <path d="M474 452C494 416 456 392 480 352S462 292 484 250" style={step(0.7)} />
        <path d="M488 452C472 424 506 402 490 372S512 322 498 292" style={step(1.35)} />
      </g>
    </>
  ),
  "son-kasaba": (
    <>
      <Glow id="l-koy" x={440} y={262} r={270} colour="#ffd98c" />
      <g className="life-smoke" fill="#f4f7ff">
        {[0, 0.8, 1.6, 2.4].map((delay) => (
          <circle key={delay} cx={364} cy={404} r={17} style={step(delay)} />
        ))}
      </g>
    </>
  ),
  "social-engine": (
    <>
      <Glow id="l-se-0" x={386} y={591} r={210} colour="#fff2c8" />
      <Glow id="l-se-1" x={386} y={770} r={90} tall={90} colour="#ff9a5c" />
      <Glow id="l-se-2" x={155} y={398} r={62} colour="#ffe08a" delay={0.12} name="lamp" />
      <Glow id="l-se-3" x={577} y={420} r={58} colour="#ffe08a" delay={0.28} name="lamp" />
      <Glow id="l-se-4" x={268} y={444} r={40} colour="#ffe08a" delay={0.44} name="lamp" />
      <Glow id="l-se-5" x={516} y={446} r={36} colour="#ffe08a" delay={0.56} name="lamp" />
    </>
  ),
  "tc-sim": (
    <>
      <Glow id="l-tc" x={389} y={276} r={260} colour="#ffdf9a" />
      {PAGES.map(({ x, y, turn, delay }) => (
        <g key={x} className="life-page" style={step(delay)}>
          <g transform={`translate(${x} ${y}) rotate(${turn})`}>
            <path d={PAGE} fill="#fff" fillRule="evenodd" />
            <path d="M0 0H76V20H0Z" fill="#f0212b" />
          </g>
        </g>
      ))}
    </>
  ),
  "tc-sim-boardworld": (
    <>
      <g className="life-ring" fill="none" stroke="#fff3cf" strokeWidth="6">
        {[0, 0.55, 1.1].map((delay) => (
          <ellipse key={delay} cx={391} cy={476} rx={150} ry={84} style={step(delay)} />
        ))}
      </g>
      <Glow id="l-bw" x={391} y={440} r={150} colour="#ff8a7a" />
    </>
  ),
  apartman: (
    <g fill="#ffd27a">
      {(
        [
          [440, 430, 106, 58, 0.05],
          [248, 292, 94, 40, 0.2],
          [226, 580, 106, 50, 0.34],
          [434, 300, 96, 40, 0.52],
          [446, 585, 116, 70, 0.7],
          [234, 416, 108, 74, 0.9],
          [460, 795, 108, 55, 1.05],
          [204, 798, 110, 52, 1.25],
          [638, 612, 22, 76, 1.4],
        ] as const
      ).map(([x, y, w, h, delay]) => (
        <rect key={delay} className="life-window" style={step(delay)} x={x} y={y} width={w} height={h} rx={3} />
      ))}
    </g>
  ),
  // The door at the top of the stairs breathes, embers glow at the foot, and leaves of the calendar go down past the lantern.
  "son-100-gun": (
    <>
      <Glow id="l-son" x={504} y={225} r={150} tall={230} colour="#fff0c0" />
      <Glow id="l-son-kor" x={412} y={770} r={110} colour="#ff8a3a" delay={0.3} name="flicker" />
      <Glow id="l-son-fener" x={412} y={478} r={46} colour="#ffd98a" delay={0.15} name="lamp" />
      {[
        { x: 250, y: 120, turn: 18, delay: 0.1 },
        { x: 600, y: 380, turn: -22, delay: 0.6 },
        { x: 170, y: 330, turn: 34, delay: 1.1 },
      ].map(({ x, y, turn, delay }) => (
        <g key={x} className="life-page" style={step(delay)}>
          <g transform={`translate(${x} ${y}) rotate(${turn})`}>
            <path d={PAGE} fill="#f3e6c4" fillRule="evenodd" />
          </g>
        </g>
      ))}
    </>
  ),
  // The sun burns, the tail lamps come on, and the wheels leave dust on the road.
  irrevocable: (
    <>
      <clipPath id="l-irr-sky">
        <path d="M44 0H724V330L622 236L506 345L470 338L322 330L270 345L152 240L44 330Z" />
      </clipPath>
      <radialGradient id="l-irr-dust">
        <stop offset="0" stopColor="#ffcf92" stopOpacity="0.75" />
        <stop offset="0.5" stopColor="#ffb870" stopOpacity="0.3" />
        <stop offset="1" stopColor="#ffb870" stopOpacity="0" />
      </radialGradient>
      <g clipPath="url(#l-irr-sky)">
        <g transform="translate(386 252)">
          <g className="life-rays">
            {RAYS.map((turn) => (
              <path key={turn} d="M0 -118L5 -360H-5Z" transform={`rotate(${turn})`} fill="#ffa14a" />
            ))}
          </g>
        </g>
      </g>
      <Glow id="l-irr-sun" x={386} y={244} r={290} colour="#ffdf96" />
      <Glow id="l-irr-a" x={176} y={638} r={92} colour="#ff4a2a" delay={0.1} name="lamp" />
      <Glow id="l-irr-b" x={377} y={644} r={92} colour="#ff4a2a" delay={0.1} name="lamp" />
      {DUST.map(([x, y, delay]) => (
        <circle key={x} className="life-dust" cx={x} cy={y} r={26} fill="url(#l-irr-dust)" style={step(delay)} />
      ))}
    </>
  ),
  // The rim of the clock lights up, the light behind the man breathes, and a second hand starts to tick.
  clocked: (
    <>
      <g className="life-lamp" fill="none" stroke="#7dffd0" style={step(0)}>
        <ellipse cx={386} cy={409} rx={330} ry={337} strokeWidth="44" strokeOpacity="0.16" />
        <ellipse cx={386} cy={409} rx={334} ry={341} strokeWidth="20" strokeOpacity="0.34" />
      </g>
      <Glow id="l-clo-head" x={384} y={236} r={190} colour="#b8fff0" />
      <Glow id="l-clo-hub" x={384} y={418} r={70} colour="#ff7ac0" delay={0.3} name="lamp" />
      <g transform="translate(384 418)">
        <g className="life-tick">
          <path d="M-3.5 58L-1.6 -292H1.6L3.5 58Z" fill="#eafff6" />
          <path d="M-14 58L-3 -292H3L14 58Z" fill="#9dffdc" fillOpacity="0.3" />
        </g>
      </g>
    </>
  ),
  addicted: (
    <>
      <circle className="life-pupil" cx={388} cy={430} r={51} fill="#0d0720" stroke="#c9a4ff" strokeWidth="1.6" />
      <ellipse className="life-spark" cx={412} cy={402} rx={13} ry={9} fill="#fff" transform="rotate(-32 412 402)" />
    </>
  ),
};

/** Lies on the photograph by the camera that took it (portal.css). Nothing in it can be pressed or read out. */
export function Life({ slug }: { slug: string }) {
  const book = BOOKS[slug];
  if (!book || !SCENES[slug]) return null;
  return (
    <span className="life-room" data-kind={book.kind} aria-hidden="true">
      <svg className="life" viewBox="0 0 152 230">
        <g transform={engravingBox(book)}>{SCENES[slug]}</g>
      </svg>
    </span>
  );
}
