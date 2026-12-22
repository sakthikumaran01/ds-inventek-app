"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FORM_NO_ANSWER_MESSAGE, getSubmissionErrorMessage } from "./utils";

// Longer than the server ever takes (lib/mailer.js): giving up earlier would call
// a delivered message lost, and it would be sent twice.
const GIVE_UP_AFTER = 75_000; // ms

const NO_CONNECTION =
  "This could not be sent. Please check your internet connection. What you typed is still here.";

/**
 * Sends a form to one of our /api addresses. The caller keeps what was typed
 * and clears it only when `send` returns an answer.
 *
 * - `ready`: false until the page's scripts run. A form sent before that would
 *   put the typed text in the page address, so its button waits for this.
 * - `problem`: { message, retry, id } for components/forms/FormProblem.jsx.
 *   `retry` is true when it was not the visitor's mistake.
 * - `reject(message)`: shows a mistake found before sending.
 * - `clear()`: takes the message away.
 * - `send(values)`: the server's answer, or null when it failed. A second
 *   press while the first is on its way does nothing.
 */
export function useSendForm(url) {
  const [ready, setReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState(null);
  const busy = useRef(false);
  const count = useRef(0);

  useEffect(() => setReady(true), []);

  const clear = useCallback(() => setProblem(null), []);

  // A new id makes a screen reader read the same message again.
  const report = (message, retry) => setProblem({ message, retry, id: ++count.current });

  const send = async (values) => {
    if (busy.current) return null;
    busy.current = true;
    setSending(true);
    const giveUp = new AbortController();
    const timer = setTimeout(() => giveUp.abort(), GIVE_UP_AFTER);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
        signal: giveUp.signal,
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setProblem(null);
        return data;
      }
      report(getSubmissionErrorMessage(response.status, data), response.status >= 500 || response.status === 429);
    } catch {
      report(giveUp.signal.aborted ? FORM_NO_ANSWER_MESSAGE : NO_CONNECTION, true);
    } finally {
      clearTimeout(timer);
      busy.current = false;
      setSending(false);
    }
    return null;
  };

  return { ready, sending, problem, send, reject: (message) => report(message, false), clear };
}
