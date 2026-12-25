"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import styles from "./Clip.module.css";

/**
 * A short silent film over its still picture. It is fetched only when it comes
 * near, and not on phones, with "reduce motion" or with data saving: there the
 * picture stays.
 */
export default function Clip({ src, play, pause }) {
  const holder = useRef(null);
  const film = useRef(null);
  const [near, setNear] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(max-width: 860px), (prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return undefined;
    // It also rests while nobody can see it.
    const watch = new IntersectionObserver((changes) => {
      const { isIntersecting } = changes.at(-1);
      if (isIntersecting) setNear(true);
      if (isIntersecting && !film.current?.dataset.held) film.current?.play().catch(() => {});
      else film.current?.pause();
    }, { rootMargin: "200px 0px" });
    watch.observe(holder.current);
    return () => watch.disconnect();
  }, []);

  const toggle = () => {
    const next = !paused;
    setPaused(next);
    if (next) film.current.pause(); else film.current.play().catch(() => {});
  };

  return (
    <div ref={holder} className={styles.holder}>
      {near && (
        <>
          <video ref={film} src={src} muted autoPlay loop playsInline preload="auto" tabIndex={-1} aria-hidden="true" data-held={paused || undefined} />
          <button type="button" onClick={toggle} aria-label={paused ? play : pause}><Glyph icon={paused ? Play : Pause} tone="inherit" /></button>
        </>
      )}
    </div>
  );
}
