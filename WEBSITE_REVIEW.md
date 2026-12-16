# DS Inventek website: business analyst review

**Scope:** every page and all site copy (`data/content.json`), the enquiry and enrolment forms, and site-wide elements (navigation, footer, legal, SEO, tracking). The benchmark is what parents and schools in India expect from an edtech provider that teaches children.

**Date:** 25 Nov 2026

## Progress (25 Nov 2026)

**Done**
- **Legal pages:** `/privacy-policy` and `/terms` are live and linked in the footer. Both are written around what the site actually collects, with a children's-data section, DPDP Act rights and a Grievance Officer contact. Text lives in `data/legal.js`.
- **Refund policy:** `/refund-policy` is live with the terms you agreed, and linked in the footer and sitemap. The Terms of Use now point to it.
- **Consent on every form:** contact, enrolment, quotation and careers each have a required "I agree… Privacy Policy" box. The enrolment wording confirms the person is the parent or guardian. The server also rejects any submission without consent, so it can't be skipped.
- **Enrolment form:** now asks for parent or guardian name, student name, student grade (5–10 or Other), school (optional), parent's email and WhatsApp number, city, experience and batch. The old 18–25 and 25+ age options are gone. Batch options now say "In person (Puducherry)". The admin email shows student, grade, school, parent and consent.
- **Analytics:** Google Analytics 4 is wired in, with ad features off. It records page views, enquiries (`generate_lead`, by form) and WhatsApp clicks, never names or numbers. **It stays off until `NEXT_PUBLIC_GA_ID` is set** in the hosting dashboard.
- **Footer:** now shows the Puducherry centre address.
- **Testimonials:** three approved parent testimonials (Arun Prakash, Anitha, Dr. Rudhran & Rachel Poorna) now appear first, above the three school testimonials, under "What Parents and Schools Say".
- **Retention:** student records are kept for up to 5 years after leaving, as you set.
- **Contradictions fixed:** #3 ("Lifetime" removed) and #5 (every response-time line now says "within 24 hours", the promise you confirmed earlier).

**Needs your input before it can be finished**
- **A Google Analytics ID:** you don't have one yet. Create a GA4 property, then add the ID as `NEXT_PUBLIC_GA_ID` in the hosting dashboard. Analytics stays off until then.
- **Contradictions 1, 2, 4, 6 and 7** depend on questions 1, 4, 5 and 11.
- **A lawyer's review** of the Privacy Policy and Terms before you rely on them.

---

## Verdict

**Not yet up to industry standard, but close on content and far from it on compliance.**

The core story is stronger than most competitors': real world-champion results, real photos, a structured three-stage curriculum and approved school testimonials. The copy is now plain and accurate. What holds the site back is a missing layer that parents and schools check before they hand over a child's details or sign a purchase order: legal pages, visible people, consistent promises, and a clear first step.

| Area | Rating | One-line reason |
|---|---|---|
| Content accuracy | 🟡 Good, with contradictions | Course pages are solid. Services and forms still contradict them in places (see §2). |
| Trust and credibility | 🟡 Mixed | Strong competition record and photos, but no team on the About page and no proof numbers (DPIIT, CIN). |
| Parent conversion | 🟡 Mixed | No free demo or trial class, no sample class, and the enrolment form doesn't fit Grades 6–9. |
| School conversion | 🟡 Mixed | Clear process and testimonials, but no brochure, case study or school FAQ. |
| Legal and compliance | 🔴 Below standard | No privacy policy, terms or refund policy. Children's data is collected without parental consent. |
| SEO and discoverability | 🟡 Basic | Good page metadata, but no articles and no local listings, and the keywords target Chennai. |
| Measurement | 🔴 None | No analytics, so you can't tell which pages or ads bring enquiries. |

---

## 1. Critical: fix before promoting the site

### 1.1 No legal pages, and children's data is collected without consent
- The site has **no Privacy Policy, Terms of Use, or Refund and Cancellation Policy**, and the footer links to none.
- The enrolment form collects a child's name, phone, email, city and age. Under the **Digital Personal Data Protection Act 2023**, processing a child's (under-18) data needs **verifiable parental consent**, and you must say what you collect and why. Its rules are being phased in now.
- Payment gateways (Razorpay, Cashfree, PayU) require privacy, terms, refund and contact pages before they activate a merchant account. If you plan to take fees online, this blocks you.
- **Industry standard:** all three pages, linked in the footer, plus a consent checkbox on every form ("I am the parent or guardian and agree to the Privacy Policy").

### 1.2 The enrolment form doesn't match the courses
- Age options are "< 14, 14–18, 18–25, 25+", but every course is for **Grades 6–9**. Ages 18–25 and 25+ have no course to join.
- There's no parent or guardian name and no student grade. When a parent fills it in, you can't tell whether "Full name" is the parent or the child.
- **Standard:** Parent name, Student name, Student's grade (6 / 7 / 8 / 9 / other), School, Phone (WhatsApp), City, Online or in person, Preferred batch, and the consent checkbox.

### 1.3 The About page promises founders and doesn't show them
- The About page's Google description says "Meet the six founders", but the founders section is switched off in code, so the page shows no people at all.
- For a business that sells "learn from world champions", hidden people is the biggest trust gap. Parents want to see who will teach their child.

### 1.4 No analytics
- No Google Analytics, Search Console tag, Meta Pixel or similar, and no WhatsApp click tracking. You can't measure which pages, campaigns or social posts bring enquiries.

---

## 2. Contradictions to resolve (content accuracy)

