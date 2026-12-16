import styles from "./GovBadges.module.css";
import content from "@/data/content.json";
import Icon from "@/components/ui/Icon";

function BadgePill({ badge }) {
  return (
    <div className={styles.badgePill}>
      <span className={styles.badgeIcon} aria-hidden="true"><Icon name={badge.icon} tone="inherit" /></span>
      <div className={styles.badgeText}>
        <span className={styles.badgeTitle}>{badge.title}</span>
        <span className={styles.badgeSub}>{badge.subtitle}</span>
      </div>
    </div>
  );
}

/**
 * Recognition badges (DPIIT, Startup India). Rendered once as a wrapping
 * row: there are only two badges, so a duplicated scrolling marquee added
 * nothing but repeated text for search engines and screen readers.
 * variant: "light" (default) or "dark" (the footer).
 */
export default function GovBadges({ limit, variant = "light" }) {
  const { label, items } = content.govBadges;
  const itemsToShow = limit ? items.slice(0, limit) : items;

  return (
    <div className={`${styles.badgesWrapper} ${variant === "dark" ? styles.dark : ""}`}>
      <span className={styles.badgesLabel}>{label}</span>
      <div className={styles.badgesRow}>
        {itemsToShow.map((badge, idx) => (
          <BadgePill key={idx} badge={badge} />
        ))}
      </div>
    </div>
  );
}
