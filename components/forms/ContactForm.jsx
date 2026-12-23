"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./ContactForm.module.css";
import HoneypotField from "./HoneypotField";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import FormProblem from "@/components/forms/FormProblem";
import { FormNeedsScripts, WhatsAppOffer } from "@/components/forms/FormNotes";
import { trackEvent } from "@/lib/analytics";
import { CONTACT_SUBJECTS, DEMO_SUBJECT, TALK_SUBJECT } from "@/lib/contactSubjects";
import { bringTo } from "@/lib/bringTo";
import { readForm } from "@/lib/readForm";
import { missingFieldMessage } from "@/lib/requiredFields";
import { useSendForm } from "@/lib/useSendForm";

// Links such as /contact?subject=talk arrive with the subject already chosen.
// "demo" keeps older "Book a demo" links working.
const SUBJECT_BY_PARAM = { talk: TALK_SUBJECT, demo: DEMO_SUBJECT };

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const { ready, sending, problem, send, reject } = useSendForm("/api/contact");

  // The thank-you message sits above the form, off screen on a phone.
  const successRef = useRef(null);
  useEffect(() => {
    if (submitted) bringTo(successRef.current);
  }, [submitted]);

  const subjectRef = useRef(null);
  useEffect(() => {
    const subject = SUBJECT_BY_PARAM[new URLSearchParams(window.location.search).get("subject")];
    if (subject && !subjectRef.current.value) subjectRef.current.value = subject;
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = readForm(form);
    setSubmitted(false);
    const missing = missingFieldMessage("contact", values);
    if (missing) {
      reject(missing);
      return;
    }

    if (!(await send(values))) return;
    setSubmitted(true);
    trackEvent("generate_lead", { form: "contact", subject: values.subject });
    form.reset();
  };

  return (
    <div id="contact-form" className={`glass-card ${styles.contactForm}`}>
      {submitted && (
        <div ref={successRef} tabIndex={-1} role="status" className={styles.successMessage}>
          <div className={styles.successIcon} aria-hidden="true">✓</div>
          <p>Message sent successfully! We&apos;ll respond within 24 hours.</p>
          <WhatsAppOffer about="the contact form" />
        </div>
      )}

      <form method="post" onSubmit={handleSubmit}>
        <HoneypotField />
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label htmlFor="name">Full name *</label>
            <input type="text" id="name" name="name" autoComplete="name" placeholder="Your full name" required />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="phone">Phone number</label>
            <input type="tel" id="phone" name="phone" autoComplete="tel" inputMode="tel" placeholder="10-digit mobile" />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="email">Email address *</label>
          <input type="email" id="email" name="email" autoComplete="email" placeholder="your@email.com" required />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="subject">Subject *</label>
          <select ref={subjectRef} id="subject" name="subject" required>
            <option value="">Select a subject</option>
            {CONTACT_SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="message">Message *</label>
          <textarea id="message" name="message" placeholder="Tell us about your project or inquiry..." required></textarea>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="source">How did you hear about us?</label>
          <select id="source" name="source">
            <option value="">Select an option</option>
            <option>Social Media</option>
            <option>Google</option>
            <option>Word of Mouth</option>
            <option>School / College</option>
            <option>Event</option>
            <option>Other</option>
          </select>
        </div>

        <ConsentCheckbox id="contact-consent" />

        <FormNeedsScripts ready={ready} />

        <FormProblem problem={problem} sending={sending} />

        <button type="submit" disabled={!ready || sending} className={`btn-primary ${styles.formSubmit}`}>
          {sending ? (
            <>
              <span className="btn-spinner" aria-hidden="true" /> Sending…
            </>
          ) : (
            "Send message →"
          )}
        </button>
      </form>
    </div>
  );
}
