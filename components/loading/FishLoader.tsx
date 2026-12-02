"use client";

import type { CSSProperties } from "react";
import MosaicCreature from "@/components/MobileApp/MosaicCreature";
import { SPECIES } from "@/components/MobileApp/species";

export type LoaderTone = "light" | "dark";

const TONES: Record<LoaderTone, CSSProperties> = {
  // the shallows the archive opens on
  light: {
    background: "radial-gradient(120% 90% at 50% 30%, #e3eff1 0%, #d2e3e6 45%, #a9cdd6 100%)",
    color: "#2f4b74",
    "--fish": "#2f4b74",
    "--lume": "#fff4c2",
  } as CSSProperties,
  // the deep water behind the 3D model
  dark: {
    background: "radial-gradient(120% 90% at 50% 35%, #0d1a26 0%, #070b12 55%, #05070c 100%)",
    color: "#c3d1e4",
    "--fish": "#c3d1e4",
    "--lume": "#9ff0e4",
  } as CSSProperties,
};

/**
 * One frilly fish swimming on the spot while the page gets ready, a trail of
 * bubbles rising off it and soft rings spreading underneath. When `leaving`,
 * the fish darts off and the water clears to the page.
 *
 * `inline` sizes it to its parent (e.g. the 3D model's frame) with no
 * background of its own, rather than covering the whole screen.
 */
export default function FishLoader({
  tone = "dark",
  leaving = false,
  inline = false,
  label = "diving in",
  className = "",
}: {
  tone?: LoaderTone;
  leaving?: boolean;
  inline?: boolean;
  label?: string;
  className?: string;
}) {
  const style = inline ? { color: TONES[tone].color, ...pick(TONES[tone]) } : TONES[tone];
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!leaving}
      className={`fish-loader ${inline ? "absolute" : "fixed"} inset-0 grid place-items-center ${
        leaving ? "fish-loader--leaving" : ""
      } ${className}`}
      style={style}
    >
      <div className="fish-loader__stage relative flex flex-col items-center">
        <div className="relative">
          {/* rings spreading on the water beneath it */}
          <span aria-hidden className="fish-loader__ring" />
          <span aria-hidden className="fish-loader__ring" style={{ animationDelay: "1.1s" }} />
          <span aria-hidden className="fish-loader__ring" style={{ animationDelay: "2.2s" }} />

          <div className="fish-loader__fish relative text-[var(--fish)]">
            <MosaicCreature species={SPECIES.FRILLY} seed="loader" width={inline ? 96 : 132} />
            {/* bubbles rising from its mouth */}
            <span aria-hidden className="fish-loader__bubble" style={{ left: "4%", animationDelay: "0s" }} />
            <span aria-hidden className="fish-loader__bubble" style={{ left: "1%", animationDelay: "0.9s", width: 4, height: 4 }} />
            <span aria-hidden className="fish-loader__bubble" style={{ left: "6%", animationDelay: "1.7s", width: 5, height: 5 }} />
          </div>
        </div>

        <p className="font-body mt-9 text-[12px] lowercase tracking-[0.2em] opacity-70">
          {label}
          <span aria-hidden className="fish-loader__dots">
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </span>
        </p>
      </div>
    </div>
  );
}

/** Inline loaders keep the colour variables but not the backdrop */
function pick(style: CSSProperties): CSSProperties {
  const s = style as Record<string, unknown>;
  return { "--fish": s["--fish"], "--lume": s["--lume"] } as CSSProperties;
}
