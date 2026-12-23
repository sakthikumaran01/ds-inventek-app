import { getImageProps } from "next/image";
import EagerPhoto from "./EagerPhoto";

/**
 * A photo from public/images: the same small AVIF/WebP copies as next/image makes
 * (same `src`, `sizes`, `fill`, `quality`), but as plain HTML. next/image also runs
 * 9 KB of code in the browser for every photo, which this site does not need.
 * Photos load when they come near the screen; `first` is for the main photo at the
 * top of a page, which loads straight away and before other files.
 */
export default function Photo({ first = false, ...props }) {
  const { props: img } = getImageProps({ ...props, ...(first && { loading: "eager", fetchPriority: "high" }) });
  // Next.js makes the description transparent; without its browser code it would stay
  // so when a photo does not load.
  img.style = { ...img.style, color: undefined };
  if (img.loading !== "lazy") return <EagerPhoto {...img} alt={props.alt} />;
  // eslint-disable-next-line @next/next/no-img-element -- see above
  return <img {...img} alt={props.alt} />;
}
