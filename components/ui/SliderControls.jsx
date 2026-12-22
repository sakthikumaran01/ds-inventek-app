"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import styles from "./SliderControls.module.css";

/**
 * Arrow buttons under a sideways-scrolling row. Hidden when every card fits.
 * At either end a button is only marked as disabled, so it keeps the focus.
 * A row that moves by itself passes `autoplay` ({ on, toggle }) for a pause button.
 */
export default function SliderControls({ slider, prevLabel, nextLabel, autoplay }) {
  const { canPrev, canNext, scrollByCard } = slider;
  if (!canPrev && !canNext) return null;

  return (
    <div className={styles.controls}>
      <button type="button" className={styles.navBtn} onClick={() => canPrev && scrollByCard(-1)} aria-disabled={!canPrev} aria-label={prevLabel}>
        <Glyph icon={ChevronLeft} tone="inherit" />
      </button>
      {autoplay && (
        <button type="button" className={styles.navBtn} onClick={autoplay.toggle} aria-label={autoplay.on ? "Stop moving automatically" : "Move automatically"}>
          <Glyph icon={autoplay.on ? Pause : Play} tone="inherit" />
        </button>
      )}
      <button type="button" className={styles.navBtn} onClick={() => canNext && scrollByCard(1)} aria-disabled={!canNext} aria-label={nextLabel}>
        <Glyph icon={ChevronRight} tone="inherit" />
      </button>
    </div>
  );
}
