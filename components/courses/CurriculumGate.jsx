"use client";

import { useEffect, useRef, useState } from "react";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import HoneypotField, { readHoneypot } from "@/components/forms/HoneypotField";
import { ArrowRight, CircleAlert, Download, Lock, LockOpen, ShieldCheck } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { trackEvent } from "@/lib/analytics";
import { GRADE_OPTIONS } from "@/lib/grades";
import { MOBILE_HINT, MOBILE_PATTERN } from "@/lib/phone";
import styles from "./CurriculumGate.module.css";

const GRADES = [...GRADE_OPTIONS, "Parent / school enquiry"];

/**
 * Shows a high-level teaser of a course's full curriculum. Once the visitor
 * fills the short lead form, the full content (children) is revealed and the
 * PDFs in `downloads` ({ id, label }, main one first) can be downloaded. The unlock is a signed cookie set by
 * /api/course-access and covers every course for 180 days on this browser.
 */
export default function CurriculumGate({ courseId, courseName, isStage, downloads, phone, children }) {
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);
  const [form, setForm] = useState({ name: "", phone: "", email: "", grade: "" });
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [leadLost, setLeadLost] = useState(false);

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

  // The form disappears once it is sent: move on to what it unlocked.
  const sentRef = useRef(false);
  const unlockedRef = useRef(null);
  useEffect(() => {
    if (unlocked && sentRef.current) unlockedRef.current?.focus();
  }, [unlocked]);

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
      sentRef.current = true;
      setLeadLost(data.leadSent === false);
      setUnlocked(true);
    } catch {
      setError("Network problem. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (unlocked) {
    return (
      <div className={styles.unlocked} id="curriculum" ref={unlockedRef} tabIndex={-1} role="group" aria-label="Full curriculum unlocked">
        <div className={styles.downloadBar}>
          <div>
            <span className={styles.badge}><Glyph icon={LockOpen} tone="inherit" /> Full curriculum unlocked</span>
            <p>{isStage ? "Topics, builds and the challenge for every season of" : "Weekly plan, kit list and challenges for"} {courseName}.</p>
          </div>
          <div className={styles.downloads}>
            {downloads.map((d, i) => (
              <a
                key={d.id}
                className={i === 0 ? "btn-primary" : "btn-ghost"}
                href={`/api/course-pdf/${d.id}`}
                download
                onClick={() => trackEvent("file_download", { file: `${d.id}.pdf` })}
              >
                <Glyph icon={Download} tone="inherit" /> {d.label}
              </a>
            ))}
          </div>
        </div>
        {leadLost && (
          <p className={styles.error}>
            <Glyph icon={CircleAlert} tone="inherit" /> The curriculum is open, but your details did not reach our team. To hear from a mentor, please WhatsApp us at {phone}.
          </p>
        )}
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
          <span className={styles.badge}><Glyph icon={Lock} tone="inherit" /> Full curriculum + PDF</span>
          <h3 className={styles.title}>See the complete {courseName} syllabus</h3>
          <p className={styles.sub}>
            {isStage
              ? "Every season's topics, build and challenge, and the programme PDFs."
              : "The weekly plan, kit list and challenges, and a downloadable PDF."}{" "}
            Tell us who it&apos;s for and it unlocks instantly.
          </p>
          <div className={styles.grid}>
            <label className={styles.field}>
              <span>Parent / your name *</span>
              <input name="name" required minLength={2} value={form.name} onChange={update} autoComplete="name" />
            </label>
            <label className={styles.field}>
              <span>WhatsApp / phone *</span>
              <input name="phone" type="tel" required inputMode="tel" pattern={MOBILE_PATTERN} title={MOBILE_HINT} placeholder="10-digit mobile" value={form.phone} onChange={update} autoComplete="tel" />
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
          <ConsentCheckbox id={`curriculum-consent-${courseId}`} checked={consent} onChange={setConsent} />
          {error && <p className={styles.error} role="alert"><Glyph icon={CircleAlert} tone="inherit" /> {error}</p>}
          <button type="submit" className={`btn-primary ${styles.submit}`} disabled={submitting || checking}>
            {submitting ? <><span className="btn-spinner" aria-hidden="true" /> Unlocking…</> : <>Unlock curriculum <Glyph icon={ArrowRight} tone="inherit" /></>}
          </button>
          <p className={styles.fine}><Glyph icon={ShieldCheck} tone="inherit" /> No spam. One form unlocks every course.</p>
        </form>
      </div>
    </div>
  );
}
