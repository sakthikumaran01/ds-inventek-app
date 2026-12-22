import { sendLeadEmails, getRecipient } from "@/lib/mailer";
import content from "@/data/content.json";
import {
  readSubmission,
  sanitizeFields,
  isValidEmail,
  displayName,
  escapeHtml,
  ownText,
  jsonResponse,
  errorResponse,
} from "@/lib/formSecurity";
import { missingFieldMessage } from "@/lib/requiredFields";

export async function POST(request) {
  try {
    const { body, response } = await readSubmission(request, "quotation");
    if (response) return response;

    // `f` = cleaned values (validation, mail headers), `h` = HTML-escaped
    // values (the only form allowed inside the email markup below).
    const { raw: f, html: h } = sanitizeFields(body, {
      fullName: { max: 100 },
      organisationName: { max: 150 },
      email: { max: 254 },
      phone: { max: 20 },
      serviceInterest: { max: 120 },
      budgetRange: { max: 60 },
      message: { max: 5000, multiline: true },
    });

    // Validate required fields
    const missing = missingFieldMessage("quotation", f);
    if (missing) return jsonResponse({ error: missing }, 400);

    if (f.fullName.length < 2) {
      return jsonResponse({ error: "Full Name must be at least 2 characters" }, 400);
    }

    if (f.message.length < 20) {
      return jsonResponse({ error: "Message/Requirements must be at least 20 characters" }, 400);
    }

    if (!isValidEmail(f.email)) {
      return jsonResponse({ error: "Please enter a valid email address" }, 400);
    }

    const greetingName = escapeHtml(displayName(f.fullName));
    const service = ownText(f.serviceInterest, content.services.list.map((s) => s.title));
    // One ID per submission, shown in both emails so a visitor quoting it
    // can be matched to the lead in the inbox.
    const referenceId = `QUO-${Date.now()}`;

    const recipientEmail = getRecipient();

    // Email to admin
    const adminMailOptions = {
      from: process.env.SMTP_USER,
      to: recipientEmail,
      replyTo: f.email,
      subject: `[DS Inventek] Quotation Request — ${f.serviceInterest} — ${f.fullName}`,
      html: `
        <div style="font-family: 'Inter', sans-serif; background: #06040f; color: #f8fafc; padding: 2rem; border-radius: 12px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #06b6d4; margin-bottom: 1.5rem;">New Service Quotation Request</h2>

          <div style="background: rgba(6, 182, 212, 0.1); border-left: 4px solid #06b6d4; padding: 1.5rem; margin-bottom: 2rem; border-radius: 8px;">
            <p style="margin: 0.5rem 0;"><strong>Service Interest:</strong> ${h.serviceInterest}</p>
            <p style="margin: 0.5rem 0;"><strong>Full Name:</strong> ${h.fullName}</p>
            <p style="margin: 0.5rem 0;"><strong>Organisation:</strong> ${h.organisationName || "Not specified"}</p>
            <p style="margin: 0.5rem 0;"><strong>Email:</strong> <a href="mailto:${h.email}" style="color: #06b6d4;">${h.email}</a></p>
            <p style="margin: 0.5rem 0;"><strong>Phone:</strong> <a href="tel:${h.phone}" style="color: #06b6d4;">${h.phone}</a></p>
            <p style="margin: 0.5rem 0;"><strong>Budget Range:</strong> ${h.budgetRange}</p>
          </div>

          <div style="background: rgba(124, 58, 237, 0.05); padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem;">
            <h3 style="color: #7c3aed; margin-top: 0;">Requirements / Message:</h3>
            <p style="line-height: 1.6; white-space: pre-wrap;">${h.message}</p>
          </div>

          <div style="border-top: 1px solid rgba(6, 182, 212, 0.3); padding-top: 1rem; font-size: 0.85rem; color: #94a3b8;">
            <p style="margin: 0.5rem 0;">Reference ID: ${referenceId}</p>
            <p style="margin: 0.5rem 0;">✓ This is an automated email from DS Inventek B2B Quotation System.</p>
            <p style="margin: 0.5rem 0;">Please reply directly to ${h.email} or call ${h.phone} to follow up on this B2B lead.</p>
          </div>
        </div>
      `,
    };

    // Email to user (confirmation)
    const userMailOptions = {
      from: process.env.SMTP_USER,
      to: f.email,
      subject: "Quotation request received | DS Inventek",
      html: `
        <div style="font-family: 'Inter', sans-serif; background: #06040f; color: #f8fafc; padding: 2rem; border-radius: 12px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #06b6d4; margin-bottom: 1.5rem;">Quotation Request Acknowledged</h2>

          <p style="line-height: 1.6; margin-bottom: 1.5rem;">
            Hello${greetingName ? ` ${greetingName}` : ""},<br/>
            Thank you for requesting a quotation${service ? ` for <strong>${service}</strong>` : ""}. Our consulting team has received your brief and is currently preparing a custom scope response based on your requirements.
          </p>

          <p style="line-height: 1.6; margin-bottom: 1.5rem;">
            A business development representative will contact you within <strong>24 hours</strong> to schedule a direct consultation call or share the initial proposal.
          </p>

          <div style="background: rgba(6, 182, 212, 0.1); border-left: 4px solid #06b6d4; padding: 1.5rem; margin-bottom: 2rem; border-radius: 8px;">
            <h3 style="color: #06b6d4; margin-top: 0;">Inquiry Reference:</h3>
            ${service ? `<p style="margin: 0.5rem 0;"><strong>Requested Service:</strong> ${service}</p>` : ""}
            <p style="margin: 0.5rem 0;"><strong>Reference ID:</strong> ${referenceId}</p>
          </div>

          <p style="line-height: 1.6; margin-bottom: 1.5rem;">
            For urgent requests or to share additional site/architectural layouts, please reach us directly at:<br/>
            📧 Email: ${content.company.email}<br/>
            📞 WhatsApp: ${content.company.phone}<br/>
            📍 Locations: ${content.company.locations}
          </p>

          <p style="margin-top: 2rem; color: #94a3b8; font-size: 0.9rem;">
            Best regards,<br/>
            <strong>DS Inventek B2B Solutions Team</strong><br/>
            World Champions 🏆 Games of the Future 2024
          </p>
        </div>
      `,
    };

    await sendLeadEmails({ lead: adminMailOptions, confirmation: userMailOptions });

    return jsonResponse({ success: true, message: "Quotation request submitted successfully" });
  } catch (error) {
    console.error("Quotation sending error:", error);
    return errorResponse(error, "Failed to process quotation request");
  }
}
