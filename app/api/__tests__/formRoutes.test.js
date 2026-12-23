// @vitest-environment node
import { createHash } from "node:crypto";
import { describe, it, expect, vi, beforeEach } from "vitest";
import content from "@/data/content.json";
import { HONEYPOT_FIELD, escapeHtml, resetRateLimits } from "@/lib/formSecurity";

const { sendMail, createTransport } = vi.hoisted(() => {
  const sendMail = vi.fn();
  return { sendMail, createTransport: vi.fn(() => ({ sendMail })) };
});

vi.mock("nodemailer", () => ({ default: { createTransport } }));

import { POST as contact } from "../contact/route";
import { POST as enroll } from "../enroll/route";
import { POST as quotation } from "../quotation/route";
import { POST as careers } from "../careers/route";
import { POST as courseAccess } from "../course-access/route";
import { GET as coursePdf } from "../course-pdf/[id]/route";

const XSS = `<script>alert("x")</script>`;

const VALID = {
  contact: {
    name: "Asha Rao",
    email: "asha@example.com",
    phone: "9876543210",
    subject: "General Inquiry",
    message: "I'd like to know more about the courses.",
    consent: true,
  },
  enroll: {
    courseName: "Stage 2 Builder: Develop Robotics Skills",
    parentName: "Asha Rao",
    studentName: "Kavin Rao",
    studentGrade: "Grade 7",
    school: "Example School",
    email: "asha@example.com",
    phone: "9876543210",
    city: "Puducherry",
    priorExperience: "None",
    consent: true,
  },
  quotation: {
    fullName: "Asha Rao",
    organisationName: "Example School",
    email: "asha@example.com",
    phone: "9876543210",
    serviceInterest: "Robotics Lab Setup",
    budgetRange: "Prefer to discuss",
    message: "We need a robotics lab for two hundred students.",
    consent: true,
  },
  careers: {
    name: "Asha Rao",
    email: "asha@example.com",
    phone: "9876543210",
    position: "Robotics Instructor",
    skills: "Arduino, ESP32",
    coverLetter: "I have taught robotics for three years.",
    portfolioUrl: "https://example.com/cv",
    consent: true,
  },
};

const ROUTES = { contact, enroll, quotation, careers };

function post(handler, body, { ip = "203.0.113.1" } = {}) {
  return handler(
    new Request("http://localhost/api/form", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    })
  );
}

const sentHtml = () => sendMail.mock.calls.map(([mail]) => mail.html).join("\n");

