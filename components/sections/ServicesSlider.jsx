"use client";

import { useRef } from "react";
import ServiceCard from "@/components/cards/ServiceCard";
import SliderControls from "@/components/ui/SliderControls";
import { useSlider } from "@/hooks/useSlider";
import styles from "./ServicesSlider.module.css";

/**
 * ServicesSlider — desktop renders a 3-col grid; tablets and phones get a
 * horizontal scroll slider with prev/next controls (same UX as CourseSlider).
 */
export default function ServicesSlider({ services }) {
  const sliderRef = useRef(null);

  const slider = useSlider(sliderRef);

  return (
    <div className={styles.wrapper}>
      {/* Desktop: grid layout / tablets and phones: horizontal scroll */}
      <div className={styles.track} ref={sliderRef} tabIndex={0} role="group" aria-label="Services">
        {services.map((service, idx) => (
          <div key={idx} className={styles.slide}>
            <ServiceCard
              id={`service-card-${idx}`}
              icon={service.icon}
              title={service.title}
              desc={service.desc}
              badge={service.badge}
              image={service.image}
              imageAlt={service.imageAlt}
              delay={`${idx * 0.1}`}
              slug={service.slug}
              ctaBadge={service.ctaBadge}
            />
          </div>
        ))}
      </div>
      <SliderControls slider={slider} prevLabel="Previous service" nextLabel="Next service" />
    </div>
  );
}
