"use client";

import { useEffect, useRef, useState } from "react";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import HoneypotField from "@/components/forms/HoneypotField";
import FormProblem from "@/components/forms/FormProblem";
import { FormNeedsScripts, WhatsAppOffer } from "@/components/forms/FormNotes";
import { ArrowRight, CircleAlert, Download, Lock, LockOpen, ShieldCheck } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { trackEvent } from "@/lib/analytics";
import { GRADE_OPTIONS } from "@/lib/browserFacts.mjs";
import { bringTo } from "@/lib/bringTo";
import { readForm } from "@/lib/readForm";
import { MOBILE_HINT, MOBILE_PATTERN } from "@/lib/phone";
import { useSendForm } from "@/lib/useSendForm";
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
  const { ready, sending, problem, send } = useSendForm("/api/course-access");
  // Only after the form was sent on this visit: did our team get the details?
  const [sent, setSent] = useState(""); // "received" | "lost" | ""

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
  const unlockedRef = useRef(null);
  useEffect(() => {
    if (sent) bringTo(unlockedRef.current, "start");
  }, [sent]);

  const submit = async (e) => {
    e.preventDefault();
    const values = readForm(e.currentTarget);
    const data = await send({ ...values, courseId });
    if (!data) return;
    trackEvent("generate_lead", { form: "curriculum", course: courseId });
    setSent(data.leadSent === false ? "lost" : "received");
    setUnlocked(true);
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
        {sent === "received" && (
          <div className={styles.received} role="status">
            Thank you. Our team will contact you within 24 hours.
            <WhatsAppOffer about="the curriculum form" />
          </div>
        )}
        {sent === "lost" && (
          <p className={styles.error} role="alert">
            <Glyph icon={CircleAlert} tone="inherit" /> The curriculum is open, but your details did not reach our team. To hear from a mentor, please WhatsApp us at {phone}.
          </p>
        )}
        {children}
      </div>
    );
  }

  return (
    <div className={styles.gate} id="curriculum">
      <div className={styles.preview} aria-hidden="true" inert>
        {children}
      </div>
      <div className={styles.overlay}>
        <form method="post" className={styles.card} onSubmit={submit}>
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
              <input name="name" required minLength={2} autoComplete="name" />
            </label>
            <label className={styles.field}>
              <span>WhatsApp / phone *</span>
              <input name="phone" type="tel" required inputMode="tel" pattern={MOBILE_PATTERN} title={MOBILE_HINT} placeholder="10-digit mobile" autoComplete="tel" />
            </label>
            <label className={styles.field}>
              <span>Email *</span>
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label className={styles.field}>
              <span>Student&apos;s grade *</span>
              <select name="grade" required defaultValue="">
                <option value="" disabled>Select grade</option>
                {GRADES.map((g) => <option key={g}>{g}</option>)}
              </select>
            </label>
          </div>
          <ConsentCheckbox id={`curriculum-consent-${courseId}`} />
          <FormNeedsScripts ready={ready} />
          <FormProblem problem={problem} sending={sending} about={`Curriculum of: ${courseName}`} />
          <button type="submit" className={`btn-primary ${styles.submit}`} disabled={sending || checking}>
            {sending ? <><span className="btn-spinner" aria-hidden="true" /> Unlocking…</> : <>Unlock curriculum <Glyph icon={ArrowRight} tone="inherit" /></>}
          </button>
          <p className={styles.fine}><Glyph icon={ShieldCheck} tone="inherit" /> No spam. One form unlocks every course.</p>
        </form>
      </div>
    </div>
  );
}
