"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import PageHero from "@/components/ui/PageHero";
import ContactForm from "@/components/forms/ContactForm";
import SocialIcons from "@/components/ui/SocialIcons";
import styles from "@/app/contact/contact.module.css";
import Icon from "@/components/ui/Icon";

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

const fadeRight = {
  hidden: { opacity: 0, x: -30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

export default function ContactPageClient({ content }) {
  const quickLinks = content.contact.quickLinks;

  return (
    <div>
      <PageHero
        title={content.contact.hero.title}
        subtitle={content.contact.hero.subtitle}
      />

      {/* Contact Section */}
      <section className="section">
        <div className="container">
          <div className={styles.contactLayout}>
            {/* Left: Info */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <motion.div className={styles.contactInfoItem} variants={fadeRight}>
                <div className={styles.contactIcon} aria-hidden="true"><Icon name="mail" /></div>
                <div>
                  <div className={styles.contactLabel}>Email</div>
                  <div className={styles.contactValue}>
                    <a
                      href={`mailto:${content.company.email}`}
                      style={{ display: "inline-flex", alignItems: "center", minHeight: "var(--tap)", color: "inherit", textDecoration: "none" }}
                    >
                      {content.company.email}
                    </a>
                  </div>
                </div>
              </motion.div>

              <motion.div className={styles.contactInfoItem} variants={fadeRight}>
                <div className={styles.contactIcon} aria-hidden="true"><Icon name="phone" /></div>
                <div>
                  <div className={styles.contactLabel}>Phone / WhatsApp</div>
                  <div className={styles.contactValue}>
                    <a
                      href={`tel:${content.company.phoneRaw}`}
                      style={{ display: "inline-flex", alignItems: "center", minHeight: "var(--tap)", color: "inherit", textDecoration: "none" }}
                    >
                      {content.company.phone}
                    </a>
                  </div>
                </div>
              </motion.div>

              <motion.div className={styles.contactInfoItem} variants={fadeRight}>
                <div className={styles.contactIcon} aria-hidden="true"><Icon name="map-pin" /></div>
                <div>
                  <div className={styles.contactLabel}>Locations</div>
                  <div
                    className={styles.contactValue}
                    style={{
                      fontSize: "var(--text-body)",
                      fontWeight: "normal",
                      color: "var(--ink-muted)",
                      marginTop: "0.25rem",
                    }}
                  >
                    {content.company.locations}
                  </div>
                </div>
              </motion.div>



              <motion.div className={styles.contactInfoItem} variants={fadeRight}>
                <div className={styles.contactIcon} aria-hidden="true"><Icon name="clock" /></div>
                <div>
                  <div className={styles.contactLabel}>Operating Hours</div>
                  <div
                    className={styles.contactValue}
                    style={{
                      fontSize: "var(--text-body)",
                      fontWeight: "normal",
                      color: "var(--ink-muted)",
                      marginTop: "0.25rem",
                    }}
                  >
                    {content.company.operatingHours.split("\n").map((line, i, lines) => (
                      <span key={i}>
                        {line}
                        {i < lines.length - 1 && <br />}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="glass-card"
                style={{ marginTop: "1.5rem", padding: "1.5rem" }}
                variants={fadeRight}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <div className={styles.responseTimeLabel}>
                  {content.company.responseTimeLabel}
                </div>
                <p className={styles.responseTimeText}>
                  {content.company.responseTimeText}
                </p>
              </motion.div>

              <motion.div style={{ marginTop: "1.5rem" }} variants={fadeRight}>
                <SocialIcons variant="light" />
                <p style={{ marginTop: "1rem", fontSize: "var(--text-body)", color: "var(--ink-muted)" }}>
                  Our World Champion robotics team:{" "}
                  <a
                    href={content.company.socialLinks.teamInstagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--ink)", fontWeight: 600, textDecoration: "underline" }}
                  >
                    @dsrobotics
                  </a>
                </p>
              </motion.div>
            </motion.div>

            {/* Right: Form Component */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <ContactForm />
            </motion.div>
          </div>
        </div>
      </section>

      <div className="divider"></div>

      {/* Quick Links */}
      <section className="section">
        <div className="container">
          <motion.h2
            className="section-title"
            style={{ textAlign: "center", marginBottom: "3rem" }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            Explore More
          </motion.h2>

          <motion.div
            className="card-grid"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {quickLinks.map((item, idx) => (
              <motion.div key={idx} variants={fadeUp}>
                <Link
                  href={item.href}
                  className={`glass-card ${styles.quickCard}`}
                  style={{ display: "block" }}
                >
                  <motion.div
                    whileHover={{
                      y: -8,
                      boxShadow: "0 16px 32px rgba(0, 212, 255, 0.15)",
                    }}
                    transition={{ duration: 0.3 }}
                    style={{ height: "100%" }}
                  >
                    <div className={styles.quickIcon} aria-hidden="true"><Icon name={item.icon} /></div>
                    <h3 className={styles.quickTitle}>{item.title}</h3>
                    <p className={styles.quickDesc}>{item.desc}</p>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
