"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { PanelContext, Surface } from "@/components/about/Surface";

export type Exhibit = {
  id: "kiosk" | "projection" | "archive";
  title: string;
  /** one string per paragraph */
  body: string[];
  href: string;
  cta: string;
};

/** Shared by every section heading on the page: medium-weight Geist, tightly tracked. */
export const HEADING =
  "font-display text-[clamp(1.9rem,3.1vw,2.9rem)] font-medium leading-[1.08] tracking-[-0.03em] text-white";

const BODY = "font-body text-justify text-base leading-[1.6] text-white/70 [hyphens:none]";

// ── Pieces ───────────────────────────────────────────────────────────────────

function Heading({ ex }: { ex: Exhibit }) {
  return (
    <Surface>
      <h2 id={`${ex.id}-title`} className={`${HEADING} max-w-[17ch]`}>
        {ex.title}
      </h2>
    </Surface>
  );
}

function Body({ ex, className = "" }: { ex: Exhibit; className?: string }) {
  return (
    <Surface delay={0.15} className={`max-w-md ${className}`}>
      {ex.body.map((para, i) => (
        <p key={i} className={`${BODY} ${i > 0 ? "mt-4" : ""}`}>
          {para}
        </p>
      ))}
      <Link
        href={ex.href}
        className="group relative isolate mt-7 inline-flex items-center overflow-hidden rounded-full border border-[#8fd3ff]/30 px-6 py-2.5 font-body text-sm text-white/85 transition-colors duration-700 hover:border-[#8fd3ff]/70 hover:text-white"
      >
        <span
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full bg-[#8fd3ff]/[0.08] opacity-0 transition-opacity duration-[900ms] ease-out group-hover:opacity-100"
        />
        {ex.cta}
      </Link>
    </Surface>
  );
}

/** Every picture on the page shares this corner. */
const ROUND = "rounded-[2px]";

/**
 * Holds something with a fixed shape (`ratio`, width / height) at the largest
 * size that fits its parent, never cropping it. `place` positions it in the
 * spare room left over.
 */
function Fit({
  ratio,
  place,
  max,
  children,
}: {
  ratio: number;
  place: string;
  /** widest it may get, e.g. a small photo's own pixel width so it is never blown up */
  max?: string;
  children: ReactNode;
}) {
  const width = max ? `min(100cqw, ${ratio * 100}cqh, ${max})` : `min(100cqw, ${ratio * 100}cqh)`;
  return (
    <div className="relative h-full w-full" style={{ containerType: "size" }}>
      <div className={`absolute ${place}`} style={{ width, aspectRatio: ratio }}>
        {children}
      </div>
    </div>
  );
}

/** A photo at its own proportions. */
function Photo({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  return (
    <div className={`exhibit-frame relative h-full w-full overflow-hidden ${ROUND}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      <div aria-hidden className="exhibit-sheen pointer-events-none absolute inset-0" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: "inset 0 0 80px 8px rgba(5,7,12,0.4)" }}
      />
    </div>
  );
}

/** Desktop screenshot and phone side by side, the same height and not overlapping. */
const DESKTOP = 2200 / 1306;
const PHONE = 800 / 1616;
const GAP = 0.06; // as a share of the row's height
const PAIR_RATIO = DESKTOP + GAP + PHONE;

function DevicePair() {
  return (
    <div className="flex h-full w-full items-end justify-between">
      <div className={`relative h-full overflow-hidden ${ROUND}`} style={{ aspectRatio: DESKTOP }}>
        <Image
          src="/about/archive-desktop.jpg"
          alt="The Dive Deep archive on desktop, fish-shaped thoughts drifting under the wordmark"
          fill
          sizes="(min-width: 1024px) 40vw, 75vw"
          className="object-cover"
        />
      </div>
      <div className={`relative h-full overflow-hidden ${ROUND}`} style={{ aspectRatio: PHONE }}>
        <Image
          src="/about/archive-phone.jpg"
          alt="A thought opened in the archive on a phone, with space to add your own ripple"
          fill
          sizes="(min-width: 1024px) 12vw, 25vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}

// ── The three stations ───────────────────────────────────────────────────────
// Each layout leaves one column empty on wide screens for the particle stream
// to run down (`flowX` below, read by FlowPath). Pictures keep their own
// proportions; on phones they sit under the text.

function Grid({ ex, children }: { ex: Exhibit; children: ReactNode }) {
  return (
    <article
      aria-labelledby={`${ex.id}-title`}
      className="flex h-full flex-col gap-6 lg:grid lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] lg:gap-x-8"
    >
      {children}
    </article>
  );
}

/**
 * Heading top left with the text at the column's foot. On the right, the
 * banners visitors walk beneath hang above the kiosk they lead to.
 */
function Kiosk({ ex }: { ex: Exhibit }) {
  return (
    <Grid ex={ex}>
      <div className="flex flex-col gap-6 lg:col-span-5 lg:justify-between">
        <Heading ex={ex} />
        <Body ex={ex} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 lg:col-span-6 lg:col-start-7">
        {/* a cut-out, so it hangs straight in the water with no frame */}
        <Surface delay={0.25} className="hidden min-h-0 flex-[4] lg:block">
          <Fit ratio={1259 / 708} place="right-0 top-0">
            <Image
              src="/about/banners.png"
              alt="Translucent banners hanging at the entrance, each with fragments of a local or global social movement"
              fill
              sizes="(min-width: 1024px) 45vw, 0px"
              className="object-contain"
            />
          </Fit>
        </Surface>
        <Surface delay={0.35} className="min-h-[22svh] flex-1 lg:min-h-0 lg:flex-[5]">
          <Fit ratio={1451 / 1084} place="right-0 top-0 lg:top-auto lg:bottom-0">
            <Photo
              src="/about/kiosk.jpg"
              alt="The Dive Deep kiosk on its stand, a printed sticker curling from its printer"
              sizes="(min-width: 1024px) 45vw, 100vw"
            />
          </Fit>
        </Surface>
      </div>
    </Grid>
  );
}

/**
 * The room spans the full width between the page margins, above a row of
 * text: heading on the left, description on the right. On wide screens a
 * little ceiling and floor is trimmed so it fits; on phones it is shown whole.
 */
function Projection({ ex }: { ex: Exhibit }) {
  return (
    <article aria-labelledby={`${ex.id}-title`} className="flex h-full flex-col gap-6 lg:gap-10">
      <Surface
        delay={0.1}
        className="aspect-[1532/1027] shrink-0 lg:aspect-auto lg:min-h-0 lg:flex-1"
      >
        <div className={`exhibit-frame relative h-full w-full overflow-hidden ${ROUND}`}>
          <Image
            src="/about/projection.jpg"
            alt="Visitors in the projection room as ripples uncover thoughts across the walls"
            fill
            sizes="100vw"
            className="object-cover object-[50%_62%]"
          />
          <div aria-hidden className="exhibit-sheen pointer-events-none absolute inset-0" />
        </div>
      </Surface>
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-8">
        <div className="lg:col-span-5">
          <Heading ex={ex} />
        </div>
        <Body ex={ex} className="lg:col-span-5 lg:col-start-8" />
      </div>
    </article>
  );
}

/**
 * Heading and text at the top left, with the glowing light visitors tap on
 * the way out beneath them; the archive's two screens sit low on the right.
 */
function Archive({ ex }: { ex: Exhibit }) {
  return (
    <Grid ex={ex}>
      <div className="flex min-h-0 flex-col gap-6 lg:col-span-5 lg:gap-10">
        <div className="flex flex-col gap-6 lg:gap-8">
          <Heading ex={ex} />
          <Body ex={ex} />
        </div>
        <Surface delay={0.25} className="hidden min-h-0 flex-1 lg:block">
          <Fit ratio={480 / 270} place="left-0 bottom-0" max="480px">
            <Photo
              src="/about/exit-light.jpg"
              alt="The glowing light at the exit, beside the wall of stickers, where visitors tap their phones to take the archive home"
              sizes="480px"
            />
          </Fit>
        </Surface>
      </div>
      <Surface delay={0.3} className="min-h-[24svh] flex-1 lg:col-span-6 lg:col-start-7 lg:min-h-0">
        <Fit ratio={PAIR_RATIO} place="left-0 top-0 lg:top-auto lg:bottom-0">
          <DevicePair />
        </Fit>
      </Surface>
    </Grid>
  );
}

const LAYOUTS = { kiosk: Kiosk, projection: Projection, archive: Archive } as const;
/** Where the stream runs in each layout, as a share of the content width: the empty sixth column. */
const FLOW_X = { kiosk: 0.458, projection: 0.458, archive: 0.458 } as const;

/**
 * The features hold still while the page scrolls past them: the section is one
 * screen tall per station, its contents stick to the screen, and each screen of
 * scroll crossfades to the next station. Invisible step markers carry the snap
 * points, anchors (#kiosk…) and the particle stream's route.
 */
export default function Features({ exhibits }: { exhibits: Exhibit[] }) {
  const still = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const n = exhibits.length;

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const i = Math.round(-el.getBoundingClientRect().top / window.innerHeight);
      setActive(Math.max(0, Math.min(n - 1, i)));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [n]);

  return (
    <section
      ref={ref}
      data-flow="experience"
      aria-label="The experience"
      className="relative"
      style={{ height: `${n * 100}svh` }}
    >
      <div aria-hidden className="about-gutter pointer-events-none absolute inset-0">
        {exhibits.map((ex) => (
          <div key={ex.id} id={ex.id} data-snap data-flow="plate" data-flow-x={FLOW_X[ex.id]} className="h-[100svh]" />
        ))}
      </div>

      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {exhibits.map((ex, i) => {
          const on = i === active;
          const Layout = LAYOUTS[ex.id];
          return (
            <div
              key={ex.id}
              inert={!on}
              className="about-gutter absolute inset-0 pb-[calc(env(safe-area-inset-bottom)+2.5rem)] pt-[calc(env(safe-area-inset-top)+5.5rem)] lg:pb-14 lg:pt-[calc(env(safe-area-inset-top)+6rem)]"
              style={{
                opacity: on ? 1 : 0,
                transition: still ? "opacity 300ms ease" : "opacity 900ms cubic-bezier(0.33, 1, 0.68, 1)",
                pointerEvents: on ? "auto" : "none",
              }}
            >
              <PanelContext.Provider value={on}>
                <Layout ex={ex} />
              </PanelContext.Provider>
            </div>
          );
        })}
      </div>
    </section>
  );
}