| # | Says here | Contradicts | Where |
|---|---|---|---|
| 1 | Curriculum service: "Grade 6–12 modular curriculum" | Courses: Grades 6–9 only | Services → STEM Curriculum Integration |
| 2 | Online platform: "self-paced video learning platform" + "a weekly live session for questions" | Courses: one 75-minute live class a week | Services → Online Learning Platform |
| 3 | Faculty Certification: "Lifetime curriculum updates & support" | You asked for "lifetime" to be removed; the long description says "keep receiving updates" | Services → Faculty Certification (features list) |
| 4 | Online and In-Person services target "Hobbyists", "Professionals", "Teams" | No course exists for anyone above Grade 9 | Services → Online / In-Person |
| 5 | Response time: "within 24 hours" / "one working day" / open "Monday – Sunday" | Three different promises | Contact, Services process, Courses page |
| 6 | Robotics Instructor role: "Chennai & Puducherry", "travel to partner schools in Chennai" | There's no Chennai office (fine if you do teach at Chennai schools; see questions) | Careers |
| 7 | Hero: "Learn From World Champions" | True only if the champions teach, or design and supervise, the classes | Home |
| 8 | Services page: empty price line under every service title | `priceInfo` is blank, so an empty gap shows | Service detail pages (minor) |
| 9 | Search keywords still target "robotics classes Chennai" | No Chennai centre | Page metadata (low impact; Google ignores keywords) |

---

## 3. Industry-standard gaps (what comparable edtech sites have)

**For parents**
1. **A free demo or trial class** as the main call to action. The nav button says "Book a demo", but no page explains what the demo is, how long it lasts, or whether it's free.
2. **"Who teaches my child"**: instructor names, photos and credentials, plus a child-safety line (background-verified instructors, female staff present where relevant, class sizes). Indian parents ask this first.
3. **A sample class**: a 60-second video of a real class, or a sample worksheet or project.
4. **Proof of learning**: student projects, Showdown results, a sample certificate.
5. **Parent testimonials**: the three new ones are from schools. One or two parent quotes would balance them.

**For schools**
6. **A downloadable brochure or curriculum overview (PDF)** that a principal can forward to management. Most school purchases need a document.
7. **A school case study** with numbers: classes covered, students per year, how long you've worked together. The Services page already has an empty slot for one (APPU English High School).
8. **A school FAQ**: who supplies the trainer, timetable fit, kit cost per student, what happens in exam months, contract length.
9. **Partner school logos** (with permission), now that you have named schools.

**Trust and legal identity**
10. **Company details** in the footer: registered name (e.g. "Downsouth Inventek Private Limited"?), CIN, GSTIN, and the DPIIT recognition number.
11. **Full address** in the footer. Right now only the email and phone are shown.
12. **Google Business Profile** for the Puducherry centre with reviews, linked from the site. For "robotics classes near me" searches, this matters more than the website.

**Discoverability**
13. **A news or articles section**: competition write-ups, student projects, "how to choose a robotics class". Each one is a search entry point and something to share on social media.
14. **Kazan press coverage**: link any news articles or videos. Third-party coverage is the strongest trust signal you have.

---

## 4. What's already at or above standard

- **The competition story**: real titles, a timeline, real photos and the Godspeed robot. Few competitors can show this.
- **Course structure**: three stages with seasons, Showdowns, hours, prerequisites, kit lists and a clear progression. This is clearer than most robotics academies.
- **Honest copy**: plain language, no invented statistics or reviews, and claims tied to facts.
- **School process**: the four-step "How It Works" with a 48-hour proposal is what procurement teams want.
- **Contact options**: WhatsApp, phone, email and forms that report errors clearly.
- **Technical basics**: fast pages, mobile layout, page titles and descriptions, structured data, sitemap.

---

## 5. Recommended order

| When | Do |
|---|---|
| **Now (before ads or promotion)** | Privacy Policy, Terms and Refund pages plus form consent (§1.1) · Fix the enrolment form fields (§1.2) · Resolve contradictions 1–5 (§2) · Add analytics (§1.4) |
| **Next 2–4 weeks** | Team section with photos (§1.3) · Define the free demo class (§3.1) · Instructor and child-safety section · Company details in the footer · Google Business Profile |
| **Next 1–3 months** | School brochure PDF · One school case study with numbers · Parent testimonials · Short class video · First articles · Partner logos |

---

## 6. Questions for you

Answers to these decide how several items above get fixed.

**About the business**
1. **Who teaches the classes?** The founders themselves, hired instructors trained by the founders, or both? This decides whether "Learn From World Champions" can stay as it is.
2. **Is there a free demo or trial class?** If yes: online or in person, how long, and does the child build something?
3. **Who is the customer for the regular school classes:** the school (B2B, school pays) or parents (school hosts, parents pay)? The three partner schools suggest B2B, but the site mostly speaks to parents.
4. **What exists for Grades 10–12 and college students?** The services mention them, but there's no course. Should the services drop them, or is something planned?
5. **Is the online offer live classes, recorded videos, or both?** Is there a learning platform or app students log into?

**Trust and legal**
6. What is the **registered company name**, and can you share the **CIN, GSTIN and DPIIT recognition number** for the footer?
7. **Do you take fee payments online** (or plan to)? If yes, which gateway?
8. Are instructors **background-verified**? Is there a written child-safety policy?
9. Should the **founders section** come back? If yes, can each founder send a head-and-shoulders photo and check their bio?

**Operations**
10. **Response time and hours:** what can you reliably promise? For example, "WhatsApp replies within 4 hours, Mon–Sat 9–6".
11. **Do you teach at schools in Chennai?** If not, the Careers listing should drop Chennai.
12. **Which analytics** do you want: Google Analytics 4 only, or also Meta Pixel for Instagram ads? Who manages your Google and Meta accounts?

**Still open from earlier:** which WhatsApp number is correct (the emails show +91 99433 36712), DADDY vs Daddy Bots, and whether Godspeed won Kazan 2024. See `CONTENT_NEEDED.md`.
