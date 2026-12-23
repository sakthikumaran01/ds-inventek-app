import Link from "next/link";
import styles from "./CtaBanner.module.css";

export default function CtaBanner({
  title,
  subtitle,
  primaryText,
  primaryHref = "/courses",
  secondaryText,
  secondaryHref = "/contact",
  primaryBtnClass = "btn-white",
  secondaryBtnClass = "btn-ghost",
}) {
  return (
    <section className={styles.ctaBanner}>
      <div className={styles.ctaInner}>
        <h2 className={styles.ctaTitle} data-reveal>
          {title}
        </h2>
        {subtitle && (
          <p className={styles.ctaSub} data-reveal>
            {subtitle}
          </p>
        )}
        <div className={styles.ctaBtns} data-reveal>
          <Link href={primaryHref} className={primaryBtnClass}>
            {primaryText}
          </Link>
          {secondaryText && (
            <Link href={secondaryHref} className={secondaryBtnClass}>
              {secondaryText}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
