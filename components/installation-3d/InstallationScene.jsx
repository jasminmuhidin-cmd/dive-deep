'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, OrthographicCamera } from '@react-three/drei';
import { Leva } from 'leva';
import useLayoutControls from './useLayoutControls';
import { derivePlan, DEG } from './geometry';
import RoomShell from './RoomShell';
import BeanBags from './BeanBags';
import { Kiosks } from './Kiosk';
import HangingBanners from './HangingBanners';
import FloorPath from './FloorPath';

/** Centre + generous bounds of the U plan, used for the orbit target and pan clamp. */
function planFrame(layout) {
  const { R, xMin, xMax } = derivePlan(layout.plan);
  const pad = 1.5;
  return {
    center: [(xMin + xMax) / 2, 1, 0],
    min: new THREE.Vector3(xMin - pad, 0, -R - pad),
    max: new THREE.Vector3(xMax + pad, 3, R + pad),
  };
}

/**
 * Zoom (pixels per metre) at which the whole plan — floor to wall tops — fits `fill` of the
 * canvas when seen from `offset`. Used by the embedded view so the model scales with the screen.
 */
function fitZoom(layout, offset, width, height, fill) {
  const { R, xMin, xMax } = derivePlan(layout.plan);
  const top = Math.max(layout.curvedWall.height, layout.exitWall.height);
  const back = new THREE.Vector3(...offset).normalize();
  const right = new THREE.Vector3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right);
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const x of [xMin, xMax]) for (const y of [0, top]) for (const z of [-R, R]) {
    const p = new THREE.Vector3(x, y, z);
    const u = p.dot(right);
    const v = p.dot(up);
    [x0, x1, y0, y1] = [Math.min(x0, u), Math.max(x1, u), Math.min(y0, v), Math.max(y1, v)];
  }
  return Math.min((width * fill) / (x1 - x0), (height * fill) / (y1 - y0));
}

function CameraRig({ layout, controlsRef, zoomTarget, embedded, touch, bleedTop = 0, bleedLeft = 0 }) {
  const cfg = embedded ? { ...layout.camera, ...layout.camera.embedded } : layout.camera;
  // camera framing is fixed at load; "Reset camera" returns here
  const [initial] = useState(() => {
    const { center } = planFrame(layout);
    return { target: center, position: center.map((v, i) => v + cfg.offset[i]) };
  });
  const bounds = useRef(planFrame(layout));
  useEffect(() => {
    bounds.current = planFrame(layout);
  }, [layout]);
  const before = useRef(new THREE.Vector3());

  // Embedded: fit the model to the canvas, refitting on resize until the visitor zooms themselves
  const size = useThree((s) => s.size);
  const camera = useThree((s) => s.camera);
  // `bleedTop` / `bleedLeft`: the share of the canvas at the top / left that sits behind other
  // UI (a nav, copy). The model is fitted and centred in the area that remains, but still
  // draws into the bleed when zoomed or turned.
  const bleedPx = embedded ? size.height * bleedTop : 0;
  const bleedXPx = embedded ? size.width * bleedLeft : 0;
  const fitted = embedded && cfg.fill
    ? THREE.MathUtils.clamp(fitZoom(layout, cfg.offset, size.width - bleedXPx, size.height - bleedPx, cfg.fill), cfg.minZoom, cfg.zoom)
    : cfg.zoom;
  // The sideways shift eases out as the visitor zooms in past the fitted framing, so a
  // close-up grows evenly and fills both edges of the screen together.
  const shiftX = useRef(null);
  useEffect(() => {
    shiftX.current = null; // force a refresh on resize
    if (bleedPx === 0 && bleedXPx === 0) {
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height, bleedPx, bleedXPx]);
  useFrame(() => {
    if (bleedPx === 0 && bleedXPx === 0) return;
    const x = (-bleedXPx / 2) * Math.min(1, fitted / camera.zoom);
    if (shiftX.current != null && Math.abs(x - shiftX.current) < 0.25) return;
    shiftX.current = x;
    camera.setViewOffset(size.width, size.height, x, -bleedPx / 2, size.width, size.height);
    camera.updateProjectionMatrix();
  });
  useEffect(() => {
    const controls = controlsRef.current;
    if (!embedded || !controls || zoomTarget?.current != null) return;
    controls.object.zoom = fitted;
    controls.object.updateProjectionMatrix();
    controls.zoom0 = fitted; // "reset" returns to the fitted framing
  }, [embedded, fitted, controlsRef, zoomTarget]);

  // Embedded zoom (buttons / pinch) eases the camera toward a target instead of jumping
  useFrame(({ camera }, dt) => {
    const goal = zoomTarget?.current;
    if (goal == null || Math.abs(camera.zoom - goal) < 0.01) return;
    camera.zoom += (goal - camera.zoom) * Math.min(1, dt * 8);
    camera.updateProjectionMatrix();
  });

  // Keep the orbit target inside the room so panning can never lose the model
  const clampTarget = useCallback(() => {
    const c = controlsRef.current;
    if (!c) return;
    before.current.copy(c.target);
    c.target.clamp(bounds.current.min, bounds.current.max);
    c.object.position.add(before.current.sub(c.target).negate());
  }, [controlsRef]);

  return (
    <>
      <OrthographicCamera makeDefault position={initial.position} zoom={fitted} near={0.1} far={200} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={initial.target}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.6}
        zoomSpeed={0.8}
        minZoom={cfg.minZoom}
        maxZoom={cfg.maxZoom}
        minPolarAngle={cfg.minPolarDeg * DEG}
        maxPolarAngle={cfg.maxPolarDeg * DEG}
        onChange={clampTarget}
        // Inside a page, the wheel scrolls the page and phones swipe past the scene
        enabled={!(embedded && touch)}
        enableZoom={!embedded}
        enablePan={!embedded}
      />
    </>
  );
}

