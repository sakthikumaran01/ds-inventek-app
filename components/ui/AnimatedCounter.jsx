"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import styles from "./AnimatedCounter.module.css";

/**
 * Stat number that counts up when it scrolls into view.
 *
 * The server-rendered HTML always holds the real final value, so search
 * engines, link previews and visitors without JavaScript see "7", not "0".
 * Only after the page loads in a browser does it drop to 0 and count up.
 * With "reduce motion" turned on it simply shows the final value.
 */
export default function AnimatedCounter({
  end,
  duration = 2,
  prefix = "",
  suffix = "",
  decimals = 0,
  className = ""
}) {
  const endValue = parseFloat(end) || 0;
  const [count, setCount] = useState(endValue);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const reduceMotion = useReducedMotion();
  const armed = useRef(false);
  const hasAnimated = useRef(false);

  // In the browser, reset to 0 (before the stat is seen) so it can count up.
  useEffect(() => {
    if (reduceMotion || hasAnimated.current) return;
    armed.current = true;
    setCount(0);
  }, [reduceMotion]);

  useEffect(() => {
    if (!isInView || !armed.current || hasAnimated.current) return;
    hasAnimated.current = true;

    const startTime = performance.now();
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      const easeOut = 1 - Math.pow(1 - progress, 3); // ease out cubic
      setCount(progress < 1 ? easeOut * endValue : endValue);
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [isInView, endValue, duration]);

  const formattedCount = decimals > 0
    ? count.toFixed(decimals)
    : Math.floor(count).toLocaleString();

  return (
    <motion.span
      ref={ref}
      className={`${styles.counter} ${className}`}
      // No hidden starting state: the number is visible in the HTML.
      initial={false}
      animate={isInView && !reduceMotion ? { opacity: [0, 1], scale: [0.5, 1] } : undefined}
      transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
    >
      {prefix}{formattedCount}{suffix}
    </motion.span>
  );
}
