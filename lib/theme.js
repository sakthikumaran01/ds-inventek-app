/**
 * Dark and light mode. Colours are in app/theme.css; this file decides which
 * set is used:
 *  - a choice saved on this device wins,
 *  - otherwise the device setting is followed, also when it changes later.
 * `data-theme` on <html> holds the result. Without JavaScript the attribute is
 * missing and theme.css follows the device setting by itself.
 */
const STORAGE_KEY = "theme";
const DEVICE_LIGHT = "(prefers-color-scheme: light)";

/** Sent on `window` after the theme or the saved choice changes. */
export const THEME_EVENT = "themechange";

/** Browser toolbar colours: the page backgrounds of theme.css. */
export const THEME_COLORS = { light: "#F5F8FD", dark: "#050A18" };

// Runs in <head> before the first paint, so the wrong theme never flashes.
export const THEME_SCRIPT = `(function(d,t,m){try{t=localStorage.getItem("${STORAGE_KEY}")}catch(e){}
if(t!="light"&&t!="dark")t=0;d.documentElement.dataset.theme=t||(matchMedia("${DEVICE_LIGHT}").matches?"light":"dark");
if(t){m=d.createElement("meta");m.name="theme-color";m.id="theme-color";m.content=t=="light"?"${THEME_COLORS.light}":"${THEME_COLORS.dark}";d.head.prepend(m)}})(document)`;

const valid = (theme) => (theme === "light" || theme === "dark" ? theme : null);

// Keeps the choice for this visit when the browser blocks storage.
let unsaved = null;

export function getSavedTheme() {
  try {
    return valid(window.localStorage.getItem(STORAGE_KEY)) || unsaved;
  } catch {
    return unsaved;
  }
}

/** Puts the right theme on the page. Safe to call at any time. */
export function applyTheme() {
  const root = document.documentElement;
  const saved = getSavedTheme();
  const theme = saved || (window.matchMedia(DEVICE_LIGHT).matches ? "light" : "dark");

  if (root.dataset.theme !== theme) {
    root.setAttribute("data-theme-switching", "");
    root.dataset.theme = theme;
    requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute("data-theme-switching")));
  }

  // The first matching tag wins, so ours goes in front of the two in layout.jsx.
  let meta = document.getElementById("theme-color");
  if (!saved) meta?.remove();
  else {
    if (!meta) {
      meta = Object.assign(document.createElement("meta"), { name: "theme-color", id: "theme-color" });
      document.head.prepend(meta);
    }
    meta.content = THEME_COLORS[theme];
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

/** Saves the visitor's choice. `null` goes back to the device setting. */
export function chooseTheme(theme) {
  unsaved = valid(theme);
  try {
    if (unsaved) window.localStorage.setItem(STORAGE_KEY, unsaved);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
  applyTheme();
}

/** Follows the device setting, and a choice made in another tab. */
export function watchTheme() {
  const device = window.matchMedia(DEVICE_LIGHT);
  const onStorage = (e) => {
    if (e.key !== STORAGE_KEY && e.key !== null) return;
    unsaved = null;
    applyTheme();
  };
  applyTheme();
  device.addEventListener("change", applyTheme);
  window.addEventListener("storage", onStorage);
  return () => {
    device.removeEventListener("change", applyTheme);
    window.removeEventListener("storage", onStorage);
  };
}
