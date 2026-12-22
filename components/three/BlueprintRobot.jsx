"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import styles from "./BlueprintRobot.module.css";

/**
 * A 3D robot drawn as a blueprint wireframe behind page content.
 *  - In the site background (no `model` prop): picks the model from the page
 *    path (Home: arm, Courses: rover). Content with its own background, like
 *    the Home hero photo, simply covers it.
 *  - Inside a section (`model` prop): fills that section instead.
 * It follows the mouse anywhere on the page but never takes clicks, and only
 * loads three.js on pages that use it.
 */
const MODELS = {
  arm: { load: () => import("@/lib/robot3d/arm").then((m) => m.mountArm), shift: 0.2 },
  rover: { load: () => import("@/lib/robot3d/rover").then((m) => m.mountRover), shift: 0.3 },
};
// Pages whose background shows a robot. `fade`: fade back as you scroll
// (Courses, where the robot sits beside the header). On Home the hero photo
// covers the arm, so it stays at full strength for the sections below.
const BACKGROUND_BY_PATH = { "/": { model: "arm", fade: false }, "/courses": { model: "rover", fade: true } };

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

export default function BlueprintRobot({ model, className = "" }) {
  const pathname = usePathname() || "";
  const bg = BACKGROUND_BY_PATH[pathname];
  const key = model || bg?.model;
  const entry = MODELS[key];
  const inSection = Boolean(model);
  const fade = !inSection && Boolean(bg?.fade);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current, canvas = canvasRef.current;
    if (!entry || !wrap || !canvas || !hasWebGL()) return undefined;
    // Beside the header there is only room on wide screens (see the styles).
    if (fade && window.matchMedia("(max-width: 860px)").matches) return undefined;
    let dispose = null, cancelled = false;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lite = window.innerWidth < 768 || !window.matchMedia("(pointer: fine)").matches;
    entry.load().then((mount) => {
      if (cancelled) return;
      try {
        dispose = mount(canvas, { reduced, lite, blueprint: true, windowPointer: true, viewShift: entry.shift, lineOpacity: lite ? 0.45 : 0.7 });
        wrap.dataset.ready = "true";
      } catch (err) {
        if (process.env.NODE_ENV !== "production") console.error("BlueprintRobot failed", err);
      }
    }).catch(() => {});

    // Background version fades back as the reader scrolls into the content.
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const k = Math.min(1, window.scrollY / (window.innerHeight * 1.1));
        wrap.style.setProperty("--fade", String(1 - k * 0.65));
      });
    };
    if (fade) { window.addEventListener("scroll", onScroll, { passive: true }); onScroll(); }

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
      if (dispose) dispose();
      delete wrap.dataset.ready;
    };
  }, [entry, fade]);

  if (!entry) return null;
  return (
    <div ref={wrapRef} className={`${styles.wrap} ${fade ? styles.besideHeader : ""} ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
