"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import styles from "./PhotoWall.module.css";

/** The photos over the whole screen: arrows, arrow keys, swipe, Escape. */
function Viewer({ photos, start, onClose }) {
  const [index, setIndex] = useState(start);
  const dialogRef = useRef(null);
  const stripRef = useRef(null);
  const openerRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const strip = stripRef.current;
    openerRef.current ??= document.activeElement;
    // Browsers before 2022 have no showModal: the window still opens.
    if (!dialog.showModal) dialog.setAttribute("open", "");
    else if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    strip.scrollLeft = start * strip.clientWidth;
    return () => {
      document.body.style.overflow = "";
      openerRef.current?.focus?.({ preventScroll: true });
    };
  }, [start]);

  // After a swipe: the photo that is now in the middle.
  useEffect(() => {
    const strip = stripRef.current;
    let timer;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setIndex(Math.round(strip.scrollLeft / strip.clientWidth)), 120);
    };
    strip.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      strip.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Arrows change the photo at once, so quick presses always add up.
  const move = (by) => {
    const next = index + by;
    if (next < 0 || next >= photos.length) return;
    setIndex(next);
    stripRef.current.scrollLeft = next * stripRef.current.clientWidth;
  };

  const onKeyDown = (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    move(by);
  };

  return createPortal(
    <dialog ref={dialogRef} className={`theme-dark ${styles.viewer}`} aria-label="Photos" onClose={onClose} onKeyDown={onKeyDown}>
      <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
        <Glyph icon={X} tone="inherit" />
      </button>
      <ul ref={stripRef} className={styles.strip} tabIndex={-1}>
        {photos.map(({ caption, alt, srcSet, ...photo }, i) => (
          <li key={photo.src} className={styles.slide} aria-hidden={i !== index}>
            {/* eslint-disable-next-line @next/next/no-img-element -- see components/ui/Photo.jsx */}
            <img {...photo} style={{ "--ratio": photo.width / photo.height }} srcSet={srcSet} sizes="100vw" alt={alt} loading={Math.abs(i - index) < 2 ? "eager" : "lazy"} />
            <p>{caption}</p>
          </li>
        ))}
      </ul>
      <div className={styles.controls}>
        <button type="button" className={styles.arrow} onClick={() => move(-1)} aria-disabled={index === 0} aria-label="Previous photo">
          <Glyph icon={ChevronLeft} tone="inherit" />
        </button>
        <span className={styles.count} aria-hidden="true">{index + 1} / {photos.length}</span>
        <button type="button" className={styles.arrow} onClick={() => move(1)} aria-disabled={index === photos.length - 1} aria-label="Next photo">
          <Glyph icon={ChevronRight} tone="inherit" />
        </button>
      </div>
      <p className="sr-only" role="status">{`Photo ${index + 1} of ${photos.length}: ${photos[index].caption}`}</p>
    </dialog>,
    document.body
  );
}

/** `children` holds the small photos: buttons with `data-photo` (their number). */
export default function PhotoViewer({ photos, children }) {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const onClick = (e) => {
    const button = e.target.closest("[data-photo]");
    if (button) setOpen(Number(button.dataset.photo));
  };

  return (
    <div onClick={onClick}>
      {children}
      {open !== null && <Viewer photos={photos} start={open} onClose={close} />}
    </div>
  );
}
