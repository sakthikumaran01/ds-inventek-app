import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import QuotationModal from "../QuotationModal";
import content from "@/data/content.json";

const SERVICE_TITLES = content.services.list.map((s) => s.title);

function renderModal(props = {}) {
  return render(
    <QuotationModal
      isOpen
      onClose={() => {}}
      selectedService="Turnkey Robotics Lab"
      serviceOptions={SERVICE_TITLES}
      {...props}
    />
  );
}

function fillValidForm() {
  fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Meera Nair" } });
  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: { value: "principal@example.com" },
  });
  fireEvent.change(screen.getByLabelText(/phone number/i), { target: { value: "9876543210" } });
  fireEvent.change(screen.getByLabelText(/message/i), {
    target: { value: "We need a robotics lab for two hundred students." },
  });
  fireEvent.click(screen.getByLabelText(/i agree/i));
}

beforeEach(() => {
  vi.stubGlobal("alert", vi.fn());
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) })
  );
});

describe("QuotationModal", () => {
  it("lists the site's current service titles", () => {
    renderModal();

    const options = [...screen.getByLabelText(/service interest/i).options].map((o) => o.value);
    expect(options).toEqual(SERVICE_TITLES);
  });

  it.each(SERVICE_TITLES)("pre-selects the service the visitor came from: %s", (title) => {
    renderModal({ selectedService: title });

    expect(screen.getByLabelText(/service interest/i)).toHaveValue(title);
  });

  it("sends the pre-selected service when the visitor does not change it", async () => {
    renderModal();
    fillValidForm();

    fireEvent.click(screen.getByRole("button", { name: /submit quotation request/i }));

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    expect(JSON.parse(fetch.mock.calls[0][1].body).serviceInterest).toBe("Turnkey Robotics Lab");
  });

  it("sends the visitor's Privacy Policy consent and links to the policy", async () => {
    renderModal();
    expect(screen.getByRole("link", { name: /privacy policy/i })).toHaveAttribute("href", "/privacy-policy");
    fillValidForm();

    fireEvent.click(screen.getByRole("button", { name: /submit quotation request/i }));

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    expect(JSON.parse(fetch.mock.calls[0][1].body).consent).toBe(true);
  });

  it("thanks the visitor by name on the success screen", async () => {
    renderModal();
    fillValidForm();

    fireEvent.click(screen.getByRole("button", { name: /submit quotation request/i }));

    const title = await screen.findByText(/request received/i);
    const screenText = title.parentElement.textContent;
    expect(screenText).toContain("Thank you, Meera Nair.");
    expect(screenText).toContain("for Turnkey Robotics Lab.");
    expect(screenText).not.toMatch(/\bthere\b/);
  });

  it("shows the form again, not the old thank-you screen, when reopened", async () => {
    const { rerender } = renderModal();
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: /submit quotation request/i }));
    await screen.findByText(/request received/i);

    const props = { onClose: () => {}, selectedService: "Turnkey Robotics Lab", serviceOptions: SERVICE_TITLES };
    rerender(<QuotationModal isOpen={false} {...props} />);
    rerender(<QuotationModal isOpen {...props} />);

    expect(screen.queryByText(/request received/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit quotation request/i })).toBeInTheDocument();
  });
  it("tells visitors to try again or WhatsApp us when the server fails, never about SMTP", async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({ error: "Failed to send" }) });
    renderModal();
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: /submit quotation request/i }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain(content.company.phone);
    expect(alert.textContent).not.toMatch(/smtp|credentials/i);
  });

  it("shows the server's own message for visitor mistakes such as too many attempts", async () => {
    const message = "Too many requests. Please try again in a few minutes.";
    fetch.mockResolvedValueOnce({ ok: false, status: 429, json: async () => ({ error: message }) });
    renderModal();
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: /submit quotation request/i }));

    expect((await screen.findByRole("alert")).textContent).toContain(message);
  });
});
