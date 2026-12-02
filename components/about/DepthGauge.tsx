"use client";

import { useEffect, useState } from "react";

export type GaugeStop = { id: string; label: string };

/** Total depth the page "descends", purely atmospheric. */
const MAX_DEPTH = 40;

/**
 * A slim depth rail on the right edge of wide screens: where you are in the
 * descent, and a way to jump between rooms. Appears once you leave the surface.
 */
export default function DepthGauge({ stops }: { stops: GaugeStop[] }) {
  const [active, setActive] = useState(0);
  const [depth, setDepth] = useState(0);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setDepth(max > 0 ? Math.round((y / max) * MAX_DEPTH) : 0);
      setShown(y > window.innerHeight * 0.55);
      const line = window.innerHeight * 0.45;
      let idx = 0;
      stops.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < line) idx = i;
      });
      setActive(idx);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [stops]);

  return (
    <nav
      aria-label="Sections"
      className={`fixed right-[clamp(1rem,2vw,2rem)] top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-5 transition-opacity duration-1000 xl:flex ${
        shown ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <ol className="relative flex flex-col items-end gap-5">
        <span aria-hidden className="absolute -bottom-2 -top-2 right-0 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
        {stops.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={on ? "location" : undefined}
                className="group flex items-center gap-3 py-0.5"
              >
                <span
                  className={`text-[0.6rem] uppercase tracking-[0.28em] transition-all duration-700 ${
                    on
                      ? "translate-x-0 text-[#8fd3ff]/80 opacity-100"
                      : "translate-x-1 text-white/40 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                  }`}
                >
                  {s.label}
                </span>
                <span
                  aria-hidden
                  className={`h-px transition-all duration-700 ${on ? "w-6 bg-[#8fd3ff]" : "w-3 bg-white/25 group-hover:w-4"}`}
                />
              </a>
            </li>
          );
        })}
      </ol>
      <p aria-hidden className="mt-2 font-mono text-[0.6rem] tabular-nums tracking-[0.2em] text-white/30">
        −{String(depth).padStart(2, "0")} m
      </p>
    </nav>
  );
}
