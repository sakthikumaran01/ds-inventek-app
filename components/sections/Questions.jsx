import Link from "next/link";
import Quote from "./Quote";
import { getPage } from "@/lib/pages";
import styles from "./Questions.module.css";

/**
 * A page's parent or school questions from data/pages.json, answered in the
 * open: the answer first, then the detail. `quote` is an approved testimonial
 * shown beside them. Renders on the server, so it adds no script to the page.
 */
export default function Questions({ path, id = "questions" }) {
  const { questions, quote } = getPage(path);
  if (!questions) return null;

  return (
    <section className="section" id={id}>
      <div className="container">
        {questions.eyebrow && <p className="section-eyebrow">{questions.eyebrow}</p>}
        <h2 className={`section-title ${styles.title}`}>{questions.title}</h2>
        {questions.intro && <p className={styles.intro}>{questions.intro}</p>}
        <div className={`${styles.layout} ${quote ? styles.withQuote : ""}`}>
          <div className={styles.list}>
            {questions.items.map(({ q, a, more, link }) => (
              <article key={q} className={styles.item}>
                <h3>{q}</h3>
                <p>{a}</p>
                {more && <p>{more}</p>}
                {link && <p><Link href={link.href}>{link.text}</Link></p>}
              </article>
            ))}
          </div>
          {quote && <Quote name={quote} />}
        </div>
      </div>
    </section>
  );
}
