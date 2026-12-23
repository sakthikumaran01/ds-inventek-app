import Link from "next/link";
import Photo from "@/components/ui/Photo";
import styles from "./ServiceCard.module.css";
import Icon from "@/components/ui/Icon";

export default function ServiceCard({ icon, title, badge, desc, image, imageAlt, id, features, ctaBadge, slug }) {
  return (
    <div className={styles.cardWrapper} data-reveal>
      <Link
        id={id}
        href={`/services/${slug || id}`}
        className={`glass-card ${styles.serviceCard}`}
      >
        <div className={styles.cardImageContainer}>
          <Photo
            src={image}
            alt={imageAlt || title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={styles.cardImage}
          />
          <div className={styles.cardIconBadge} aria-hidden="true"><Icon name={icon} /></div>
          <div className={styles.imageOverlay} />
        </div>
        <span className={styles.serviceBadge}>{badge}</span>
        <h3 className={styles.serviceTitle}>{title}</h3>
        {ctaBadge && <div className={styles.ctaBadge}>{ctaBadge}</div>}
        <p className={styles.serviceDesc}>{desc}</p>

        {features && features.length > 0 && (
          <div className={styles.featuresList}>
            {features.slice(0, 4).map((feature, fidx) => (
              <div key={fidx} className={styles.featureItem}>
                <span className={styles.featureBullet}>✓</span>
                <span>{feature}</span>
              </div>
            ))}
          </div>
        )}

        <div className={styles.serviceBtn}>
          <span>Learn more</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </div>
      </Link>
    </div>
  );
}
