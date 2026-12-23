"use client";

import { useEffect } from "react";
import WhatsAppLink from "./WhatsAppLink";
import styles from "./FloatingWhatsApp.module.css";

const FIELDS = "input, select, textarea";

/**
 * WhatsApp button in the bottom corner. It only shows on screens with an empty
 * margin beside the page content, so it can never cover anything. On all
 * smaller screens the same link sits in the header instead (see Navbar).
 * Both are hidden while the visitor is filling in a form field.
 */
export default function FloatingWhatsApp({ chat }) {
  useEffect(() => {
    const root = document.documentElement;
    const mark = (el) => root.toggleAttribute("data-field-focus", Boolean(el?.matches?.(FIELDS)));
    const update = (e) => mark(e.type === "focusin" ? e.target : e.relatedTarget);
    mark(document.activeElement); // a field may be in use before this script starts
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
      root.removeAttribute("data-field-focus");
    };
  }, []);

  return (
    <WhatsAppLink chat={chat} className={styles.floatingBtn} location="floating_button">
      <span className={styles.label}>Chat with Us</span>
    </WhatsAppLink>
  );
}
