"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import styles from "./CourseCard.module.css";
import { usePointerFine } from "@/hooks/usePointerFine";
import Icon from "@/components/ui/Icon";

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

/**
 * Card for the "Robotics Sports Training" programme on the
 * /courses listing page. Deliberately does not use CourseCard or any
 * stage logic — it has no stage and must never read
 * as "Stage 4" alongside the three stages of the programme. It uses the
 * same markup and CourseCard.module.css classes so it matches in size and look.
 */
export default function SportsProgramCard({ program, delay = 0 }) {
  const isPointerFine = usePointerFine();

  return (
    <motion.div
      className={styles.courseCard}
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: parseFloat(delay) || 0 }}
      whileHover={isPointerFine ? { y: -6, transition: { duration: 0.25, ease: "easeOut" } } : undefined}
    >
      <Link href={`/courses/${program.slug}`} className={styles.courseCardBg}>
        <div className={styles.media}>
          {/* Behind the photo, so the card is never blank while it loads */}
          <div className={styles.holo} aria-hidden="true">
            <Icon name="trophy" tone="inherit" strokeWidth={1.25} />
          </div>
          <Image
            src={program.image}
            alt={program.imageAlt || "DS Inventek robotics sports training"}
            fill
            loading="eager"
            sizes="(max-width: 860px) 100vw, 37rem"
            className={styles.courseCardImage}
          />
          <div className={styles.courseCardOverlay} />
          <span className={`${styles.courseLevel} level-sports`}>
            <Icon name="trophy" tone="inherit" strokeWidth={2.25} />
            {program.eyebrow}
          </span>
        </div>
        <div className={styles.courseCardContent}>
          <h3 className={styles.courseName}>{program.title}</h3>
          {program.tagline && <p className={styles.courseDesc}>{program.tagline}</p>}
          <div className={styles.courseMeta}>
            <span className={styles.courseDuration}>
              <Icon name="layers" tone="inherit" /> {program.events.length} event types
            </span>
            <span className={styles.courseCta}>
              Details <Icon name="arrow-right" tone="inherit" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
