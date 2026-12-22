import { HONEYPOT_FIELD } from "./formSecurity";

const MAX_LENGTH = 1500; // longer chat links fail on some phones

/**
 * What the visitor typed, as a chat message: "Full name: Asha" and so on, with
 * the labels of the form. Used when a form could not be sent.
 */
export function describeForm(form) {
  const lines = [...form.elements]
    .filter((el) => el.name && el.name !== HONEYPOT_FIELD && el.type !== "checkbox" && el.value?.trim())
    .map((el) => {
      // The label's own words: a label around a list also holds every option.
      const label = el.labels?.[0]?.childNodes[0]?.textContent.replace("*", "").trim() || el.name;
      return `${label}: ${el.value.trim()}`;
    });
  return ["Hi DS Inventek, the form on your website did not send, so here are my details:", ...lines].join("\n").slice(0, MAX_LENGTH);
}
