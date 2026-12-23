"use client";

import { useEffect, useState } from "react";
import { CircleCheck, Moon, Smartphone, Sun } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { THEME_EVENT, chooseTheme, getSavedTheme, watchTheme } from "@/lib/theme";
import styles from "./ThemeToggle.module.css";

/**
 * Sun / moon button in the header. Both states are in the HTML and CSS shows
 * the right one, so the server does not need to know the visitor's theme.
 */
export default function ThemeToggle() {
  useEffect(() => watchTheme(), []);

  const toggle = () => chooseTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");

  return (
    <button type="button" className={styles.toggle} onClick={toggle} data-theme-toggle>
      <span className={styles.whenDark}>
        <Glyph icon={Sun} tone="inherit" />
        <span className="sr-only">Switch to light mode</span>
      </span>
      <span className={styles.whenLight}>
        <Glyph icon={Moon} tone="inherit" />
        <span className="sr-only">Switch to dark mode</span>
      </span>
    </button>
  );
}

/** Menu option that forgets the saved choice. Pressed = already following the device. */
export function UseDeviceTheme() {
  const [followsDevice, setFollowsDevice] = useState(true);

  useEffect(() => {
    const update = () => setFollowsDevice(!getSavedTheme());
    update();
    window.addEventListener(THEME_EVENT, update);
    return () => window.removeEventListener(THEME_EVENT, update);
  }, []);

  return (
    <button type="button" className={styles.device} aria-pressed={followsDevice} onClick={() => chooseTheme(null)}>
      <Glyph icon={followsDevice ? CircleCheck : Smartphone} tone="inherit" />
      Use device setting
    </button>
  );
}
