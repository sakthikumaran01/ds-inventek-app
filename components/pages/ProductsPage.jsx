import Link from "next/link";
import BlocksIllustration from "@/components/products/BlocksIllustration";
import LedDemo from "@/components/products/LedDemo";
import CtaBanner from "@/components/sections/CtaBanner";
import Icon from "@/components/ui/Icon";
import PageHero from "@/components/ui/PageHero";
import Photo from "@/components/ui/Photo";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { ledCurrent, ledState } from "@/lib/ledDemo";
import { whatsappHref } from "@/lib/whatsapp";
import styles from "./ProductsPage.module.css";

const address = (url) => url.replace("https://", "");

/** A link to another website, in a new tab like the other outside links. */
function OutLink({ href, children, ...rest }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
}

function Status({ live, children }) {
  return <span className={`${styles.status} ${live ? styles.live : ""}`}>{children}</span>;
}

function Points({ list }) {
  return (
    <ul className={styles.points}>
      {list.map((point) => <li key={point}><Icon name="circle-check" tone="inherit" /> <span>{point}</span></li>)}
    </ul>
  );
}

function Picture({ picture, className = "", sizes, children }) {
  return (
    <figure className={`${styles.picture} ${className}`} data-reveal>
      <Photo src={picture.src} alt={picture.alt} width={picture.width} height={picture.height} sizes={sizes} />
      <figcaption>
        <h3>{picture.title}</h3>
        <p>{picture.text}</p>
        {children}
      </figcaption>
    </figure>
  );
}

