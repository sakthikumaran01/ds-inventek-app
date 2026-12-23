import PageHero from "@/components/ui/PageHero";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { LAST_UPDATED } from "@/data/legal";
import styles from "./LegalPage.module.css";

function Paragraphs({ items }) {
  return items?.map((text, i) => (
    <p key={i} className={styles.paragraph}>
      {text}
    </p>
  ));
}

/** Plain, readable layout shared by the Privacy, Terms and Refund pages. */
export default function LegalPage({ doc }) {
  return (
    <div>
      <PageHero title={doc.title} subtitle={doc.summary} breadcrumbs={<Breadcrumbs path={`/${doc.slug}`} />} />
      <section className="section">
        <div className={`container ${styles.wrapper}`}>
          <p className={styles.updated}>Last updated: {LAST_UPDATED}</p>
          {doc.sections.map((section) => (
            <section key={section.heading} className={styles.block}>
              <h2 className={styles.heading}>{section.heading}</h2>
              <Paragraphs items={section.body} />
              {section.list && (
                <ul className={styles.list}>
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              <Paragraphs items={section.after} />
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
