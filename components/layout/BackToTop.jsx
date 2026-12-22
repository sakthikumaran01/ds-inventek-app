"use client";

import { useScrollPosition } from "@/hooks/useScrollPosition";
import styles from "./BackToTop.module.css";

export default function BackToTop() {
  const isVisible = useScrollPosition(400);

  return (
    <button
      className={`${styles.backToTop} ${isVisible ? styles.visible : ""}`}
      // Smooth or instant is decided by `scroll-behavior` in globals.css.
      onClick={() => window.scrollTo({ top: 0 })}
      aria-label="Back to top"
    >
      <span aria-hidden="true" className={styles.arrow}>↑</span>
    </button>
  );
}
