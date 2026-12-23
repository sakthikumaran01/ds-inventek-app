"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./SectionLinks.module.css";

/**
 * Jump links that stay under the header while a long page scrolls.
 * `links` is [{ label, ids }]: the link goes to the first id and is marked as
 * current while any of its ids is on screen.
 */
export default function SectionLinks({ links, label }) {
  const listRef = useRef(null);
  const [current, setCurrent] = useState(-1);

  // The section crossing a thin band a third of the way down is the current one.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const showing = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? showing.add(e.target.id) : showing.delete(e.target.id)));
      setCurrent(links.findIndex((link) => link.ids.some((id) => showing.has(id))));
    }, { rootMargin: "-33% 0px -66% 0px" });
    links.flatMap((link) => link.ids).forEach((id) => {
      const section = document.getElementById(id);
      if (section) io.observe(section);
    });
    return () => io.disconnect();
  }, [links]);

  // Keep the current link in view when the row itself scrolls sideways.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const item = list.children[current];
    const atTop = window.scrollY < window.innerHeight / 2;
    if ((!item && !atTop) || list.scrollWidth <= list.clientWidth) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({
      left: item ? item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2 : 0,
      behavior: reduced ? "auto" : "smooth",
    });
  }, [current]);

  return (
    <nav className={styles.bar} aria-label={label}>
      <ul className={styles.list} ref={listRef}>
        {links.map((link, i) => (
          <li key={link.label}>
            <a href={`#${link.ids[0]}`} className={styles.link} aria-current={i === current ? "true" : undefined}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
