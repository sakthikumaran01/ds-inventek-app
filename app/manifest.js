import { THEME_COLORS } from "@/lib/theme";
import { pageMetadata } from "@/lib/pages";

/**
 * Name, colours and icons for a phone's home screen. `display: "browser"` keeps
 * it a normal bookmark: no install pop-up, no app window.
 */
export default function manifest() {
  return {
    name: "DS Inventek",
    short_name: "DS Inventek",
    description: pageMetadata("/").description,
    lang: "en-IN",
    start_url: "/",
    display: "browser",
    background_color: THEME_COLORS.dark,
    theme_color: THEME_COLORS.dark,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
