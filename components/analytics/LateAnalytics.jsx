"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";
import { whenIdle } from "@/lib/whenIdle";
import LinkEvents from "./LinkEvents";

// In a file of its own (4 KB): it arrives just after the page has started.
const WebVitals = dynamic(() => import("./WebVitals"), { ssr: false });

const SIGNS_OF_USE = ["scroll", "pointerdown", "pointermove", "keydown"];
const AT_THE_LATEST = 6000; // ms

const addTo = (tag, values) => document.head.appendChild(Object.assign(document.createElement(tag), values));

/**
 * Google's script (about 185 KB) keeps a phone busy for a moment when it runs. The
 * file is fetched quietly once the page is finished, and runs when the visitor starts
 * to use the page or after six seconds, so it never holds up what they came for. Page
 * views, clicks and forms before that wait in the small script of Analytics.jsx.
 * Not counted: someone who leaves within six seconds without touching the page.
 */
export default function LateAnalytics({ src }) {
  const pathname = usePathname();
  const shown = useRef(null);

  useEffect(() => {
    const run = () => {
      if (![...document.scripts].some((s) => s.src === src)) addTo("script", { src, async: true });
    };
    let cancelIdle = whenIdle(() => {
      const rel = document.createElement("link").relList?.supports?.("prefetch") ? "prefetch" : "preload";
      addTo("link", { rel, as: "script", href: src });
    });
    const go = (event) => {
      stopWaiting();
      // A tap on a link may open another page, WhatsApp or the phone: run it at once.
      if (event?.type === "pointerdown" && event.target.closest?.("a[href]")) run();
      else {
        cancelIdle();
        cancelIdle = whenIdle(run);
      }
    };
    const timer = setTimeout(go, AT_THE_LATEST);
    const stopWaiting = () => {
      clearTimeout(timer);
      SIGNS_OF_USE.forEach((name) => window.removeEventListener(name, go));
    };
    SIGNS_OF_USE.forEach((name) => window.addEventListener(name, go, { passive: true }));
    return () => { stopWaiting(); cancelIdle(); };
  }, [src]);

  // Google's script counts the page it starts on and every page after that, so only
  // the pages someone has left before it arrived are counted here.
  useEffect(() => {
    const left = shown.current;
    shown.current = { pathname, page_location: window.location.href, page_title: document.title };
    if (left && left.pathname !== pathname && !window.google_tag_manager) {
      trackEvent("page_view", { page_location: left.page_location, page_title: left.page_title });
    }
  }, [pathname]);

  return (
    <>
      <LinkEvents />
      <WebVitals />
    </>
  );
}
