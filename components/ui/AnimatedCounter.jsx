"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./AnimatedCounter.module.css";

// Not toLocaleString(): its first use costs a phone about a tenth of a second.
const withCommas = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");

/**
 * Stat number that counts up when it scrolls into view.
 *
 * The server-rendered HTML always holds the real final value, so search
 * engines, link previews and visitors without JavaScript see "7", not "0".
 * Only after the page loads in a browser does it drop to 0 and count up.
 * With "reduce motion" turned on it simply shows the final value.
 */
export default function AnimatedCounter({ end, duration = 2, suffix = "", className = "" }) {
  const endValue = parseFloat(end) || 0;
  const [count, setCount] = useState(endValue);
  const [counting, setCounting] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let frame = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      setCounting(true);
      const startTime = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - startTime) / (duration * 1000), 1);
        const eased = 1 - (1 - progress) ** 3;
        setCount(progress < 1 ? eased * endValue : endValue);
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { rootMargin: "-10% 0px" });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- on purpose: the server's HTML holds the real number
    setCount(0);
    observer.observe(ref.current);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [endValue, duration]);

  return (
    <span ref={ref} className={`${styles.counter} ${counting ? styles.pop : ""} ${className}`}>
      {withCommas(Math.floor(count))}{suffix}
    </span>
  );
}
