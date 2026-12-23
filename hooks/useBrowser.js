"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/** False in the server's HTML, true once the page's scripts run. */
export const useScriptsReady = () => useSyncExternalStore(never, () => true, () => false);

const REDUCED = "(prefers-reduced-motion: reduce)";
const watchMotion = (onChange) => {
  const query = window.matchMedia?.(REDUCED);
  query?.addEventListener?.("change", onChange);
  return () => query?.removeEventListener?.("change", onChange);
};

/** Whether things may move by themselves. False until the scripts run. */
export const useMotionAllowed = () =>
  useSyncExternalStore(watchMotion, () => !window.matchMedia?.(REDUCED).matches, () => false);
