"use client";

import { lazy, Suspense, useRef } from "react";
import { useNear } from "@/hooks/useNear";
import { firstProgram } from "@/lib/blockProgram";
import styles from "./BlockDemo.module.css";

const BlockStudio = lazy(() => import("./BlockStudio"));

/** The first program as plain words: in the server's HTML, and until the demo has arrived. */
function InWords({ words }) {
  const { repeat, blocks } = firstProgram();
  const line = ([before, after = ""], value = "") => `${before} ${value} ${after}`.trim();
  return (
    <div className={styles.words}>
      <p>{line(words.start)}</p>
      <p>{line(words.repeat, repeat)}</p>
      {blocks.map(({ id, kind, value }) => <p key={id}>{line(words[kind], value)}</p>)}
    </div>
  );
}

/**
 * The DS Block Code demo on /products. The text is here; the blocks, the robot and
 * their styles (BlockStudio) are fetched when the visitor comes near.
 */
export default function BlockDemo({ text }) {
  const place = useRef(null);
  const near = useNear(place);
  const words = <InWords words={text.words} />;
  return (
    <div ref={place} className={styles.demo} role="group" aria-labelledby="block-demo-title">
      <div className={styles.head}>
        <p className={styles.tag}>{text.label}</p>
        <h3 id="block-demo-title" className={styles.title}>{text.title}</h3>
        <p className={styles.text}>{text.text}</p>
      </div>
      <div className={styles.place}>{near ? <Suspense fallback={words}><BlockStudio text={text} /></Suspense> : words}</div>
    </div>
  );
}
