/**
 * A tiny gate the page loader waits on. Anything slow to appear (the 3D model)
 * holds the gate while it gets ready and releases it once it has drawn, so the
 * loading screen lifts onto a finished page rather than a half-built one.
 */
let holds = 0;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((fn) => fn());

/** Hold the loading screen up. Returns a release; calling it more than once is harmless. */
export function holdLoader(): () => void {
  holds += 1;
  notify();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holds -= 1;
    notify();
  };
}

export function loaderHeld(): boolean {
  return holds > 0;
}

export function onLoaderChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
