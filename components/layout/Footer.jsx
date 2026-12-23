import Link from "next/link";
import Photo from "@/components/ui/Photo";
import styles from "./Footer.module.css";
import GovBadges from "@/components/sections/GovBadges";
import SocialIcons from "@/components/ui/SocialIcons";
import content from "@/data/content.json";
import Icon from "@/components/ui/Icon";
import { REFUND_POLICY_READY } from "@/data/legal";

// prefetch={false}: getting every linked page ready cost phones about 160 KB per
// visit, for links few people press. They still open quickly.
export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    company: content.footer.links.company,
    // Built from the services list so names always match the service pages.
    services: content.services.list.map((s) => ({
      label: s.title,
      href: `/services/${s.id}`,
    })),
    courses: content.courses.list
      .filter((c) => c.track !== "specialist")
      .map((c) => ({
        label: c.shortName || c.name,
        href: `/courses/${c.id}`,
      }))
      .concat([
        { label: "Robotics competition training", href: `/courses/${content.roboticsSports.slug}` },
        { label: "Specialist Pathways", href: "/courses#specialist-pathways" },
        { label: "Fees", href: "/courses#fees" },
        { label: "View all courses →", href: "/courses" },
      ]),
  };

  return (
    <footer className={styles.footer} data-location="footer">
      <div className={styles.footerInner}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <Link prefetch={false} href="/" className={styles.footerLogo}>
              <Photo src="/logo.png" alt="" width={30} height={30} className={styles.logoIcon} />
              DS <span>INVENTEK</span>
            </Link>
            <p>{content.footer.desc}</p>
            <p style={{ fontSize: "var(--text-small)", marginTop: "0.5rem", color: "var(--footer-ink)" }}>
              <Icon name="mail" tone="bright" /> <a href={`mailto:${content.company.email}`} style={{ color: "var(--ink)", textDecoration: "none" }}>{content.company.email}</a>
            </p>
            <p style={{ fontSize: "var(--text-small)", marginTop: "0.4rem", color: "var(--footer-ink)" }}>
              <Icon name="phone" tone="bright" /> <a href={`tel:${content.company.phoneRaw}`} style={{ color: "var(--ink)", textDecoration: "none" }}>{content.company.phone}</a>
            </p>
            <address className={styles.footerAddress}>
              <Icon name="map-pin" tone="bright" /> {content.company.locations}
            </address>
          </div>

          <div>
            <div className={styles.footerColTitle}>Company</div>
            <ul className={styles.footerLinks}>
              {footerLinks.company.map((link, i) => (
                <li key={`company-${i}`}>
                  <Link prefetch={false} href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.servicesCol}>
            <div className={styles.footerColTitle}>Services</div>
            <ul className={styles.footerLinks}>
              {footerLinks.services.map((link, i) => (
                <li key={`services-${i}`}>
                  <Link prefetch={false} href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className={styles.footerColTitle}>Courses</div>
            <ul className={styles.footerLinks}>
              {footerLinks.courses.map((link, i) => (
                <li key={`courses-${i}`}>
                  <Link prefetch={false} href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Government Recognition Badges */}
        <div style={{ marginTop: "2rem", borderTop: "1px solid rgb(var(--line-rgb) / 0.05)", paddingTop: "1rem" }}>
          <GovBadges variant="dark" />
        </div>

        <nav className={styles.legalLinks} aria-label="Legal">
          <Link prefetch={false} href="/privacy-policy">Privacy Policy</Link>
          <Link prefetch={false} href="/terms">Terms of Use</Link>
          {REFUND_POLICY_READY && <Link prefetch={false} href="/refund-policy">Refund &amp; Cancellation</Link>}
        </nav>

        <div className={styles.footerBottom}>
          <p>{content.footer.copyright.replace("{year}", currentYear)}</p>
          <SocialIcons variant="dark" />
          <p className={styles.footerBadge}>
            <Icon name="trophy" tone="bright" /> {content.footer.championBadge}
          </p>
        </div>
      </div>
    </footer>
  );
}