function Lights({ lighting }) {
  const { ambient, hemisphere, key } = lighting;
  return (
    <>
      <ambientLight color={ambient.color} intensity={ambient.intensity} />
      <hemisphereLight args={[hemisphere.sky, hemisphere.ground, hemisphere.intensity]} />
      <directionalLight
        color={key.color}
        intensity={key.intensity}
        position={key.position}
        castShadow={key.shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={1}
        shadow-camera-far={50}
      />
    </>
  );
}

/**
 * Mounts only once everything inside the Suspense boundary (textures included) has
 * loaded, then waits for a couple of rendered frames so the model is really on screen
 * before announcing it.
 */
function SceneReady({ onReady }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current >= 3) {
      done.current = true;
      onReady?.();
    }
  });
  return null;
}

const isTyping = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);

/**
 * `embedded` renders the same model inside a page section (e.g. /about) instead of
 * full-screen: no layout panel unless ?debug, no hint bar, and no plain wheel-zoom or touch
 * capture so the page still scrolls; zoom is via +/− buttons or pinch / ctrl+scroll instead. The model itself is identical in both modes.
 */
export default function InstallationScene({ embedded = false, bleedTop = 0, bleedLeft = 0, ready = true, onReady }) {
  const controlsRef = useRef(null);
  const [debug, setDebug] = useState(() => {
    const flag = new URLSearchParams(window.location.search).has('debug');
    return embedded ? flag : process.env.NODE_ENV !== 'production' || flag;
  });
  const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey && !isTyping(document.activeElement)) {
        setDebug((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const zoomTarget = useRef(null);
  const containerRef = useRef(null);
  const layout = useLayoutControls({
    onResetCamera: () => {
      controlsRef.current?.reset();
      zoomTarget.current = null;
    },
  });
  const { minZoom, maxZoom } = layout.camera;

  // Embedded: the wheel scrolls the page, so zoom comes from the buttons or a pinch
  // (trackpad pinch and ctrl/⌘+scroll arrive as a wheel event with ctrlKey set)
  const zoomBy = useCallback(
    (factor) => {
      const cam = controlsRef.current?.object;
      if (!cam) return;
      const from = zoomTarget.current ?? cam.zoom;
      zoomTarget.current = THREE.MathUtils.clamp(from * factor, minZoom, maxZoom);
    },
    [minZoom, maxZoom],
  );
  useEffect(() => {
    const el = containerRef.current;
    if (!embedded || !el) return;
    const onWheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomBy(Math.exp(-e.deltaY * 0.01));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [embedded, zoomBy]);

  return (
    <div
      ref={containerRef}
      style={{
        position: embedded ? 'absolute' : 'fixed',
        inset: 0,
        background: layout.background,
        pointerEvents: embedded && touch ? 'none' : undefined,
      }}
    >
      <Leva hidden={!debug} collapsed={false} titleBar={{ title: 'installation layout' }} />
      <Canvas
        shadows="percentage"
        flat
        dpr={[1, 2]}
        gl={{ antialias: true }}
        // hidden until the model has drawn, then it surfaces: fading up and settling into place
        className={`installation-canvas ${ready ? 'installation-canvas--ready' : ''}`}
      >
        <color attach="background" args={[layout.background]} />
        <CameraRig layout={layout} controlsRef={controlsRef} zoomTarget={zoomTarget} embedded={embedded} touch={touch} bleedTop={bleedTop} bleedLeft={bleedLeft} />
        <Lights lighting={layout.lighting} />
        <Suspense fallback={null}>
          <RoomShell layout={layout} />
          <BeanBags {...layout.beanbags} />
          <FloorPath plan={layout.plan} {...layout.floorPath} />
          <HangingBanners banners={layout.banners} plan={layout.plan} kiosks={layout.kiosk.instances} />
          <Kiosks model={layout.kiosk} />
          <SceneReady onReady={onReady} />
        </Suspense>
      </Canvas>
      {embedded && (
        <div className="installation-zoom" role="group" aria-label="Zoom the model">
          <button type="button" onClick={() => zoomBy(1.35)} aria-label="Zoom in">+</button>
          <button type="button" onClick={() => zoomBy(1 / 1.35)} aria-label="Zoom out">−</button>
        </div>
      )}
      {!embedded && <div
        style={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          bottom: 14,
          font: '12px/1.4 ui-monospace, monospace',
          color: 'rgba(200,215,235,0.55)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        drag to orbit · right-drag to pan · scroll to zoom · D toggles the layout panel
      </div>}
    </div>
  );
}
