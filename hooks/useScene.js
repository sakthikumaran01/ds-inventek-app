"use client";

import { useEffect, useRef, useState } from "react";
import { chipMissing, onChip } from "@/lib/scene3d/chip";
import { whenIdle } from "@/lib/whenIdle";

/**
 * Starts a 3D scene on a canvas once the page has loaded and the canvas is near
 * the screen. `load` fetches the scene (its own file) and gives back its mount
 * function: mount(canvas, options) → a scene with `stop()`, or null when this
 * device cannot draw it. The graphics chip is asked for first: without one the
 * scene's code is not fetched, and the picture is shown at once, also for the
 * scenes that come after.
 * Gives back { canvasRef, scene, state }: "wait", "on", or "still" for the picture.
 */
export function useScene(load, { enabled = true, options } = {}) {
  const canvasRef = useRef(null);
  const start = useRef({ load, options });
  const [scene, setScene] = useState(null);
  const [state, setState] = useState(() => (chipMissing() ? "still" : "wait"));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!enabled || !canvas) return undefined;
    let gone = false, running = null, cancelIdle = () => {};
    const go = async () => {
      try {
        if (!chipMissing() && onChip(canvas)) {
          const mount = await start.current.load();
          await document.fonts?.ready;
          if (gone) return;
          running = await mount(canvas, { font: getComputedStyle(canvas).fontFamily, ...start.current.options });
        }
      } catch {
        running = null;
      }
      if (gone) { running?.stop(); return; }
      setScene(running);
      setState(running ? "on" : "still");
    };
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      cancelIdle = whenIdle(go);
    }, { rootMargin: "700px 0px" });
    near.observe(canvas);
    return () => {
      gone = true;
      near.disconnect();
      cancelIdle();
      running?.stop();
      setScene(null);
      setState("wait");
    };
  }, [enabled]);

  return { canvasRef, scene, state };
}
