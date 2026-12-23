"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";
import { whenIdle } from "@/lib/whenIdle";
import LinkEvents from "./LinkEvents";

// In a file of its own (4 KB): it arrives just after the page has started.
const WebVitals = dynamic(() => import("./WebVitals"), { ssr: false });

const SIGNS_OF_USE = ["scroll", "pointerdown", "pointermove", "keydown"];
const AT_THE_LATEST = 6000; // ms

/**
 * Google's script (about 185 KB) keeps a phone busy for a moment. It is fetched
 * when the visitor starts to use the page, or after six seconds, so it never holds
 * up what they came for. Page views, clicks and forms before that are not lost: the
 * small script in Analytics.jsx keeps them until Google's arrives. Only someone who
 * leaves within six seconds without touching the page is not counted.
 */
export default function LateAnalytics({ src }) {
  const [start, setStart] = useState(false);
  const pathname = usePathname();
  const shown = useRef(null);

  useEffect(() => {
    let cancelIdle = () => {};
    const go = () => {
      stopWaiting();
      cancelIdle = whenIdle(() => setStart(true));
    };
    const timer = setTimeout(go, AT_THE_LATEST);
    const stopWaiting = () => {
      clearTimeout(timer);
      SIGNS_OF_USE.forEach((name) => window.removeEventListener(name, go));
    };
    SIGNS_OF_USE.forEach((name) => window.addEventListener(name, go, { passive: true }));
    return () => { stopWaiting(); cancelIdle(); };
  }, []);

  useEffect(() => {
    if (!start || [...document.scripts].some((s) => s.src === src)) return;
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    document.head.appendChild(script);
  }, [start, src]);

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
