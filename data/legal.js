// Legal pages: Privacy Policy, Terms of Use, Refund & Cancellation Policy.
// Written to match what the website actually collects and does. Have a
// lawyer review before relying on them. Items marked "confirm" in
// WEBSITE_REVIEW.md (retention periods, refund terms, legal entity name)
// are business decisions.

import content from "@/data/content.json";

const { email, phone } = content.company;
const address = content.company.addresses.puducherry.value.replace(/\n/g, " ");

export const LEGAL_ENTITY = "DS Inventek Pvt. Ltd.";
export const LAST_UPDATED = "25 November 2026";

/**
 * The refund policy states commercial terms. Confirmed by the business on
 * 25 Nov 2026. Set to false to take /refund-policy down (it then returns
 * 404 and leaves the footer and sitemap).
 */
export const REFUND_POLICY_READY = true;

export const privacy = {
  slug: "privacy-policy",
  title: "Privacy Policy",
  summary:
    "What we collect when you contact us or enrol a child, why we collect it, and the choices you have.",
  sections: [
    {
      heading: "Who we are",
      body: [
        `This website is run by ${LEGAL_ENTITY} ("DS Inventek", "we", "us"), ${address}. We teach robotics to school students and set up robotics labs and programmes for schools and colleges.`,
        `If you have a question about this policy or your data, write to our Grievance Officer at ${email}.`,
      ],
    },
    {
      heading: "What we collect",
      body: ["We only collect what you type into our forms:"],
      list: [
        "Contact form: your name, email, phone number (optional), subject, message and how you heard about us.",
        "Course enrolment form: the parent or guardian's name, email, phone and city; the student's name, school grade and prior experience; the course and preferred batch.",
        "Quotation form (schools and institutions): your name, organisation, email, phone, the service you're interested in, budget range and message.",
        "Job applications: your name, email, phone, the role, a link to your resume or profile, your skills and cover letter.",
      ],
      after: [
        "We don't ask for payment card details, government ID numbers or passwords on this website.",
      ],
    },
    {
      heading: "Children's data",
      body: [
        "Our courses are for school students, most of them under 18. A child's details must be submitted by their parent or guardian, who confirms their consent on the enrolment form. We don't knowingly collect a child's personal data without that consent.",
        "We use a child's details only to run their classes: scheduling, sending the kit, tracking progress and issuing certificates. We don't use children's data for advertising, and we don't track or profile children.",
        "We photograph or film students in class only with a parent's or guardian's permission, and we publish such photos only with that permission.",
      ],
    },
    {
      heading: "Why we use it",
      list: [
        "To reply to your enquiry and send what you asked for, such as course details, batch timings or a proposal.",
        "To enrol a student, arrange classes, deliver the hardware kit and issue certificates.",
        "To consider a job application.",
        "To keep our records, accounts and legal obligations in order.",
      ],
      after: [
        "We contact you by phone, email or WhatsApp about your enquiry or enrolment. We don't send marketing messages unless you agree to them, and you can ask us to stop at any time.",
      ],
    },
    {
      heading: "Who we share it with",
      body: [
        "We don't sell or rent your personal data. We share it only with service providers who help us run the website and our classes, and only as much as they need:",
      ],
      list: [
        "our website hosting provider and our email provider, which deliver form submissions to our team;",
        "a courier, to deliver the hardware kit to your address;",
        "a payment provider, if you pay fees online;",
        "website analytics (Google Analytics), which counts visits and pages viewed without identifying you by name.",
      ],
      after: ["We may also disclose data where the law requires it."],
    },
    {
      heading: "Cookies and analytics",
      body: [
        "The website doesn't use advertising cookies. We may use Google Analytics to understand which pages are useful; it uses cookies to count visits. We have switched off Google's advertising features for our site. You can block or delete cookies in your browser settings, and the site will still work.",
      ],
    },
    {
      heading: "How long we keep it",
      list: [
        "Enquiries that don't lead to enrolment: up to 2 years.",
        "Student and enrolment records: while the student is with us, and up to 5 years after, for certificates and accounts.",
        "Job applications: up to 1 year.",
      ],
      after: ["After that we delete the data, unless the law requires us to keep it longer."],
    },
    {
      heading: "Your rights",
      body: [
        "Under India's Digital Personal Data Protection Act, 2023, you can ask us to:",
      ],
      list: [
        "tell you what personal data we hold about you or your child;",
        "correct or update it;",
        "delete it, where we no longer need it for the purpose you gave it for;",
        "withdraw your consent (this may mean we can't continue your child's classes);",
        "name someone to exercise these rights on your behalf.",
      ],
      after: [
        `Write to ${email}. We reply within 30 days. If you're not satisfied with our reply, you can complain to the Data Protection Board of India.`,
      ],
    },
    {
      heading: "How we protect it",
      body: [
        "Form submissions are sent over an encrypted (HTTPS) connection. Access to enquiry and student records is limited to the staff who need it. No system is perfectly secure, but we take reasonable steps to protect your data and will tell you if a breach affects it.",
      ],
    },
    {
      heading: "Changes to this policy",
      body: [
        "If we change how we use personal data, we'll update this page and its date. For significant changes affecting enrolled students, we'll tell parents directly.",
      ],
    },
    {
      heading: "Contact",
      body: [`Grievance Officer, ${LEGAL_ENTITY}, ${address}. Email: ${email}. Phone: ${phone}.`],
    },
  ],
};

