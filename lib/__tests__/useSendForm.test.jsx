import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ContactForm from "@/components/forms/ContactForm";
import content from "@/data/content.json";
import { describeForm } from "../describeForm";
import { HONEYPOT_FIELD } from "../formSecurity";

const send = () => screen.getByRole("button", { name: /send message|sending/i });

function fill() {
  fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Asha Rao" } });
  fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: "asha@example.com" } });
  fireEvent.change(screen.getByLabelText(/^subject/i), { target: { value: "General Inquiry" } });
  fireEvent.change(screen.getByLabelText(/^message/i), { target: { value: "Which stage suits Grade 5?" } });
  fireEvent.click(screen.getByLabelText(/i agree/i));
}

describe("when a form cannot be sent", () => {
  beforeEach(() => { window.gtag = vi.fn(); vi.stubGlobal("open", vi.fn()); });
  afterEach(() => { delete window.gtag; vi.unstubAllGlobals(); });

  it("keeps the text, says why, and offers another try and WhatsApp", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce({ ok: true, json: async () => ({}) }));
    render(<ContactForm />);
    fill();
    fireEvent.click(send());

    expect(await screen.findByRole("alert")).toHaveTextContent(/check your internet connection.*still here/i);
    expect(screen.getByLabelText(/^message/i)).toHaveValue("Which stage suits Grade 5?");

    fireEvent.click(screen.getByRole("button", { name: "Send on WhatsApp" }));
    const [address] = window.open.mock.calls[0];
    expect(address).toMatch(new RegExp(`^https://wa\\.me/${content.company.whatsappNumber}\\?`));
    const chat = new URL(address).searchParams.get("text");
    expect(chat).toContain("Full name: Asha Rao\n");
    expect(chat).toContain("Message: Which stage suits Grade 5?");
    expect(JSON.stringify(window.gtag.mock.calls)).not.toMatch(/Asha|example|Grade 5/);

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Message sent successfully");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("sends once when the button is pressed twice", async () => {
    let answer;
    vi.stubGlobal("fetch", vi.fn(() => new Promise((resolve) => { answer = resolve; })));
    const { container } = render(<ContactForm />);
    fill();
    fireEvent.submit(container.querySelector("form"));
    fireEvent.submit(container.querySelector("form"));
    await waitFor(() => expect(send()).toBeDisabled());
    expect(fetch).toHaveBeenCalledTimes(1);
    answer({ ok: true, json: async () => ({}) });
    await screen.findByRole("status");
    expect(window.gtag.mock.calls.filter((c) => c[1] === "generate_lead")).toHaveLength(1);
  });

  it("offers no retry for the visitor's own mistake", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: "Please enter a valid email address." }) }));
    render(<ContactForm />);
    fill();
    fireEvent.click(send());
    expect(await screen.findByRole("alert")).toHaveTextContent("valid email address");
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });
});

describe("describeForm", () => {
  it("names the course, which is not a field, and never cuts an emoji in half", () => {
    document.body.innerHTML = `<form><label for="m">Message *</label><textarea id="m" name="message"></textarea></form>`;
    const form = document.querySelector("form");
    for (let i = 1380; i < 1500; i++) {
      form.elements.message.value = `${"a".repeat(i)}🤖🤖🤖`;
      expect(() => encodeURIComponent(describeForm(form, "Enrolment for: Stage 1"))).not.toThrow();
    }
    expect(describeForm(form, "Enrolment for: Stage 1")).toMatch(/details:\nEnrolment for: Stage 1\nMessage: aaa/);
  });

  it("uses the label's own words, and leaves out the trap field, the tick and empty fields", () => {
    document.body.innerHTML = `<form>
      <label>Leave empty <input name="${HONEYPOT_FIELD}" value="bot"></label>
      <label><span>Student's grade *</span><select name="grade"><option selected>Grade 5</option><option>Grade 6</option></select></label>
      <label for="a">School (optional)</label><input id="a" name="school" value="">
      <label><input type="checkbox" name="consent" checked> I agree</label></form>`;
    const text = describeForm(document.querySelector("form"));
    expect(text).toContain("Student's grade: Grade 5");
    expect(text).not.toMatch(/Grade 6|School|agree|bot/);
    expect(text.length).toBeLessThan(1501);
  });
});
