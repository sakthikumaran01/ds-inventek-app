"use client";

import { useEffect, useState } from "react";
import { whenIdle } from "@/lib/whenIdle";

/**
 * True once `ref` has come near the screen and the page has loaded. The big demos
 * on /products are fetched only then, each as its own file with its own styles.
 */
export function useNear(ref, margin = "900px 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    let cancel = () => {};
    const watch = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      watch.disconnect();
      cancel = whenIdle(() => setNear(true));
    }, { rootMargin: margin });
    watch.observe(ref.current);
    return () => { watch.disconnect(); cancel(); };
  }, [ref, margin]);
  return near;
}
