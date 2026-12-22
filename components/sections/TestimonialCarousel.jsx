"use client";

import { useEffect, useRef, useState } from "react";
import SliderControls from "@/components/ui/SliderControls";
import { useSlider } from "@/hooks/useSlider";
import styles from "./Testimonials.module.css";

function TestimonialCardContent({ t }) {
  // Long quotes are trimmed to a few lines so every card stays compact;
  // "Read more" opens the full quote in place.
  const textRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [long, setLong] = useState(false);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return undefined;
    const check = () => { if (!expanded) setLong(el.scrollHeight > el.clientHeight + 2); };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [expanded]);

  return (
    <>
      <div className={styles.quoteIcon}>&ldquo;</div>
      <p ref={textRef} className={`${styles.quoteText} ${expanded ? styles.expanded : ""}`}>{t.quote}</p>
      {(long || expanded) && (
        <button type="button" className={styles.readMore} onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
      <div className={styles.footerRow}>
        <div className={styles.avatar}>{t.name[0]}</div>
        <div>
          <h3 className={styles.name}>{t.name}</h3>
          <span className={styles.meta}>{t.meta}</span>
        </div>
      </div>
    </>
  );
}

/**
 * One list for everyone: a horizontal carousel of compact cards that scrolls
 * natively (swipe, trackpad, keyboard) and snaps to each card, with arrow
 * buttons, and advances on its own (see the auto-scroll effect).
 */
export default function TestimonialCarousel({ testimonials, title }) {
  const trackRef = useRef(null);
  const slider = useSlider(trackRef);
  const { scrollByCard } = slider;

  // Auto-scroll: one card every 4 s, back to the start after the last one.
  // Pauses while the reader hovers, focuses or touches the cards and while they
  // are off screen; stops for good with the pause button or the arrows. Never runs for people who
  // prefer reduced motion (`auto` stays null, so there is no button either).
  const [auto, setAuto] = useState(null);
  useEffect(() => {
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setAuto(true);
  }, []);
  const pausedRef = useRef(false);
  useEffect(() => {
    const el = trackRef.current;
    if (!auto || !el || typeof IntersectionObserver === "undefined") return undefined;
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 });
    io.observe(el);
    const id = window.setInterval(() => {
      if (pausedRef.current || !visible || document.hidden) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) el.scrollTo({ left: 0, behavior: "smooth" });
      else scrollByCard(1);
    }, 4000);
    return () => { window.clearInterval(id); io.disconnect(); };
  }, [auto, scrollByCard]);

  const byHand = (dir) => {
    setAuto((on) => on && false);
    scrollByCard(dir);
  };
  const pause = () => { pausedRef.current = true; };
  const resume = () => { pausedRef.current = false; };

  return (
    <div className={styles.carousel}>
      <ul
        ref={trackRef}
        className={styles.track}
        data-reveal
        aria-label={title}
        tabIndex={0}
        onMouseEnter={pause}
        onMouseLeave={resume}
        onFocus={pause}
        onBlur={resume}
        onTouchStart={pause}
        onTouchEnd={resume}
      >
        {testimonials.map((t, idx) => (
          <li key={idx} className={`glass-card ${styles.testimonialCard}`}>
            <TestimonialCardContent t={t} />
          </li>
        ))}
      </ul>

      <SliderControls
        slider={{ ...slider, scrollByCard: byHand }}
        prevLabel="Previous testimonials"
        nextLabel="Next testimonials"
        autoplay={auto === null ? undefined : { on: auto, toggle: () => setAuto((on) => !on) }}
      />
    </div>
  );
}
