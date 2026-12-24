"use client";

import { lazy, Suspense, useRef } from "react";
import { useNear } from "@/hooks/useNear";
import styles from "./SportsPreview.module.css";

const SportsGame = lazy(() => import("./SportsGame"));

/**
 * "Take the controls" on /products: a small first taste of the Robotic Sports
 * Simulator. The words and a picture are here; the game (SportsGame) is fetched
 * when the visitor comes near.
 */
export default function SportsPreview({ text }) {
  const place = useRef(null);
  const near = useNear(place);
  const words = (
    <div className={styles.words}>
      <ul>{text.modes.map(({ id, name, goal }) => <li key={id}><strong>{name}</strong> {goal}</li>)}</ul>
      <div className={styles.still} role="img" aria-label={text.alt} />
    </div>
  );
  return (
    <div ref={place} className={styles.preview} role="group" aria-labelledby="sports-preview-title">
      <div className={styles.head}>
        <h3 id="sports-preview-title" className={styles.title}>{text.title}</h3>
        <p className={styles.tag}>{text.label}</p>
      </div>
      <div className={styles.place}>{near ? <Suspense fallback={words}><SportsGame text={text} still={styles.still} /></Suspense> : words}</div>
    </div>
  );
}
