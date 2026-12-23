import { getImageProps } from "next/image";
import EagerPhoto from "./EagerPhoto";

/**
 * A photo from public/images: the same small AVIF/WebP copies as next/image makes
 * (same `src`, `sizes`, `fill`, `quality`), but as plain HTML. next/image also runs
 * 9 KB of code in the browser for every photo, which this site does not need.
 * Photos load when they come near the screen; `first` is for the main photo at the
 * top of a page, which loads straight away and before other files. `early` is for a
 * small picture that is on screen from the start on every page (the header logo): it
 * loads straight away too, but is not announced ahead of the main photo and the fonts.
 * Do not combine `early` with `first`. Outside the header, the <picture> wrapper of an
 * `early` photo needs its own `display: contents`.
 */
export default function Photo({ first = false, early = false, ...props }) {
  const { props: img } = getImageProps({
    ...props,
    ...(early && { loading: "eager", decoding: "sync" }),
    ...(first && { loading: "eager", fetchPriority: "high" }),
  });
  // Next.js makes the description transparent; without its browser code it would stay
  // so when a photo does not load.
  img.style = { ...img.style, color: undefined };
  // Inside <picture> React writes no preload for it into the page's head, where it
  // would stand before the main photo's. The wrapper makes no box of its own (Navbar.module.css).
  if (early) return <picture><EagerPhoto {...img} alt={props.alt} /></picture>;
  if (img.loading !== "lazy") return <EagerPhoto {...img} alt={props.alt} />;
  // eslint-disable-next-line @next/next/no-img-element -- see above
  return <img {...img} alt={props.alt} />;
}
