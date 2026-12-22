"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import styles from "./PageHero.module.css";
import { siteContent } from "@/lib/programme";

// Eyebrow label per section, so every inner page gets one without passing it.
// (Icons are kept in the data for callers that still pass them, but the
// decorative orb was removed: the site background already carries the visuals.)
const SECTION_META = {
  "/about": { eyebrow: "About DS Inventek", icon: "trophy" },
  "/services": { eyebrow: "For Schools & Institutions", icon: "school" },
  "/courses": { eyebrow: `Courses · ${siteContent.programme.grades}`, icon: "bot" },
  "/careers": { eyebrow: "Join the Team", icon: "rocket" },
  "/contact": { eyebrow: "Get in Touch", icon: "satellite" },
};

export default function PageHero({ title, subtitle, eyebrow, visual, breadcrumbs }) {
  const pathname = usePathname() || "";
  const meta = SECTION_META[Object.keys(SECTION_META).find((k) => pathname.startsWith(k))] || {};
  const label = eyebrow || meta.eyebrow;

  return (
    <section className={styles.hero}>
      <div className={`container ${styles.inner} ${visual ? styles.withVisual : ""}`}>
        <div className={styles.text}>
          {breadcrumbs}
          {label && (
            <motion.p
              className="section-eyebrow"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              {label}
            </motion.p>
          )}
          <motion.h1
            id="hero-title"
            className={styles.heroTitle}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {title}
          </motion.h1>
          <motion.p
            id="hero-sub"
            className={styles.heroSub}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {subtitle}
          </motion.p>
        </div>
        {visual && (
          <motion.div
            className={styles.visual}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.25 }}
          >
            {visual}
          </motion.div>
        )}
      </div>
    </section>
  );
}
