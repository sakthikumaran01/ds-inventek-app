/**
 * Outgoing mail for the form API routes: one place for the inbox that
 * receives leads, the SMTP connection, and the send sequence.
 *
 * Environment (see .env.example):
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD   the sending account
 *   RECIPIENT_EMAIL                                  optional override of the
 *                                                    inbox below
 */
import nodemailer from "nodemailer";
import { allowConfirmationTo } from "./formSecurity";

/** Inbox that receives every lead when RECIPIENT_EMAIL is not set. */
export const DEFAULT_RECIPIENT = "admin@dsinventek.com";

export function getRecipient() {
  return process.env.RECIPIENT_EMAIL || DEFAULT_RECIPIENT;
}

export function createMailTransport() {
  const port = parseInt(process.env.SMTP_PORT || "587", 10);

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    // 465 is TLS from the first byte; 587 starts plain and upgrades via
    // STARTTLS. Getting this wrong makes the connection hang, so derive it
    // from the port instead of hardcoding it.
    secure: port === 465,
    // Never send the password over an unprotected connection.
    requireTLS: port !== 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
    // Fail fast instead of holding the visitor's request open for minutes
    // when the mail server is unreachable.
    dnsTimeout: 10_000,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 30_000,
  });
}

const AUTO_REPLY_WAIT_MS = 8_000;

/**
 * Sends the lead to the business inbox, then the auto-reply to the visitor.
 *
 * Throws only if the lead itself could not be sent. A failed auto-reply is
 * logged and swallowed: the lead is already delivered at that point, and
 * reporting an error would make the visitor resubmit and create duplicates.
 * For the same reason the visitor waits only a few seconds for it.
 * The auto-reply is also skipped once an address has hit its hourly cap, so
 * the forms can't be used to flood someone else's inbox.
 */
export async function sendLeadEmails({ lead, confirmation }) {
  const transporter = createMailTransport();

  await transporter.sendMail(lead);

  if (!allowConfirmationTo(confirmation.to)) return;
  let timer;
  try {
    await Promise.race([
      transporter.sendMail(confirmation),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("no answer from the mail server in time")), AUTO_REPLY_WAIT_MS);
      }),
    ]);
  } catch (error) {
    console.error("Auto-reply failed (the lead itself was delivered):", error);
  } finally {
    clearTimeout(timer);
  }
}
