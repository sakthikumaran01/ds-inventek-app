"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Icon from "@/components/ui/Icon";
import styles from "./Testimonials.module.css";
import content from "@/data/content.json";
import { getPublishedTestimonials, getTestimonialMeta } from "@/lib/utils";

const staggerContainer = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 }
  }
};

const cardVariant = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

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
          <h4 className={styles.name}>{t.name}</h4>
          <span className={styles.meta}>{getTestimonialMeta(t)}</span>
        </div>
      </div>
    </>
  );
}

export default function Testimonials({ testimonials: all = content.testimonials }) {
  // Only quotes the named person has approved are shown. With none
  // approved the section is left out rather than shown empty.
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  // Arrow buttons only enable when there is somewhere to scroll to.
  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const scrollByCard = useCallback((dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  }, []);

  // Auto-scroll: one card every 4 s, back to the start after the last one.
  // Pauses while the reader hovers, focuses or touches the carousel, while it
  // is off screen, and never runs for people who prefer reduced motion.
  const pausedRef = useRef(false);
  useEffect(() => {
    const el = trackRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 });
    io.observe(el);
    const id = window.setInterval(() => {
      if (pausedRef.current || !visible || document.hidden) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) el.scrollTo({ left: 0, behavior: "smooth" });
      else scrollByCard(1);
    }, 4000);
    return () => { window.clearInterval(id); io.disconnect(); };
  }, [scrollByCard]);

  const pause = () => { pausedRef.current = true; };
  const resume = () => { pausedRef.current = false; };

  const testimonials = getPublishedTestimonials(all);
  if (!testimonials.length) return null;

  return (
    <section className={styles.testimonialsSection}>
      <div className="container">
        <motion.div
          className="section-eyebrow"
          style={{ margin: "0 auto 1rem", justifyContent: "center" }}
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          {content.testimonialSection.eyebrow}
        </motion.div>
        <motion.h2
          className="section-title"
          style={{ textAlign: "center", marginBottom: "3rem" }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          {content.testimonialSection.title}
        </motion.h2>

        {/* One list for everyone: a horizontal carousel of compact cards that
            scrolls natively (swipe, trackpad, keyboard) and snaps to each card,
            with arrow buttons, and advances on its own (see the auto-scroll effect). */}
        <div
          className={styles.carousel}
          onMouseEnter={pause}
          onMouseLeave={resume}
          onFocus={pause}
          onBlur={resume}
          onTouchStart={pause}
          onTouchEnd={resume}
        >
          <motion.ul
            ref={trackRef}
            className={styles.track}
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            aria-label={content.testimonialSection.title}
            tabIndex={0}
          >
            {testimonials.map((t, idx) => (
              <motion.li
                key={idx}
                className={`glass-card ${styles.testimonialCard}`}
                variants={cardVariant}
              >
                <TestimonialCardContent t={t} />
              </motion.li>
            ))}
          </motion.ul>

          {(canPrev || canNext) && (
            <div className={styles.controls}>
              <button type="button" className={styles.navBtn} onClick={() => scrollByCard(-1)} disabled={!canPrev} aria-label="Previous testimonials">
                <Icon name="chevron-left" tone="inherit" />
              </button>
              <button type="button" className={styles.navBtn} onClick={() => scrollByCard(1)} disabled={!canNext} aria-label="Next testimonials">
                <Icon name="chevron-right" tone="inherit" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
