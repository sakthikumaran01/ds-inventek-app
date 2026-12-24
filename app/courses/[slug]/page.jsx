import { notFound } from "next/navigation";
import Photo from "@/components/ui/Photo";
import CourseDetailClient from "@/components/clients/CourseDetailClient";
import CurriculumGate from "@/components/courses/CurriculumGate";
import styles from "./detail.module.css";
import { siteContent as content, getFact, getSeasonTopics, getStageFacts } from "@/lib/programme";
import { getLevelBadgeClass, getLevelIconName } from "@/lib/utils";
import Icon from "@/components/ui/Icon";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/ui/JsonLd";
import LastUpdated from "@/components/ui/LastUpdated";
import MentorCall from "@/components/courses/MentorCall";
import StageLinks from "@/components/courses/StageLinks";
import RelatedLinks from "@/components/ui/RelatedLinks";
import Questions from "@/components/sections/Questions";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { getPage, pageMetadata } from "@/lib/pages";
import { getCourseJsonLd } from "@/lib/structuredData";
import { whatsappHref } from "@/lib/whatsapp";

// Any other address is a real 404, not a 200 page that says "not found".
export const dynamicParams = false;

export async function generateStaticParams() {
  return content.courses.list.map((course) => ({
    slug: course.id,
  }));
}

export async function generateMetadata(props) {
  const params = await props.params;
  const course = content.courses.list.find(c => c.id === params.slug);
  return course ? pageMetadata(`/courses/${course.id}`) : {};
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

export default async function CourseDetailPage(props) {
  const params = await props.params;
  const course = content.courses.list.find(c => c.id === params.slug);

  if (!course) {
    notFound();
  }

  const path = `/courses/${course.id}`;
  const { intro } = getPage(path);

  // The three stages of the programme have seasons; specialist courses have modules.
  const isStage = Boolean(course.seasons);
  const facts = isStage ? getStageFacts(course) : course.facts || [];
  const highlights = HIGHLIGHT_FACTS
    .map((h) => ({ ...h, value: facts.find((f) => f.label === h.label)?.value }))
    .filter((h) => h.value);
  const modules = isStage
    ? course.seasons.map((s) => ({ title: `Season ${s.number} · ${s.name}`, season: s }))
    : course.modules.map(splitModule);

  return (
    <div className={styles.wrapper}>
      <JsonLd data={getCourseJsonLd(course)} />
      <section className={styles.heroSection}>
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className="container">
          <Breadcrumbs path={path} />

          <div className={styles.heroGrid}>
            <div className={styles.heroContent}>
              <div className={styles.badgeRow}>
                <span className={`${styles.levelBadge} ${getLevelBadgeClass(course.level)}`}>
                  <Icon name={getLevelIconName(course.level)} tone="inherit" strokeWidth={2.25} />
                  {course.level}
                </span>
                <span className={styles.chip}><Icon name="clock" tone="inherit" /> {course.duration}</span>
                {isStage && (
                  <>
                    <span className={styles.chip}><Icon name="circle-check" tone="inherit" /> {course.rule}</span>
                    <span className={styles.chip}><Icon name="package" tone="inherit" /> {course.kitName}</span>
                  </>
                )}
                {course.track === "specialist" && (
                  <span className={styles.chip}><Icon name="microchip" tone="inherit" /> Optional extra course</span>
                )}
              </div>
              <h1 className={styles.title}>{course.name}</h1>
              <p className={styles.introText}>{intro} {course.desc}</p>

              <div className={styles.ctaWrapper}>
                <CourseDetailClient courseName={course.name} />
                <a href="#curriculum" className="btn-ghost">
                  <Icon name="file-text" tone="inherit" /> Full curriculum (PDF)
                </a>
                <a
                  href={whatsappHref(`Hi DS Inventek, I'd like to know more about ${course.shortName} and the ${isStage ? "programme" : "course"} fee.`)}
                  className={styles.waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-location="course_page"
                >
                  <WhatsAppIcon sign /> Ask fee on WhatsApp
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
                  <Photo
                    src={course.image}
                    alt={course.imageAlt || course.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className={styles.image}
                    first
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
              {isStage && (
                <p className={`${styles.longDesc} ${styles.adapted}`}>
                  {getFact("adapted")} {getFact("safety")}
                </p>
              )}
              {!isStage && (
                <p className={`${styles.longDesc} ${styles.adapted}`}>{getFact("specialist")}</p>
              )}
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
            <h2 className={styles.sectionHeader}>{isStage ? "Every season, build and challenge" : "Every phase, skill and challenge"}</h2>
            <CurriculumGate
              courseId={course.id}
              courseName={course.shortName}
              isStage={isStage}
              phone={content.company.phone}
              downloads={isStage ? content.programme.downloads : [{ id: course.id, label: "Download PDF" }]}
            >
              <div className={styles.fullGrid}>
                <div className={`glass-card ${styles.modulesCard}`}>
                  <h3>Detailed syllabus</h3>
                  <ul className={styles.modulesList}>
                    {modules.map((m, idx) => (
                      <li key={m.title} className={styles.moduleItem}>
                        {m.season ? (
                          <details className={styles.season} id={`season-${m.season.number}`} open={idx === 0}>
                            <summary>
                              <Icon name="chevron-right" tone="inherit" />
                              <span>
                                <strong>{m.title}</strong> — {m.season.theme}
                                <span className={styles.seasonRow}><b>Builds:</b> {m.season.builds}</span>
                              </span>
                            </summary>
                            <div className={styles.seasonBody} id={`season-${m.season.number}-details`}>
                              <span className={styles.seasonRow}><b>Topics:</b> {getSeasonTopics(m.season).join("; ")}</span>
                              <span className={styles.seasonRow}><b>Season challenge:</b> {m.season.challenge}</span>
                            </div>
                          </details>
                        ) : (
                          <>
                            <span className={styles.bullet}><Icon name="chevron-right" tone="inherit" /></span>
                            <span>
                              <strong>{m.title}</strong>
                              {m.detail && <> — {m.detail}</>}
                            </span>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.sideStack}>
                  {facts.length > 0 && (
                    <div className={`glass-card ${styles.factsCard}`}>
                      <h3>{isStage ? "Stage at a glance" : "Course at a glance"}</h3>
                      <dl className={styles.factsList}>
                        {facts.map((fact) => (
                          <div key={fact.label} className={styles.factRow}>
                            <dt>{fact.label}</dt>
                            <dd>{fact.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>
              </div>
            </CurriculumGate>
          </div>

          {isStage && <StageLinks after={course.id} />}

          <div className={`glass-card ${styles.trustCard}`}>
            <MentorCall />
            <div className={styles.trustStrip}>
              <span><Icon name="badge-check" tone="inherit" /> DPIIT recognised</span>
              <span><Icon name="trophy" tone="inherit" /> Taught by world champions</span>
              <span><Icon name="award" tone="inherit" /> {isStage ? "Certificate for each stage" : "Completion certificate"}</span>
              {isStage && <span><Icon name="package" tone="inherit" /> Kit is yours to keep</span>}
            </div>
          </div>
          <RelatedLinks path={path} />
          {!isStage && <LastUpdated path={path} />}
        </div>
      </section>

      {isStage && (
        <>
          <div className="divider"></div>
          <Questions path={path} />
          <div className="container"><LastUpdated path={path} /></div>
        </>
      )}
    </div>
  );
}
