import type { CSSProperties } from "react";
import { seeded } from "./seeded";

/** Seconds for one ring to spread out and fade */
export const SPREAD = 11;
/** Seconds for a splash (`once`) to spread out and settle */
const SPLASH = 4;
/** Seconds for one slow breath of `still` rings */
const BREATH = 11;

/** Ripples and the lines between them are drawn through this, rather than glowing */
export const CHALK = "url(#dive-chalk)";

/** The darkest blue, for the faint shadow inside each ring's crest */
const TROUGH = "rgba(6, 27, 53, 0.1)";

/** Ripples sit quieter than the line: just a hint of rings on the water */
const RING_OPACITY = 0.5;

/**
 * The page's shared filter, rendered once. Chalk softens a line and roughs it
 * up so it reads as something drawn by hand, like chalk dragged across wet
 * paper: its edges wobble a touch, it's blurred slightly, and grain breaks it up.
 * Kept gentle: rings spread through this fixed texture, and much more wobble or
 * grain makes them glitter as they move.
 * Its numbers are in screen px (every line using it is drawn in px), so a small
 * ripple, a large one and the chain's line all come out with the same soft,
 * dotted texture.
 */
export function DiveFilters() {
  return (
    <svg width={0} height={0} className="absolute" aria-hidden focusable="false">
      <filter id="dive-chalk" x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={0.29} numOctaves={1} seed={5} result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale={2} xChannelSelector="R" yChannelSelector="G" result="wobble" />
        <feGaussianBlur in="wobble" stdDeviation={1.1} result="soft" />
        {/* the noise turned into cover that's full almost everywhere, with just a little grain left in it */}
        <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 6 -0.2" result="grain" />
        <feComposite in="soft" in2="grain" operator="in" />
      </filter>
    </svg>
  );
}

const r1 = (v: number) => Math.round(v * 100) / 100;

/** The chain's line and every ring share one stroke: this thickness, in px */
export const LINE_WIDTH = 1.5;
/**
 * …and these short, uneven dashes with wide gaps, in px: loose dots, as if dabbed on.
 * They add up to 40, the distance `dive-current` drifts the line by, so it loops seamlessly.
 */
export const LINE_DASH = [2.5, 7.5, 1.5, 8.5, 3, 7.5, 2, 7.5];
/** …at this strength */
export const LINE_OPACITY = 1;

/**
 * The stroke every ripple and the fish's line are drawn with: dashed, rounded,
 * in `currentColor`. Spread it onto the shape and put `filter={CHALK}` on it
 * (or a group around it), so the line and the rings read as one hand.
 */
export const LINE = {
  fill: "none",
  stroke: "currentColor",
  strokeOpacity: LINE_OPACITY,
  strokeWidth: LINE_WIDTH,
  strokeLinecap: "round",
  strokeDasharray: LINE_DASH.join(" "),
} as const;

/** A ripple's pool spans this share of its rings' full spread */
export const POOL_SHARE = 168 / 256;

/**
 * The patch of brighter water a ripple spreads from. No hard edge: the light
 * fades out into the water. Every ripple has one, the reply's included.
 */
export const POOL = "rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.16),rgba(255,255,255,0.07)_60%,rgba(255,255,255,0)_100%)]";

/**
 * A ring as water draws it: never quite a circle, its edge swelling and
 * slackening gently as it goes round. Drawn at radius 47 round the origin.
 */
