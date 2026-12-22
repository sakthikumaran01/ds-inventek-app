"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./ContactForm.module.css";
import HoneypotField, { readHoneypot } from "./HoneypotField";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import { CircleAlert } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { trackEvent } from "@/lib/analytics";
import { CONTACT_SUBJECTS, DEMO_SUBJECT, TALK_SUBJECT } from "@/lib/contactSubjects";
import { missingFieldMessage } from "@/lib/requiredFields";
import { FORM_FAILURE_MESSAGE, getSubmissionErrorMessage } from "@/lib/utils";

// Links such as /contact?subject=talk arrive with the subject already chosen.
// "demo" keeps older "Book a demo" links working.
const SUBJECT_BY_PARAM = { talk: TALK_SUBJECT, demo: DEMO_SUBJECT };

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    subject: "",
    message: "",
    source: "",
  });
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // The thank-you message sits above the form, off screen on a phone.
  const successRef = useRef(null);
  useEffect(() => {
    if (submitted) successRef.current?.focus();
  }, [submitted]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const subject = SUBJECT_BY_PARAM[params.get("subject")];
    if (subject) setFormData((prev) => ({ ...prev, subject }));
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const honeypot = readHoneypot(e);
    setError("");
    setSubmitted(false);
    const missing = missingFieldMessage("contact", formData);
    if (missing) {
      setError(missing);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, consent, ...honeypot }),
      });

      if (response.ok) {
        setSubmitted(true);
        trackEvent("generate_lead", { form: "contact", subject: formData.subject });
        setConsent(false);
        setFormData({
          name: "",
          phone: "",
          email: "",
          subject: "",
          message: "",
          source: "",
        });
      } else {
        const errorData = await response.json().catch(() => ({}));
        setError(getSubmissionErrorMessage(response.status, errorData));
        console.error("API Error:", errorData);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setError(FORM_FAILURE_MESSAGE);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="contact-form" className={`glass-card ${styles.contactForm}`}>
      {submitted && (
        <div ref={successRef} tabIndex={-1} role="status" className={styles.successMessage}>
          <div className={styles.successIcon} aria-hidden="true">✓</div>
          <p>Message sent successfully! We'll respond within 24 hours.</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <HoneypotField />
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label htmlFor="name">Full name *</label>
            <input type="text" id="name" name="name" autoComplete="name" placeholder="Your full name" value={formData.name} onChange={handleChange} required />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="phone">Phone number</label>
            <input type="tel" id="phone" name="phone" autoComplete="tel" inputMode="tel" placeholder="10-digit mobile" value={formData.phone} onChange={handleChange} />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="email">Email address *</label>
          <input type="email" id="email" name="email" autoComplete="email" placeholder="your@email.com" value={formData.email} onChange={handleChange} required />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="subject">Subject *</label>
          <select id="subject" name="subject" value={formData.subject} onChange={handleChange} required>
            <option value="">Select a subject</option>
            {CONTACT_SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="message">Message *</label>
          <textarea id="message" name="message" placeholder="Tell us about your project or inquiry..." value={formData.message} onChange={handleChange} required></textarea>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="source">How did you hear about us?</label>
          <select id="source" name="source" value={formData.source} onChange={handleChange}>
            <option value="">Select an option</option>
            <option>Social Media</option>
            <option>Google</option>
            <option>Word of Mouth</option>
            <option>School / College</option>
            <option>Event</option>
            <option>Other</option>
          </select>
        </div>

        <ConsentCheckbox id="contact-consent" checked={consent} onChange={setConsent} />

        {error && (
          <p className={styles.errorMessage} role="alert">
            <Glyph icon={CircleAlert} tone="inherit" /> {error}
          </p>
        )}

        <button type="submit" disabled={isSubmitting} className={`btn-primary ${styles.formSubmit}`}>
          {isSubmitting ? (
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
