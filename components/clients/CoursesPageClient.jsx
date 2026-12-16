"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import PageHero from "@/components/ui/PageHero";
import CoursesGrid from "@/components/sections/CoursesGrid";
import SportsProgramCard from "@/components/cards/SportsProgramCard";
import CourseCard from "@/components/cards/CourseCard";
import Icon from "@/components/ui/Icon";
import Testimonials from "@/components/sections/Testimonials";
import { getPublishedTestimonials } from "@/lib/utils";
import CtaBanner from "@/components/sections/CtaBanner";
import styles from "@/app/courses/courses.module.css";
import { getFaqJsonLd } from "@/lib/structuredData";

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

export default function CoursesPageClient({ content }) {
  const courses = content.courses.list.filter((c) => c.track !== "specialist");
  const specialistCourses = content.courses.list.filter((c) => c.track === "specialist");
  const faqJsonLd = getFaqJsonLd(content.courses.faq.list);

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <PageHero
        title={content.courses.hero.title}
        subtitle={content.courses.hero.subtitle}
      />

      {/* Courses Grid Container */}
      <section className="section">
        <div className="container">
          <div className={styles.pdfCallout}>
            <span className={styles.pdfIcon} aria-hidden="true"><Icon name="file-text" tone="inherit" /></span>
            <div>
              <strong>Free curriculum PDFs</strong>
              <p>Open any course to see its summary. Fill one short form to unlock every course&apos;s full syllabus and download it as a PDF.</p>
            </div>
          </div>
          <CoursesGrid
            courses={courses}
            showFilter={true}
            extraItem={<SportsProgramCard program={content.roboticsSports} />}
          />
        </div>
      </section>

      <div className="divider"></div>

      {/* Specialist Pathways */}
      {specialistCourses.length > 0 && (
        <>
          <section className="section" id="specialist-pathways">
            <div className="container">
              <motion.p
                className="section-eyebrow"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                {content.courses.specialist.eyebrow}
              </motion.p>
              <motion.h2
                className="section-title"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                {content.courses.specialist.title}
              </motion.h2>
              <p className={styles.sectionSubtitle}>{content.courses.specialist.subtitle}</p>

              <motion.div
                className={styles.specialistGrid}
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
              >
                {specialistCourses.map((course, idx) => (
                  <CourseCard
                    key={course.id}
                    id={course.id}
                    name={course.name}
                    shortName={course.shortName}
                    desc={course.desc}
                    level={course.level}
                    duration={course.duration}
                    image={course.image}
                    imageAlt={course.imageAlt}
                    delay={`${(idx % 4) * 0.08}`}
                  />
                ))}
              </motion.div>
            </div>
          </section>

          <div className="divider"></div>
        </>
      )}

      {/* Learning Path */}
      <section className="section">
        <div className="container">
          <motion.p
            className="section-eyebrow"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            {content.courses.learningPath.eyebrow}
          </motion.p>
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {content.courses.learningPath.title}
          </motion.h2>

          <motion.div
            className={styles.pathContainer}
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {content.courses.learningPath.stages.map((path, idx) => (
              <motion.div
                key={idx}
                className={`glass-card ${styles.pathCard}`}
                variants={fadeUp}
                whileHover={{ 
                  y: -8, 
                  boxShadow: "0 20px 40px rgba(0, 212, 255, 0.15)",
                  transition: { duration: 0.3 }
                }}
              >
                <div className={`${styles.pathStage} level-${Math.min(idx + 1, 3)}`}>{path.stage}</div>
                <h3 className={styles.pathTitle}>{path.title}</h3>
                <p className={styles.pathDesc}>{path.desc}</p>
                <div className={styles.pathCourses}>
                  {path.courses.map((courseName, cidx) => (
                    <span key={cidx} className={styles.courseBadge}>
                      {courseName}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <div className="divider"></div>

      {/* Testimonials */}
      {getPublishedTestimonials(content.testimonials).length > 0 && (
        <>
          <Testimonials />
          <div className="divider"></div>
        </>
      )}

      {/* FAQ */}
      <section className="section">
        <div className="container">
          <motion.h2
            className="section-title"
            style={{ textAlign: "center" }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            {content.courses.faq.title}
          </motion.h2>

          <motion.div
            className={styles.faqGrid}
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {content.courses.faq.list.map((faq, idx) => (
              <motion.div
                key={idx}
                className={`glass-card ${styles.faqCard}`}
                variants={fadeUp}
                whileHover={{ 
                  scale: 1.02,
                  transition: { duration: 0.2 }
                }}
              >
                <h4 className={styles.faqQ}>{faq.q}</h4>
                <p className={styles.faqA}>{faq.a}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <div className="divider"></div>

      {/* FAQ CTA */}
      <CtaBanner
        title={content.courses.cta.title}
        subtitle={content.courses.cta.subtitle}
        primaryText={content.courses.cta.primaryText}
        primaryHref={content.courses.cta.primaryHref}
        secondaryText={content.courses.cta.secondaryText}
        secondaryHref={content.courses.cta.secondaryHref}
        primaryBtnClass="btn-primary"
      />
    </div>
  );
}
