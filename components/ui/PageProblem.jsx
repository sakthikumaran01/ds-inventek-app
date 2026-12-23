"use client";

import { useEffect } from "react";
import { applyTheme } from "@/lib/theme";
import { WHATSAPP_NUMBER } from "@/lib/browserFacts.mjs";
import { chatHref } from "@/lib/whatsappChat";

/**
 * What a visitor sees when a page breaks (app/error.jsx, app/global-error.jsx).
 * Plain links and a reload, because the page's scripts may be what failed.
 */
export default function PageProblem({ error }) {
  useEffect(() => {
    console.error(error);
    applyTheme();
  }, [error]);

  return (
    <section className="section" style={{ marginTop: "60px", minHeight: "60vh", display: "flex", alignItems: "center" }}>
      <div className="container" role="alert">
        <p className="section-eyebrow">Sorry</p>
        <h1 className="section-title">This page did not load properly.</h1>
        <p className="section-subtitle">
          It is not your fault. Please try again. If it still does not work, go to the
          homepage or message us on WhatsApp and we will help you.
        </p>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <button type="button" className="btn-primary" onClick={() => window.location.reload()}>Try again</button>
          {/* A full page load, not <Link>: it also clears whatever went wrong. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="btn-ghost">Home</a>
          <a
            href={chatHref({ number: WHATSAPP_NUMBER }, "Hi DS Inventek, a page on your website did not load. I would like to ask about")}
            className="btn-ghost"
            target="_blank"
            rel="noopener noreferrer"
            data-location="error_page"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
