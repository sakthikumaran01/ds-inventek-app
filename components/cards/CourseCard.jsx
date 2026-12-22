"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import styles from "./CourseCard.module.css";
import { usePointerFine } from "@/hooks/usePointerFine";
import Icon from "@/components/ui/Icon";
import { getLevelBadgeClass, getLevelIconName } from "@/lib/utils";

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

// Shown in place of a photo for courses that don't have one yet.
const FALLBACK_ICONS = {
  "balance-bot": "gauge",
  "crazyflie-drone": "drone",
  dogzilla: "dog",
  mechdog: "cog",
};

/**
 * Course card: a high-level summary (level, name, one-paragraph description,
 * duration). The full syllabus and PDF live on the course page.
 */
export default function CourseCard({
  name,
  shortName,
  desc,
  level,
  duration,
  image,
  imageAlt,
  delay = 0,
  id,
  slug,
}) {
  const targetSlug = slug || id;
  const isPointerFine = usePointerFine();

  return (
    <motion.div
      id={id}
      className={styles.courseCard}
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: parseFloat(delay) || 0 }}
      whileHover={isPointerFine ? { y: -6, transition: { duration: 0.25, ease: "easeOut" } } : undefined}
    >
      <Link href={`/courses/${targetSlug}`} className={styles.courseCardBg}>
        <div className={styles.media}>
          {/* Behind the photo too, so the card is never blank while it loads */}
          <div className={styles.holo} aria-hidden="true">
            <Icon name={FALLBACK_ICONS[targetSlug] || "bot"} tone="inherit" strokeWidth={1.25} />
          </div>
          {image && (
            <Image
              src={image}
              alt={imageAlt || name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 26rem"
              className={styles.courseCardImage}
            />
          )}
          <div className={styles.courseCardOverlay} />
          <span className={`${styles.courseLevel} ${getLevelBadgeClass(level)}`}>
            <Icon name={getLevelIconName(level)} tone="inherit" strokeWidth={2.25} />
            {level}
          </span>
        </div>
        <div className={styles.courseCardContent}>
          <h3 className={styles.courseName}>{shortName || name}</h3>
          {shortName && shortName !== name && (
            <p className={styles.courseSubtitle}>{name.replace(`${shortName}: `, "")}</p>
          )}
          {desc && <p className={styles.courseDesc}>{desc}</p>}
          <div className={styles.courseMeta}>
            <span className={styles.courseDuration}>
              <Icon name="clock" tone="inherit" /> {duration}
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
