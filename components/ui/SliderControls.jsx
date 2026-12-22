"use client";

import Icon from "@/components/ui/Icon";
import styles from "./SliderControls.module.css";

/** Arrow buttons under a sideways-scrolling row. Hidden when every card fits. */
export default function SliderControls({ slider, prevLabel, nextLabel }) {
  const { canPrev, canNext, scrollByCard } = slider;
  if (!canPrev && !canNext) return null;

  return (
    <div className={styles.controls}>
      <button type="button" className={styles.navBtn} onClick={() => scrollByCard(-1)} disabled={!canPrev} aria-label={prevLabel}>
        <Icon name="chevron-left" tone="inherit" />
      </button>
      <button type="button" className={styles.navBtn} onClick={() => scrollByCard(1)} disabled={!canNext} aria-label={nextLabel}>
        <Icon name="chevron-right" tone="inherit" />
      </button>
    </div>
  );
}
