import styles from "./BlocksIllustration.module.css";

/**
 * Our own drawing: a small program in blocks, and the square path that a robot
 * drives when it runs. Not a picture of the product, so it is labelled.
 */
export default function BlocksIllustration({ label, alt, blocks }) {
  const [start, repeat, forward, turn] = blocks;
  return (
    <figure className={styles.figure}>
      <div className={styles.scene} role="img" aria-label={alt}>
        <div className={styles.blocks} aria-hidden="true">
          <span className={`${styles.block} ${styles.start}`}>{start}</span>
          <div className={styles.repeat}>
            <span>{repeat}</span>
            <span className={`${styles.block} ${styles.forward}`}>{forward}</span>
            <span className={`${styles.block} ${styles.turn}`}>{turn}</span>
          </div>
        </div>
        <svg viewBox="0 0 320 320" className={styles.floor} aria-hidden="true" focusable="false">
          {[0, 1, 2, 3, 4].flatMap((x) => [0, 1, 2, 3, 4].map((y) => (
            <circle key={`${x}${y}`} cx={40 + x * 60} cy={40 + y * 60} r="2.5" className={styles.dot} />
          )))}
          <rect x="70" y="70" width="180" height="180" rx="22" className={styles.path} />
          <path d="M70 160 V92 a22 22 0 0 1 22 -22 H168" className={styles.driven} />
          <circle cx="70" cy="160" r="9" className={styles.from} />
          {/* The robot, seen from above, driving to the right */}
          <g transform="translate(196 70)">
            <rect x="-26" y="-34" width="18" height="12" rx="4" className={styles.wheel} />
            <rect x="8" y="-34" width="18" height="12" rx="4" className={styles.wheel} />
            <rect x="-26" y="22" width="18" height="12" rx="4" className={styles.wheel} />
            <rect x="8" y="22" width="18" height="12" rx="4" className={styles.wheel} />
            <rect x="-34" y="-25" width="68" height="50" rx="14" className={styles.body} />
            <rect x="-20" y="-13" width="26" height="26" rx="7" className={styles.board} />
            <circle cx="22" cy="-11" r="5" className={styles.eye} />
            <circle cx="22" cy="11" r="5" className={styles.eye} />
          </g>
        </svg>
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  );
}
