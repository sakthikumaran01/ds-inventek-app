"use client";

import styles from "./ConsentCheckbox.module.css";

/**
 * Required Privacy Policy consent for every form (DPDP Act 2023). The
 * server rejects a submission without `consent: true`, so this box and
 * the API check must stay in step.
 *
 * Without `checked` and `onChange` the browser keeps the tick (lib/readForm.js).
 *
 * `forChild` adds the parent/guardian confirmation used on the enrolment
 * form, where the details belong to a student.
 */
export default function ConsentCheckbox({ checked, onChange, forChild = false, id = "consent" }) {
  return (
    <div className={styles.wrapper}>
      <input
        type="checkbox"
        id={id}
        name="consent"
        required
        checked={checked}
        onChange={onChange && ((e) => onChange(e.target.checked))}
        className={styles.checkbox}
      />
      <label htmlFor={id} className={styles.label}>
        {forChild
          ? "I am the student's parent or guardian, and I agree to DS Inventek using these details to arrange classes, as described in the "
          : "I agree to DS Inventek using these details to reply to me, as described in the "}
        <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
          Privacy Policy
        </a>
        . *
      </label>
    </div>
  );
}
