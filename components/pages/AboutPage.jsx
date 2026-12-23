import Photo from "@/components/ui/Photo";
import PageHero from "@/components/ui/PageHero";
import CtaBanner from "@/components/sections/CtaBanner";
import styles from "@/app/about/about.module.css";
import Icon from "@/components/ui/Icon";

// Founding Team section ("Six Champions. One Mission.") temporarily
// hidden per request — JSX and content.json's `about.team` data are left
// intact. To re-enable, set this back to true.
const showFoundingTeam = false;

export default function AboutPage({ content, breadcrumbs, questions }) {
  const timeline = content.about.timeline;
  const team = content.about.team;

  return (
    <div>
      <PageHero section="about"
        title={content.about.hero.title}
        subtitle={content.about.hero.subtitle}
        breadcrumbs={breadcrumbs}
      />

      {/* The company and the competition team */}
      {questions}

      <div className="divider"></div>

      {/* Mission & Vision */}
      <section className="section">
        <div className="container">
          <div className={styles.missionGrid}>
            <div
              className={`glass-card ${styles.missionCard}`}
              style={{ borderLeft: "3px solid var(--accent)" }}
              data-reveal
            >
              <div className={styles.cardLabel}>{content.about.mission.label}</div>
              <p className={styles.cardText}>{content.about.mission.text}</p>
            </div>
            <div
              className={`glass-card ${styles.missionCard}`}
              style={{ borderLeft: "3px solid var(--accent)" }}
              data-reveal
            >
              <div className={styles.cardLabel} style={{ color: "var(--accent)" }}>
                {content.about.vision.label}
              </div>
              <p className={styles.cardText}>{content.about.vision.text}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="divider"></div>

      {/* Timeline */}
      <section className="section">
        <div className="container">
          <p className="section-eyebrow" data-reveal>
            {content.about.timelineEyebrow}
          </p>
          <h2 className="section-title" data-reveal>
            {content.about.timelineTitle.split("\n").map((line, idx) => (
              <span key={idx}>
                {line}
                {idx === 0 && <br />}
              </span>
            ))}
          </h2>

          <div className={styles.timeline}>
            {timeline.map((item, idx) => (
              <div key={idx} className={styles.timelineItem} data-reveal="left">
                <div
                  className={`${styles.timelineDot} ${
                    item.type === "champion"
                      ? styles.champion
                      : item.type === "podium"
                      ? styles.podium
                      : ""
                  }`}
                />
                <div
                  className={`glass-card ${styles.timelineCard} ${item.type === "champion" ? styles.championCard : ""}`}
                  style={{ flex: 1 }}
                >
                  <div className={styles.timelineYear}>{item.year}</div>
                  <div
                    className={`${styles.timelineEvent} ${
                      item.type === "champion" ? styles.championText : ""
                    }`}
                  >
                    {item.type === "champion" && <><Icon name="trophy" />{" "}</>}
                    {item.type === "podium" && <><Icon name="medal" />{" "}</>}
                    {item.event}
                  </div>
                  <div className={styles.timelineResult}>{item.result}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Independent reports of the results above */}
          <h3 className={styles.sourcesTitle}>{content.about.sources.title}</h3>
          <ul className={styles.sources}>
            {content.about.sources.list.map((source) => (
              <li key={source.href}>
                <a href={source.href} target="_blank" rel="noopener noreferrer">{source.text}</a>
                <span>{source.publisher}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Real competition photos */}
      {content.about.gallery?.photos?.length > 0 && (
        <>
          <div className="divider"></div>
          <section className="section cv-auto">
            <div className="container">
              <p className="section-eyebrow">{content.about.gallery.eyebrow}</p>
              <h2 className="section-title">{content.about.gallery.title}</h2>
              <div className={`card-grid ${styles.galleryGrid}`}>
                {content.about.gallery.photos.map((photo) => (
                  <figure key={photo.src} className={styles.galleryItem} data-reveal>
                    <div className={styles.galleryImage}>
                      <Photo
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className={styles.galleryImg}
                />
                    </div>
                    <figcaption className={styles.galleryCaption}>{photo.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {showFoundingTeam && (
        <>
          <div className="divider"></div>

          {/* Team */}
          <section className="section cv-auto">
            <div className="container">
              <p className="section-eyebrow" data-reveal>
                {content.about.teamEyebrow}
              </p>
              <h2 className="section-title" data-reveal>
                {content.about.teamTitle}
              </h2>

              <div className={styles.teamGrid}>
                {team.map((member, idx) => (
                  <div key={idx} className={`glass-card ${styles.teamCard}`} data-reveal>
                    <div className={styles.teamAvatar} style={{ background: member.gradient }}>
                      {member.initials}
                    </div>
                    <div className={styles.teamRole}>{member.role}</div>
                    <div className={styles.teamName}>{member.name}</div>
                    <p className={styles.teamBio}>{member.bio}</p>
                    <div className={styles.teamTags}>
                      <span className={`${styles.teamTag} ${styles.tagExperience}`}>
                        {member.experience}
                      </span>
                      <span className={`${styles.teamTag} ${styles.tagSpecialization}`}>
                        {member.specialization}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      <div className="divider"></div>

      {/* Why Us */}
      <section className="section cv-auto">
        <div className="container">
          <h2 className="section-title" style={{ textAlign: "center", marginBottom: "3rem" }} data-reveal>
            {content.about.whyUsTitle}
          </h2>

          <div className="card-grid">
            {content.about.whyUs.map((item, idx) => (
              <div key={idx} className={`glass-card ${styles.whyCard}`} data-reveal>
                <div className={styles.whyIcon} aria-hidden="true">
                  <Icon name={item.icon} />
                </div>
                <h3 className={styles.whyTitle}>{item.title}</h3>
                <p className={styles.whyDesc}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="divider"></div>

      {/* CTA */}
      <CtaBanner
        title={content.about.cta.title}
        subtitle={content.about.cta.subtitle}
        primaryText={content.about.cta.primaryText}
        primaryHref={content.about.cta.primaryHref}
        secondaryText={content.about.cta.secondaryText}
        secondaryHref={content.about.cta.secondaryHref}
        primaryBtnClass="btn-primary"
      />
    </div>
  );
}
