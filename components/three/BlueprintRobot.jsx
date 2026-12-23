"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import styles from "./BlueprintRobot.module.css";

/**
 * The robot drawn as a blueprint behind page content: an arm on Home, a rover
 * on Courses. It never takes clicks and never holds up the page:
 *  - Large screens with a mouse get the 3D version, which follows the pointer.
 *    three.js (about 130 KB) is fetched only after the page has finished
 *    loading, when the browser is idle and the robot can be seen.
 *  - Phones, tablets, "reduce motion", data saver and slower devices get a
 *    still drawing (20-40 KB) of the same robot instead, also after the page.
 */
const MODELS = {
  arm: { load: () => import("@/lib/robot3d/arm").then((m) => m.mountArm), shift: 0.2 },
  rover: { load: () => import("@/lib/robot3d/rover").then((m) => m.mountRover), shift: 0.3 },
};
// `fade`: beside the header, fading back as you scroll (Courses). On Home the
// hero photo covers the arm, so it is not needed until the reader scrolls.
const BY_PATH = { "/": { model: "arm", fade: false }, "/courses": { model: "rover", fade: true } };

/** True where the moving 3D version is worth its cost. */
export function canRun3d() {
  const is = (query) => window.matchMedia(query).matches;
  if (!is("(min-width: 1024px) and (pointer: fine)") || is("(prefers-reduced-motion: reduce)")) return false;
  if (navigator.connection?.saveData) return false;
  if ((navigator.hardwareConcurrency || 8) < 4 || (navigator.deviceMemory || 8) < 4) return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Runs `fn` once the page has loaded and the browser is idle. Returns a cancel function. */
function whenIdle(fn) {
  let idle = 0, timer = 0;
  const go = () => {
    if (window.requestIdleCallback) idle = window.requestIdleCallback(fn, { timeout: 4000 });
    else timer = window.setTimeout(fn, 600);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
  return () => {
    window.removeEventListener("load", go);
    if (idle) window.cancelIdleCallback(idle);
    window.clearTimeout(timer);
  };
}

export default function BlueprintRobot() {
  const { model, fade } = BY_PATH[usePathname() || ""] || {};
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current, canvas = canvasRef.current;
    if (!model || !wrap || !canvas) return undefined;
    // Beside the header there is only room on wide screens (see the styles).
    if (fade && window.matchMedia("(max-width: 860px)").matches) return undefined;
    let dispose = null, cancelled = false, cancelIdle = () => {};

    const showStill = () => { wrap.dataset.still = model; };
    const start = async () => {
      if (cancelled) return;
      if (!canRun3d()) { showStill(); return; }
      try {
        const mount = await MODELS[model].load();
        if (cancelled) return;
        dispose = mount(canvas, { windowPointer: true, viewShift: MODELS[model].shift, lineOpacity: 0.7 });
        wrap.dataset.ready = "true";
      } catch {
        showStill();
      }
    };

    // Background version fades back as the reader scrolls into the content.
    let raf = 0, started = false;
    const onScroll = () => {
      if (!started && (fade || window.scrollY > 40)) { started = true; cancelIdle = whenIdle(start); }
      if (!fade) { if (started) window.removeEventListener("scroll", onScroll); return; }
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const k = Math.min(1, window.scrollY / (window.innerHeight * 1.1));
        wrap.style.setProperty("--fade", String(1 - k * 0.65));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      cancelled = true;
      cancelIdle();
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
      if (dispose) dispose();
      delete wrap.dataset.ready;
      delete wrap.dataset.still;
    };
  }, [model, fade]);

  if (!model) return null;
  return (
    <div key={model} ref={wrapRef} data-robot className={`${styles.wrap} ${fade ? styles.besideHeader : ""}`} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
      <div className={styles.still} />
    </div>
  );
}
