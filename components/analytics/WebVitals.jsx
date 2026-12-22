"use client";

import { useReportWebVitals } from "next/web-vitals";
import { speedEvent, trackEvent } from "@/lib/analytics";

// Read when the scripts start, so it is the page that was loaded.
const loadedPage = typeof window === "undefined" ? "" : window.location.pathname;

const report = (metric) => {
  const event = speedEvent(metric, loadedPage);
  if (event) trackEvent(event.name, event.params);
};

/** Sends the speed real visitors get (LCP, INP, CLS) to Google Analytics. */
export default function WebVitals() {
  useReportWebVitals(report);
  return null;
}
