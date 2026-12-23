"use client";

import { useState } from "react";
import Modal, { MODAL_TITLE_ID } from "./Modal";
import styles from "./EnrollmentModal.module.css";
import HoneypotField, { readHoneypot } from "@/components/forms/HoneypotField";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import { trackEvent } from "@/lib/analytics";
import FormProblem from "@/components/forms/FormProblem";
import { WhatsAppOffer } from "@/components/forms/FormNotes";
import { Lock, PartyPopper } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { indianMobile, MOBILE_HINT, MOBILE_PATTERN } from "@/lib/phone";
import { missingFieldMessage } from "@/lib/requiredFields";
import { useSendForm } from "@/lib/useSendForm";
import { GRADE_OPTIONS } from "@/lib/browserFacts.mjs";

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
  const [submitted, setSubmitted] = useState(false);
  const { sending, problem, send, reject, clear } = useSendForm("/api/enroll");

  // Each opening starts on the form, not on the last thank-you screen.
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    setSubmitted(false);
    clear();
  }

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
      reject(mistake);
      return;
    }

    if (!(await send({ ...formData, phone, courseName: course.name, consent, ...honeypot }))) return;
    setSubmitted(true);
    trackEvent("generate_lead", { form: "enroll", course: course.name });
    setFormData(EMPTY_FORM);
    setConsent(false);
  };

  return (
    <Modal onClose={onClose} view={submitted ? "success" : "form"}>
      {submitted ? (
        <div className={styles.successScreen}>
          <div className={styles.successIcon} aria-hidden="true"><Glyph icon={PartyPopper} /></div>
          <h3 id={MODAL_TITLE_ID} tabIndex={-1} className={styles.successTitle}>Registration Request Received!</h3>
          <p className={styles.successText}>
            Thank you for your interest in <strong>{course.name}</strong>!
          </p>
          <p className={styles.successText}>
            Our team will contact you within <strong>24 hours</strong> to discuss the student&apos;s grade and interests, the programme fee and the next steps.
          </p>
          <WhatsAppOffer about="an enrolment request" />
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

          <FormProblem problem={problem} sending={sending} about={`Enrolment for: ${course.name}`} />

          <button type="submit" disabled={sending} className={`btn-primary ${styles.submitBtn}`}>
            {sending ? (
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
