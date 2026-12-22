import CourseCard from "@/components/cards/CourseCard";
import Slider from "@/components/ui/Slider";
import styles from "./CourseSlider.module.css";

export default function CourseSlider({ courses }) {
  return (
    <Slider
      className={styles.sliderContainer}
      trackClassName={styles.sliderViewport}
      label="Courses"
      prevLabel="Scroll left"
      nextLabel="Scroll right"
    >
      {courses.map((course) => (
        <div key={course.id} className={styles.slide}>
          <CourseCard
            id={course.id}
            name={course.name}
            shortName={course.shortName}
            desc={course.desc}
            level={course.level}
            duration={course.duration}
            image={course.image}
            imageAlt={course.imageAlt}
          />
        </div>
      ))}
    </Slider>
  );
}
