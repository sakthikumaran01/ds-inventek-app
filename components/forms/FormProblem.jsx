"use client";

import { CircleAlert } from "lucide-react";
import Glyph from "@/components/ui/Glyph";
import { trackEvent } from "@/lib/analytics";
import { describeForm } from "@/lib/describeForm";
import { WHATSAPP_NUMBER } from "@/lib/browserFacts.mjs";
import { chatHref } from "@/lib/whatsappChat";
import styles from "./FormProblem.module.css";

/**
 * Why a form was not sent, next to its button. When it was not the visitor's
 * mistake it offers another try, and WhatsApp with the typed text filled in.
 * `problem` and `sending` come from lib/useSendForm.js; `about` is for the chat
 * (lib/describeForm.js). Render it inside the form.
 */
export default function FormProblem({ problem, sending, about }) {
  if (!problem) return null;

  // Not a link: Google Analytics records the address of links, and this one
  // holds what the visitor typed.
  const openWhatsApp = (e) => {
    trackEvent("whatsapp_click", { location: "form_problem", page: window.location.pathname });
    window.open(chatHref({ number: WHATSAPP_NUMBER }, describeForm(e.currentTarget.form, about)), "_blank", "noopener");
  };

  return (
    <div className={styles.problem}>
      <p key={problem.id} role="alert" className={styles.message}>
        <Glyph icon={CircleAlert} tone="inherit" /> <span>{problem.message}</span>
      </p>
      {problem.retry && (
        <div className={styles.actions}>
          <button type="submit" className="btn-ghost" aria-disabled={sending}>Try again</button>
          <button type="button" className={`btn-ghost ${styles.whatsapp}`} onClick={openWhatsApp}>Send on WhatsApp</button>
        </div>
      )}
    </div>
  );
}
