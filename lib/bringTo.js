/**
 * Moves the visitor to a part of the page: keyboard, screen reader and view.
 * Safari does not reliably scroll to an element that receives focus, so the
 * scrolling is done separately.
 */
export function bringTo(element, block = "center") {
  element?.focus({ preventScroll: true });
  element?.scrollIntoView?.({ block });
}
