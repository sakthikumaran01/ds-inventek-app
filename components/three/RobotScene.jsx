"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./RobotScene.module.css";

/**
 * Interactive 3D robot (three.js), loaded only when it is about to scroll
 * into view, so pages that don't show one never download three.js.
 *  - model: "arm" | "rover"
 *  - Reduced motion: drawn once in a resting pose.
 *  - Phones / coarse pointers: lighter rendering (no bloom, lower resolution).
 *  - No WebGL: renders nothing (the layout still holds its space).
 */
const LOADERS = {
  arm: () => import("@/lib/robot3d/arm").then((m) => m.mountArm),
  rover: () => import("@/lib/robot3d/rover").then((m) => m.mountRover),
};

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

export default function RobotScene({ model = "arm", label, hint, touchHint, className = "" }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [state, setState] = useState("idle"); // idle | loading | ready | unsupported
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current, canvas = canvasRef.current;
    if (!wrap || !canvas || !LOADERS[model]) return undefined;
    if (!hasWebGL()) { setState("unsupported"); return undefined; }
    setTouch(!window.matchMedia("(pointer: fine)").matches);
    let dispose = null, cancelled = false;
    const start = async () => {
      setState("loading");
      try {
        const mount = await LOADERS[model]();
        if (cancelled) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const lite = window.innerWidth < 768 || !window.matchMedia("(pointer: fine)").matches;
        dispose = mount(canvas, { reduced, lite });
        setState("ready");
      } catch (err) {
        if (process.env.NODE_ENV !== "production") console.error("RobotScene failed", err);
        setState("unsupported");
      }
    };
    // Start loading a little before it scrolls into view.
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: "200px" });
    io.observe(wrap);
    return () => { cancelled = true; io.disconnect(); if (dispose) dispose(); };
  }, [model]);

  if (state === "unsupported") return <div className={`${styles.wrap} ${className}`} aria-hidden="true" />;

  return (
    <div ref={wrapRef} className={`${styles.wrap} ${className}`} data-state={state}>
      <canvas ref={canvasRef} className={styles.canvas} role="img" aria-label={label} />
      {(touch ? touchHint || hint : hint) && <p className={styles.hint} aria-hidden="true">{touch ? touchHint || hint : hint}</p>}
    </div>
  );
}
