"use client";

import PageProblem from "@/components/ui/PageProblem";

/** Shown inside the normal header and footer when one page breaks. */
export default function PageError({ error }) {
  return <PageProblem error={error} />;
}
