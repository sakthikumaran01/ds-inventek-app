/** Runs `fn` once the page has loaded and the browser is idle. Returns a cancel function. */
export function whenIdle(fn) {
  let idle = 0, timer = 0;
  const go = () => {
    if (window.requestIdleCallback) idle = window.requestIdleCallback(fn, { timeout: 4000 });
    else timer = window.setTimeout(fn, 600);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
  return () => {
    window.removeEventListener("load", go);
    if (idle) window.cancelIdleCallback(idle);
    window.clearTimeout(timer);
  };
}
