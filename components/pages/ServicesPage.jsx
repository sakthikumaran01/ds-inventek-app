import PageHero from "@/components/ui/PageHero";
import ServiceCard from "@/components/cards/ServiceCard";
import CtaBanner from "@/components/sections/CtaBanner";
import styles from "@/app/services/services.module.css";
import Icon from "@/components/ui/Icon";

export default function ServicesPage({ content, breadcrumbs }) {
  const services = content.services.list;
  const processSteps = content.services.process;

  return (
    <div>
      <PageHero section="services"
        title={content.services.hero.title}
        subtitle={content.services.hero.subtitle}
        breadcrumbs={breadcrumbs}
      />

      {/* Services Grid */}
      <section className="section">
        <div className="container">
          <h2 className="sr-only">Our services</h2>
          <div className="card-grid">
            {services.map((service) => (
              <ServiceCard
                key={service.id}
                id={service.id}
                icon={service.icon}
                title={service.title}
                badge={service.audience}
                ctaBadge={service.ctaBadge}
                desc={service.desc}
                features={service.features}
                image={service.image}
                imageAlt={service.imageAlt}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* How It Works */}
      <section className="section">
        <div className="container" style={{ textAlign: "center" }}>
          <p className="section-eyebrow" style={{ margin: "0 auto 1rem", justifyContent: "center" }} data-reveal="left">
            {content.services.processSection.eyebrow}
          </p>
          <h2 className="section-title" data-reveal>
            {content.services.processSection.title}
          </h2>
          <p className="section-subtitle" style={{ marginInline: "auto", textAlign: "center" }} data-reveal>
            {content.services.processSection.subtitle}
          </p>

          <div className={styles.processGrid}>
            {processSteps.map((step, idx) => (
              <div key={idx} className={`glass-card ${styles.processCard}`} data-reveal>
                <div className={styles.processStep}>{step.step}</div>
                <h3 className={styles.processTitle}>{step.title}</h3>
                <p className={styles.processDesc}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* Case Study: shown only once a real partner quote is in content.json */}
      {content.services.caseStudy.quote && (
      <section className="section">
        <div className="container" style={{ textAlign: "center" }}>
          <p className="section-eyebrow" style={{ margin: "0 auto 1rem", justifyContent: "center" }} data-reveal="left">
            {content.services.caseStudy.eyebrow}
          </p>
          <h2 className="section-title" data-reveal>
            {content.services.caseStudy.title}
          </h2>
          <div className={`glass-card ${styles.caseStudyCard}`} data-reveal>
            <div className={styles.caseStudyMeta}>
              <span className={styles.caseStudySchool}>{content.services.caseStudy.school}</span>
              <span>{content.services.caseStudy.meta}</span>
            </div>
            <p className={styles.caseStudyQuote}>{content.services.caseStudy.quote}</p>
            {content.services.caseStudy.outcome && (
              <div className={styles.caseStudyOutcome}>
                <Icon name="trending-up" /> {content.services.caseStudy.outcome}
              </div>
            )}
          </div>
        </div>
      </section>
      )}

      {content.services.caseStudy.quote && <div className="divider" />}

      {/* Why Choose Us */}
      <section className="section">
        <div className="container">
          <p className="section-eyebrow" data-reveal="left">
            {content.services.whyChooseUs.eyebrow}
          </p>
          <h2 className="section-title" data-reveal>
            {content.services.whyChooseUs.title}
          </h2>
          <div className={`card-grid ${styles.whyGrid}`}>
            {content.services.whyChooseUs.list.map((item, idx) => (
              <div key={idx} className={`glass-card ${styles.whyCard}`} data-reveal>
                <div className={styles.whyIcon} aria-hidden="true"><Icon name={item.icon} /></div>
                <h3 className={styles.whyTitle}>{item.title}</h3>
                <p className={styles.whyDesc}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="divider" />

      <CtaBanner
        title={content.services.cta.title}
        subtitle={content.services.cta.subtitle}
        primaryText={content.services.cta.primaryText}
        primaryHref={content.services.cta.primaryHref}
        secondaryText={content.services.cta.secondaryText}
        secondaryHref={content.services.cta.secondaryHref}
        primaryBtnClass="btn-primary"
      />
    </div>
  );
}
