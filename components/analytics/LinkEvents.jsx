"use client";

import { useEffect } from "react";
import { contactEvent, trackEvent } from "@/lib/analytics";

/** Counts clicks on every WhatsApp and phone link, wherever it is on the page. */
export default function LinkEvents() {
  useEffect(() => {
    const onClick = (e) => {
      const event = contactEvent(e.target.closest?.("a[href]"));
      if (event) trackEvent(event.name, event.params);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
