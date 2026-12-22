import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { getPage } from "@/lib/pages";
import styles from "./RelatedLinks.module.css";

/** The next pages to read, from `related` in data/pages.json. */
export default function RelatedLinks({ path }) {
  const { related } = getPage(path);
  if (!related) return null;
  return (
    <nav className={styles.related} aria-label="Related pages">
      <ul>
        {related.map((link) => (
          <li key={link.href}>
            <Link href={link.href}>{link.text} <Icon name="arrow-right" tone="inherit" /></Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
