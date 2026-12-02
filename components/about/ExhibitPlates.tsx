"use client";

import Image from "next/image";
import Link from "next/link";
import { Surface } from "@/components/about/Surface";

export type Exhibit = {
  id: "kiosk" | "projection" | "archive";
  /** what the visitor does here */
  verb: string;
  body: string;
  href: string;
  cta: string;
  /**
   * Photo or video still for this station. Leave undefined to show the animated
   * placeholder; drop a file in /public/about/ and set e.g. "/about/kiosk.jpg".
   */
  image?: string;
  imageAlt?: string;
  /** frame proportions, width / height */
  aspect: "4 / 5" | "16 / 10";
};

// ── Placeholder motifs ───────────────────────────────────────────────────────
// Each one hints at what the station does, so the page still reads as finished
// before photography arrives. All animation lives in globals.css (.exhibit-*).

const LINE = "rgba(143,211,255,0.42)";
const FAINT = "rgba(143,211,255,0.16)";

function KioskMotif() {
  // a kiosk on its stand; a thermal receipt steps out of the slot, then is torn away
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="kiosk-pool" cx="50%" cy="88%" r="45%">
          <stop offset="0%" stopColor="rgba(143,211,255,0.16)" />
          <stop offset="100%" stopColor="rgba(143,211,255,0)" />
        </radialGradient>
        <linearGradient id="kiosk-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(96,179,204,0.32)" />
          <stop offset="100%" stopColor="rgba(96,179,204,0.06)" />
        </linearGradient>
        <clipPath id="kiosk-below-slot">
          <rect x="0" y="246" width="400" height="254" />
        </clipPath>
      </defs>
      <ellipse cx="200" cy="448" rx="170" ry="40" fill="url(#kiosk-pool)" />
      {/* stand */}
      <path d="M182 300 L176 440 M218 300 L224 440 M150 440 H250" stroke={FAINT} strokeWidth="1.2" fill="none" />
      {/* body */}
      <rect x="112" y="62" width="176" height="238" rx="16" stroke={LINE} strokeWidth="1.2" fill="rgba(5,7,12,0.6)" />
      {/* screen with a prompt being typed */}
      <rect x="132" y="84" width="136" height="104" rx="6" fill="url(#kiosk-screen)" stroke={FAINT} />
      <rect x="146" y="104" width="78" height="4" rx="2" fill="rgba(228,230,232,0.55)" />
      <rect x="146" y="116" width="96" height="4" rx="2" fill="rgba(228,230,232,0.3)" />
      <rect x="146" y="150" height="3" rx="1.5" fill="rgba(228,230,232,0.6)" className="exhibit-type" />
      <rect x="146" y="146" width="1.5" height="11" fill="#8fd3ff" className="exhibit-caret" />
      {/* printer mouth */}
      <rect x="150" y="238" width="100" height="8" rx="4" fill="rgba(0,0,0,0.6)" stroke={FAINT} />
      {/* the receipt */}
      <g clipPath="url(#kiosk-below-slot)">
        <g className="exhibit-receipt">
          <path
            d="M162 96 H238 V236 l-6 6 -6 -6 -6 6 -6 -6 -6 6 -6 -6 -6 6 -6 -6 -6 6 -6 -6 -6 6 -6 -6 -6 6 Z"
            fill="#ece6d8"
            opacity="0.92"
          />
          <rect x="182" y="110" width="36" height="3" rx="1.5" fill="#1b2433" opacity="0.7" />
          <circle cx="200" cy="134" r="10" fill="none" stroke="#1b2433" strokeOpacity="0.55" strokeDasharray="1.5 2.5" />
          {[156, 166, 176, 186, 196, 206].map((y, i) => (
            <rect key={y} x="172" y={y} width={[56, 48, 54, 38, 50, 30][i]} height="2.5" rx="1" fill="#1b2433" opacity="0.45" />
          ))}
          <rect x="186" y="220" width="28" height="2" rx="1" fill="#1b2433" opacity="0.35" />
        </g>
      </g>
    </svg>
  );
}

