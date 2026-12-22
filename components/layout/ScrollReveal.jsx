"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Slides in everything marked `data-reveal` ("" from below, "left" from the
 * left) when it scrolls into view. The page itself always holds visible text:
 * only parts that are still below the screen when this runs are hidden, so
 * nothing the visitor is already looking at waits for JavaScript. The
 * movement itself is CSS (see "SCROLL REVEAL" in app/globals.css).
 *
 * Inside `data-reveal-row` (a row that scrolls sideways) all cards appear
 * together, including those still outside the row's edge.
 */
const EDGE = 60; // px a part must be above the bottom of the screen
const STEP = 70; // ms between parts that appear together

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const show = (el, order) => {
      observer.unobserve(el);
      el.style.setProperty("--reveal-delay", `${Math.min(order, 5) * STEP}ms`);
      el.dataset.revealState = "in";
    };
    const observer = new IntersectionObserver((entries) => {
      let order = 0;
      for (const { target, isIntersecting, boundingClientRect, rootBounds } of entries) {
        const state = target.dataset.revealState;
        if (!state) {
          // First report: leave alone what is on screen, hide what is not.
          const peeking = rootBounds && boundingClientRect.height > 0
            && boundingClientRect.top < rootBounds.bottom + EDGE && boundingClientRect.bottom > 0;
          if (isIntersecting || peeking) observer.unobserve(target);
          else target.dataset.revealState = "wait";
        } else if (state === "wait" && isIntersecting) {
          const row = target.closest("[data-reveal-row]");
          const together = row ? row.querySelectorAll('[data-reveal-state="wait"]') : [target];
          together.forEach((el) => show(el, order++));
        }
      }
    }, { rootMargin: `0px 0px -${EDGE}px 0px` });

    // Reaching a part with the keyboard shows it at once.
    const onFocus = (e) => {
      const el = e.target.closest?.('[data-reveal-state="wait"]');
      if (el) show(el, 0);
    };

    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
    document.addEventListener("focusin", onFocus);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocus);
    };
  }, [pathname]);

  return null;
}
