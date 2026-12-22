"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, MotionConfig } from "framer-motion";
import ServicesSlider from "@/components/sections/ServicesSlider";
import CourseSlider from "@/components/sections/CourseSlider";
import Testimonials from "@/components/sections/Testimonials";
import { getPublishedTestimonials } from "@/lib/utils";
import CtaBanner from "@/components/sections/CtaBanner";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import styles from "@/app/page.module.css";
import Icon from "@/components/ui/Icon";
import { STAGES, stageLength, getFact } from "@/lib/programme";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: { opacity: 1 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

const STAGE_ICONS = ["lightbulb", "wrench", "brain-circuit"];

function SectionHeading({ eyebrow, title, subtitle, center = false }) {
  return (
    <motion.div
      className={center ? styles.headingCenter : undefined}
      variants={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
    >
      <motion.p className="section-eyebrow" variants={fadeUp}>{eyebrow}</motion.p>
      <motion.h2 className="section-title" variants={fadeUp}>
        {title.split("\n").map((line, i) => (
          <span key={i} className={i === 1 ? styles.titleSecond : undefined}>
            {line}
            {i === 0 && title.includes("\n") && <br />}
          </span>
        ))}
      </motion.h2>
      {subtitle && <motion.p className="section-subtitle" variants={fadeUp}>{subtitle}</motion.p>}
    </motion.div>
  );
}

export default function HomePageClient({ content, questions }) {
  const { hero } = content.home;
  const featuredServices = content.services.list.slice(0, 3).map((s) => ({
    icon: s.icon,
    title: s.title,
    desc: s.desc,
    badge: s.audience.split(" · ")[0],
    image: s.image,
    imageAlt: s.imageAlt,
    slug: s.id,
    ctaBadge: s.ctaBadge,
  }));
  const stages = STAGES;

  return (
    <MotionConfig reducedMotion="user">
      <div>
        {/* ── HERO ── the winning photo stays dark in both themes */}
        <section className={`${styles.hero} theme-dark`}>
          <div className={styles.heroBgPhoto} aria-hidden="true" />
          <div className={`container ${styles.heroGrid}`}>
            <div className={styles.heroContent}>
              <motion.h1
                className={styles.heroTitle}
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.25 }}
              >
                <span className={styles.line1}>{hero.titleLine1}</span>
                <span className={`${styles.line2} text-gradient`}>{hero.titleLine2.replace("World Champions", "World\u00a0Champions")}</span>
              </motion.h1>

              <motion.p
                className={styles.heroSub}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.45 }}
              >
                {hero.subtitle}
              </motion.p>

              <motion.div
                className={styles.heroCtas}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <Link href={hero.primaryCta.href} className="btn-primary">
                  {hero.primaryCta.text} <Icon name="arrow-right" tone="inherit" />
                </Link>
                <Link href={content.navigation.ctaButton.href} className="btn-ghost">
                  <Icon name="message-circle" tone="inherit" /> {content.navigation.ctaButton.text}
                </Link>
              </motion.div>

            </div>

            {/* HUD-framed champion photo */}
            <motion.div
              className={styles.heroVisual}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <div className={styles.ringOuter} aria-hidden="true" />
              <div className={styles.ringInner} aria-hidden="true" />
              <div className={styles.photoFrame}>
                <Image
                  src="/images/real/kazan-2024-trophy.jpg"
                  alt="DS Robotics team lifting the Battle of Robots trophy at Games of the Future 2024 in Kazan"
                  fill
                  priority
                  sizes="(max-width: 640px) 240px, (max-width: 1919px) 390px, 22vw"
                  className={styles.photo}
                />
                <div className={styles.photoScan} aria-hidden="true" />
              </div>
            </motion.div>
          </div>

        </section>

        {/* ── STATS ── */}
        <section className={styles.stats}>
          <motion.div
            className={styles.statsInner}
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
          >
            {content.home.stats.map((stat, idx) => (
              <motion.div key={idx} className={styles.statCard} variants={fadeUp} transition={{ duration: 0.5 }}>
                <span className={styles.statNum}>
                  <AnimatedCounter
                    end={parseInt(stat.num.replace(/[^0-9]/g, ""), 10) || 0}
                    suffix={stat.num.includes("+") ? "+" : ""}
                    duration={2}
                  />
                </span>
                <span className={styles.statLabel}>{stat.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ── AUDIENCE SEGMENTATION ── */}
        <section className={`${styles.segmentation} cv-auto`}>
          <div className="container">
            <h2 className="sr-only">Who we teach</h2>
            <motion.div
              className={styles.segmentationGrid}
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
            >
              {content.home.segmentation.map((seg, idx) => (
                <motion.div
                  key={idx}
                  className={`glass-card ${styles.segmentCard} ${idx === 0 ? styles.studentCard : styles.institutionCard}`}
                  variants={fadeUp}
                  transition={{ duration: 0.5 }}
                >
                  <div className={styles.segmentIcon} aria-hidden="true">
                    <Icon name={seg.icon} tone="inherit" />
                  </div>
                  <h3 className={styles.segmentTitle}>{seg.title}</h3>
                  <p className={styles.segmentDesc}>{seg.desc}</p>
                  <Link href={seg.ctaHref} className={idx === 0 ? "btn-primary" : "btn-ghost"}>
                    {seg.ctaText}
                  </Link>
                </motion.div>
              ))}
            </motion.div>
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
            <motion.ol
              className={styles.path}
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
            >
              {stages.map((s, i) => (
                <motion.li key={s.id} className={styles.pathNode} variants={fadeUp} transition={{ duration: 0.5 }}>
                  <div className={styles.pathIcon}><Icon name={STAGE_ICONS[i] || "bot"} tone="inherit" /></div>
                  <span className="mono-label">{s.level}</span>
                  <h3>{s.shortName.replace(`${s.level} `, "")}</h3>
                  <p>{s.name.split(": ")[1]}. {stageLength(s)}.</p>
                </motion.li>
              ))}
            </motion.ol>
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
            <CourseSlider courses={stages} />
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
              <motion.ul
                className={styles.eventTiles}
                variants={stagger}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
              >
                {content.roboticsSports.events.map((e) => (
                  <motion.li key={e.id} variants={fadeUp} className={e.id === "robo-war" ? styles.eventFlagship : undefined}>
                    <Icon name={e.icon || "bot"} tone="inherit" />
                    <span>{e.name.replace(/ \(.*\)/, "")}</span>
                  </motion.li>
                ))}
              </motion.ul>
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

        {getPublishedTestimonials(content.testimonials).length > 0 && <Testimonials />}

        <CtaBanner
          title={content.home.cta.title}
          subtitle={content.home.cta.subtitle}
          primaryText={content.home.cta.primaryText}
          primaryHref={content.home.cta.primaryHref}
          secondaryText={content.home.cta.secondaryText}
          secondaryHref={content.home.cta.secondaryHref}
        />
      </div>
    </MotionConfig>
  );
}
