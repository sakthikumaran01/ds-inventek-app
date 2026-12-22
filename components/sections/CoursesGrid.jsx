"use client";

import CourseCard from "@/components/cards/CourseCard";
import styles from "@/app/courses/courses.module.css";

/** Grid of course cards. `wide` puts four in a row instead of three. */
export default function CoursesGrid({ courses, wide = false }) {
  return (
    <div className={`${styles.coursesGrid} ${wide ? styles.coursesGridQuad : ""}`}>
      {courses.map((course, idx) => (
        <CourseCard
          key={course.id}
          id={course.id}
          name={course.name}
          shortName={course.shortName}
          desc={course.desc}
          level={course.level}
          duration={course.duration}
          image={course.image}
          imageAlt={course.imageAlt}
          delay={`${idx * 0.08}`}
        />
      ))}
    </div>
  );
}
