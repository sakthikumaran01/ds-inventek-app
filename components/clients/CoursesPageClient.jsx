"use client";

import { motion } from "framer-motion";
import PageHero from "@/components/ui/PageHero";
import SectionLinks from "@/components/courses/SectionLinks";
import CoursesGrid from "@/components/sections/CoursesGrid";
import SportsProgramCard from "@/components/cards/SportsProgramCard";
import Icon from "@/components/ui/Icon";
import Testimonials from "@/components/sections/Testimonials";
import { getPublishedTestimonials } from "@/lib/utils";
import CtaBanner from "@/components/sections/CtaBanner";
import styles from "@/app/courses/courses.module.css";
import { getFaqJsonLd } from "@/lib/structuredData";
import { STAGES, SPECIALIST_COURSES, getFact, getFaqList } from "@/lib/programme";

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

// Jump links under the header. Each one covers the sections in `ids`.
const SECTION_LINKS = [
  { label: "At a glance", ids: ["at-a-glance"] },
  { label: "Stages", ids: ["stages", "stage-3-options"] },
  { label: "Events", ids: ["robotics-events"] },
  { label: "How it works", ids: ["how-seasons-work", "included", "who-it-suits"] },
  { label: "Fees", ids: ["fees"] },
  { label: "Specialist Pathways", ids: ["specialist-pathways"] },
  { label: "Enrolment", ids: ["enrolment"] },
  { label: "FAQ", ids: ["faq"] },
];

const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

function SectionIntro({ eyebrow, title, subtitle }) {
  const reveal = (delay) => ({
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.5, delay },
  });
  return (
    <>
      {eyebrow && <motion.p className="section-eyebrow" {...reveal(0)}>{eyebrow}</motion.p>}
      <motion.h2 className="section-title" {...reveal(0.1)}>{title}</motion.h2>
      {subtitle && <p className={styles.sectionSubtitle}>{subtitle}</p>}
    </>
  );
}

/** Row of cards: { icon | step, title, text }. */
function InfoCards({ items, className = "card-grid", as = "ul" }) {
  const List = motion[as];
  return (
    <List
      className={`${styles.infoGrid} ${className}`}
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
    >
      {items.map((item) => (
        <motion.li key={item.title} className={`glass-card ${styles.infoCard}`} variants={fadeUp}>
          <span className={styles.infoIcon} aria-hidden="true">
            {item.icon ? <Icon name={item.icon} tone="inherit" /> : item.step}
          </span>
          <div>
            <h3 className={styles.infoTitle}>{item.title}</h3>
            <p className={styles.infoText}>{item.text}</p>
          </div>
        </motion.li>
      ))}
    </List>
  );
}

const numbered = (items) => items.map((item, i) => ({ ...item, step: i + 1 }));

