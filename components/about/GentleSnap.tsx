"use client";

import { useEffect } from "react";

/**
 * A soft magnet between sections. Once scrolling comes to rest, if a
 * `[data-snap]` section's top edge is close to the top of the screen, the page
 * glides it into place on a slow ease. Any wheel, touch or key input cancels
 * the glide immediately, so it never fights the reader.
 */

/** Only settle when a section edge is within this share of the screen. */
const REACH = 0.28;
/** Wait this long after the last scroll event before settling. */
const IDLE_MS = 160;
/** Glide duration grows with distance, between these bounds. */
const MIN_MS = 700;
const MAX_MS = 1400;

// slow at both ends, never abrupt
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function GentleSnap() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let idle = 0;
    let raf = 0;
    let touching = false;
    let gliding = false;

    const cancel = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      gliding = false;
    };

    const glide = (to: number) => {
      const from = window.scrollY;
      const dist = to - from;
      if (Math.abs(dist) < 2) return;
      const vh = window.innerHeight;
      const duration = MIN_MS + (MAX_MS - MIN_MS) * Math.min(Math.abs(dist) / (vh * REACH), 1);
      const start = performance.now();
      gliding = true;
      const step = (now: number) => {
        const t = Math.min((now - start) / duration, 1);
        window.scrollTo({ top: from + dist * ease(t), behavior: "instant" });
        if (t < 1) raf = requestAnimationFrame(step);
        else cancel();
      };
      raf = requestAnimationFrame(step);
    };

    const settle = () => {
      if (touching || gliding) return;
      const vh = window.innerHeight;
      const y = window.scrollY;
      let best: number | null = null;
      document.querySelectorAll<HTMLElement>("[data-snap]").forEach((el) => {
        const top = el.getBoundingClientRect().top;
        if (Math.abs(top) < vh * REACH && (best === null || Math.abs(top) < Math.abs(best))) best = top;
      });
      if (best !== null) glide(y + best);
    };

    const onScroll = () => {
      if (gliding) return;
      clearTimeout(idle);
      idle = window.setTimeout(settle, IDLE_MS);
    };
    const onInput = () => {
      cancel();
      clearTimeout(idle);
    };
    const onTouchStart = () => {
      touching = true;
      onInput();
    };
    const onTouchEnd = () => {
      touching = false;
      clearTimeout(idle);
      idle = window.setTimeout(settle, IDLE_MS);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onInput, { passive: true });
    window.addEventListener("keydown", onInput);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      cancel();
      clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onInput);
      window.removeEventListener("keydown", onInput);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  return null;
}
