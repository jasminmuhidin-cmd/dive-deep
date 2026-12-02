'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import FishLoader from '@/components/loading/FishLoader';
import { holdLoader } from '@/components/loading/loaderGate';

// WebGL + leva are browser-only, so skip server prerendering for the scene
const InstallationScene = dynamic(() => import('./InstallationScene'), { ssr: false });

/** Keep the fish swimming a moment after the model draws, so the hand-off isn't a flicker */
const SETTLE_MS = 150;

/**
 * The 3D model, with a fish swimming in its frame until the scene has drawn its
 * first frames (textures and all). The model then fades and settles in, and the
 * page's loading screen, which waits on the same signal, lifts at the same time.
 */
export default function InstallationViewer(props) {
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);
  const release = useRef(null);

  useEffect(() => {
    release.current = holdLoader();
    // if WebGL stalls (old GPU, lost context), show whatever is there rather than hide it for good
    const failsafe = window.setTimeout(() => {
      setReady(true);
      release.current?.();
    }, 12000);
    return () => {
      window.clearTimeout(failsafe);
      release.current?.();
    };
  }, []);

  // once the fish has swum off, take it out of the page
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setGone(true), 1000);
    return () => window.clearTimeout(t);
  }, [ready]);

  const onReady = useCallback(() => {
    window.setTimeout(() => {
      setReady(true);
      release.current?.();
    }, SETTLE_MS);
  }, []);

  return (
    <>
      <InstallationScene {...props} ready={ready} onReady={onReady} />
      {!gone && (
        <div style={{ position: props.embedded ? 'absolute' : 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
          <FishLoader inline tone="dark" label="filling the room" leaving={ready} />
        </div>
      )}
    </>
  );
}
