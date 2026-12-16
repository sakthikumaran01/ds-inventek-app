import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import CourseDetailClient from "@/components/clients/CourseDetailClient";
import CurriculumGate from "@/components/courses/CurriculumGate";
import styles from "./detail.module.css";
import content from "@/data/content.json";
import { SITE_URL, getLevelBadgeClass, getLevelIconName } from "@/lib/utils";
import Icon from "@/components/ui/Icon";
import { getCourseJsonLd, getBreadcrumbJsonLd } from "@/lib/structuredData";

export async function generateStaticParams() {
  return content.courses.list.map((course) => ({
    slug: course.id,
  }));
}

export async function generateMetadata({ params }) {
  const course = content.courses.list.find(c => c.id === params.slug);
  if (!course) return {};

  return {
    title: `${course.name} Course | DS Inventek`,
    description: course.desc,
    keywords: `robotics, ${course.name}, STEM courses, robotics classes Puducherry, online robotics course India, robotics for Grades 6 to 9`,
    alternates: {
      canonical: `/courses/${course.id}`,
    },
  };
}

// The high-level facts shown to everyone; the rest sit behind the form.
const HIGHLIGHT_FACTS = [
  { label: "Who it's for", icon: "users" },
  { label: "Length", icon: "calendar" },
  { label: "Final project", icon: "target" },
  { label: "Next step", icon: "rocket" },
];

// Shown in place of a photo for courses that don't have one yet.
const COURSE_ICONS = {
  "balance-bot": "gauge",
  "crazyflie-drone": "drone",
  dogzilla: "dog",
  mechdog: "cog",
};

/** "Season 1 · Spark: voltage, current…" → { title: "Season 1 · Spark", detail: "voltage, current…" } */
function splitModule(text) {
  const i = text.indexOf(":");
  return i > 0 && i < 60
    ? { title: text.slice(0, i).trim(), detail: text.slice(i + 1).trim() }
    : { title: text, detail: "" };
}

