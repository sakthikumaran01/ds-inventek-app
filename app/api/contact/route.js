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
import { CONTACT_SUBJECTS } from "@/lib/contactSubjects";
import { missingFieldMessage } from "@/lib/requiredFields";

export async function POST(request) {
  try {
    const { body, response } = await readSubmission(request, "contact");
    if (response) return response;

    // `f` = cleaned values (validation, mail headers), `h` = HTML-escaped
    // values (the only form allowed inside the email markup below).
    const { raw: f, html: h } = sanitizeFields(body, {
      name: { max: 100 },
      email: { max: 254 },
      phone: { max: 20 },
      subject: { max: 100 },
      source: { max: 100 },
      message: { max: 5000, multiline: true },
    });

    // Validate required fields
    const missing = missingFieldMessage("contact", f);
    if (missing) return jsonResponse({ error: missing }, 400);
    if (!isValidEmail(f.email)) {
      return jsonResponse({ error: "Please enter a valid email address" }, 400);
    }

    const greetingName = escapeHtml(displayName(f.name));
    // One ID per submission, shown in both emails so a visitor quoting it
    // can be matched to the lead in the inbox.
    const referenceId = String(Date.now());

    // Email to admin
    const adminMailOptions = {
      from: process.env.SMTP_USER,
      to: getRecipient(),
      replyTo: f.email,
      subject: `New Contact Form Submission: ${f.subject || "General Inquiry"}`,
      html: `
        <div style="font-family: 'Inter', sans-serif; background: #06040f; color: #f8fafc; padding: 2rem; border-radius: 12px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #7c3aed; margin-bottom: 1.5rem;">New Contact Form Submission</h2>

          <div style="background: rgba(124, 58, 237, 0.1); border-left: 4px solid #7c3aed; padding: 1.5rem; margin-bottom: 2rem; border-radius: 8px;">
            <p style="margin: 0.5rem 0;"><strong>Name:</strong> ${h.name}</p>
            <p style="margin: 0.5rem 0;"><strong>Email:</strong> <a href="mailto:${h.email}" style="color: #06b6d4;">${h.email}</a></p>
            ${h.phone ? `<p style="margin: 0.5rem 0;"><strong>Phone:</strong> ${h.phone}</p>` : ""}
            <p style="margin: 0.5rem 0;"><strong>Subject:</strong> ${h.subject || "Not specified"}</p>
            ${h.source ? `<p style="margin: 0.5rem 0;"><strong>How they heard about us:</strong> ${h.source}</p>` : ""}
          </div>

          <div style="background: rgba(6, 182, 212, 0.05); padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem;">
            <h3 style="color: #06b6d4; margin-top: 0;">Message:</h3>
            <p style="line-height: 1.6; white-space: pre-wrap;">${h.message}</p>
          </div>

          <div style="border-top: 1px solid rgba(124, 58, 237, 0.3); padding-top: 1rem; font-size: 0.85rem; color: #94a3b8;">
            <p style="margin: 0.5rem 0;">Reference ID: ${referenceId}</p>
            <p style="margin: 0.5rem 0;">✓ This is an automated email from DS Inventek contact form.</p>
            <p style="margin: 0.5rem 0;">Please reply directly to ${h.email} to respond to the user.</p>
          </div>
        </div>
      `,
    };

    // Email to user (confirmation)
    const userMailOptions = {
      from: process.env.SMTP_USER,
      to: f.email,
      subject: "Thank you for contacting DS Inventek",
      html: `
        <div style="font-family: 'Inter', sans-serif; background: #06040f; color: #f8fafc; padding: 2rem; border-radius: 12px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #7c3aed; margin-bottom: 1.5rem;">Thank you${greetingName ? `, ${greetingName}` : ""}!</h2>

          <p style="line-height: 1.6; margin-bottom: 1.5rem;">
            We have received your message and appreciate your interest in DS Inventek. Our team typically responds within <strong>24 hours</strong>.
          </p>

          <div style="background: rgba(124, 58, 237, 0.1); border-left: 4px solid #7c3aed; padding: 1.5rem; margin-bottom: 2rem; border-radius: 8px;">
            <h3 style="color: #7c3aed; margin-top: 0;">Your Message Summary:</h3>
            <p style="margin: 0.5rem 0;"><strong>Subject:</strong> ${ownText(f.subject, CONTACT_SUBJECTS) || "General Inquiry"}</p>
            <p style="margin: 0.5rem 0;"><strong>Reference ID:</strong> ${referenceId}</p>
          </div>

          <p style="line-height: 1.6; margin-bottom: 1.5rem;">
            For urgent inquiries, you can reach us at:<br/>
            📧 Email: ${content.company.email}<br/>
            📍 Locations: ${content.company.locations}
          </p>

          <p style="margin-top: 2rem; color: #94a3b8; font-size: 0.9rem;">
            Best regards,<br/>
            <strong>DS Inventek Team</strong><br/>
            World Champions 🏆 Games of the Future 2024
          </p>
        </div>
      `,
    };

    await sendLeadEmails({ lead: adminMailOptions, confirmation: userMailOptions });

    return jsonResponse({ success: true, message: "Email sent successfully" });
  } catch (error) {
    console.error("Email sending error:", error);
    return errorResponse(error, "Failed to send email");
  }
}
