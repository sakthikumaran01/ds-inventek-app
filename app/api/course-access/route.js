import { sendLeadEmails, getRecipient } from "@/lib/mailer";
import {
  readSubmission,
  sanitizeFields,
  isValidEmail,
  displayName,
  escapeHtml,
  jsonResponse,
} from "@/lib/formSecurity";
import { createAccessToken, accessCookieHeader, isValidAccessToken, readAccessCookie } from "@/lib/courseAccess";
import content from "@/data/content.json";

export const dynamic = "force-dynamic";

/** Lets the course page know whether this browser already unlocked the curriculum. */
export async function GET(request) {
  return jsonResponse(
    { unlocked: isValidAccessToken(readAccessCookie(request)) },
    200,
    { "Cache-Control": "private, no-store" }
  );
}

/**
 * Lead form that unlocks the full curriculum and PDF downloads.
 * The lead is emailed to the business inbox; the visitor gets the access
 * cookie even if the email fails, so a mail outage never blocks them
 * (the failure is logged on the server).
 */
export async function POST(request) {
  const { body, response } = await readSubmission(request, "course-access");
  if (response) return response;

  const { raw: f, html: h } = sanitizeFields(body, {
    courseId: { max: 60 },
    name: { max: 100 },
    phone: { max: 20 },
    email: { max: 254 },
    grade: { max: 40 },
    mode: { max: 40 },
  });

  const course = content.courses.list.find((c) => c.id === f.courseId);
  if (!course) return jsonResponse({ error: "Unknown course" }, 400);
  if (f.name.length < 2 || !f.grade) {
    return jsonResponse({ error: "Please fill in your name and the student's grade." }, 400);
  }
  if (!/^[6-9]\d{9}$/.test(f.phone.replace(/[\s-]/g, "").replace(/^\+?91/, ""))) {
    return jsonResponse({ error: "Please enter a valid 10-digit Indian mobile number." }, 400);
  }
  if (!isValidEmail(f.email)) {
    return jsonResponse({ error: "Please enter a valid email address." }, 400);
  }

  const referenceId = `CUR-${Date.now()}`;
  const greetingName = escapeHtml(displayName(f.name));
  const courseUrl = `https://www.dsinventek.com/courses/${course.id}`;
  const box = "background:#0f1b3d;border-left:4px solid #F26522;padding:1.25rem 1.5rem;margin-bottom:1.5rem;border-radius:8px;";
  const wrap = "font-family:Inter,Arial,sans-serif;background:#060b1a;color:#e8eefc;padding:2rem;border-radius:12px;max-width:600px;margin:0 auto;";

  try {
    await sendLeadEmails({
      lead: {
        from: process.env.SMTP_USER,
        to: getRecipient(),
        replyTo: f.email,
        subject: `[DS Inventek] Curriculum download — ${course.shortName} — ${f.name} (${f.grade})`,
        html: `<div style="${wrap}">
          <h2 style="color:#22D3EE;margin:0 0 1rem;">New curriculum download lead</h2>
          <div style="${box}">
            <p style="margin:.4rem 0;"><strong>Course:</strong> ${escapeHtml(course.name)}</p>
            <p style="margin:.4rem 0;"><strong>Name:</strong> ${h.name}</p>
            <p style="margin:.4rem 0;"><strong>Student grade:</strong> ${h.grade}</p>
            <p style="margin:.4rem 0;"><strong>Phone / WhatsApp:</strong> <a style="color:#22D3EE" href="tel:${h.phone}">${h.phone}</a></p>
            <p style="margin:.4rem 0;"><strong>Email:</strong> <a style="color:#22D3EE" href="mailto:${h.email}">${h.email}</a></p>
            ${h.mode ? `<p style="margin:.4rem 0;"><strong>Prefers:</strong> ${h.mode}</p>` : ""}
            <p style="margin:.4rem 0;"><strong>Privacy consent:</strong> Given</p>
          </div>
          <p style="color:#8fa3c8;font-size:.85rem;">Reference ID: ${referenceId}. Follow up on WhatsApp within 24 hours while interest is high.</p>
        </div>`,
      },
      confirmation: {
        from: process.env.SMTP_USER,
        to: f.email,
        subject: `Your ${course.shortName} curriculum | DS Inventek`,
        html: `<div style="${wrap}">
          <h2 style="color:#22D3EE;margin:0 0 1rem;">Thank you${greetingName ? `, ${greetingName}` : ""}!</h2>
          <p style="line-height:1.6;">The full curriculum for <strong>${escapeHtml(course.name)}</strong> is now unlocked on this device. You can download the PDF any time from the course page:</p>
          <p><a style="color:#F26522;font-weight:600;" href="${courseUrl}">${courseUrl}</a></p>
          <div style="${box}">
            <p style="margin:.4rem 0;">Want to see a class first? Reply to this email or WhatsApp us on ${escapeHtml(content.company.phone)} to book a free demo session.</p>
          </div>
          <p style="color:#8fa3c8;font-size:.9rem;">DS Inventek · World Champions, Games of the Future 2024 · ${escapeHtml(content.company.locations)}</p>
        </div>`,
      },
    });
  } catch (error) {
    console.error("Curriculum lead email failed (access still granted):", error);
  }

  return jsonResponse({ success: true }, 200, {
    "Set-Cookie": accessCookieHeader(createAccessToken()),
  });
}
