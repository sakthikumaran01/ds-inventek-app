"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import styles from "./QuotationModal.module.css";
import HoneypotField, { readHoneypot } from "@/components/forms/HoneypotField";
import ConsentCheckbox from "@/components/forms/ConsentCheckbox";
import { trackEvent } from "@/lib/analytics";
import { CircleAlert, CircleCheck, Lightbulb, Lock } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { FORM_FAILURE_MESSAGE, getSubmissionErrorMessage } from "@/lib/utils";

export default function QuotationModal({ isOpen, onClose, selectedService, serviceOptions = [] }) {
  // The dropdown lists the site's current service titles (passed in from
  // content.json by the page), so the service the visitor came from is
  // always one of the options and is the one pre-selected.
  const options =
    selectedService && !serviceOptions.includes(selectedService)
      ? [selectedService, ...serviceOptions]
      : serviceOptions;
  const defaultService = selectedService || options[0] || "";

  const [formData, setFormData] = useState({
    fullName: "",
    organisationName: "",
    email: "",
    phone: "",
    serviceInterest: defaultService,
    budgetRange: "Prefer to discuss",
    message: "",
  });
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error' | null
  const [errorMessage, setErrorMessage] = useState(FORM_FAILURE_MESSAGE);
  // What was sent, kept for the thank-you screen after the form is cleared.
  const [submitted, setSubmitted] = useState({ name: "", service: "" });

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      // Each opening starts on the form, not on the last thank-you screen.
      setSubmitStatus(null);
      setFormData((prev) => ({ ...prev, serviceInterest: defaultService }));
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, defaultService]);

  if (!isOpen || !mounted) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const honeypot = readHoneypot(e);

    // Validations
    if (formData.fullName.trim().length < 2) {
      alert("Please enter a valid name (minimum 2 characters).");
      return;
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(formData.phone)) {
      alert("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (formData.message.trim().length < 20) {
      alert("Please provide more detailed requirements (minimum 20 characters).");
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch("/api/quotation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, consent, ...honeypot }),
      });

      const data = await response.json();
      if (response.ok) {
        setSubmitted({ name: formData.fullName.trim(), service: formData.serviceInterest });
        setSubmitStatus("success");
        trackEvent("generate_lead", { form: "quotation", service: formData.serviceInterest });
        setConsent(false);
        setFormData({
          fullName: "",
          organisationName: "",
          email: "",
          phone: "",
          serviceInterest: defaultService,
          budgetRange: "Prefer to discuss",
          message: "",
        });
      } else {
        setErrorMessage(getSubmissionErrorMessage(response.status, data));
        setSubmitStatus("error");
        console.error("Quotation submission failed:", data.error);
      }
    } catch (error) {
      setErrorMessage(FORM_FAILURE_MESSAGE);
      setSubmitStatus("error");
      console.error("Quotation submission error:", error);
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
            <div className={styles.successIcon} aria-hidden="true"><Glyph icon={CircleCheck} /></div>
            <h3 className={styles.successTitle}>Request Received!</h3>
            <p className={styles.successText}>
              Thank you{submitted.name && <>, <strong>{submitted.name}</strong></>}. We&apos;ve received your inquiry
              {submitted.service && <> for <strong>{submitted.service}</strong></>}.
            </p>
            <p className={styles.successText}>
              Our team will prepare a <strong>personalized pricing proposal</strong> and contact you within <strong>24 hours</strong> on business days.
            </p>
            <button className="btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <HoneypotField />
            <h3 className={styles.title}>Get Pricing Details</h3>
            <p className={styles.subtitle}>
              Fill in your requirements and receive a <strong>personalized pricing proposal</strong> within 24 hours.
            </p>

            <div className={styles.pricingNote}>
              <span className={styles.noteIcon} aria-hidden="true"><Glyph icon={Lightbulb} /></span>
              <span>Our pricing is customized based on your specific needs, scale, and requirements.</span>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="fullName">Full name *</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                autoComplete="name"
                required
                minLength={2}
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                className={styles.input}
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="organisationName">Organisation / institution name</label>
              <input
                type="text"
                id="organisationName"
                name="organisationName"
                autoComplete="organization"
                value={formData.organisationName}
                onChange={handleChange}
                placeholder="School name, college, or company"
                className={styles.input}
              />
            </div>

            <div className={styles.grid}>
              <div className={styles.inputGroup}>
                <label htmlFor="email">Email address *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@organisation.com"
                  className={styles.input}
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="phone">Phone number *</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  autoComplete="tel-national"
                  inputMode="tel"
                  required
                  pattern="[6-9][0-9]{9}"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  className={styles.input}
                />
              </div>
            </div>

            <div className={styles.grid}>
              <div className={styles.inputGroup}>
                <label htmlFor="serviceInterest">Service interest *</label>
                <select
                  id="serviceInterest"
                  name="serviceInterest"
                  value={formData.serviceInterest}
                  onChange={handleChange}
                  className={styles.select}
                >
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="budgetRange">Budget range *</label>
                <select
                  id="budgetRange"
                  name="budgetRange"
                  value={formData.budgetRange}
                  onChange={handleChange}
                  className={styles.select}
                >
                  <option value="< ₹1L">&lt; ₹1 Lakh</option>
                  <option value="₹1–5L">₹1 – 5 Lakhs</option>
                  <option value="₹5–20L">₹5 – 20 Lakhs</option>
                  <option value="₹20L+">₹20 Lakhs+</option>
                  <option value="Prefer to discuss">Prefer to discuss</option>
                </select>
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="message">Message / requirements *</label>
              <textarea
                id="message"
                name="message"
                required
                minLength={20}
                value={formData.message}
                onChange={handleChange}
                placeholder="Detail your requirements: student count, timeline, target board integration, physical space constraints, etc. (minimum 20 characters)"
                className={styles.textarea}
                rows={4}
              />
            </div>

            <ConsentCheckbox id="quote-consent" checked={consent} onChange={setConsent} />

            {submitStatus === "error" && (
              <p className={styles.errorMessage} role="alert">
                <Glyph icon={CircleAlert} tone="inherit" /> {errorMessage}
              </p>
            )}

            <button type="submit" disabled={isSubmitting} className={`btn-primary ${styles.submitBtn}`}>
              {isSubmitting ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" /> Submitting…
                </>
              ) : (
                "Submit quotation request →"
              )}
            </button>
            <p className={styles.securePrompt}>
              <Glyph icon={Lock} tone="inherit" /> Confidential request · Response within 24 hours
            </p>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
