import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { STAGES, siteContent, stageLength } from "@/lib/programme";
import styles from "./StageLinks.module.css";

const { specialist } = siteContent.courses;

/**
 * Where to go next. On a stage page (`after` is its id): the next stage, or the
 * optional extra courses after the last one. Without `after`: all three stages.
 */
export default function StageLinks({ after }) {
  const next = STAGES[STAGES.findIndex((s) => s.id === after) + 1];
  const links = (after ? [next].filter(Boolean) : STAGES).map((s) => ({
    href: `/courses/${s.id}`, label: s.name, text: stageLength(s),
  }));
  if (!links.length) links.push({ href: "/courses#specialist-pathways", label: specialist.title, text: "Optional extra courses" });

  return (
    <nav className={styles.next} aria-label={after ? "Next stage" : "The three stages"}>
      <h2>{after ? "What comes next" : "Start with the stages"}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="glass-card">
              <span>
                <strong>{link.label}</strong>
                <small>{link.text}</small>
              </span>
              <Icon name="arrow-right" tone="inherit" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
