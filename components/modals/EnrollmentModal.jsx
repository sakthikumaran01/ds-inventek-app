"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import styles from "./EnrollmentModal.module.css";
import HoneypotField, { readHoneypot } from "@/components/forms/HoneypotField";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import { trackEvent } from "@/lib/analytics";
import Icon from "@/components/ui/Icon";
import { FORM_FAILURE_MESSAGE, getSubmissionErrorMessage } from "@/lib/utils";

// Courses are written for Grades 6–9; the other options let families
// outside that range still enquire, and we advise them on the right stage.
const GRADES = ["Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Other"];

const EMPTY_FORM = {
  parentName: "",
  studentName: "",
  studentGrade: "",
  school: "",
  email: "",
  phone: "",
  city: "",
  priorExperience: "None",
  preferredBatch: "Online Weekday",
};

export default function EnrollmentModal({ isOpen, onClose, course }) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error' | null
  const [errorMessage, setErrorMessage] = useState(FORM_FAILURE_MESSAGE);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen || !course || !mounted) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const honeypot = readHoneypot(e);
    
    // Indian Phone format validation (10 digits starting with 6-9)
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(formData.phone)) {
      alert("Please enter a valid 10-digit Indian mobile number.");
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
        console.error("Enrollment failed:", data.error);
      }
    } catch (error) {
      setErrorMessage(FORM_FAILURE_MESSAGE);
      setSubmitStatus("error");
      console.error("Enrollment error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={`glass-card ${styles.modalContent}`} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
          ✕
        </button>

        {submitStatus === "success" ? (
          <div className={styles.successScreen}>
            <div className={styles.successIcon} aria-hidden="true"><Icon name="party-popper" /></div>
            <h3 className={styles.successTitle}>Registration Request Received!</h3>
            <p className={styles.successText}>
              Thank you for your interest in <strong>{course.name}</strong>!
            </p>
            <p className={styles.successText}>
              Our team will contact you within <strong>24 hours</strong> with <strong>course pricing details</strong> and batch scheduling options.
            </p>
            <button className="btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <HoneypotField />
            <h3 className={styles.title}>Register Interest</h3>
            <p className={styles.formSubtitle}>
              Fill in your details and receive <strong>course pricing</strong> and batch information within 24 hours.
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
                  {GRADES.map((grade) => (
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
                  required
                  autoComplete="tel-national"
                  pattern="[6-9][0-9]{9}"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  className={styles.input}
                />
                <span className={styles.inputHint}>Format: 10-digit Indian number (starts with 6-9)</span>
              </div>
            </div>

            <div className={styles.grid}>
              <div className={styles.inputGroup}>
                <label htmlFor="city">City *</label>
                <input
                  type="text"
                  id="city"
                  name="city"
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

            <div className={styles.inputGroup}>
              <label htmlFor="preferredBatch">Preferred batch *</label>
              <select
                id="preferredBatch"
                name="preferredBatch"
                value={formData.preferredBatch}
                onChange={handleChange}
                className={styles.select}
              >
                <option value="Online Weekday">Online Weekday</option>
                <option value="Online Weekend">Online Weekend</option>
                <option value="Offline Weekday">In person (Puducherry) Weekday</option>
                <option value="Offline Weekend">In person (Puducherry) Weekend</option>
              </select>
            </div>

            <ConsentCheckbox id="enroll-consent" checked={consent} onChange={setConsent} forChild />

            {submitStatus === "error" && (
              <p className={styles.errorMessage} role="alert">
                <Icon name="circle-alert" tone="inherit" /> {errorMessage}
              </p>
            )}

            <button type="submit" disabled={isSubmitting} className={`btn-primary ${styles.submitBtn}`}>
              {isSubmitting ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" /> Processing…
                </>
              ) : (
                "Confirm enrollment →"
              )}
            </button>
            <p className={styles.securePrompt}>
              <Icon name="lock" tone="inherit" /> Secure enrollment · Confirmation within 24 hours
            </p>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
