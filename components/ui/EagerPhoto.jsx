"use client";

/**
 * An <img> that loads straight away. It is a browser component on purpose: from a
 * server component React would also download the photo on every page that merely
 * links here, when Next.js fetches this page ahead of a click.
 */
export default function EagerPhoto({ alt, ...img }) {
  // eslint-disable-next-line @next/next/no-img-element -- see Photo.jsx
  return <img {...img} alt={alt} />;
}
