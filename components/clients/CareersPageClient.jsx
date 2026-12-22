"use client";

import { useEffect, useRef, useState } from "react";
import HoneypotField from "@/components/forms/HoneypotField";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import styles from "@/app/careers/careers.module.css";
import FormProblem from "@/components/forms/FormProblem";
import { FormNeedsScripts, WhatsAppOffer } from "@/components/forms/FormNotes";
import { CircleCheck } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { trackEvent } from "@/lib/analytics";
import { bringTo } from "@/lib/bringTo";
import { readForm } from "@/lib/readForm";
import { missingFieldMessage } from "@/lib/requiredFields";
import { useSendForm } from "@/lib/useSendForm";

export default function CareersPageClient({ careers, header }) {
  const [done, setDone] = useState(false);
  const { ready, sending, problem, send, reject } = useSendForm("/api/careers");

  // The confirmation sits above a long form, off screen for whoever just sent it.
  const doneRef = useRef(null);
  useEffect(() => {
    if (done) bringTo(doneRef.current);
  }, [done]);

  const openPositions = careers.openPositions;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = readForm(form);
    setDone(false);
    const missing = missingFieldMessage("careers", values);
    if (missing) {
      reject(missing);
      return;
    }

    if (!(await send(values))) return;
    setDone(true);
    // Not generate_lead: applications are not enquiries.
    trackEvent("job_application", { position: values.position });
    form.reset();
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

                {done && (
                  <div ref={doneRef} tabIndex={-1} role="status" className={`${styles.statusBox} ${styles.successBox}`}>
                    <Glyph icon={CircleCheck} tone="inherit" />
                    <div>
                      Application submitted successfully! Our recruitment team will read it and email you.
                      <WhatsAppOffer about="a job application" />
                    </div>
                  </div>
                )}

                <form method="post" onSubmit={handleSubmit}>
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
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="position">Position of interest *</label>
                    <select
                      id="position"
                      name="position"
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
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="skills">Key skill sets & core technologies *</label>
                    <textarea
                      id="skills"
                      name="skills"
                      placeholder="List microcontrollers, programming languages, or tools you are comfortable with (e.g. Arduino, C++, Python, PCB design, Soldering, ROS, IoT, etc.)"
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
                      rows={4}
                      required
                    ></textarea>
                  </div>

                  <ConsentCheckbox id="careers-consent" />

                  <FormNeedsScripts ready={ready} />

                  <FormProblem problem={problem} sending={sending} about="Job application" />

                  <button type="submit" disabled={!ready || sending} className={`btn-primary ${styles.submitBtn}`}>
                    {sending ? (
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
