"use client";

import { useReportWebVitals } from "next/web-vitals";
import { speedEvent, trackEvent } from "@/lib/analytics";

const report = (metric) => {
  const event = speedEvent(metric);
  if (event) trackEvent(event.name, event.params);
};

/** Sends the speed real visitors get (LCP, INP, CLS) to Google Analytics. */
export default function WebVitals() {
  useReportWebVitals(report);
  return null;
}
