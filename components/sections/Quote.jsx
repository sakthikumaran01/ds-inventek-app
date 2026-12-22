import content from "@/data/content.json";
import { getPublishedTestimonials, getTestimonialMeta } from "@/lib/utils";
import styles from "./Questions.module.css";

/** One approved testimonial, word for word, beside the topic it supports. */
export default function Quote({ name }) {
  const t = getPublishedTestimonials(content.testimonials).find((item) => item.name === name);
  if (!t) return null;
  return (
    <figure className={`glass-card ${styles.quote}`}>
      <blockquote>{t.quote}</blockquote>
      <figcaption>
        <strong>{t.name}</strong>
        <span>{getTestimonialMeta(t)}</span>
      </figcaption>
    </figure>
  );
}