export default function CourseDetailPage({ params }) {
  const course = content.courses.list.find(c => c.id === params.slug);

  if (!course) {
    notFound();
  }

  const courseJsonLd = getCourseJsonLd(course);
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", url: SITE_URL },
    { name: "Courses", url: `${SITE_URL}/courses` },
    { name: course.name, url: `${SITE_URL}/courses/${course.id}` },
  ]);

  const highlights = HIGHLIGHT_FACTS
    .map((h) => ({ ...h, value: course.facts?.find((f) => f.label === h.label)?.value }))
    .filter((h) => h.value);
  const modules = course.modules.map(splitModule);
  const whatsappText = encodeURIComponent(`Hi DS Inventek, I'd like to know the fee and batch timings for ${course.shortName}.`);

  return (
    <div className={styles.wrapper}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <section className={styles.heroSection}>
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className="container">
          <nav className={styles.navBreadcrumb} aria-label="Breadcrumb">
            <Link href="/courses">Courses</Link>
            <span aria-hidden="true">/</span>
            <span>{course.shortName}</span>
          </nav>

          <div className={styles.heroGrid}>
            <div className={styles.heroContent}>
              <div className={styles.badgeRow}>
                <span className={`${styles.levelBadge} ${getLevelBadgeClass(course.level)}`}>
                  <Icon name={getLevelIconName(course.level)} tone="inherit" strokeWidth={2.25} />
                  {course.level}
                </span>
                <span className={styles.chip}><Icon name="clock" tone="inherit" /> {course.duration}</span>
                {course.kit?.length > 0 && (
                  <span className={styles.chip}><Icon name="package" tone="inherit" /> Hardware kit included</span>
                )}
                {course.track === "specialist" && (
                  <span className={styles.chip}><Icon name="microchip" tone="inherit" /> Specialist pathway</span>
                )}
              </div>
              <h1 className={styles.title}>{course.name}</h1>
              <p className={styles.introText}>{course.desc}</p>

              <div className={styles.ctaWrapper}>
                <CourseDetailClient courseName={course.name} />
                <a href="#curriculum" className="btn-ghost">
                  <Icon name="file-text" tone="inherit" /> Full curriculum (PDF)
                </a>
                <a
                  href={`https://wa.me/${content.company.whatsappNumber}?text=${whatsappText}`}
                  className={styles.waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="message-circle" tone="inherit" /> Ask fee on WhatsApp
                </a>
              </div>
            </div>

            {!course.image && (
              <div className={styles.holo} aria-hidden="true">
                <div className={styles.holoRing} />
                <div className={styles.holoRing2} />
                <Icon name={COURSE_ICONS[course.id] || "bot"} tone="inherit" className={styles.holoIcon} strokeWidth={1.25} />
              </div>
            )}
            {course.image && (
              <div className={styles.heroMedia}>
                <div className={styles.imageFrame}>
                  <Image
                    src={course.image}
                    alt={course.imageAlt || course.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className={styles.image}
                    priority
                  />
                </div>
                <span className={styles.cornerTL} aria-hidden="true" />
                <span className={styles.cornerBR} aria-hidden="true" />
              </div>
            )}
          </div>

          {highlights.length > 0 && (
            <dl className={styles.highlights}>
              {highlights.map((h) => (
                <div key={h.label} className={styles.highlight}>
                  <dt><Icon name={h.icon} tone="inherit" /> {h.label}</dt>
                  <dd>{h.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <section className={styles.contentSection}>
        <div className="container">
          <div className={styles.overviewGrid}>
            <div>
              <p className="section-eyebrow">Overview</p>
              <h2 className={styles.sectionHeader}>What students do in this course</h2>
              <p className={styles.longDesc}>{course.longDesc}</p>
            </div>
            <div className={`glass-card ${styles.journeyCard}`}>
              <h3><Icon name="route" tone="inherit" /> The journey at a glance</h3>
              <ol className={styles.journey}>
                {modules.map((m, idx) => (
                  <li key={m.title}>
                    <span className={styles.journeyDot}>{String(idx + 1).padStart(2, "0")}</span>
                    <span>{m.title}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className={styles.gateSection}>
            <p className="section-eyebrow">Full curriculum</p>
            <h2 className={styles.sectionHeader}>Every season, skill and Showdown</h2>
            <CurriculumGate courseId={course.id} courseName={course.shortName}>
              <div className={styles.fullGrid}>
                <div className={`glass-card ${styles.modulesCard}`}>
                  <h3>Detailed syllabus</h3>
                  <ul className={styles.modulesList}>
                    {modules.map((m) => (
                      <li key={m.title} className={styles.moduleItem}>
                        <span className={styles.bullet}><Icon name="chevron-right" tone="inherit" /></span>
                        <span>
                          <strong>{m.title}</strong>
                          {m.detail && <> — {m.detail}</>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.sideStack}>
                  {course.facts?.length > 0 && (
                    <div className={`glass-card ${styles.factsCard}`}>
                      <h3>Course at a glance</h3>
                      <dl className={styles.factsList}>
                        {course.facts.map((fact) => (
                          <div key={fact.label} className={styles.factRow}>
                            <dt>{fact.label}</dt>
                            <dd>{fact.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}

                  {course.kit?.length > 0 && (
                    <div className={`glass-card ${styles.factsCard}`}>
                      <h3>What&apos;s in the kit</h3>
                      <ul className={styles.modulesList}>
                        {course.kit.map((item) => (
                          <li key={item} className={styles.moduleItem}>
                            <span className={styles.bullet}><Icon name="circle-check" tone="inherit" /></span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                      {course.kitNote && <p className={styles.kitNote}>{course.kitNote}</p>}
                    </div>
                  )}
                </div>
              </div>
            </CurriculumGate>
          </div>

          <div className={`glass-card ${styles.trustCard}`}>
            <div>
              <h4><Icon name="shield-check" tone="inherit" /> Reserve a seat with no payment today</h4>
              <p>Register your interest and we&apos;ll call within 24 hours with the fee, batch timings and a free demo slot.</p>
            </div>
            <div className={styles.trustStrip}>
              <span><Icon name="badge-check" tone="inherit" /> DPIIT recognised</span>
              <span><Icon name="trophy" tone="inherit" /> Taught by world champions</span>
              <span><Icon name="award" tone="inherit" /> Completion certificate</span>
              {course.kit?.length > 0 && <span><Icon name="package" tone="inherit" /> Kit is yours to keep</span>}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
