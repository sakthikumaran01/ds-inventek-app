/**
 * What a visitor entered in a form, as { field: value } with `consent` true or
 * false. The forms that are part of a page leave the typed text to the browser
 * and read it here when it is sent: text kept in React state is wiped when
 * someone starts typing before the page's scripts are ready.
 */
export function readForm(form) {
  const values = Object.fromEntries(new FormData(form));
  return { ...values, consent: values.consent === "on" };
}
