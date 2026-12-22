"use client";

import { useState, useEffect } from "react";
import Modal, { MODAL_TITLE_ID } from "./Modal";
import styles from "./EnrollmentModal.module.css";
import HoneypotField, { readHoneypot } from "@/components/forms/HoneypotField";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import { trackEvent } from "@/lib/analytics";
import { CircleAlert, Lock, PartyPopper } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { indianMobile, MOBILE_HINT, MOBILE_PATTERN } from "@/lib/phone";
import { missingFieldMessage } from "@/lib/requiredFields";
import { FORM_FAILURE_MESSAGE, getSubmissionErrorMessage } from "@/lib/utils";
import { GRADE_OPTIONS } from "@/lib/grades";

const EMPTY_FORM = {
  parentName: "",
  studentName: "",
  studentGrade: "",
  school: "",
  email: "",
  phone: "",
  city: "",
  priorExperience: "None",
};

export default function EnrollmentModal({ isOpen, onClose, course }) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error' | null
  const [errorMessage, setErrorMessage] = useState(FORM_FAILURE_MESSAGE);

  // Each opening starts on the form, not on the last thank-you screen.
  useEffect(() => {
    if (isOpen) setSubmitStatus(null);
  }, [isOpen]);

  if (!isOpen || !course) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const honeypot = readHoneypot(e);

    const phone = indianMobile(formData.phone);
    const mistake =
      missingFieldMessage("enroll", { ...formData, courseName: course.name }) ||
      (!phone && "Please enter a valid 10-digit Indian mobile number.");
    if (mistake) {
      setErrorMessage(mistake);
      setSubmitStatus("error");
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          phone,
          courseName: course.name,
          consent,
          ...honeypot,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setSubmitStatus("success");
        trackEvent("generate_lead", { form: "enroll", course: course.name });
        setFormData(EMPTY_FORM);
        setConsent(false);
      } else {
        setErrorMessage(getSubmissionErrorMessage(response.status, data));
        setSubmitStatus("error");
        console.error("Enrolment failed:", data.error);
      }
    } catch (error) {
      setErrorMessage(FORM_FAILURE_MESSAGE);
      setSubmitStatus("error");
      console.error("Enrolment error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal onClose={onClose} view={submitStatus === "success" ? "success" : "form"}>
      {submitStatus === "success" ? (
        <div className={styles.successScreen}>
          <div className={styles.successIcon} aria-hidden="true"><Glyph icon={PartyPopper} /></div>
          <h3 id={MODAL_TITLE_ID} tabIndex={-1} className={styles.successTitle}>Registration Request Received!</h3>
          <p className={styles.successText}>
            Thank you for your interest in <strong>{course.name}</strong>!
          </p>
          <p className={styles.successText}>
            Our team will contact you within <strong>24 hours</strong> to discuss the student&apos;s grade and interests, the programme fee and the next steps.
          </p>
          <button className="btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className={styles.form}>
          <HoneypotField />
          <h3 id={MODAL_TITLE_ID} tabIndex={-1} className={styles.title}>Register Interest</h3>
          <p className={styles.formSubtitle}>
            Fill in your details and we&apos;ll contact you within 24 hours to arrange a mentor consultation.
          </p>
          <div className={styles.courseSummary}>
            <span className={styles.courseLabel}>Selected Course:</span>
            <strong className={styles.courseName}>{course.name}</strong>
          </div>

          <div className={styles.grid}>
            <div className={styles.inputGroup}>
              <label htmlFor="parentName">Parent / guardian name *</label>
              <input
                type="text"
                id="parentName"
                name="parentName"
                required
                autoComplete="name"
                value={formData.parentName}
                onChange={handleChange}
                placeholder="Your full name"
                className={styles.input}
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="studentName">Student name *</label>
              <input
                type="text"
                id="studentName"
                name="studentName"
                required
                value={formData.studentName}
                onChange={handleChange}
                placeholder="Your child's full name"
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.grid}>
            <div className={styles.inputGroup}>
              <label htmlFor="studentGrade">Student&apos;s grade *</label>
              <select
                id="studentGrade"
                name="studentGrade"
                required
                value={formData.studentGrade}
                onChange={handleChange}
                className={styles.select}
              >
                <option value="" disabled>
                  Select grade
                </option>
                {GRADE_OPTIONS.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="school">School (optional)</label>
              <input
                type="text"
                id="school"
                name="school"
                value={formData.school}
                onChange={handleChange}
                placeholder="Your child's school"
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.grid}>
            <div className={styles.inputGroup}>
              <label htmlFor="email">Parent&apos;s email *</label>
              <input
                type="email"
                id="email"
                name="email"
                required
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                className={styles.input}
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="phone">Parent&apos;s mobile (WhatsApp) *</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                inputMode="tel"
                required
                autoComplete="tel-national"
                pattern={MOBILE_PATTERN}
                title={MOBILE_HINT}
                value={formData.phone}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                className={styles.input}
              />
              <span className={styles.inputHint}>{MOBILE_HINT}</span>
            </div>
          </div>

          <div className={styles.grid}>
            <div className={styles.inputGroup}>
              <label htmlFor="city">City *</label>
              <input
                type="text"
                id="city"
                name="city"
                autoComplete="address-level2"
                required
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g. Puducherry, Villupuram"
                className={styles.input}
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="priorExperience">Prior experience *</label>
              <select
                id="priorExperience"
                name="priorExperience"
                value={formData.priorExperience}
                onChange={handleChange}
                className={styles.select}
              >
                <option value="None">None</option>
                <option value="Basic">Basic</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <ConsentCheckbox id="enroll-consent" checked={consent} onChange={setConsent} forChild />

          {submitStatus === "error" && (
            <p className={styles.errorMessage} role="alert">
              <Glyph icon={CircleAlert} tone="inherit" /> {errorMessage}
            </p>
          )}

          <button type="submit" disabled={isSubmitting} className={`btn-primary ${styles.submitBtn}`}>
            {isSubmitting ? (
              <>
                <span className="btn-spinner" aria-hidden="true" /> Processing…
              </>
            ) : (
              "Send enrolment request →"
            )}
          </button>
          <p className={styles.securePrompt}>
            <Glyph icon={Lock} tone="inherit" /> Secure form · We reply within 24 hours
          </p>
        </form>
      )}
    </Modal>
  );
}
