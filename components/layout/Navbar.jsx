"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useScrollPosition } from "@/hooks/useScrollPosition";
import styles from "./Navbar.module.css";
import WhatsAppLink from "./WhatsAppLink";
import ThemeToggle, { UseDeviceTheme } from "./ThemeToggle";

export default function Navbar({ navigation, chat }) {
  const pathname = usePathname();
  const isScrolled = useScrollPosition(80);
  const isHome = pathname === "/";
  const isTransparent = isHome && !isScrolled;
  // The page the menu was opened on: going to another page closes it.
  const [menuOpenOn, setMenuOpenOn] = useState(null);
  if (menuOpenOn !== null && menuOpenOn !== pathname) setMenuOpenOn(null);
  const mobileMenuOpen = menuOpenOn === pathname;
  const setMobileMenuOpen = useCallback((open) => setMenuOpenOn(open ? pathname : null), [pathname]);

  const burgerRef = useRef(null);
  const menuRef = useRef(null);

  const closeMenu = useCallback(() => {
    setMobileMenuOpen(false);
    burgerRef.current?.focus();
  }, [setMobileMenuOpen]);

  // While the menu is open: keep the page behind still, keep keyboard focus
  // inside, close on Escape, and close if the full navigation reappears.
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector("button")?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") closeMenu();
      if (e.key !== "Tab" || !menuRef.current) return;
      const items = menuRef.current.querySelectorAll("a[href], button");
      const first = items[0];
      const last = items[items.length - 1];
      if (!menuRef.current.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const wide = window.matchMedia?.("(min-width: 961px)");
    const onWide = (e) => e.matches && setMobileMenuOpen(false);
    document.addEventListener("keydown", onKey);
    wide?.addEventListener?.("change", onWide);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      wide?.removeEventListener?.("change", onWide);
    };
  }, [mobileMenuOpen, closeMenu, setMobileMenuOpen]);

  const { navLinks, ctaButton: cta } = navigation;
  // Section pages (e.g. /courses/quad-bot) keep their parent link highlighted.
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
    <nav
      className={`${styles.navbar} ${isScrolled ? styles.scrolled : ""} ${isTransparent ? `${styles.transparent} theme-dark` : ""}`}
    >
      <div className={styles.navInner}>
        <Link href="/" className={styles.navLogo}>
          <Image src="/logo.png" alt="" width={36} height={36} className={styles.logoIcon} />
          <span className={styles.logoText}>DS <span>INVENTEK</span></span>
        </Link>

        <ul className={styles.navLinks}>
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link 
                href={link.href} 
                className={`${styles.navLink} ${isActive(link.href) ? styles.active : ""}`}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
                {isActive(link.href) && (
                  <div className={styles.activeIndicator} />
                )}
              </Link>
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          <WhatsAppLink chat={chat} className={styles.whatsapp} location="header" />
          <ThemeToggle />
          <div className={styles.ctaWrap}>
            <Link href={cta.href} className={`btn-primary btn-accent ${styles.ctaButton}`}>
              {cta.text}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
          </div>

          <button
            ref={burgerRef}
            className={styles.hamburger}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          </button>
        </div>

      </div>
    </nav>

    {/* Rendered at the end of the body, above everything else on the page. */}
    {mobileMenuOpen && createPortal(
      <div ref={menuRef} className={styles.mobileMenu} role="dialog" aria-modal="true" aria-label="Menu">
        <button className={styles.mobileClose} onClick={closeMenu} aria-label="Close menu">
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        {navLinks.map((link) => (
          <div key={link.href}>
            <Link
              href={link.href}
              className={`${styles.mobileLink} ${isActive(link.href) ? styles.activeMobile : ""}`}
              aria-current={isActive(link.href) ? "page" : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </Link>
          </div>
        ))}
        <div className={styles.mobileCta}>
          <Link
            href={cta.href}
            className="btn-primary btn-accent"
            onClick={() => setMobileMenuOpen(false)}
          >
            {cta.text}
          </Link>
        </div>
        <div className={styles.mobileDevice}>
          <UseDeviceTheme />
        </div>
      </div>,
      document.body
    )}
  </>
  );
}