function ProjectionMotif() {
  // tracked silhouette standing in luminous water; ripples spread from it and
  // briefly uncover the thoughts hidden underneath
  const rings = [0, 1, 2, 3];
  return (
    <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="proj-water" cx="50%" cy="55%" r="70%">
          <stop offset="0%" stopColor="rgba(96,179,204,0.34)" />
          <stop offset="55%" stopColor="rgba(40,110,140,0.12)" />
          <stop offset="100%" stopColor="rgba(5,7,12,0)" />
        </radialGradient>
        <filter id="proj-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <rect width="640" height="400" fill="url(#proj-water)" />

      {/* thoughts beneath the surface */}
      <g fill="rgba(240,248,255,0.75)">
        <g className="exhibit-reveal" style={{ animationDelay: "0.6s" }}>
          <rect x="128" y="112" width="96" height="4" rx="2" />
          <rect x="136" y="122" width="72" height="4" rx="2" opacity="0.6" />
        </g>
        <g className="exhibit-reveal" style={{ animationDelay: "2.4s" }}>
          <rect x="430" y="96" width="88" height="4" rx="2" />
          <rect x="442" y="106" width="60" height="4" rx="2" opacity="0.6" />
        </g>
        <g className="exhibit-reveal" style={{ animationDelay: "4.2s" }}>
          <rect x="400" y="292" width="104" height="4" rx="2" />
          <rect x="414" y="302" width="76" height="4" rx="2" opacity="0.6" />
        </g>
      </g>

      {/* ripples */}
      <g transform="translate(320 250)">
        {rings.map((i) => (
          <circle
            key={i}
            r="60"
            fill="none"
            stroke="rgba(200,236,255,0.7)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            className="exhibit-ring"
            style={{ animationDelay: `${i * 1.5}s` }}
          />
        ))}
      </g>

      {/* the visitor, seen from above-ish, as the webcam sees them */}
      <g className="exhibit-sway">
        <path
          d="M320 180 c-15 0 -24 12 -24 26 c0 12 6 20 12 24 c-24 6 -40 22 -44 44 l-2 30 h116 l-2 -30 c-4 -22 -20 -38 -44 -44 c6 -4 12 -12 12 -24 c0 -14 -9 -26 -24 -26 Z"
          fill="rgba(3,6,12,0.75)"
          filter="url(#proj-soft)"
        />
        {/* tracking box */}
        <g stroke="rgba(143,211,255,0.55)" strokeWidth="1" fill="none" className="exhibit-track">
          <path d="M256 168 v-10 h12 M384 168 v-10 h-12 M256 312 v10 h12 M384 312 v10 h-12" />
        </g>
      </g>
    </svg>
  );
}

function ArchiveMotif() {
  // the archive in a pocket: thoughts drifting up through a phone, long after the visit
  const cards = [0, 1, 2, 3, 4, 5];
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="arch-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(210,227,230,0.30)" />
          <stop offset="35%" stopColor="rgba(96,179,204,0.14)" />
          <stop offset="100%" stopColor="rgba(5,7,12,0.2)" />
        </linearGradient>
        <radialGradient id="arch-pool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(143,211,255,0.14)" />
          <stop offset="100%" stopColor="rgba(143,211,255,0)" />
        </radialGradient>
        <clipPath id="arch-screen">
          <rect x="130" y="58" width="140" height="300" rx="20" />
        </clipPath>
      </defs>

      {/* scattered thoughts outside the phone, like a constellation */}
      {[
        [62, 120], [84, 188], [48, 260], [96, 330], [70, 410],
        [332, 96], [356, 170], [318, 244], [348, 318], [326, 398],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2 : 1.3} fill="#cfeaff" className="exhibit-twinkle" style={{ animationDelay: `${i * 0.7}s` }} />
      ))}

      <rect x="120" y="44" width="160" height="328" rx="28" stroke={LINE} strokeWidth="1.2" fill="rgba(5,7,12,0.6)" />
      <g clipPath="url(#arch-screen)">
        <rect x="130" y="58" width="140" height="300" fill="url(#arch-sea)" />
        <g className="exhibit-scroll">
          {[...cards, ...cards].map((c, i) => (
            <g key={i} transform={`translate(146 ${80 + i * 64})`}>
              <rect width="108" height="46" rx="10" fill="rgba(240,248,255,0.07)" stroke="rgba(143,211,255,0.22)" />
              <rect x="12" y="14" width={[70, 58, 80, 52, 66, 74][c]} height="3" rx="1.5" fill="rgba(240,248,255,0.55)" />
              <rect x="12" y="24" width={[48, 64, 40, 60, 36, 50][c]} height="3" rx="1.5" fill="rgba(240,248,255,0.3)" />
            </g>
          ))}
        </g>
      </g>
      <rect x="182" y="52" width="36" height="4" rx="2" fill="rgba(143,211,255,0.25)" />
      <ellipse cx="200" cy="440" rx="150" ry="34" fill="url(#arch-pool)" />
    </svg>
  );
}

