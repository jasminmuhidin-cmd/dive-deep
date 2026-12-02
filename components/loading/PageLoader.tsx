"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import FishLoader, { type LoaderTone } from "./FishLoader";
import { loaderHeld, onLoaderChange } from "./loaderGate";

/** Long enough to see the fish swim, short enough not to feel like a wait */
const MIN_SHOWN_MS = 1100;
/** Never keep anyone waiting past this, whatever is still loading */
const MAX_SHOWN_MS = 9000;
/** Matches the leaving animation in globals.css */
const LEAVE_MS = 1000;

/** The installation's own screens (kiosk, projection) run on exhibit hardware and keep their own start-up */
const SKIP = ["/kiosk", "/projection", "/projection-ripples"];

function toneFor(pathname: string): LoaderTone {
  return pathname === "/" ? "light" : "dark";
}

/**
 * The first-load screen: a fish swims until the page, its fonts and anything
 * holding the loader gate (the 3D model) are ready, then darts away and the
 * page fades up underneath. Shown once per visit; later navigations within the
 * site use the page transition instead.
 */
export default function PageLoader() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<"shown" | "leaving" | "gone">(() =>
    SKIP.some((p) => pathname.startsWith(p)) ? "gone" : "shown",
  );

  useEffect(() => {
    if (phase !== "shown") return;
    const started = performance.now();
    let pageLoaded = document.readyState === "complete";
    let fontsLoaded = false;
    let timer: number | undefined;

    const check = () => {
      if (!pageLoaded || !fontsLoaded || loaderHeld()) return;
      const wait = Math.max(0, MIN_SHOWN_MS - (performance.now() - started));
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        // something may have taken a hold in the meantime
        if (!loaderHeld()) setPhase("leaving");
      }, wait);
    };

    const onLoad = () => {
      pageLoaded = true;
      check();
    };
    window.addEventListener("load", onLoad);
    document.fonts.ready.then(() => {
      fontsLoaded = true;
      check();
    });
    const unsubscribe = onLoaderChange(check);
    const failsafe = window.setTimeout(() => setPhase("leaving"), MAX_SHOWN_MS);
    check();

    return () => {
      window.removeEventListener("load", onLoad);
      unsubscribe();
      window.clearTimeout(timer);
      window.clearTimeout(failsafe);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "leaving") return;
    const t = window.setTimeout(() => setPhase("gone"), LEAVE_MS);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === "gone") return null;
  return <FishLoader tone={toneFor(pathname)} leaving={phase === "leaving"} className="z-[100]" />;
}
