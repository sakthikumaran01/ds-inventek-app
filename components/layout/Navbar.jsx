"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useScrollPosition } from "@/hooks/useScrollPosition";
import styles from "./Navbar.module.css";
import content from "@/data/content.json";
import WhatsAppLink from "./WhatsAppLink";
import ThemeToggle, { UseDeviceTheme } from "./ThemeToggle";

export default function Navbar() {
  const pathname = usePathname();
  const isScrolled = useScrollPosition(80);
  const isHome = pathname === "/";
  const isTransparent = isHome && !isScrolled;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Mount flag — needed for React Portal (avoids SSR mismatch)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const burgerRef = useRef(null);
  const menuRef = useRef(null);

  const closeMenu = useCallback(() => {
    setMobileMenuOpen(false);
    burgerRef.current?.focus();
  }, []);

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
    const wide = window.matchMedia?.("(min-width: 861px)");
    const onWide = (e) => e.matches && setMobileMenuOpen(false);
    document.addEventListener("keydown", onKey);
    wide?.addEventListener?.("change", onWide);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      wide?.removeEventListener?.("change", onWide);
    };
  }, [mobileMenuOpen, closeMenu]);

  const navLinks = content.navigation.navLinks;
  const cta = content.navigation.ctaButton;
  // Section pages (e.g. /courses/quad-bot) keep their parent link highlighted.
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
    <motion.nav 
      className={`${styles.navbar} ${isScrolled ? styles.scrolled : ""} ${isTransparent ? `${styles.transparent} theme-dark` : ""}`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <div className={styles.navInner}>
        <Link href="/" className={styles.navLogo}>
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <Image src="/logo.png" alt="DS Inventek" width={36} height={36} className={styles.logoIcon} />
          </motion.div>
          <span className={styles.logoText}>DS <span>INVENTEK</span></span>
        </Link>

        <ul className={styles.navLinks}>
          {navLinks.map((link, idx) => (
            <motion.li 
              key={link.href}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 + 0.2 }}
            >
              <Link 
                href={link.href} 
                className={`${styles.navLink} ${isActive(link.href) ? styles.active : ""}`}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
                {isActive(link.href) && (
                  <motion.div 
                    className={styles.activeIndicator}
                    layoutId="activeNav"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            </motion.li>
          ))}
        </ul>

        <div className={styles.actions}>
          <WhatsAppLink className={styles.whatsapp} location="header" />
          <ThemeToggle />
          <motion.div
            className={styles.ctaWrap}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link href={cta.href} className={`btn-primary btn-accent ${styles.ctaButton}`}>
              {cta.text}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
          </motion.div>

          <button
            ref={burgerRef}
            className={styles.hamburger}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            <motion.svg 
              width="24" 
              height="24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              viewBox="0 0 24 24"
              animate={{ rotate: mobileMenuOpen ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <path d="M3 12h18M3 6h18M3 18h18" />
            </motion.svg>
          </button>
        </div>

      </div>
    </motion.nav>

    {/* Portal — renders at document.body so position:fixed is viewport-relative,
        not trapped inside the Framer Motion nav's transform context */}
    {mounted && createPortal(
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            ref={menuRef}
            className={styles.mobileMenu}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            <button className={styles.mobileClose} onClick={closeMenu} aria-label="Close menu">
              <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            {navLinks.map((link, idx) => (
              <motion.div
                key={link.href}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link
                  href={link.href}
                  className={`${styles.mobileLink} ${pathname === link.href ? styles.activeMobile : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className={styles.mobileCta}
            >
              <Link
                href={content.navigation.ctaButton.href}
                className="btn-primary btn-accent"
                onClick={() => setMobileMenuOpen(false)}
              >
                {content.navigation.ctaButton.text}
              </Link>
            </motion.div>
            <div className={styles.mobileDevice}>
              <UseDeviceTheme />
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
    )}
  </>
  );
}
