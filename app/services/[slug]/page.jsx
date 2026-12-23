import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import ServiceDetailClient from "@/components/clients/ServiceDetailClient";
import styles from "./detail.module.css";
import { siteContent as content } from "@/lib/programme";
import { getServiceJsonLd } from "@/lib/structuredData";
import { pageMetadata } from "@/lib/pages";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/ui/JsonLd";
import LastUpdated from "@/components/ui/LastUpdated";
import RelatedLinks from "@/components/ui/RelatedLinks";
import Questions from "@/components/sections/Questions";
import Icon from "@/components/ui/Icon";

// Any other address is a real 404, not a 200 page that says "not found".
export const dynamicParams = false;

export async function generateStaticParams() {
  return content.services.list.map((service) => ({
    slug: service.id,
  }));
}

export async function generateMetadata(props) {
  const params = await props.params;
  const service = content.services.list.find(s => s.id === params.slug);
  return service ? pageMetadata(`/services/${service.id}`) : {};
}

export default async function ServiceDetailPage(props) {
  const params = await props.params;
  const service = content.services.list.find(s => s.id === params.slug);

  if (!service) {
    notFound();
  }

  const path = `/services/${service.id}`;

  return (
    <div className={styles.wrapper}>
      <JsonLd data={getServiceJsonLd(service)} />
      <section className={styles.heroSection}>
        <div className="container">
          <Breadcrumbs path={path} />

          <div className={styles.heroContent}>
            <span className={styles.audienceBadge}>{service.audience}</span>
            <h1 className={styles.title}>
              <span aria-hidden="true" className={styles.titleIcon}><Icon name={service.icon} /></span> {service.title}
            </h1>
            <p className={styles.introText}>{service.desc}</p>
            
            <div className={styles.ctaWrapper}>
              {service.forParents ? (
                <Link
                  href="/contact?subject=talk"
                  className="btn-primary"
                  style={{ fontSize: "1.05rem", padding: "0.9rem 2.25rem" }}
                >
                  Talk to a mentor →
                </Link>
              ) : (
                <ServiceDetailClient
                  serviceName={service.title}
                  serviceOptions={content.services.list.map((s) => s.title)}
                />
              )}
              <Link href="/contact" className="btn-ghost">
                Ask a question
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.contentSection}>
        <div className="container">
          <div className={styles.contentGrid}>
            <div className={styles.leftCol}>
              <h2 className={styles.sectionHeader}>Overview</h2>
              <p className={styles.longDesc}>{service.longDesc}</p>
              
              <div className={`glass-card ${styles.trustCard}`}>
                <h3>{service.forParents ? "Why learn with DS Inventek?" : "Why partner with DS Inventek?"}</h3>
                <ul>
                  <li>✓ Work with the team that won the Battle of Robots at Games of the Future 2024, Kazan</li>
                  {!service.forParents && (
                    <li>✓ One team handles design, equipment, installation and training</li>
                  )}
                  <li>✓ DPIIT-recognised startup, registered under Startup India</li>
                </ul>
              </div>
            </div>

            <div className={styles.rightCol}>
              <div className={`glass-card ${styles.imageContainer}`}>
                <Image
                  src={service.image}
                  alt={service.imageAlt || service.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className={styles.image}
                  preload
                  fetchPriority="high"
                />
              </div>

              <div className={`glass-card ${styles.featuresCard}`}>
                <h3>What is included</h3>
                <ul className={styles.featuresList}>
                  {service.features.map((feature, idx) => (
                    <li key={idx} className={styles.featureItem}>
                      <span className={styles.bullet}>✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <RelatedLinks path={path} />
        </div>
      </section>

      <Questions path={path} />
      <div className="container"><LastUpdated path={path} /></div>
    </div>
  );
}
