"use client";

import { useEffect, useRef, useState } from "react";
import HoneypotField, { readHoneypot } from "@/components/forms/HoneypotField";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import styles from "@/app/careers/careers.module.css";
import { CircleAlert, CircleCheck } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { missingFieldMessage } from "@/lib/requiredFields";
import { FORM_FAILURE_MESSAGE, getSubmissionErrorMessage } from "@/lib/utils";

export default function CareersPageClient({ careers, header }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    position: "",
    skills: "",
    coverLetter: "",
    portfolioUrl: "",
  });
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  // The confirmation sits above a long form, off screen for whoever just sent it.
  const doneRef = useRef(null);
  useEffect(() => {
    if (status.type === "success") doneRef.current?.focus();
  }, [status]);

  const openPositions = careers.openPositions;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const honeypot = readHoneypot(e);
    const missing = missingFieldMessage("careers", formData);
    if (missing) {
      setStatus({ type: "error", message: missing });
      return;
    }

    setSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const response = await fetch("/api/careers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, consent, ...honeypot }),
      });

      if (response.ok) {
        setStatus({
          type: "success",
          message: "Application submitted successfully! Our recruitment team will email you shortly.",
        });
        setConsent(false);
        setFormData({
          name: "",
          email: "",
          phone: "",
          position: "",
          skills: "",
          coverLetter: "",
          portfolioUrl: "",
        });
      } else {
        const errorData = await response.json().catch(() => ({}));
        setStatus({
          type: "error",
          message: getSubmissionErrorMessage(response.status, errorData),
        });
      }
    } catch (error) {
      console.error("Careers submission error:", error);
      setStatus({ type: "error", message: FORM_FAILURE_MESSAGE });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {header}

      <section className="section">
        <div className="container">
          <div className={styles.careersGrid}>
            {/* Left Column: Job Postings */}
            <div className={styles.opportunities}>
              <h2 className={styles.sectionHeading}>{careers.sectionHeading}</h2>
              <p className={styles.introText}>
                {careers.introText}
              </p>

              <div className={styles.positionsList}>
                {openPositions.map((pos, idx) => (
                  <div key={idx} className={`glass-card ${styles.positionCard}`} data-reveal>
                    <div className={styles.posMeta}>
                      <span className={styles.posType}>{pos.type}</span>
                    </div>
                    <h3 className={styles.posTitle}>{pos.title}</h3>
                    <p className={styles.posDesc}>{pos.desc}</p>
                    <div className={styles.requirements}>
                      <h4>{careers.requirementsLabel}</h4>
                      <ul>
                        {pos.reqs.map((req, rIdx) => (
                          <li key={rIdx}>{req}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Application Form */}
            <div data-reveal>
              <div className={`glass-card ${styles.formCard}`}>
                <h3 className={styles.formTitle}>{careers.formTitle}</h3>
                <p className={styles.formSubtitle}>{careers.formSubtitle}</p>

                {status.type === "success" && (
                  <div ref={doneRef} tabIndex={-1} role="status" className={`${styles.statusBox} ${styles.successBox}`}>
                    <Glyph icon={CircleCheck} tone="inherit" /> {status.message}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <HoneypotField />
                  <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                      <label htmlFor="name">Full name *</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        autoComplete="name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="phone">Phone number *</label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="10-digit Indian Mobile"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="email">Email address *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      autoComplete="email"
                      placeholder="yourname@domain.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="position">Position of interest *</label>
                    <select
                      id="position"
                      name="position"
                      value={formData.position}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select a position</option>
                      {careers.positionOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="portfolioUrl">Resume / profile link (Google Drive / GitHub / LinkedIn)</label>
                    <input
                      type="url"
                      id="portfolioUrl"
                      name="portfolioUrl"
                      autoComplete="url"
                      placeholder="https://..."
                      value={formData.portfolioUrl}
                      onChange={handleChange}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="skills">Key skill sets & core technologies *</label>
                    <textarea
                      id="skills"
                      name="skills"
                      placeholder="List microcontrollers, programming languages, or tools you are comfortable with (e.g. Arduino, C++, Python, PCB design, Soldering, ROS, IoT, etc.)"
                      value={formData.skills}
                      onChange={handleChange}
                      rows={3}
                      required
                    ></textarea>
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="coverLetter">Cover letter / describe yourself *</label>
                    <textarea
                      id="coverLetter"
                      name="coverLetter"
                      placeholder="Briefly tell us why you are excited to join DS Inventek and how your background fits the role..."
                      value={formData.coverLetter}
                      onChange={handleChange}
                      rows={4}
                      required
                    ></textarea>
                  </div>

                  <ConsentCheckbox id="careers-consent" checked={consent} onChange={setConsent} />

                  {status.type === "error" && (
                    <div role="alert" className={`${styles.statusBox} ${styles.errorBox}`}>
                      <Glyph icon={CircleAlert} tone="inherit" /> {status.message}
                    </div>
                  )}

                  <button type="submit" disabled={submitting} className={`btn-primary ${styles.submitBtn}`}>
                    {submitting ? (
                      <>
                        <span className="btn-spinner" aria-hidden="true" /> Submitting application…
                      </>
                    ) : (
                      "Submit application →"
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
