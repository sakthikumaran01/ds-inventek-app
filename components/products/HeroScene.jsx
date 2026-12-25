"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { useMotionAllowed, useScriptsReady } from "@/hooks/useBrowser";
import { useScene } from "@/hooks/useScene";
import styles from "./HeroScene.module.css";

const load = () => import("@/lib/scene3d/hero").then((m) => m.mountHero);

/**
 * The opening scene of /products (lib/scene3d/hero.js). It starts after the page
 * has loaded, so the text never waits for it. Its still picture is shown instead
 * when the visitor asks for less motion, without JavaScript and on old devices.
 */
export default function HeroScene({ text }) {
  const ready = useScriptsReady();
  const moves = useMotionAllowed();
  const { canvasRef, scene, state } = useScene(load, { enabled: moves });
  const [paused, setPaused] = useState(false);

  useEffect(() => { if (paused) scene?.pause(); else scene?.resume(); }, [scene, paused]);

  return (
    <div className={styles.art} data-scene={ready && !moves ? "still" : state}>
      <div className={styles.view} role="img" aria-label={text.alt}>
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
        <div className={styles.still} />
        <noscript><div className={`${styles.still} ${styles.shown}`} /></noscript>
      </div>
      {state === "on" && (
        <button type="button" className={styles.pause} onClick={() => setPaused(!paused)} aria-label={paused ? text.play : text.pause}>
          <Glyph icon={paused ? Play : Pause} tone="inherit" />
        </button>
      )}
    </div>
  );
}