/** `questions`: the page's questions from data/pages.json (components/sections/Questions.jsx). */
export default function ProductsPage({ content, breadcrumbs, questions }) {
  const { hero, bridge, simboard, ledDemo, blockCode, compare, schools, cta } = content;
  // One switch, `blockCode.live` in data/content.json: label, button and address follow it.
  const blockState = blockCode.live ? blockCode.whenLive : blockCode.whenNotLive;
  const [firstLight, ...morePictures] = simboard.pictures;
  const steps = [
    { icon: "circuit-board", step: simboard.step, name: simboard.name, status: simboard.status, live: true, href: "#simboard" },
    { icon: "puzzle", step: blockCode.step, name: blockCode.name, status: blockState.status, live: blockCode.live, href: "#block-code" },
    { icon: "bot", ...bridge.course },
  ];

  return (
    <div>
      <PageHero
        section="products"
        title={hero.title}
        subtitle={blockCode.live ? hero.subtitle : `${hero.subtitle} ${blockState.heroNote}`}
        breadcrumbs={breadcrumbs}
      />

      {/* The bridge: circuits, code, real robots */}
      <section className={styles.bridge} aria-label={bridge.label}>
        <ol className="container">
          {steps.map(({ icon, step, name, status, live, href }) => (
            <li key={step}>
              <span className={styles.bridgeIcon} aria-hidden="true"><Icon name={icon} tone="inherit" /></span>
              <div>
                <p className="mono-label">{step}</p>
                <Link href={href}>{name}</Link>
                <p className={live === undefined ? styles.bridgeNote : undefined}>
                  {live === undefined ? status : <Status live={live}>{status}</Status>}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* DS SimBoard: precise, an instrument */}
      <section className="section" id="simboard">
        <div className="container">
          <div className={styles.intro}>
            <div>
              <p className="section-eyebrow">{simboard.name}</p>
              <h2 className={`section-title ${styles.title}`}>{simboard.title}</h2>
            </div>
            <div>
              <Status live>{simboard.status}</Status>
              <p className={styles.definition}>{simboard.definition}</p>
              <OutLink href={simboard.url} className="btn-primary">
                {simboard.button} <Icon name="arrow-right" tone="inherit" />
              </OutLink>
              <p className={`${styles.note} ${styles.wideNote}`}>{simboard.note}</p>
              <p className={styles.phoneNote}>
                <Icon name="smartphone" tone="inherit" />
                <span>{simboard.phoneNote} <strong>{address(simboard.url)}</strong></span>
              </p>
            </div>
          </div>

          <LedDemo text={ledDemo}>
            <div className={styles.how}>
              <div>
                <h4>{ledDemo.howTitle}</h4>
                <p>{ledDemo.how}</p>
              </div>
              <table>
                <caption className="sr-only">{ledDemo.table.caption}</caption>
                <thead>
                  <tr>{ledDemo.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {ledDemo.table.volts.map((volts) => (
                    <tr key={volts}>
                      <th scope="row">{volts} V</th>
                      <td>{ledCurrent(volts)} mA</td>
                      <td>{ledDemo.table.results[ledState(ledCurrent(volts))]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </LedDemo>

          <Picture picture={firstLight} className={styles.pictureWide} sizes="(max-width: 1023px) 95vw, (max-width: 1650px) 860px, 52vw">
            <h3 className={styles.pointsTitle}>{simboard.pointsTitle}</h3>
            <Points list={simboard.points} />
          </Picture>
          <div className={styles.pair}>
            {morePictures.map((picture) => (
              <Picture key={picture.src} picture={picture} sizes="(max-width: 859px) 95vw, (max-width: 1650px) 590px, 36vw" />
            ))}
          </div>

          <div className={styles.honest}>
            <div>
              <h3>{simboard.honestTitle}</h3>
              <p>{simboard.honest}</p>
            </div>
            <ul>
              <li><OutLink href={simboard.url}>{simboard.link}</OutLink></li>
              <li><Link href={simboard.course.href}>{simboard.course.text}</Link></li>
            </ul>
          </div>
        </div>
      </section>

      {/* DS Block Code: playful, round */}
      <section className={`section ${styles.blockCode}`} id="block-code">
        <div className={`container ${styles.blockGrid}`}>
          <BlocksIllustration {...blockCode.illustration} />
          <div>
            <p className="section-eyebrow">{blockCode.name}</p>
            <h2 className="section-title">{blockCode.title}</h2>
            <Status live={blockCode.live}>{blockState.status}</Status>
            <p className={styles.definition}>{blockCode.definition}</p>
            <Points list={blockCode.points} />
            {blockCode.live ? (
              <>
                <OutLink href={blockCode.url} className="btn-primary">
                  {blockState.button} <Icon name="arrow-right" tone="inherit" />
                </OutLink>
                <p className={styles.note}>{blockState.note}</p>
              </>
            ) : (
              <>
                <OutLink href={whatsappHref(blockState.message)} className="btn-primary" data-location="block_code">
                  <WhatsAppIcon sign /> {blockState.button}
                </OutLink>
                <p className={styles.note}>{blockState.note} <strong>{address(blockCode.url)}</strong></p>
              </>
            )}
            <p className={styles.courseLink}><Link href={blockCode.course.href}>{blockCode.course.text}</Link></p>
          </div>
        </div>
      </section>

      {/* Which one first? On phones the two answers stand side by side under each question. */}
      <section className="section" id="which-first">
        <div className="container">
          <h2 className="section-title">{compare.title}</h2>
          <p className={styles.definition}>{compare.text}</p>
          <table className={styles.compare} role="table">
            <thead role="rowgroup">
              <tr role="row">
                <td role="cell" />
                <th role="columnheader" scope="col">{simboard.name}</th>
                <th role="columnheader" scope="col">{blockCode.name}</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {[...compare.rows, {
                label: compare.statusLabel,
                simboard: <Status live>{simboard.status}</Status>,
                blockCode: <Status live={blockCode.live}>{blockState.status}</Status>,
              }].map((row) => (
                <tr key={row.label} role="row">
                  <th role="rowheader" scope="row">{row.label}</th>
                  <td role="cell">{row.simboard}</td>
                  <td role="cell">{row.blockCode}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className={styles.schools}>
            <Icon name="school" />
            <div>
              <h2>{schools.title}</h2>
              <p>{schools.text}</p>
            </div>
            <Link href={schools.link.href}>{schools.link.text} <Icon name="arrow-right" tone="inherit" /></Link>
          </div>
        </div>
      </section>

      <div className="divider" />

      {questions}

      <CtaBanner {...cta} primaryBtnClass="btn-primary" />
    </div>
  );
}
