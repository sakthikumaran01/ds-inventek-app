"use client";

import { useState, useEffect } from "react";
import styles from "./ContactForm.module.css";
import HoneypotField, { readHoneypot } from "./HoneypotField";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import { trackEvent } from "@/lib/analytics";
import { FORM_FAILURE_MESSAGE, getSubmissionErrorMessage } from "@/lib/utils";

// Links such as /contact?subject=talk arrive with the subject already chosen.
// "demo" keeps older "Book a demo" links working.
const SUBJECT_BY_PARAM = {
  talk: "Talk to us",
  demo: "Book a Demo (Schools & Institutions)",
};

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
    if (!formData.name || !formData.email || !formData.message) {
      alert("Please fill in all required fields");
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
        setTimeout(() => setSubmitted(false), 3000);
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(getSubmissionErrorMessage(response.status, errorData));
        console.error("API Error:", errorData);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      alert(FORM_FAILURE_MESSAGE);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="contact-form" className={`glass-card ${styles.contactForm}`}>
      {submitted && (
        <div className={styles.successMessage}>
          <div className={styles.successIcon}>✓</div>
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
            <option>{SUBJECT_BY_PARAM.talk}</option>
            <option>Course Enquiry</option>
            <option>{SUBJECT_BY_PARAM.demo}</option>
            <option>Service Enquiry (Schools & Institutions)</option>
            <option>Quotation Request</option>
            <option>Careers</option>
            <option>General Inquiry</option>
            <option>Other</option>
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
