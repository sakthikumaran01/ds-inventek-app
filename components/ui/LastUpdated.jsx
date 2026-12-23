import { formatDate, getPage } from "@/lib/pages";

/** The day this page's content last changed (`updated` in data/pages.json). */
export default function LastUpdated({ path }) {
  const { updated } = getPage(path);
  return (
    <p style={{ marginTop: "2rem", fontSize: "var(--text-small)", color: "var(--ink-faint)" }}>
      Last updated: <time dateTime={updated}>{formatDate(updated)}</time>
    </p>
  );
}
