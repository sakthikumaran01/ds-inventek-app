# Testimonial drafts for partner schools

**These are drafts, not testimonials yet.** Nobody below has said these words. Send each person their draft, let them change anything, and publish only the version they approve in writing (a WhatsApp "yes, you can use this" is enough). Publishing a quote a real person didn't approve, under their name, can break India's 2022 consumer-protection guidelines on fake reviews and the ASCI code, and it damages the school relationship if they find out.

**What DS Inventek did at all three schools:** regular robotics classes for the school's students.

Each draft covers two things: what the **students** got and what the **school** got. The school benefits are written as likely ones. **Before sending, delete any line that isn't true for that school.** The person will notice a claim that doesn't match their experience, and it costs you their trust. The one bracket in each is optional: they can add a real moment in their own words.

---

## 1. Senthil Matriculation School

**For:** Er. V. Prathib, Secretary (management view: reputation, admissions, no extra burden)

> "We wanted our students to build things, not just read about technology. DS Inventek runs regular robotics classes for our students, and the children look forward to them every week. For the school, it has given us something real to show parents. They see their children building working robots, and robotics has become one of the things families ask about when they visit us. We didn't have to hire a specialist or source equipment ourselves. DS Inventek brings the trainers, the kits and the lesson plan, and the team is punctual and easy to work with. [Optional: one moment that stood out, e.g. a project display, what a parent said.]"

- **Shown as:** Er. V. Prathib · Secretary, Senthil Matriculation School
- **Check before sending:** do parents actually ask about robotics at admission time? Does DS supply the trainers and kits? Delete either sentence if not.

---

## 2. Shree Bharath Vidyaashram

**For:** Ms. Santhi S, M.Sc., M.Ed., Principal (academic view: learning quality, curriculum fit, student growth)

> "As a principal I want to know whether students really understand what they learn. In DS Inventek's robotics classes, our students build and program the robots themselves, and they can explain how each part works. For the school, the classes fit well alongside our science and maths teaching. Students now apply ideas like circuits, motion and logic that they first met in a textbook. It has also given our students real projects to present at [science exhibitions / annual day / inter-school events]. The instructors are patient with every child, and the sessions are well planned. [Optional: one result she has seen, e.g. a student who became interested in engineering.]"

- **Shown as:** Ms. Santhi S, M.Sc., M.Ed. · Principal, Shree Bharath Vidyaashram
- **Check before sending:** have students presented robotics projects at any school event? Keep the event that's true, or delete that sentence.

---

## 3. Achariya Siksha Mandir

**For:** Agilan, Robotics Mentor (classroom view: what changed in the students, support for the mentor)

> "I work with the students every day, so I see what sticks. In the DS Inventek robotics classes, students don't just follow steps. When a robot doesn't work, they learn to find the fault and fix it themselves, which is the real skill. For our school, it means robotics is now a structured, regular subject with a clear plan from one class to the next, instead of a one-off activity. Our students are now ready to [take part in robotics competitions / build projects on their own]. [Optional: the project or robot the students are proudest of.]"

- **Shown as:** Agilan · Robotics Mentor, Achariya Siksha Mandir
- **Check first:** is Agilan the school's own robotics mentor, or someone on the DS Inventek team? A testimonial only counts if it comes from the school side. If Agilan works for DS Inventek, ask the principal or a teacher instead.
- **Check before sending:** have the students entered any competitions? If not, keep "build projects on their own".

---

## School benefits to choose from

If a person wants to say something different, these are common, true-if-it-happened benefits of regular robotics classes. Use only what applies:

- Parents see visible, hands-on STEM work, which helps in admission conversations
- No need to hire a specialist teacher or buy and maintain equipment
- A structured robotics plan that runs all year, not a one-day workshop
- Students take part in competitions, exhibitions or annual-day displays and represent the school
- Science and maths concepts become practical, so students understand them better
- Students who used to be quiet in class gain confidence by presenting their robots
- Supports the hands-on, skill-based learning NEP 2020 asks schools to offer

Avoid numbers (e.g. "admissions went up 30%") unless the school gives you the figure and agrees to publish it.

---

## Message to send with each draft

> Hello [Name], thank you for having DS Inventek run robotics classes at [School]. We're updating our website and would like to include a few words from you. I've written a short draft below about what the classes have meant for your students and the school. Please change anything you like, remove anything that doesn't match your experience, or rewrite it in your own words. We'll only publish it with your approval. Is it all right to show your name, role and school with it?

## Once approved

The three drafts are already set up in `data/testimonial-drafts.json`, which the website never loads. When someone approves, send their final wording. It moves into `data/content.json` (`testimonials`) with `"approved": true`, and a "What Our Partner Schools Say" section appears on the Home and Courses pages. Each quote shows the person's name and, under it, their role and school (e.g. "Principal, Shree Bharath Vidyaashram").

Drafts must not go into `content.json`: that file is sent to every visitor's browser, so a draft there could be read in the page source even while hidden. A test fails if an unapproved entry is ever added there. Also send the school's city, which the site shows under each name. A school logo, or a class photo with the school's permission, makes the testimonial much stronger.