export const terms = {
  slug: "terms",
  title: "Terms of Use",
  summary: "The rules for using this website and for joining our courses and programmes.",
  sections: [
    {
      heading: "About these terms",
      body: [
        `These terms apply to this website and to the courses and services of ${LEGAL_ENTITY}. By using the website or enrolling a student, you agree to them. If you're enrolling a child, you accept these terms on the child's behalf as their parent or guardian.`,
      ],
    },
    {
      heading: "Enrolment",
      list: [
        "Submitting the enrolment form is a request, not a confirmed seat. A seat is confirmed when we confirm the batch with you and the fee is paid.",
        "Course content, schedules and kit contents described on the website may be updated as we improve the courses. We'll tell enrolled families about any change that affects them.",
        "We may move a student to a different batch or stage if that suits their level better, after discussing it with the parent.",
      ],
    },
    {
      heading: "Fees and refunds",
      body: [
        "Fees are shared when you enquire and confirmed before enrolment. Refunds and cancellations follow our Refund & Cancellation Policy, published on this website.",
      ],
    },
    {
      heading: "Safety",
      list: [
        "Students must follow the instructor's safety instructions in class.",
        "Kits sent home are for supervised use. Younger students should build and test with an adult nearby, and follow the battery and tool guidance we provide.",
        "Stage 1 uses AA batteries only. Higher stages use rechargeable battery packs, which must be charged only with the approved charger.",
      ],
    },
    {
      heading: "Conduct",
      body: [
        "We expect respectful behaviour from students, parents and staff, in class and online. We may suspend a student whose behaviour puts others at risk, after speaking to the parent.",
      ],
    },
    {
      heading: "Certificates",
      body: [
        "A DS Inventek certificate is issued to students who complete a course and its assessments. It records completion of our course; it is not a government or university qualification.",
      ],
    },
    {
      heading: "Photos and videos",
      body: [
        "We may photograph or film classes and events. We publish photos or videos of a student only with a parent's or guardian's permission.",
      ],
    },
    {
      heading: "Our content",
      body: [
        "The text, photos, curriculum, lesson materials and designs on this website and in our courses belong to DS Inventek or are used with permission. You may use course materials for the enrolled student's own learning. Please don't copy, resell or republish them without our written permission.",
      ],
    },
    {
      heading: "Using this website",
      body: [
        "Please don't misuse the website: for example, by sending spam through the forms, trying to break its security, or submitting someone else's details without their permission.",
      ],
    },
    {
      heading: "Liability",
      body: [
        "We work hard to keep the information on this website accurate, but it is provided as is. To the extent the law allows, we aren't liable for indirect losses arising from using the website. Nothing in these terms limits our liability where the law doesn't allow it to be limited.",
      ],
    },
    {
      heading: "Governing law",
      body: [
        "These terms are governed by the laws of India. Courts in Puducherry have jurisdiction over any dispute.",
      ],
    },
    {
      heading: "Contact",
      body: [`${LEGAL_ENTITY}, ${address}. Email: ${email}. Phone: ${phone}.`],
    },
  ],
};

// Terms confirmed by the business on 25 Nov 2026.
export const refund = {
  slug: "refund-policy",
  title: "Refund & Cancellation Policy",
  summary: "When fees can be refunded, and how to cancel or pause a course.",
  sections: [
    {
      heading: "Before the course starts",
      body: [
        "If you cancel before the student's first class, we refund the full fee. If the hardware kit has already been sent, we deduct the kit cost unless it is returned unused in its original packaging.",
      ],
    },
    {
      heading: "After the course starts",
      body: [
        "If you cancel within 7 days of the first class, we refund the fee for the classes not yet held, minus the kit cost. After 7 days, fees already paid are not refundable, but you can ask to pause and resume with a later batch.",
      ],
    },
    {
      heading: "Hardware kits",
      body: [
        "Kits are the student's to keep. Once a kit has been opened or used, its cost is not refundable. If a part arrives damaged or faulty, tell us within 7 days and we'll replace it.",
      ],
    },
    {
      heading: "Classes we cancel",
      body: [
        "If we cancel a class, we reschedule it. If we cancel a whole batch, we offer a place in another batch or a full refund for the classes not held.",
      ],
    },
    {
      heading: "How refunds are paid",
      body: [
        `Ask for a refund by writing to ${email} with the student's name and course. Approved refunds are paid to the original payment method within 10 working days.`,
      ],
    },
    {
      heading: "Schools and institutions",
      body: [
        "Lab setups, curriculum programmes and other institutional services follow the payment and cancellation terms in the signed proposal or agreement.",
      ],
    },
  ],
};
