"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { whenIdle } from "@/lib/whenIdle";
import LinkEvents from "./LinkEvents";

const WebVitals = dynamic(() => import("./WebVitals"), { ssr: false });

/**
 * Fetches Google's script (about 150 KB) once the page is finished, so it never
 * holds up what the visitor came for. Clicks and forms before that are not lost:
 * the small script in Analytics.jsx keeps them until Google's arrives.
 */
export default function LateAnalytics({ src }) {
  const [pageFinished, setPageFinished] = useState(false);

  useEffect(() => whenIdle(() => setPageFinished(true)), []);

  useEffect(() => {
    if (!pageFinished || [...document.scripts].some((s) => s.src === src)) return;
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    document.head.appendChild(script);
  }, [pageFinished, src]);

  return (
    <>
      <LinkEvents />
      {pageFinished && <WebVitals />}
    </>
  );
}
