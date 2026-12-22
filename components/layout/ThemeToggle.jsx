"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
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
    <button type="button" className={styles.toggle} onClick={toggle}>
      <span className={styles.whenDark}>
        <Icon name="sun" tone="inherit" />
        <span className="sr-only">Switch to light mode</span>
      </span>
      <span className={styles.whenLight}>
        <Icon name="moon" tone="inherit" />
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
      <Icon name={followsDevice ? "circle-check" : "smartphone"} tone="inherit" />
      Use device setting
    </button>
  );
}
