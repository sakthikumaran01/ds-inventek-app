import Link from "next/link";
import Photo from "@/components/ui/Photo";
import styles from "./CourseCard.module.css";
import Icon from "@/components/ui/Icon";
import { getLevelBadgeClass, getLevelIconName } from "@/lib/utils";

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
  id,
  slug,
}) {
  const targetSlug = slug || id;

  return (
    <div id={id} className={styles.courseCard} data-reveal>
      <Link href={`/courses/${targetSlug}`} className={styles.courseCardBg}>
        <div className={styles.media}>
          {/* Behind the photo too, so the card is never blank while it loads */}
          <div className={styles.holo} aria-hidden="true">
            <Icon name={FALLBACK_ICONS[targetSlug] || "bot"} tone="inherit" strokeWidth={1.25} />
          </div>
          {image && (
            <Photo
              src={image}
              alt={imageAlt || name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, max(26rem, 6.5rem + 17.5vw)"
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
    </div>
  );
}
