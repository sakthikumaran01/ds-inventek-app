"use client";

import { useEffect, useState } from "react";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import HoneypotField, { readHoneypot } from "@/components/forms/HoneypotField";
import Icon from "@/components/ui/Icon";
import { trackEvent } from "@/lib/analytics";
import styles from "./CurriculumGate.module.css";

const GRADES = ["Grade 5 or below", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10+", "Parent / school enquiry"];

/**
 * Shows a high-level teaser of a course's full curriculum. Once the visitor
 * fills the short lead form, the full content (children) is revealed and the
 * curriculum PDF can be downloaded. The unlock is a signed cookie set by
 * /api/course-access and covers every course for 180 days on this browser.
 */
export default function CurriculumGate({ courseId, courseName, children }) {
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);
  const [form, setForm] = useState({ name: "", phone: "", email: "", grade: "", mode: "Online" });
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    fetch("/api/course-access", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => alive && setUnlocked(Boolean(d.unlocked)))
      .catch(() => {})
      .finally(() => alive && setChecking(false));
    return () => {
      alive = false;
    };
  }, []);

  const update = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/course-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, courseId, consent, ...readHoneypot(e) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again or WhatsApp us.");
        return;
      }
      trackEvent("generate_lead", { form: "curriculum", course: courseId });
      setUnlocked(true);
    } catch {
      setError("Network problem. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const pdfHref = `/api/course-pdf/${courseId}`;

  if (unlocked) {
    return (
      <div className={styles.unlocked} id="curriculum">
        <div className={styles.downloadBar}>
          <div>
            <span className={styles.badge}><Icon name="lock-open" tone="inherit" /> Full curriculum unlocked</span>
            <p>Session-by-session plan, kit list and assessments for {courseName}.</p>
          </div>
          <a
            className="btn-primary"
            href={pdfHref}
            download
            onClick={() => trackEvent("file_download", { file: `${courseId}-curriculum.pdf` })}
          >
            <Icon name="download" tone="inherit" /> Download PDF
          </a>
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className={styles.gate} id="curriculum">
      <div className={styles.preview} aria-hidden="true" inert="">
        {children}
      </div>
      <div className={styles.overlay}>
        <form className={styles.card} onSubmit={submit}>
          <HoneypotField />
          <span className={styles.badge}><Icon name="lock" tone="inherit" /> Full curriculum + PDF</span>
          <h3 className={styles.title}>See the complete {courseName} syllabus</h3>
          <p className={styles.sub}>
            Every season, class and Showdown, the full kit list, and a downloadable PDF. Tell us who it&apos;s for and it unlocks instantly.
          </p>
          <div className={styles.grid}>
            <label className={styles.field}>
              <span>Parent / your name *</span>
              <input name="name" required minLength={2} value={form.name} onChange={update} autoComplete="name" />
            </label>
            <label className={styles.field}>
              <span>WhatsApp / phone *</span>
              <input name="phone" type="tel" required inputMode="numeric" pattern="(\+?91)?[6-9][0-9]{9}" placeholder="10-digit mobile" value={form.phone} onChange={update} autoComplete="tel" />
            </label>
            <label className={styles.field}>
              <span>Email *</span>
              <input name="email" type="email" required value={form.email} onChange={update} autoComplete="email" />
            </label>
            <label className={styles.field}>
              <span>Student&apos;s grade *</span>
              <select name="grade" required value={form.grade} onChange={update}>
                <option value="" disabled>Select grade</option>
                {GRADES.map((g) => <option key={g}>{g}</option>)}
              </select>
            </label>
          </div>
          <fieldset className={styles.modes}>
            <legend>Prefer</legend>
            {["Online", "Puducherry centre", "Not sure"].map((m) => (
              <label key={m} className={form.mode === m ? styles.modeActive : ""}>
                <input type="radio" name="mode" value={m} checked={form.mode === m} onChange={update} />
                {m}
              </label>
            ))}
          </fieldset>
          <ConsentCheckbox id={`curriculum-consent-${courseId}`} checked={consent} onChange={setConsent} />
          {error && <p className={styles.error} role="alert"><Icon name="circle-alert" tone="inherit" /> {error}</p>}
          <button type="submit" className={`btn-primary ${styles.submit}`} disabled={submitting || checking}>
            {submitting ? <><span className="btn-spinner" aria-hidden="true" /> Unlocking…</> : <>Unlock curriculum <Icon name="arrow-right" tone="inherit" /></>}
          </button>
          <p className={styles.fine}><Icon name="shield-check" tone="inherit" /> No spam. One form unlocks every course.</p>
        </form>
      </div>
    </div>
  );
}