beforeEach(() => {
  sendMail.mockReset();
  sendMail.mockResolvedValue({});
  createTransport.mockClear();
  vi.unstubAllEnvs();
  resetRateLimits();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe.each(Object.keys(ROUTES))("/api/%s", (name) => {
  const handler = ROUTES[name];
  const valid = VALID[name];

  it("sends the lead and the auto-reply for a valid submission", async () => {
    const res = await post(handler, valid);

    expect(res.status).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(2);
    expect(sendMail.mock.calls[0][0].to).toBe("admin@dsinventek.com");
    expect(sendMail.mock.calls[0][0].replyTo).toBe("asha@example.com");
    expect(sendMail.mock.calls[1][0].to).toBe("asha@example.com");
  });

  it("sends the lead to RECIPIENT_EMAIL when that is set", async () => {
    vi.stubEnv("RECIPIENT_EMAIL", "leads@example.org");

    await post(handler, valid);

    expect(sendMail.mock.calls[0][0].to).toBe("leads@example.org");
  });

  it("still reports success when only the auto-reply fails", async () => {
    sendMail.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error("550 mailbox unavailable"));

    const res = await post(handler, valid);

    expect(res.status).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(2);
  });

  it("reports failure when the lead itself cannot be sent", async () => {
    sendMail.mockRejectedValue(new Error("connect ECONNREFUSED"));

    const res = await post(handler, valid);

    expect(res.status).toBe(500);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it("escapes every submitted field before it reaches the email HTML", async () => {
    const hostile = Object.fromEntries(
      Object.keys(valid).map((key) => [key, `${valid[key]} ${XSS}`])
    );
    hostile.email = valid.email;
    hostile.consent = true;

    const res = await post(handler, hostile);

    expect(res.status).toBe(200);
    expect(sentHtml()).not.toContain("<script>");
    expect(sentHtml()).toContain("&lt;script&gt;");
  });

  it("refuses a submission without Privacy Policy consent, and sends nothing", async () => {
    for (const consent of [undefined, false, "true", "yes"]) {
      const res = await post(handler, { ...valid, consent });
      expect(res.status).toBe(400);
      expect((await res.json()).error).toMatch(/Privacy Policy/);
    }
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("rejects an address that would reach more than one recipient", async () => {
    const res = await post(handler, { ...valid, email: "a@example.com, victim@example.org" });

    expect(res.status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("never repeats free text in the auto-reply, which goes to an address the sender typed", async () => {
    const LINK = "Your account is locked, verify at https://evil.example/login";
    const hostile = Object.fromEntries(Object.keys(valid).map((key) => [key, LINK]));

    const res = await post(handler, { ...hostile, email: valid.email, consent: true });

    expect(res.status).toBe(200);
    const [lead, reply] = sendMail.mock.calls.map(([mail]) => mail);
    expect(lead.html).toContain("evil.example"); // the office still sees everything
    expect(reply.subject + reply.html).not.toMatch(/evil\.example|account is locked/);
  });

  it("says which field is missing", async () => {
    const field = Object.keys(valid).find((key) => /name$/i.test(key) && key !== "courseName");
    const res = await post(handler, { ...valid, [field]: "   " });

    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/^Please enter .*name\.$/);
  });

  it("refuses posts made by another website", async () => {
    const send = (headers) =>
      handler(new Request("http://localhost/api/form", { method: "POST", headers, body: JSON.stringify(valid) }));

    expect((await send({ "Content-Type": "text/plain" })).status).toBe(415);
    expect((await send({ "Content-Type": "application/json", "Sec-Fetch-Site": "cross-site" })).status).toBe(403);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("silently drops a submission that fills the honeypot", async () => {
    const res = await post(handler, { ...valid, [HONEYPOT_FIELD]: "http://spam.example" });

    expect(res.status).toBe(200);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("rate-limits repeated submissions from one IP", async () => {
    const statuses = [];
    for (let i = 0; i < 16; i++) {
      // a different recipient each time, so only the per-IP limit is in play
      const res = await post(handler, { ...valid, email: `user${i}@example.com` });
      statuses.push(res.status);
    }

    expect(statuses).toEqual([...Array(15).fill(200), 429]);
  });

  it("stops auto-replying to one address after 3 mails but still delivers the lead", async () => {
    for (let i = 0; i < 3; i++) {
      await post(handler, valid, { ip: `198.51.100.${i}` });
    }
    sendMail.mockClear();

    const res = await post(handler, valid, { ip: "198.51.100.99" });

    expect(res.status).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(sendMail.mock.calls[0][0].to).not.toBe("asha@example.com");
  });

  it("returns 400 for a body that is not a JSON object", async () => {
    expect((await post(handler, "not json")).status).toBe(400);
    expect((await post(handler, "[1,2]")).status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("does not leak the failure reason in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    sendMail.mockRejectedValue(new Error("Invalid login: 535 smtp.gmail.com user=secret"));

    const res = await post(handler, valid);
    const data = await res.json();

    expect(res.status).toBe(500);
    expect(JSON.stringify(data)).not.toMatch(/secret|smtp|\.env/i);
    vi.unstubAllEnvs();
  });
});

describe("/api/contact mail headers", () => {
  it("keeps injected line breaks out of the subject line", async () => {
    await post(contact, { ...VALID.contact, subject: "Demo\r\nBcc: victim@example.org" });

    expect(sendMail.mock.calls[0][0].subject).not.toMatch(/[\r\n]/);
  });

  it("does not echo link text from the name field into the auto-reply", async () => {
    for (const name of ["Visit http://spam.example now", "Verify at spam.example now", "Your account is locked please verify it at once"]) {
      sendMail.mockClear();
      await post(contact, { ...VALID.contact, name });
      expect(sendMail.mock.calls[1][0].html).not.toMatch(/spam\.example|account is locked/);
    }
  });
});

describe("/api/careers portfolio link", () => {
  it("never turns a non-http URL into a clickable link", async () => {
    await post(careers, { ...VALID.careers, portfolioUrl: "javascript:alert(1)" });

    expect(sentHtml()).not.toMatch(/href="javascript:/i);
  });
});

describe("auto-replies", () => {
  it("name the course, service, position or subject when it is one of ours", async () => {
    for (const [handler, body, text] of [
      [enroll, { ...VALID.enroll, courseName: content.courses.list[1].name }, content.courses.list[1].name],
      [enroll, { ...VALID.enroll, courseName: content.roboticsSports.title }, content.roboticsSports.title],
      [quotation, VALID.quotation, "Robotics Lab Setup"],
      [careers, VALID.careers, "Robotics Instructor"],
      [contact, { ...VALID.contact, subject: "Course Enquiry" }, "Course Enquiry"],
    ]) {
      sendMail.mockClear();
      resetRateLimits();
      await post(handler, body);
      expect(sendMail.mock.calls[1][0].html).toContain(escapeHtml(text));
    }
  });

  it("do not keep the visitor waiting when the mail server hangs", async () => {
    vi.useFakeTimers();
    sendMail.mockResolvedValueOnce({}).mockReturnValueOnce(new Promise(() => {}));
    const answer = post(contact, VALID.contact);
    await vi.advanceTimersByTimeAsync(9000);
    expect((await answer).status).toBe(200);
    vi.useRealTimers();
  });
});

describe("SMTP connection", () => {
  it("uses implicit TLS on port 465 and STARTTLS on 587", async () => {
    vi.stubEnv("SMTP_PORT", "465");
    await post(contact, VALID.contact, { ip: "192.0.2.1" });
    expect(createTransport.mock.calls[0][0]).toMatchObject({ port: 465, secure: true });

    vi.stubEnv("SMTP_PORT", "587");
    await post(contact, VALID.contact, { ip: "192.0.2.2" });
    expect(createTransport.mock.calls[1][0]).toMatchObject({ port: 587, secure: false });
  });

  it("defaults to port 587 when SMTP_PORT is not set", async () => {
    vi.stubEnv("SMTP_PORT", "");
    await post(contact, VALID.contact);
    expect(createTransport.mock.calls[0][0]).toMatchObject({ port: 587, secure: false });
  });
});

describe("wording of the enrolment emails", () => {
  it("does not mention batches, even if an old page still sends one", async () => {
    const res = await post(enroll, { ...VALID.enroll, preferredBatch: "Online Weekend" });

    expect(res.status).toBe(200);
    expect(sentHtml()).not.toMatch(/batch|Online Weekend/i);
  });
});

describe("/api/course-access and /api/course-pdf", () => {
  const lead = {
    courseId: "advanced-robotics",
    name: "Asha Rao",
    phone: "9876543210",
    email: "asha@example.com",
    grade: "Grade 4",
    consent: true,
  };
  const getPdf = (id, cookie) =>
    coursePdf(new Request(`http://localhost/api/course-pdf/${id}`, { headers: cookie ? { cookie } : {} }), {
      params: { id },
    });

  it("accepts the lead without a delivery choice, and never emails one", async () => {
    const res = await post(courseAccess, { ...lead, mode: "Puducherry centre" });

    expect(res.status).toBe(200);
    expect(sentHtml()).not.toMatch(/Prefers|Puducherry centre|demo/i);
    expect(sentHtml()).toContain("talk to a mentor");
  });

  it("unlocks but says so when the lead could not be emailed", async () => {
    expect(await (await post(courseAccess, lead)).json()).toEqual({ success: true, leadSent: true });

    sendMail.mockRejectedValue(new Error("connect ECONNREFUSED"));
    const res = await post(courseAccess, lead);
    expect(res.headers.get("set-cookie")).toContain("dsi_course_access=");
    expect((await res.json()).leadSent).toBe(false);
  });

  it("does not accept a cookie signed with another key", async () => {
    const forged = (await post(courseAccess, lead)).headers.get("set-cookie").split(";")[0];
    vi.stubEnv("COURSE_ACCESS_SECRET", "set-on-the-live-site");
    expect((await getPdf("quad-bot", forged)).status).toBe(401);
  });

  it("still refuses a lead without consent or a grade", async () => {
    expect((await post(courseAccess, { ...lead, consent: false })).status).toBe(400);
    expect((await post(courseAccess, { ...lead, grade: "" })).status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  // The approved files and the names visitors get. A changed file is a changed document:
  // put its new checksum here only after it is approved.
  const PDFS = {
    "champion-pathway-curriculum": ["DS_Inventek_Champion_Pathway_Curriculum.pdf", "48e0f3d7ba2a0e4cd89f5c553c4e66d6ef96ac61066af133c4cffcc2bbf19cd5"],
    "champion-pathway-proposal": ["DS_Inventek_Champion_Pathway_Proposal.pdf", "234633931d67f8d3c0d5572457ae9b82b3ed8cfbdc397e5ab388233261e7610d"],
    "balance-bot": ["DS_Inventek_Balance_Bot_Curriculum_Guide.pdf", "d2fe04647a2dd54d55a35504d0fbf700bbc2e8494cea2edca46d519201f74e04"],
    "crazyflie-drone": ["DS_Inventek_Crazyflie_Drone_Curriculum_Guide.pdf", "5b4b33fd853eee1623bd283e81d09d38d6e81345667dedcb3ee320892b523d91"],
    "dogzilla": ["DS_Inventek_DOGZILLA_Lite_Curriculum_Guide.pdf", "cdc204c8dd8dcbc94e1383173d83850f6b9e2aea7bbdef2dfb44dd8e27d0c6e0"],
    "mechdog": ["DS_Inventek_MechDog_Curriculum_Guide.pdf", "b7f0b63f6029376f3467dec0535a15042d0331db6d690ef3a053624ea23249a6"],
  };

  it("serves the six approved PDFs under their names once unlocked, and only then", async () => {
    const res = await post(courseAccess, lead);
    const cookie = res.headers.get("set-cookie").split(";")[0];

    for (const [id, [name, sha256]] of Object.entries(PDFS)) {
      expect((await getPdf(id)).status, id).toBe(401);
      const pdf = await getPdf(id, cookie);
      expect(pdf.status, id).toBe(200);
      expect(pdf.headers.get("content-disposition")).toBe(`attachment; filename="${name}"`);
      expect(pdf.headers.get("content-type")).toBe("application/pdf");
      expect(pdf.headers.get("cache-control")).toBe("private, no-store");
      const file = Buffer.from(await pdf.arrayBuffer());
      expect(file.subarray(0, 5).toString()).toBe("%PDF-");
      expect(createHash("sha256").update(file).digest("hex"), id).toBe(sha256);
    }
  });

  it("gives the Curriculum for each stage, and nothing for an unknown id", async () => {
    const cookie = (await post(courseAccess, lead)).headers.get("set-cookie").split(";")[0];
    for (const id of ["basic-electronics", "quad-bot", "advanced-robotics"]) {
      expect((await getPdf(id)).status, id).toBe(401);
      expect((await getPdf(id, cookie)).headers.get("content-disposition"), id).toContain(PDFS["champion-pathway-curriculum"][0]);
    }
    for (const id of ["competitor", "price", "toString", "../content"]) expect((await getPdf(id, cookie)).status, id).toBe(404);
  });
});
