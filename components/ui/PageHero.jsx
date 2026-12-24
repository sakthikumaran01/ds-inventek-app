import styles from "./PageHero.module.css";
import { siteContent } from "@/lib/programme";

// Eyebrow label per section, so every inner page gets one without writing it.
const EYEBROWS = {
  about: "About DS Inventek",
  services: "For Schools & Institutions",
  courses: `Courses · ${siteContent.programme.grades}`,
  products: "Our products",
  careers: "Join the Team",
  contact: "Get in Touch",
};

/** Page header. `section` picks the label above the title (see EYEBROWS). */
export default function PageHero({ title, subtitle, section, breadcrumbs }) {
  return (
    <section className={styles.hero}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.text}>
          {breadcrumbs}
          {EYEBROWS[section] && <p className="section-eyebrow">{EYEBROWS[section]}</p>}
          <h1 id="hero-title" className={styles.heroTitle}>{title}</h1>
          <p id="hero-sub" className={styles.heroSub}>{subtitle}</p>
        </div>
      </div>
    </section>
  );
}