function ringPath(seed: string, ring: number): string {
  const lobes = 2 + Math.floor(seeded(seed, ring * 4) * 3);
  const p1 = seeded(seed, ring * 4 + 1) * Math.PI * 2;
  const p2 = seeded(seed, ring * 4 + 2) * Math.PI * 2;
  const pts = Array.from({ length: 36 }, (_, j) => {
    const t = (j / 36) * Math.PI * 2;
    const r = 47 * (1 + 0.022 * Math.sin(lobes * t + p1) + 0.012 * Math.sin((lobes + 3) * t + p2));
    return [r * Math.cos(t), r * Math.sin(t)];
  });
  // a smooth closed curve through them (Catmull-Rom, as Béziers)
  const at = (k: number) => pts[(k + pts.length) % pts.length];
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let k = 0; k < pts.length; k++) {
    const [p0, p1_, p2_, p3] = [at(k - 1), at(k), at(k + 1), at(k + 2)];
    d += `C${r1(p1_[0] + (p2_[0] - p0[0]) / 6)} ${r1(p1_[1] + (p2_[1] - p0[1]) / 6)} ${r1(p2_[0] - (p3[0] - p1_[0]) / 6)} ${r1(p2_[1] - (p3[1] - p1_[1]) / 6)} ${r1(p2_[0])} ${r1(p2_[1])}`;
  }
  return `${d}Z`;
}

/** Real ripples bunch together toward the middle and open out as they spread */
function restingScale(i: number, rings: number): number {
  return Math.sqrt((i + 1) / rings);
}

/**
 * Rings spreading from a point, like a drop landing in still water: rings
 * leave the centre one after another, evenly and without a pause, each
 * slowing as it widens and fading away as the next follows. Each ring is a
 * pale crest with a faint shadow just inside it, dashed like the chain's
 * line, slightly irregular, fading
 * as it spreads. Drawn in `currentColor`; keep it faint. Held still (reduced
 * motion), the rings rest where they'd be mid-spread.
 *
 * `once` lets them spread a single time, as a splash. `still` holds them
 * round something (from `inner` out to the edge), barely breathing.
 */
export default function Ripples({
  size = 88,
  rings = 4,
  delay = 0,
  seed = "ripple",
  once = false,
  still = false,
  inner = 0.7,
  className = "",
  style,
}: {
  size?: number;
  rings?: number;
  /** Seconds to offset the spreading by, so neighbouring ripples don't pulse in step */
  delay?: number;
  /** Shapes each ring's irregular edge */
  seed?: string;
  once?: boolean;
  still?: boolean;
  /** For `still` rings: how far out the innermost sits, as a share of the whole */
  inner?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const motion = still ? "dive-ripple-still" : once ? "dive-ripple-once" : "dive-ripple";
  // px at full spread, in the rings' own units (they're drawn at radius 47 of 100). The
  // stroke widens with the ring, so it's set to match the line's partway out (where a
  // ring is most visible) rather than only once it has nearly faded
  const unit = 100 / size;
  const scaled = {
    strokeWidth: (LINE_WIDTH / 0.6) * unit,
    strokeDasharray: LINE_DASH.map((v) => +(v * unit).toFixed(3)).join(" "),
  };
  return (
    <svg
      // in px, so the chalk filter works at the same scale on every ripple
      viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}
      width={size}
      height={size}
      className={`pointer-events-none overflow-visible ${className}`}
      style={style}
      aria-hidden
    >
      {/* the rings' strokes scale with them, so each ring's dots stay put as it widens rather than sliding round it,
          and match the line's own px once it's fully spread */}
      <g filter={CHALK}>
        <g transform={`scale(${size / 100})`}>
          {Array.from({ length: rings }, (_, i) => {
            const d = ringPath(seed, i);
            // each ring a touch fainter than the one inside it
            const fade = RING_OPACITY * (1 - (i / Math.max(1, rings)) * 0.25);
            return (
              <g
                key={i}
                className={motion}
                style={
                  {
                    "--ring": still ? inner + ((1 - inner) * i) / Math.max(1, rings - 1) : restingScale(i, rings),
                    animationDuration: `${once ? SPLASH : still ? BREATH : SPREAD}s`,
                    // spaced evenly through the cycle, so there's always a ring on its way out
                    animationDelay: once ? `${i * 0.5}s` : `${delay - (i * (still ? BREATH : SPREAD)) / rings}s`,
                  } as CSSProperties
                }
              >
                <path d={d} {...LINE} {...scaled} strokeOpacity={fade} />
                <path d={d} {...LINE} {...scaled} transform="scale(0.955)" stroke={TROUGH} strokeOpacity={1} />
              </g>
            );
          })}
        </g>
      </g>
    </svg>
  );
}
