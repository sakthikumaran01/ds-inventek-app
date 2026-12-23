"use client";

import { useCallback, useEffect, useState } from "react";
import { watchSize } from "@/lib/watchSize";

/**
 * Previous / next controls for a row that scrolls sideways on its own.
 * `canPrev` and `canNext` are false when there is nothing more that way, and
 * `scrollByCard(±1)` moves by exactly one card, whatever its width.
 */
export function useSlider(trackRef) {
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const update = () => {
      setCanPrev(el.scrollLeft > 4);
      setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    const stopWatching = watchSize(el, update);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      stopWatching();
      el.removeEventListener("scroll", update);
    };
  }, [trackRef]);

  const scrollByCard = useCallback((dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = card ? card.getBoundingClientRect().width + gap : el.clientWidth * 0.8;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step, behavior: reduced ? "auto" : "smooth" });
  }, [trackRef]);

  return { canPrev, canNext, scrollByCard };
}
