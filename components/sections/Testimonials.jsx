import TestimonialCarousel from "./TestimonialCarousel";
import styles from "./Testimonials.module.css";
import content from "@/data/content.json";
import { getPublishedTestimonials, getTestimonialMeta } from "@/lib/utils";

/**
 * Only quotes the named person has approved are shown. With none approved the
 * section is left out rather than shown empty.
 */
export default function Testimonials({ testimonials: all = content.testimonials }) {
  const testimonials = getPublishedTestimonials(all).map((t) => ({
    quote: t.quote,
    name: t.name,
    meta: getTestimonialMeta(t),
  }));
  if (!testimonials.length) return null;
  const { eyebrow, title } = content.testimonialSection;

  return (
    <section className={styles.testimonialsSection} id="testimonials">
      <div className="container">
        <div className="section-eyebrow" style={{ margin: "0 auto 1rem", justifyContent: "center" }} data-reveal>{eyebrow}</div>
        <h2 className="section-title" style={{ textAlign: "center", marginBottom: "3rem" }} data-reveal>{title}</h2>
        <TestimonialCarousel testimonials={testimonials} title={title} />
      </div>
    </section>
  );
}
