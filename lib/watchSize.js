/**
 * Runs `onSize` once `el` has its size, and again when the size changes. The
 * browser calls it after it has laid out the page, so measuring inside `onSize`
 * costs nothing; measuring as soon as the page's scripts start would make a phone
 * lay out the page an extra time. Returns a function that stops it.
 */
export function watchSize(el, onSize) {
  if (typeof ResizeObserver === "undefined") {
    onSize();
    window.addEventListener("resize", onSize);
    return () => window.removeEventListener("resize", onSize);
  }
  const observer = new ResizeObserver(onSize);
  observer.observe(el);
  return () => observer.disconnect();
}
