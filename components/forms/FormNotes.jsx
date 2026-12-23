import { WHATSAPP_NUMBER } from "@/lib/browserFacts.mjs";
import { chatHref } from "@/lib/whatsappChat";
import styles from "./FormNotes.module.css";

/** Offered after a form was sent. `about` completes "I have just sent …". */
export function WhatsAppOffer({ about }) {
  return (
    <p className={styles.offer}>
      Need an answer sooner?{" "}
      <a
        href={chatHref({ number: WHATSAPP_NUMBER }, `Hi DS Inventek, I have just sent ${about} on your website.`)}
        target="_blank"
        rel="noopener noreferrer"
        data-location="form_sent"
      >
        Message us on WhatsApp
      </a>
    </p>
  );
}

/**
 * The forms need the page's scripts. Says so when JavaScript is off, and when
 * the scripts still have not arrived after some seconds (CSS shows that one, as
 * nothing else runs then). `ready` comes from lib/useSendForm.js.
 */
export function FormNeedsScripts({ ready }) {
  const whatsapp = (
    <a href={chatHref({ number: WHATSAPP_NUMBER }, "Hi DS Inventek, I have a question.")}>message us on WhatsApp</a>
  );
  return (
    <>
      <noscript>
        <style>{`.${styles.late}{display:none}`}</style>
        <p className={styles.note}>
          This form needs JavaScript, which is switched off in your browser. Please {whatsapp}{" "}
          instead, or use the phone number and email address at the end of the page.
        </p>
      </noscript>
      {!ready && (
        <p className={`${styles.note} ${styles.late}`}>
          This form is still loading. If the button stays grey, please {whatsapp} instead.
        </p>
      )}
    </>
  );
}
