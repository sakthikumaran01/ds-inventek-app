import Image from "next/image";
import Link from "next/link";
import CourseDetailClient from "@/components/clients/CourseDetailClient";
// Same layout as the course pages, plus a few styles of its own for the events grid.
import detail from "../[slug]/detail.module.css";
import styles from "./roboticsSports.module.css";
import { siteContent as content, getFact } from "@/lib/programme";
import { SITE_URL } from "@/lib/utils";
import Icon from "@/components/ui/Icon";
import { getBreadcrumbJsonLd } from "@/lib/structuredData";

export const metadata = {
  title: content.meta.roboticsSports.title,
  description: content.meta.roboticsSports.description,
  keywords: content.meta.roboticsSports.keywords,
  alternates: {
    canonical: "/courses/robotics-sports-training",
  },
};

const FLAGSHIP_ID = "robo-war";

export default function RoboticsSportsTrainingPage() {
  const program = content.roboticsSports;
  const flagship = program.events.find((e) => e.id === FLAGSHIP_ID);
  const others = program.events.filter((e) => e.id !== FLAGSHIP_ID);

  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", url: SITE_URL },
    { name: "Courses", url: `${SITE_URL}/courses` },
    { name: program.title, url: `${SITE_URL}/courses/${program.slug}` },
  ]);

  const whatsappText = encodeURIComponent(`Hi DS Inventek, I'd like to know more about ${program.title}.`);

  const highlights = [
    { icon: "users", label: "Who it's for", value: "Students who have completed Stage 1" },
    { icon: "calendar", label: "When", value: getFact("eventsStart") },
    { icon: "globe", label: "Beyond training", value: content.programme.events[2].text },
    { icon: "trophy", label: "Flagship", value: "Robo War, the event our founders won the world title in" },
  ];

  return (
    <div className={detail.wrapper}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <section className={detail.heroSection}>
        <div className="container">
          <nav className={detail.navBreadcrumb} aria-label="Breadcrumb">
            <Link href="/courses">Courses</Link>
            <span aria-hidden="true">/</span>
            <span>{program.title}</span>
          </nav>

          <div className={detail.heroGrid}>
            <div className={detail.heroContent}>
              <div className={detail.badgeRow}>
                <span className={`${detail.levelBadge} level-sports`}>
                  <Icon name="trophy" tone="inherit" strokeWidth={2.25} />
                  {program.eyebrow}
                </span>
                <span className={detail.chip}>
                  <Icon name="layers" tone="inherit" /> {program.events.length} event types
                </span>
              </div>
              <h1 className={detail.title}>{program.title}</h1>
              <p className={detail.introText}>{program.overview}</p>

              <div className={detail.ctaWrapper}>
                <CourseDetailClient courseName={program.title} />
                <a href="#events" className="btn-ghost">
                  <Icon name="target" tone="inherit" /> See the events
                </a>
                <a
                  href={`https://wa.me/${content.company.whatsappNumber}?text=${whatsappText}`}
                  className={detail.waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="message-circle" tone="inherit" /> Ask on WhatsApp
                </a>
              </div>
            </div>

            <div className={detail.heroMedia}>
              <div className={detail.imageFrame}>
                <Image
                  src={program.image}
                  alt={program.imageAlt || "DS Inventek robotics sports training"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className={detail.image}
                  priority
                />
              </div>
              <span className={detail.cornerTL} aria-hidden="true" />
              <span className={detail.cornerBR} aria-hidden="true" />
            </div>
          </div>

          <dl className={detail.highlights}>
            {highlights.map((h) => (
              <div key={h.label} className={detail.highlight}>
                <dt><Icon name={h.icon} tone="inherit" /> {h.label}</dt>
                <dd>{h.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={detail.contentSection} id="events">
        <div className="container">
          <p className="section-eyebrow">The training</p>
          <h2 className={detail.sectionHeader}>Robotics events and international exposure</h2>
          <ul className={`card-grid ${styles.eventGrid}`}>
            {content.programme.events.map((item) => (
              <li key={item.title} className={`glass-card ${styles.eventTile}`}>
                <span className={styles.eventIcon} aria-hidden="true">
                  <Icon name={item.icon} tone="inherit" />
                </span>
                <h3 className={styles.eventName}>{item.title}</h3>
                <p className={styles.eventDesc}>{item.text}</p>
              </li>
            ))}
          </ul>
          <p className={styles.expensesNote}>{getFact("eventsExpenses")}</p>

          <p className="section-eyebrow">Event types</p>
          <h2 className={detail.sectionHeader}>Examples of robotics events</h2>
          <p className={styles.eventsIntro}>{program.eventsIntro}</p>

          {flagship && (
            <article className={`glass-card ${styles.flagship}`}>
              {flagship.image && (
                <div className={styles.flagshipMedia}>
                  <Image
                    src={flagship.image}
                    alt={flagship.imageAlt || flagship.name}
                    fill
                    sizes="(max-width: 860px) 100vw, 520px"
                    className={styles.flagshipImage}
                  />
                </div>
              )}
              <div className={styles.flagshipBody}>
                <span className={styles.flagshipTag}>
                  <Icon name="star" tone="inherit" /> Flagship event
                </span>
                <h3 className={styles.flagshipName}>
                  <Icon name={flagship.icon || "swords"} tone="inherit" /> {flagship.name}
                </h3>
                <p>{flagship.description}</p>
              </div>
            </article>
          )}

          <ul className={`card-grid ${styles.eventGrid}`}>
            {others.map((event) => (
              <li key={event.id} className={`glass-card ${styles.eventTile}`}>
                <span className={styles.eventIcon} aria-hidden="true">
                  <Icon name={event.icon || "bot"} tone="inherit" />
                </span>
                <h3 className={styles.eventName}>{event.name}</h3>
                <p className={styles.eventDesc}>{event.description}</p>
              </li>
            ))}
          </ul>
          {program.moreEventsNote && <p className={styles.moreEventsNote}>{program.moreEventsNote}</p>}

          <div className={`glass-card ${detail.trustCard}`}>
            <div>
              <h4><Icon name="shield-check" tone="inherit" /> Talk to a mentor</h4>
              <p>Register your interest and we&apos;ll contact you within 24 hours to discuss the student&apos;s grade and interests. {getFact("fees")}</p>
            </div>
            <div className={detail.trustStrip}>
              <span><Icon name="badge-check" tone="inherit" /> DPIIT recognised</span>
              <span><Icon name="trophy" tone="inherit" /> From the 2024 world-champion team</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