const MOTIFS = { kiosk: KioskMotif, projection: ProjectionMotif, archive: ArchiveMotif } as const;

// ── Media frame ──────────────────────────────────────────────────────────────

function PlateMedia({ ex }: { ex: Exhibit }) {
  const Motif = MOTIFS[ex.id];
  return (
    <figure className="group/media">
      <Link href={ex.href} tabIndex={-1} aria-hidden className="block">
        <div
          className="exhibit-frame relative overflow-hidden rounded-[2px] ring-1 ring-white/[0.07] transition-[box-shadow] duration-1000 group-hover/media:ring-[#8fd3ff]/25"
          style={{ aspectRatio: ex.aspect }}
        >
          {ex.image ? (
            <Image
              src={ex.image}
              alt={ex.imageAlt ?? ""}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover transition-transform duration-[2400ms] ease-out group-hover/media:scale-[1.03]"
            />
          ) : (
            <div className="absolute inset-0 transition-transform duration-[2400ms] ease-out group-hover/media:scale-[1.03]">
              <Motif />
            </div>
          )}
          {/* a little water light across every image, so photos sit in the room */}
          <div aria-hidden className="exhibit-sheen pointer-events-none absolute inset-0" />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ boxShadow: "inset 0 0 120px 20px rgba(5,7,12,0.65)" }}
          />
        </div>
      </Link>
    </figure>
  );
}

// ── Plate ────────────────────────────────────────────────────────────────────

function PlateText({ ex }: { ex: Exhibit }) {
  return (
    <div className="max-w-md">
      {/* The particle stream curls around this heading (see FlowPath), so it
          sits outside the rising animation to keep its position stable. */}
      <div data-flow="mark" className="inline-block">
        <Surface>
          <h3 id={`${ex.id}-title`} className="text-4xl font-light text-white/95 sm:text-5xl">
            {ex.verb}
          </h3>
        </Surface>
      </div>

      <Surface delay={0.15}>
        <p className="mt-6 text-lg leading-[1.8] text-white/65">{ex.body}</p>

        <Link
          href={ex.href}
          className="group mt-10 inline-flex items-center gap-4 text-[0.75rem] uppercase tracking-[0.24em] text-white/80 transition-colors duration-500 hover:text-white"
        >
          <span className="relative pb-1">
            {ex.cta}
            <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-[0.35] bg-[#8fd3ff]/70 transition-transform duration-700 ease-out group-hover:scale-x-100" />
          </span>
          <span aria-hidden className="transition-transform duration-700 ease-out group-hover:translate-x-1.5">
            →
          </span>
        </Link>
      </Surface>
    </div>
  );
}

export default function ExhibitPlates({ exhibits }: { exhibits: Exhibit[] }) {
  return (
    <div className="flex flex-col">
      {exhibits.map((ex, i) => {
        const mediaFirst = i % 2 === 0; // alternate sides on wide screens
        return (
          <article
            key={ex.id}
            id={ex.id}
            data-flow="plate"
            data-snap
            aria-labelledby={`${ex.id}-title`}
            className="grid min-h-[100svh] content-center items-center gap-12 py-24 lg:grid-cols-12 lg:gap-16"
          >
            <div className={`lg:col-span-5 ${mediaFirst ? "lg:order-2" : "lg:order-1"}`}>
              <PlateText ex={ex} />
            </div>
            <Surface delay={0.15} className={`lg:col-span-7 ${mediaFirst ? "lg:order-1" : "lg:order-2"}`}>
              <PlateMedia ex={ex} />
            </Surface>
          </article>
        );
      })}
    </div>
  );
}
