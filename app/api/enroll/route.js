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
import { GRADE_OPTIONS } from "@/lib/browserFacts.mjs";
import { missingFieldMessage } from "@/lib/requiredFields";

export async function POST(request) {
  try {
    const { body, response } = await readSubmission(request, "enroll");
    if (response) return response;

    // `f` = cleaned values (validation, mail headers), `h` = HTML-escaped
    // values (the only form allowed inside the email markup below).
    const { raw: f, html: h } = sanitizeFields(body, {
      courseName: { max: 120 },
      coursePrice: { max: 40 },
      parentName: { max: 100 },
      studentName: { max: 100 },
      studentGrade: { max: 40 },
      school: { max: 150 },
      email: { max: 254 },
      phone: { max: 20 },
      city: { max: 80 },
      priorExperience: { max: 40 },
    });

    // Validate required fields
    const missing = missingFieldMessage("enroll", f);
    if (missing) return jsonResponse({ error: missing }, 400);
    if (!isValidEmail(f.email)) {
      return jsonResponse({ error: "Please enter a valid email address" }, 400);
    }

    const greetingName = escapeHtml(displayName(f.parentName));
    const courseName = ownText(f.courseName, [
      ...content.courses.list.map((c) => c.name),
      content.roboticsSports.title,
    ]);
    const grade = ownText(f.studentGrade, GRADE_OPTIONS);
    // One ID per submission, shown in both emails so a visitor quoting it
    // can be matched to the lead in the inbox.
    const referenceId = `ENR-${Date.now()}`;

    const recipientEmail = getRecipient();

    // Email to admin
    const adminMailOptions = {
      from: process.env.SMTP_USER,
      to: recipientEmail,
      replyTo: f.email,
      subject: `[DS Inventek] Course Enrolment Request — ${f.courseName} — ${f.studentName} (${f.studentGrade})`,
      html: `
        <div style="font-family: 'Inter', sans-serif; background: #06040f; color: #f8fafc; padding: 2rem; border-radius: 12px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #7c3aed; margin-bottom: 1.5rem;">New Course Enrolment Request</h2>

          <div style="background: rgba(124, 58, 237, 0.1); border-left: 4px solid #7c3aed; padding: 1.5rem; margin-bottom: 2rem; border-radius: 8px;">
            <p style="margin: 0.5rem 0;"><strong>Course:</strong> ${h.courseName} ${h.coursePrice ? `(${h.coursePrice})` : ""}</p>
            <p style="margin: 0.5rem 0;"><strong>Student:</strong> ${h.studentName} · ${h.studentGrade}${h.school ? ` · ${h.school}` : ""}</p>
            <p style="margin: 0.5rem 0;"><strong>Parent / Guardian:</strong> ${h.parentName}</p>
            <p style="margin: 0.5rem 0;"><strong>Email:</strong> <a href="mailto:${h.email}" style="color: #06b6d4;">${h.email}</a></p>
            <p style="margin: 0.5rem 0;"><strong>Phone:</strong> <a href="tel:${h.phone}" style="color: #06b6d4;">${h.phone}</a></p>
            <p style="margin: 0.5rem 0;"><strong>City:</strong> ${h.city}</p>
            <p style="margin: 0.5rem 0;"><strong>Prior Experience:</strong> ${h.priorExperience}</p>
            <p style="margin: 0.5rem 0;"><strong>Privacy consent:</strong> Given by parent / guardian</p>
          </div>

          <div style="border-top: 1px solid rgba(124, 58, 237, 0.3); padding-top: 1rem; font-size: 0.85rem; color: #94a3b8;">
            <p style="margin: 0.5rem 0;">Reference ID: ${referenceId}</p>
            <p style="margin: 0.5rem 0;">✓ This is an automated email from DS Inventek Course Enrolment System.</p>
            <p style="margin: 0.5rem 0;">Please reply directly to ${h.email} or call ${h.phone} to follow up with the user.</p>
          </div>
        </div>
      `,
    };

    // Email to user (confirmation)
    const userMailOptions = {
      from: process.env.SMTP_USER,
      to: f.email,
      subject: "Enrolment request received | DS Inventek",
      html: `
        <div style="font-family: 'Inter', sans-serif; background: #06040f; color: #f8fafc; padding: 2rem; border-radius: 12px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #7c3aed; margin-bottom: 1.5rem;">Thank you${greetingName ? `, ${greetingName}` : ""}!</h2>

          <p style="line-height: 1.6; margin-bottom: 1.5rem;">
            We have received your enrolment request${courseName ? ` for <strong>${courseName}</strong>` : ""}. A team member will contact you within <strong>24 hours</strong> to discuss the student's grade and interests, the programme fee and the next steps.
          </p>

          <div style="background: rgba(124, 58, 237, 0.1); border-left: 4px solid #7c3aed; padding: 1.5rem; margin-bottom: 2rem; border-radius: 8px;">
            <h3 style="color: #7c3aed; margin-top: 0;">Enrolment Summary:</h3>
            ${courseName ? `<p style="margin: 0.5rem 0;"><strong>Course:</strong> ${courseName}</p>` : ""}
            ${grade ? `<p style="margin: 0.5rem 0;"><strong>Student:</strong> ${grade}</p>` : ""}
            <p style="margin: 0.5rem 0;"><strong>Reference ID:</strong> ${referenceId}</p>
          </div>

          <p style="line-height: 1.6; margin-bottom: 1.5rem;">
            For immediate support or questions, feel free to reach out to us at:<br/>
            📧 Email: ${content.company.email}<br/>
            📞 WhatsApp: ${content.company.phone}<br/>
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

    return jsonResponse({ success: true, message: "Enrolment request sent successfully" });
  } catch (error) {
    console.error("Enrolment sending error:", error);
    return errorResponse(error, "Failed to process enrolment");
  }
}
