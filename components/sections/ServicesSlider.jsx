import ServiceCard from "@/components/cards/ServiceCard";
import Slider from "@/components/ui/Slider";
import styles from "./ServicesSlider.module.css";

/** Three service cards: a grid on wide screens, a sideways slider on tablets and phones. */
export default function ServicesSlider({ services }) {
  return (
    <Slider
      className={styles.wrapper}
      trackClassName={styles.track}
      label="Services"
      prevLabel="Previous service"
      nextLabel="Next service"
    >
      {services.map((service, idx) => (
        <div key={service.id} className={styles.slide}>
          <ServiceCard
            id={`service-card-${idx}`}
            slug={service.id}
            icon={service.icon}
            title={service.title}
            desc={service.desc}
            badge={service.audience.split(" · ")[0]}
            image={service.image}
            imageAlt={service.imageAlt}
            ctaBadge={service.ctaBadge}
          />
        </div>
      ))}
    </Slider>
  );
}
