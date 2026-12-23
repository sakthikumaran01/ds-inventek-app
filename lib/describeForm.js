import { HONEYPOT_FIELD } from "./browserFacts.mjs";

const MAX_LENGTH = 1500; // longer chat links fail on some phones

/**
 * What the visitor typed, as a chat message: "Full name: Asha" and so on, with
 * the labels of the form. Used when a form could not be sent. `about` names what
 * is not a field, such as the course.
 */
export function describeForm(form, about) {
  const lines = [...form.elements]
    .filter((el) => el.name && el.name !== HONEYPOT_FIELD && el.type !== "checkbox" && el.value?.trim())
    .map((el) => {
      // The label's own words: a label around a list also holds every option.
      const label = el.labels?.[0]?.childNodes[0]?.textContent.replace("*", "").trim() || el.name;
      return `${label}: ${el.value.trim()}`;
    });
  return ["Hi DS Inventek, the form on your website did not send, so here are my details:", about, ...lines]
    .filter(Boolean).join("\n")
    .slice(0, MAX_LENGTH).replace(/[\uD800-\uDBFF]$/, ""); // half an emoji at the cut would break the link
}