export default function CoursesPageClient({ content, breadcrumbs, feesAndFit, lastUpdated }) {
  const { programme, courses } = content;
  const faqList = getFaqList();
  const glance = programme.glance.map((g) => ({ icon: g.icon, title: g.label, text: getFact(g.from) }));
  const options = programme.specialisations.map((o) => ({ ...o, text: `${capitalise(o.text)}.` }));

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getFaqJsonLd(faqList)) }}
      />

      {/* 1. Intro and programme at a glance */}
      <PageHero title={courses.hero.title} subtitle={courses.hero.subtitle} breadcrumbs={breadcrumbs} />
      <SectionLinks links={SECTION_LINKS} label="On this page" />
      <section className="section" id="at-a-glance">
        <div className="container">
          <SectionIntro eyebrow={programme.name} title="The programme at a glance" />
          <InfoCards items={glance} />
          <h3 className={styles.subheading}>{programme.learn.question}</h3>
          <p className={styles.sectionSubtitle}>{programme.learn.answer}</p>
          <InfoCards items={programme.outcomes} />
        </div>
      </section>

      <div className="divider"></div>

      {/* 2. The three stages */}
      <section className="section" id="stages">
        <div className="container">
          <SectionIntro
            eyebrow={programme.totalHours}
            title="The three stages"
            subtitle={getFact("stages")}
          />
          <div className={`${styles.pdfCallout} ${styles.calloutSpaced}`}>
            <span className={styles.pdfIcon} aria-hidden="true"><Icon name="file-text" tone="inherit" /></span>
            <div>
              <strong>Free curriculum PDFs</strong>
              <p>Open any stage to see its summary. Fill one short form to unlock every season&apos;s details and download the curriculum as a PDF.</p>
            </div>
          </div>
          <CoursesGrid courses={STAGES} />
        </div>
      </section>

      <div className="divider"></div>

      {/* 3. Stage 3 options */}
      <section className="section" id="stage-3-options">
        <div className="container">
          <SectionIntro
            eyebrow={STAGES[STAGES.length - 1].shortName}
            title="Choose your specialisation"
            subtitle={getFact("specialisation")}
          />
          <InfoCards items={options} />
          <p className={styles.note}><strong>Personal project support:</strong> {getFact("ownProject")}</p>
        </div>
      </section>

      <div className="divider"></div>

      {/* 4. Robotics events and international exposure */}
      <section className="section" id="robotics-events">
        <div className="container">
          <SectionIntro
            eyebrow="After Stage 1"
            title="Robotics events and international exposure"
            subtitle={getFact("eventsStart")}
          />
          <div className={styles.eventsLayout}>
            <SportsProgramCard program={content.roboticsSports} />
            <InfoCards items={programme.events} className={`card-grid ${styles.infoStack}`} />
          </div>
          <p className={styles.note}>{getFact("eventsExpenses")}</p>
        </div>
      </section>

      <div className="divider"></div>

      {/* 5. How every season works */}
      <section className="section" id="how-seasons-work">
        <div className="container">
          <SectionIntro title="How every season works" />
          <InfoCards items={numbered(programme.seasonSteps)} as="ol" />
        </div>
      </section>

      <div className="divider"></div>

      {/* 6. What is included, and what you need at home */}
      <section className="section" id="included">
        <div className="container">
          <SectionIntro title="What is included, and what you need at home" />
          <div className={styles.includedGrid}>
            <div className={`glass-card ${styles.includedCard}`}>
              <h3 className={styles.infoTitle}>What is included</h3>
              <ul>
                {programme.included.map((key) => (
                  <li key={key}><Icon name="circle-check" tone="inherit" /> <span>{getFact(key)}</span></li>
                ))}
              </ul>
            </div>
            <div className={`glass-card ${styles.includedCard}`}>
              <h3 className={styles.infoTitle}>What you need at home</h3>
              <ul>
                <li><Icon name="wifi" tone="inherit" /> <span>{getFact("requirements")}</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div className="divider"></div>

      {/* Who it suits, and the fees */}
      {feesAndFit}

      <div className="divider"></div>

      {/* 7. Specialist Pathways */}
      <section className="section" id="specialist-pathways">
        <div className="container">
          <SectionIntro
            eyebrow={courses.specialist.eyebrow}
            title={courses.specialist.title}
            subtitle={`${getFact("specialist")} ${courses.specialist.subtitle}`}
          />
          <div className={styles.gridSpaced}>
            <CoursesGrid courses={SPECIALIST_COURSES} wide />
          </div>
        </div>
      </section>

      <div className="divider"></div>

      {/* 8. Enrolment journey */}
      <section className="section" id="enrolment">
        <div className="container">
          <SectionIntro eyebrow="Enrolment" title="Your enrolment journey" subtitle={getFact("fees")} />
          <InfoCards items={numbered(programme.enrolment)} as="ol" className={styles.journey} />
        </div>
      </section>

      <div className="divider"></div>

      {/* 9. Testimonials */}
      {getPublishedTestimonials(content.testimonials).length > 0 && (
        <>
          <Testimonials />
          <div className="divider"></div>
        </>
      )}

      {/* 10. FAQ */}
      <section className="section" id="faq">
        <div className="container">
          <motion.h2
            className="section-title"
            style={{ textAlign: "center" }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            {courses.faq.title}
          </motion.h2>

          <motion.div
            className={styles.faqList}
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {faqList.map((faq, i) => (
              <motion.details key={faq.q} className={`glass-card ${styles.faqCard}`} variants={fadeUp}>
                <summary>
                  <h3 className={styles.faqQ}>{faq.q}</h3>
                  <Icon name="chevron-down" tone="inherit" />
                </summary>
                <p className={styles.faqA} id={`faq-${i + 1}`}>{faq.a}</p>
              </motion.details>
            ))}
          </motion.div>
          {lastUpdated}
        </div>
      </section>

      <div className="divider"></div>

      {/* 11. Contact call to action */}
      <CtaBanner
        title={courses.cta.title}
        subtitle={courses.cta.subtitle}
        primaryText={courses.cta.primaryText}
        primaryHref={courses.cta.primaryHref}
        secondaryText={courses.cta.secondaryText}
        secondaryHref={courses.cta.secondaryHref}
        primaryBtnClass="btn-primary"
      />
    </div>
  );
}
