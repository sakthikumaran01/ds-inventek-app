/** What each form must have, in the order the fields appear. Used by the page and by the server. */
const REQUIRED = {
  contact: { name: "your full name", email: "your email address", message: "your message" },
  careers: {
    name: "your full name",
    phone: "your phone number",
    email: "your email address",
    position: "the position you are interested in",
    skills: "your key skills",
    coverLetter: "a few lines about yourself",
  },
  enroll: {
    courseName: "the course",
    parentName: "the parent or guardian's name",
    studentName: "the student's name",
    studentGrade: "the student's grade",
    email: "the parent's email address",
    phone: "the parent's mobile number",
    city: "your city",
    priorExperience: "the student's prior experience",
  },
  quotation: {
    fullName: "your full name",
    email: "your email address",
    phone: "your phone number",
    serviceInterest: "the service you are interested in",
    budgetRange: "a budget range",
    message: "your requirements",
  },
};

/** "Please enter your full name." for the first field left empty, or "". */
export function missingFieldMessage(form, values) {
  const field = Object.keys(REQUIRED[form]).find((name) => !String(values[name] ?? "").trim());
  return field ? `Please enter ${REQUIRED[form][field]}.` : "";
}
