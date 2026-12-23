import { sendLeadEmails, getRecipient } from "@/lib/mailer";
import content from "@/data/content.json";
import {
  readSubmission,
  sanitizeFields,
  isValidEmail,
  displayName,
  escapeHtml,
  ownText,
  safeHttpUrl,
  jsonResponse,
  errorResponse,
} from "@/lib/formSecurity";
import { missingFieldMessage } from "@/lib/requiredFields";

export async function POST(request) {
  try {
    const { body, response } = await readSubmission(request, "careers");
    if (response) return response;

    // `f` = cleaned values (validation, mail headers), `h` = HTML-escaped
    // values (the only form allowed inside the email markup below).
    const { raw: f, html: h } = sanitizeFields(body, {
      name: { max: 100 },
      email: { max: 254 },
      phone: { max: 20 },
      position: { max: 100 },
      portfolioUrl: { max: 300 },
      skills: { max: 2000, multiline: true },
      coverLetter: { max: 5000, multiline: true },
    });

    // Validate required fields
    const missing = missingFieldMessage("careers", f);
    if (missing) return jsonResponse({ error: missing }, 400);
    if (!isValidEmail(f.email)) {
      return jsonResponse({ error: "Please enter a valid email address" }, 400);
    }

    const greetingName = escapeHtml(displayName(f.name));
    const position = ownText(f.position, content.careers.positionOptions.map((o) => o.value));
    // One ID per submission, shown in both emails so a visitor quoting it
    // can be matched to the lead in the inbox.
    const referenceId = `DSI-CAR-${Date.now().toString().slice(-6)}`;
    // Only a genuine http(s) URL becomes a clickable link; anything else is
    // shown as plain text.
    const portfolioHref = escapeHtml(safeHttpUrl(f.portfolioUrl));

    // Email to admin
    const adminMailOptions = {
      from: process.env.SMTP_USER,
      to: getRecipient(),
      replyTo: f.email,
      subject: `[DS Inventek Careers] Application for ${f.position} — ${f.name}`,
      html: `
        <div style="font-family: 'Inter', sans-serif; background: #06040f; color: #f8fafc; padding: 2rem; border-radius: 12px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #06b6d4; margin-bottom: 1.5rem;">New Job Application Received</h2>

          <div style="background: rgba(6, 182, 212, 0.1); border-left: 4px solid #06b6d4; padding: 1.5rem; margin-bottom: 2rem; border-radius: 8px;">
            <p style="margin: 0.5rem 0;"><strong>Position Applied:</strong> <span style="color: #22d3ee; font-weight: bold;">${h.position}</span></p>
            <p style="margin: 0.5rem 0;"><strong>Candidate Name:</strong> ${h.name}</p>
            <p style="margin: 0.5rem 0;"><strong>Email:</strong> <a href="mailto:${h.email}" style="color: #06b6d4;">${h.email}</a></p>
            <p style="margin: 0.5rem 0;"><strong>Phone:</strong> ${h.phone}</p>
            ${
              h.portfolioUrl
                ? `<p style="margin: 0.5rem 0;"><strong>Resume / Portfolio Link:</strong> ${
                    portfolioHref
                      ? `<a href="${portfolioHref}" target="_blank" rel="noopener noreferrer" style="color: #a78bfa;">${h.portfolioUrl}</a>`
                      : h.portfolioUrl
                  }</p>`
                : ""
            }
          </div>

          <div style="background: rgba(124, 58, 237, 0.05); padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; border: 1px solid rgba(167, 139, 250, 0.15);">
            <h3 style="color: #a78bfa; margin-top: 0;">Skill Sets & Core Technologies:</h3>
            <p style="line-height: 1.6; white-space: pre-wrap; color: #f1f5f9;">${h.skills}</p>
          </div>

          <div style="background: rgba(6, 182, 212, 0.05); padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; border: 1px solid rgba(6, 182, 212, 0.15);">
            <h3 style="color: #06b6d4; margin-top: 0;">Cover Letter / Bio:</h3>
            <p style="line-height: 1.6; white-space: pre-wrap; color: #f1f5f9;">${h.coverLetter}</p>
          </div>

          <div style="border-top: 1px solid rgba(124, 58, 237, 0.3); padding-top: 1rem; font-size: 0.85rem; color: #94a3b8;">
            <p style="margin: 0.5rem 0;">Reference ID: ${referenceId}</p>
            <p style="margin: 0.5rem 0;">✓ This is an automated email from DS Inventek Careers portal.</p>
            <p style="margin: 0.5rem 0;">Please reply directly to ${h.email} to contact the applicant.</p>
          </div>
        </div>
      `,
    };

    // Email to candidate (confirmation)
    const userMailOptions = {
      from: process.env.SMTP_USER,
      to: f.email,
      subject: "Application received | DS Inventek",
      html: `
        <div style="font-family: 'Inter', sans-serif; background: #06040f; color: #f8fafc; padding: 2rem; border-radius: 12px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #7c3aed; margin-bottom: 1.5rem;">Thank you for applying${greetingName ? `, ${greetingName}` : ""}!</h2>

          <p style="line-height: 1.6; margin-bottom: 1.5rem;">
            We have received your job application ${position ? `for the <strong>${position}</strong> position` : ""}. Our recruiting team will review your skillsets and qualifications and reach out if there is a potential match.
          </p>

          <div style="background: rgba(124, 58, 237, 0.1); border-left: 4px solid #7c3aed; padding: 1.5rem; margin-bottom: 2rem; border-radius: 8px;">
            <h3 style="color: #7c3aed; margin-top: 0;">Application Overview:</h3>
            ${position ? `<p style="margin: 0.5rem 0;"><strong>Applied Position:</strong> ${position}</p>` : ""}
            <p style="margin: 0.5rem 0;"><strong>Status:</strong> Under Review</p>
            <p style="margin: 0.5rem 0;"><strong>Reference ID:</strong> ${referenceId}</p>
          </div>

          <p style="line-height: 1.6; margin-bottom: 1.5rem;">
            Keep building, learning, and innovating! You can discover more about our latest work on our website or follow us on our social platforms.
          </p>

          <p style="margin-top: 2rem; color: #94a3b8; font-size: 0.9rem;">
            Best regards,<br/>
            <strong>DS Inventek Careers</strong><br/>
            World Champions 🏆 Games of the Future 2024
          </p>
        </div>
      `,
    };

    await sendLeadEmails({ lead: adminMailOptions, confirmation: userMailOptions });

    return jsonResponse({ success: true, message: "Application sent successfully" });
  } catch (error) {
    console.error("Careers form error:", error);
    return errorResponse(error, "Failed to submit application");
  }
}
