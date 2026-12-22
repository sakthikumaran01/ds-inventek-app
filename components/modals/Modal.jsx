"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import styles from "./Modal.module.css";

/** Id for the heading inside a Modal: it names the dialog and gets focus. */
export const MODAL_TITLE_ID = "modal-title";

/**
 * A window over the page, on the browser's own <dialog>: the page behind
 * cannot be reached, Escape closes it, and focus goes back to the button that
 * opened it. Render it only while it is open.
 *
 * `view` names the screen being shown ("form", "success"). Focus moves to the
 * heading when it changes, so a screen reader hears the new screen.
 */
export default function Modal({ onClose, view, children }) {
  const ref = useRef(null);
  const openerRef = useRef(null);
  // Selecting text and letting go outside the card must not close the window.
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    openerRef.current ??= document.activeElement;
    // Browsers before 2022 have no showModal: the window still opens.
    if (!dialog.showModal) dialog.setAttribute("open", "");
    else if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      openerRef.current?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    document.getElementById(MODAL_TITLE_ID)?.focus();
  }, [view]);

  return createPortal(
    <dialog
      ref={ref}
      className={styles.overlay}
      aria-labelledby={MODAL_TITLE_ID}
      onClose={onClose}
      onPointerDown={(e) => { pressedOutside.current = e.target === ref.current; }}
      onClick={(e) => e.target === ref.current && pressedOutside.current && onClose()}
    >
      <div className={`glass-card ${styles.content}`}>
        <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close">
          ✕
        </button>
        {children}
      </div>
    </dialog>,
    document.body
  );
}
