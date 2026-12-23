import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { getFact } from "@/lib/programme";
import styles from "./StageLinks.module.css";

/** "Talk to a mentor" at the end of the course pages. */
export default function MentorCall() {
  return (
    <div className={styles.mentor}>
      <h2><Icon name="shield-check" tone="inherit" /> Talk to a mentor</h2>
      <p>Register your interest and we&apos;ll contact you within 24 hours to discuss the student&apos;s grade and interests. {getFact("fees")}</p>
      <Link href="/contact?subject=talk" className="btn-primary btn-accent">
        Talk to a mentor <Icon name="arrow-right" tone="inherit" />
      </Link>
    </div>
  );
}
