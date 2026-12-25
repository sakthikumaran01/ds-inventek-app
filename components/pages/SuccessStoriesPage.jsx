import Link from "next/link";
import CtaBanner from "@/components/sections/CtaBanner";
import PhotoWall from "@/components/success/PhotoWall";
import Icon from "@/components/ui/Icon";
import Photo from "@/components/ui/Photo";
import styles from "./SuccessStoriesPage.module.css";

function Heading({ eyebrow, title }) {
  return (
    <>
      <p className="section-eyebrow" data-reveal="left">{eyebrow}</p>
      <h2 className={`section-title ${styles.title}`} data-reveal>{title}</h2>
    </>
  );
}

/** Links to our public videos open in a new tab, like the other outside links. */
function VideoLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={styles.quietLink}>
      {children} <span className="sr-only">(YouTube, opens in a new tab)</span>
      <Icon name="arrow-right" tone="inherit" />
    </a>
  );
}

export default function SuccessStoriesPage({ content, breadcrumbs }) {
  const { hero, journey, robot, award, wall, parents, cta } = content;

  return (
    <div className={styles.page}>
      {/* 1. Opening: the words first, then the photo with nothing on it */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroTitleArea}>
            {breadcrumbs}
            <p className="section-eyebrow">{hero.eyebrow}</p>
            <h1 className={styles.heroTitle}>{hero.title}</h1>
          </div>
          <div className={styles.heroText}>
            <p>{hero.intro}</p>
            <div className={styles.heroCtas}>
              <a href={hero.primaryHref} className="btn-primary">{hero.primaryText}</a>
              <Link href={hero.secondaryHref} className="btn-ghost">{hero.secondaryText}</Link>
            </div>
          </div>
          <div className={`${styles.frame} ${styles.heroPhoto}`}>
            <Photo src={hero.photo.src} alt={hero.photo.alt} fill first sizes="(max-width: 1279px) 95vw, (max-width: 1650px) 1216px, 72vw" />
          </div>
        </div>
      </section>

      {/* 2. The journey. On wide screens each photo stays while the text moves on,
          and the next photo slides over it: CSS only, off with reduced motion. */}
      <section className="section" id="journey">
        <div className="container">
          <Heading {...journey} />
          <ol className={styles.steps} role="list">
            {journey.steps.map((step, i) => (
              <li key={step.title} role="listitem" className={styles.step} style={{ "--row": i + 1 }}>
                <div className={`${styles.frame} ${styles.stepPhoto}`}>
                  <Photo src={step.photo.src} alt={step.photo.alt} fill sizes="(max-width: 859px) 94vw, (max-width: 1650px) 660px, 40vw" style={{ objectPosition: step.photo.position }} />
                </div>
                <div className={styles.stepText}>
                  <span className={styles.stepNumber} aria-hidden="true">{`0${i + 1}`}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  {step.link && (
                    <Link href={step.link.href} className={styles.quietLink}>
                      {step.link.text} <Icon name="arrow-right" tone="inherit" />
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="divider" />

      {/* 3. The robot */}
      <section className="section" id="robot">
        <div className={`container ${styles.robot}`}>
          <figure className={styles.robotFigure} data-reveal>
            <div className={`${styles.frame} ${styles.robotPhoto}`}>
              <Photo src={robot.photo.src} alt={robot.photo.alt} fill sizes="(max-width: 859px) 94vw, (max-width: 1650px) 600px, 36vw" />
            </div>
            <figcaption>{robot.caption}</figcaption>
          </figure>
          <div>
            <Heading {...robot} />
            <p className={styles.lead} data-reveal>{robot.text}</p>
            <dl className={styles.facts} data-reveal>
              {robot.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p className={styles.videosTitle}>{robot.videosTitle}</p>
            <ul className={styles.videos}>
              {robot.videos.map((video) => (
                <li key={video.href}><VideoLink href={video.href}>{video.text}</VideoLink></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* 4. The award */}
      <section className="section" id="award">
        <div className={`container ${styles.award}`}>
          <div>
            <Heading {...award} />
            <p className={`${styles.awardName} text-gradient`} data-reveal>{award.name}</p>
            <p className={styles.lead} data-reveal>{award.text}</p>
          </div>
          <div className={`${styles.frame} ${styles.awardPhoto}`} data-reveal>
            <Photo src={award.photo.src} alt={award.photo.alt} fill sizes="(max-width: 859px) 94vw, (max-width: 1650px) 700px, 42vw" />
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* 5. Photo wall */}
      <section className="section" id="photos">
        <div className="container">
          <Heading {...wall} />
          <p className={styles.wallText}>{wall.text}</p>
          <PhotoWall rows={wall.rows} />
        </div>
      </section>

      <div className="divider" />

      {/* 6. Parents: their exact words, both in the same way */}
      <section className="section" id="parents">
        <div className="container">
          <Heading {...parents} />
          <div className={styles.parents}>
            {parents.list.map((parent) => (
              <figure key={parent.name} className={styles.parent} data-reveal>
                <div className={`${styles.frame} ${styles.portrait}`}>
                  <Photo src={parent.photo.src} alt={parent.photo.alt} fill sizes="(max-width: 480px) 94vw, (max-width: 1650px) 300px, 18vw" />
                </div>
                <figcaption className={styles.parentName}>
                  <strong>{parent.name}</strong>
                  <span>{parent.role}</span>
                  <span className="mono-label">{parent.relation}</span>
                </figcaption>
                <div className={styles.parentWords}>
                  <blockquote>
                    {parent.paragraphs.map((text) => <p key={text}>{text}</p>)}
                  </blockquote>
                  {parent.link && <VideoLink href={parent.link.href}>{parent.link.text}</VideoLink>}
                </div>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 7. The end */}
      <CtaBanner {...cta} primaryBtnClass="btn-primary" />
    </div>
  );
}
