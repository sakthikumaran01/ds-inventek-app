"use client";

import { useRef } from "react";
import CourseCard from "@/components/cards/CourseCard";
import SliderControls from "@/components/ui/SliderControls";
import { useSlider } from "@/hooks/useSlider";
import styles from "./CourseSlider.module.css";

export default function CourseSlider({ courses }) {
  const sliderRef = useRef(null);

  const slider = useSlider(sliderRef);

  return (
    <div className={styles.sliderContainer}>
      {/* Scrolls by touch, trackpad, arrow keys (once focused) and the buttons */}
      <div className={styles.sliderViewport} ref={sliderRef} tabIndex={0} role="group" aria-label="Courses">
        {courses.map((course, idx) => (
          <div key={course.id || idx} className={styles.slide}>
            <CourseCard
              id={course.id}
              name={course.name}
              shortName={course.shortName}
              desc={course.desc}
              track={course.track}
              level={course.level}
              duration={course.duration}
              price={course.price}
              image={course.image}
              imageAlt={course.imageAlt}
              delay={`${idx * 0.05}s`}
            />
          </div>
        ))}
      </div>
      <SliderControls slider={slider} prevLabel="Scroll left" nextLabel="Scroll right" />
    </div>
  );
}
