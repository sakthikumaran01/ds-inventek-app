import Link from "next/link";
import Photo from "@/components/ui/Photo";
import ServicesSlider from "@/components/sections/ServicesSlider";
import CourseSlider from "@/components/sections/CourseSlider";
import Testimonials from "@/components/sections/Testimonials";
import CtaBanner from "@/components/sections/CtaBanner";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import styles from "@/app/page.module.css";
import Icon from "@/components/ui/Icon";
import { STAGES, stageLength, getFact } from "@/lib/programme";

const STAGE_ICONS = ["lightbulb", "wrench", "brain-circuit"];

function SectionHeading({ eyebrow, title, subtitle, center = false }) {
  return (
    <div className={center ? styles.headingCenter : undefined}>
      <p className="section-eyebrow" data-reveal>{eyebrow}</p>
      <h2 className="section-title" data-reveal>
        {title.split("\n").map((line, i) => (
          <span key={i} className={i === 1 ? styles.titleSecond : undefined}>
            {line}
            {i === 0 && title.includes("\n") && <br />}
          </span>
        ))}
      </h2>
      {subtitle && <p className="section-subtitle" data-reveal>{subtitle}</p>}
    </div>
  );
}

export default function HomePage({ content, questions }) {
  const { hero } = content.home;
  const featuredServices = content.services.list.slice(0, 3);

  return (
    <div>
      {/* ── HERO ── the winning photo stays dark in both themes */}
      <section className={`${styles.hero} theme-dark`}>
        <div className={styles.heroBgPhoto} aria-hidden="true">
            {/* Shown very faintly, so a small, strongly compressed copy is enough */}
            <Photo src="/images/homescreen.jpeg" alt="" fill quality={50} sizes="(max-width: 860px) 50vw, 75vw" />
          </div>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>
              <span className={styles.line1}>{hero.titleLine1}</span>{" "}
              <span className={`${styles.line2} text-gradient`}>{hero.titleLine2.replace("World Champions", "World\u00a0Champions")}</span>
            </h1>

            <p className={styles.heroSub}>
              {hero.subtitle}
            </p>

            <div className={styles.heroCtas}>
              <Link href={hero.primaryCta.href} className="btn-primary">
                {hero.primaryCta.text} <Icon name="arrow-right" tone="inherit" />
              </Link>
              <Link href={content.navigation.ctaButton.href} className="btn-ghost">
                <Icon name="message-circle" tone="inherit" /> {content.navigation.ctaButton.text}
              </Link>
            </div>

          </div>

          {/* HUD-framed champion photo */}
          <div className={styles.heroVisual}>
            <div className={styles.ringOuter} aria-hidden="true" />
            <div className={styles.ringInner} aria-hidden="true" />
            <div className={styles.photoFrame}>
              <Photo
                src="/images/real/kazan-2024-trophy.jpg"
                alt="DS Robotics team lifting the Battle of Robots trophy at Games of the Future 2024 in Kazan"
                fill
                first
                quality={65}
                sizes="(max-width: 640px) 234px, (max-width: 1919px) 390px, 22vw"
                className={styles.photo}
              />
              <div className={styles.photoScan} aria-hidden="true" />
            </div>
          </div>
        </div>

      </section>

      {/* ── STATS ── */}
      <section className={styles.stats}>
        <div className={styles.statsInner}>
          {content.home.stats.map((stat, idx) => (
            <div key={idx} className={styles.statCard} data-reveal>
              <span className={styles.statNum}>
                <AnimatedCounter
                  end={parseInt(stat.num.replace(/[^0-9]/g, ""), 10) || 0}
                  suffix={stat.num.includes("+") ? "+" : ""}
                  duration={2}
                />
              </span>
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── AUDIENCE SEGMENTATION ── */}
      <section className={`${styles.segmentation} cv-auto`}>
        <div className="container">
          <h2 className="sr-only">Who we teach</h2>
          <div className={styles.segmentationGrid}>
            {content.home.segmentation.map((seg, idx) => (
              <div
                key={idx}
                className={`glass-card ${styles.segmentCard} ${idx === 0 ? styles.studentCard : styles.institutionCard}`}
                data-reveal
              >
                <div className={styles.segmentIcon} aria-hidden="true">
                  <Icon name={seg.icon} tone="inherit" />
                </div>
                <h3 className={styles.segmentTitle}>{seg.title}</h3>
                <p className={styles.segmentDesc}>{seg.desc}</p>
                <Link href={seg.ctaHref} className={idx === 0 ? "btn-primary" : "btn-ghost"}>
                  {seg.ctaText}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SUCCESS STORIES ── */}
      <section className={`${styles.stories} cv-auto`} id="success-stories">
        <div className="container">
          <SectionHeading {...content.home.successStories} />
          <div className={styles.storyPhotos}>
            {content.home.successStories.photos.map((photo, i) => (
              <Photo
                key={photo.src}
                {...photo}
                sizes={i === 0
                  ? "(max-width: 640px) 95vw, (max-width: 1279px) 44vw, (max-width: 1650px) 560px, 33vw"
                  : "(max-width: 640px) 47vw, (max-width: 1279px) 26vw, (max-width: 1650px) 330px, 20vw"}
              />
            ))}
          </div>
          <div className={styles.centerCta}>
            <Link href={content.home.successStories.ctaHref} className="btn-ghost">
              {content.home.successStories.ctaText} <Icon name="arrow-right" tone="inherit" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── LEARNING PATH ── */}
      <section className={`${styles.pathSection} cv-auto`}>
        <div className="container">
          <SectionHeading
            eyebrow={content.home.learningPath.eyebrow}
            title={content.home.learningPath.title}
            subtitle={content.home.learningPath.subtitle}
          />
          <ol className={styles.path}>
            {STAGES.map((s, i) => (
              <li key={s.id} className={styles.pathNode} data-reveal>
                <div className={styles.pathIcon}><Icon name={STAGE_ICONS[i] || "bot"} tone="inherit" /></div>
                <span className="mono-label">{s.level}</span>
                <h3>{s.shortName.replace(`${s.level} `, "")}</h3>
                <p>{s.name.split(": ")[1]}. {stageLength(s)}.</p>
              </li>
            ))}
          </ol>
          <p className={styles.pathNote}>
            {getFact("specialist")}{" "}
            <Link href="/courses#specialist-pathways">See the Specialist Pathways</Link>
          </p>
        </div>
      </section>

      {/* ── FEATURED COURSES ── */}
      <section className={`${styles.featuredCourses} cv-auto`}>
        <div className="container">
          <SectionHeading
            eyebrow={content.home.featuredCourses.eyebrow}
            title={content.home.featuredCourses.title}
            subtitle={content.home.featuredCourses.subtitle}
          />
          <CourseSlider courses={STAGES} />
          <div className={styles.centerCta}>
            <Link href="/courses" className="btn-primary">
              {content.home.browseAllCourses} <Icon name="arrow-right" tone="inherit" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── ROBOTICS SPORTS TEASER ── */}
      <section className={`${styles.sports} cv-auto`}>
        <div className="container">
          <div className={styles.sportsGrid}>
            <SectionHeading
              eyebrow={content.home.sportsTeaser.eyebrow}
              title={content.home.sportsTeaser.title}
              subtitle={content.home.sportsTeaser.subtitle}
            />
            <ul className={styles.eventTiles}>
              {content.roboticsSports.events.map((e) => (
                <li key={e.id} className={e.id === "robo-war" ? styles.eventFlagship : undefined} data-reveal>
                  <Icon name={e.icon || "bot"} tone="inherit" />
                  <span>{e.name.replace(/ \(.*\)/, "")}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className={styles.eventsNote}>{getFact("eventsExpenses")}</p>
          <div className={styles.centerCta}>
            <Link href={content.home.sportsTeaser.ctaHref} className="btn-ghost">
              {content.home.sportsTeaser.ctaText} <Icon name="arrow-right" tone="inherit" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURED SERVICES ── */}
      <section className={`${styles.featured} cv-auto`}>
        <div className="container">
          <SectionHeading
            eyebrow={content.home.featuredServices.eyebrow}
            title={content.home.featuredServices.title}
            subtitle={content.home.featuredServices.subtitle}
          />
          <ServicesSlider services={featuredServices} />
          <div className={styles.centerCta}>
            <Link href="/services" className="btn-primary">
              {content.home.viewAllServices} <Icon name="arrow-right" tone="inherit" />
            </Link>
          </div>
        </div>
      </section>

      {questions}

      <Testimonials />

      <CtaBanner
        title={content.home.cta.title}
        subtitle={content.home.cta.subtitle}
        primaryText={content.home.cta.primaryText}
        primaryHref={content.home.cta.primaryHref}
        secondaryText={content.home.cta.secondaryText}
        secondaryHref={content.home.cta.secondaryHref}
      />
    </div>
  );
}
