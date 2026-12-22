import Link from "next/link";
import PageHero from "@/components/ui/PageHero";
import ContactForm from "@/components/forms/ContactForm";
import SocialIcons from "@/components/ui/SocialIcons";
import styles from "@/app/contact/contact.module.css";
import Icon from "@/components/ui/Icon";

export default function ContactPage({ content, breadcrumbs }) {
  const quickLinks = content.contact.quickLinks;

  return (
    <div>
      <PageHero section="contact"
        title={content.contact.hero.title}
        subtitle={content.contact.hero.subtitle}
        breadcrumbs={breadcrumbs}
      />

      {/* Contact Section */}
      <section className="section">
        <div className="container">
          <div className={styles.contactLayout}>
            {/* Left: Info */}
            <div>
              <div className={styles.contactInfoItem} data-reveal="left">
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
              </div>

              <div className={styles.contactInfoItem} data-reveal="left">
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
              </div>

              <div className={styles.contactInfoItem} data-reveal="left">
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
              </div>



              <div className={styles.contactInfoItem} data-reveal="left">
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
              </div>

              <div className="glass-card" style={{ marginTop: "1.5rem", padding: "1.5rem" }} data-reveal="left">
                <div className={styles.responseTimeLabel}>
                  {content.company.responseTimeLabel}
                </div>
                <p className={styles.responseTimeText}>
                  {content.company.responseTimeText}
                </p>
              </div>

              <div style={{ marginTop: "1.5rem" }} data-reveal="left">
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
              </div>
            </div>

            {/* Right: Form Component */}
            <div data-reveal>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <div className="divider"></div>

      {/* Quick Links */}
      <section className="section">
        <div className="container">
          <h2 className="section-title" style={{ textAlign: "center", marginBottom: "3rem" }} data-reveal>
            Explore More
          </h2>

          <div className="card-grid">
            {quickLinks.map((item, idx) => (
              <div key={idx} data-reveal>
                <Link
                  href={item.href}
                  className={`glass-card ${styles.quickCard}`}
                  style={{ display: "block" }}
                >
                  <div className={styles.quickInner} style={{ height: "100%" }}>
                    <div className={styles.quickIcon} aria-hidden="true"><Icon name={item.icon} /></div>
                    <h3 className={styles.quickTitle}>{item.title}</h3>
                    <p className={styles.quickDesc}>{item.desc}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
