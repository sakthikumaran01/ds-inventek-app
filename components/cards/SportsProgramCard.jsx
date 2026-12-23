import Link from "next/link";
import Photo from "@/components/ui/Photo";
import styles from "./CourseCard.module.css";
import Icon from "@/components/ui/Icon";

/**
 * Card for the "Robotics Sports Training" programme on the
 * /courses listing page. Deliberately does not use CourseCard or any
 * stage logic — it has no stage and must never read
 * as "Stage 4" alongside the three stages of the programme. It uses the
 * same markup and CourseCard.module.css classes so it matches in size and look.
 */
export default function SportsProgramCard({ program }) {
  return (
    <div className={styles.courseCard} data-reveal>
      <Link href={`/courses/${program.slug}`} className={styles.courseCardBg}>
        <div className={styles.media}>
          {/* Behind the photo, so the card is never blank while it loads */}
          <div className={styles.holo} aria-hidden="true">
            <Icon name="trophy" tone="inherit" strokeWidth={1.25} />
          </div>
          <Photo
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
    </div>
  );
}
