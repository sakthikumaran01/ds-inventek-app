import { HONEYPOT_FIELD } from "@/lib/browserFacts.mjs";

/**
 * Spam trap: a field real visitors never see, reach by keyboard, or have
 * autofilled, but that form-filling bots complete. The API routes silently
 * drop any submission where it has a value.
 *
 * Render inside a <form>, then include `readHoneypot(event)` in the POST body.
 */
export default function HoneypotField() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: "-9999px",
        width: "1px",
        height: "1px",
        overflow: "hidden",
      }}
    >
      <label>
        Leave this field empty
        <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

/** Body fragment carrying the honeypot value from a form's submit event. */
export function readHoneypot(event) {
  return { [HONEYPOT_FIELD]: event.currentTarget?.elements?.[HONEYPOT_FIELD]?.value || "" };
}
