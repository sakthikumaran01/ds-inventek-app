"use client";

import "./theme.css";
import "./globals.css";
import PageProblem from "@/components/ui/PageProblem";

// The site's own fonts are loaded by the layout, which is what broke.
const FONTS = { "--font-inter": "system-ui", "--font-display": "system-ui", "--font-mono": "ui-monospace" };

/** Shown when the layout itself breaks, so it brings its own <html>. */
export default function GlobalError({ error }) {
  return (
    <html lang="en-IN" style={FONTS}>
      <body>
        <title>Something went wrong | DS Inventek</title>
        <main><PageProblem error={error} /></main>
      </body>
    </html>
  );
}
