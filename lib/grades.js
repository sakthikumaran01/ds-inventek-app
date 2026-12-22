// On its own so the enquiry forms don't bring the whole content file into the browser.
import content from "@/data/content.json";

const [gradeFrom, gradeTo] = content.programme.grades.match(/\d+/g).map(Number);

/** "Grade 4" … "Grade 12", for the enquiry forms. */
export const GRADE_OPTIONS = Array.from(
  { length: gradeTo - gradeFrom + 1 },
  (_, i) => `Grade ${gradeFrom + i}`
);
