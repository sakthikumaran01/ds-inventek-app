import Link from "next/link";
import { getTrail } from "@/lib/pages";
import { getBreadcrumbJsonLd } from "@/lib/structuredData";
import styles from "./Breadcrumbs.module.css";

/** "Home / Courses / Stage 1 Explorer", with the same trail as structured data. */
export default function Breadcrumbs({ path }) {
  const trail = getTrail(path);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getBreadcrumbJsonLd(trail)) }}
      />
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <ol>
          {trail.map((page, i) => (
            <li key={page.path}>
              {i < trail.length - 1
                ? <Link href={page.path}>{page.name}</Link>
                : <span aria-current="page">{page.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
