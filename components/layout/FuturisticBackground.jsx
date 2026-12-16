import styles from "./FuturisticBackground.module.css";
import BlueprintRobot from "@/components/three/BlueprintRobot";

/**
 * Site-wide backdrop: a blueprint grid with soft glows and film grain, plus
 * (on Home and Courses) a 3D robot drawn as a blueprint wireframe that follows
 * the mouse. Fixed behind everything, never takes clicks, hidden from
 * assistive tech.
 */
export default function FuturisticBackground() {
  return (
    <div className={styles.root} aria-hidden="true">
      <div className={styles.grid} />
      <div className={`${styles.glow} ${styles.glowCyan}`} />
      <div className={`${styles.glow} ${styles.glowOrange}`} />
      <div className={`${styles.glow} ${styles.glowViolet}`} />
      <BlueprintRobot />
      <div className={styles.noise} />
    </div>
  );
}
