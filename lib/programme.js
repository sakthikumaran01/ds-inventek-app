/**
 * The Champion Pathway, read from data/content.json. Each fact is typed once
 * there (`programme`, plus the three core entries in `courses.list`); this
 * file only combines them for the pages, metadata, structured data and forms.
 */
import raw from "@/data/content.json";
import { fillProgramme } from "./fillProgramme.mjs";

/** content.json with {programme}, {grades}, {totalHours}… filled in. */
export const siteContent = fillProgramme(raw);

const { programme, courses } = siteContent;

/** The three stages of the programme, in order. */
export const STAGES = courses.list.filter((c) => c.track === "core");

/** Optional extra courses, not part of the programme's hours. */
export const SPECIALIST_COURSES = courses.list.filter((c) => c.track === "specialist");

const [gradeFrom, gradeTo] = programme.grades.match(/\d+/g).map(Number);

/** "Grade 4" … "Grade 12", for the enquiry forms. */
export const GRADE_OPTIONS = Array.from(
  { length: gradeTo - gradeFrom + 1 },
  (_, i) => `Grade ${gradeFrom + i}`
);

/** "40 hours, compulsory" */
export function stageLength(stage) {
  return `${stage.duration}, ${stage.rule.toLowerCase()}`;
}

const derivedFacts = {
  forGrades: `${programme.name} is for ${programme.grades}.`,
  stages: `${programme.totalHours} in total. ${STAGES.map((s) => `${s.shortName}: ${stageLength(s)}.`).join(" ")}`,
  seasonEnd: programme.seasonSteps[programme.seasonSteps.length - 1].text,
};

/** A programme statement by key, e.g. "delivery" or "fees". */
export function getFact(key) {
  const fact = programme.facts[key] ?? derivedFacts[key];
  if (!fact) throw new Error(`Unknown programme fact: ${key}`);
  return fact;
}

/** The FAQ as { q, a }. Answers are written out, or assembled from the programme facts. */
export function getFaqList() {
  return courses.faq.list.map(({ q, a, from }) => ({ q, a: a || from.map(getFact).join(" ") }));
}

/** A season's topics. Stage 3 Season 4 lists the specialisation options. */
export function getSeasonTopics(season) {
  return season.topics === "specialisations"
    ? programme.specialisations.map((o) => `${o.short}: ${o.text}`)
    : season.topics;
}

/** The label/value facts shown on a stage page. */
export function getStageFacts(stage) {
  const index = STAGES.findIndex((s) => s.id === stage.id);
  const previous = STAGES[index - 1];
  const next = STAGES[index + 1];
  return [
    {
      label: "Who it's for",
      value: previous
        ? `${programme.grades}, after ${previous.shortName}`
        : `${programme.grades}. ${getFact("experience")}`,
    },
    { label: "Length", value: stageLength(stage) },
    { label: "Final project", value: stage.seasons[stage.seasons.length - 1].builds },
    { label: "Next step", value: next ? next.shortName : `${courses.specialist.title}: optional extra courses` },
    { label: "Kit", value: `${stage.kitName}. Your child keeps it.` },
    { label: "Delivery", value: getFact("delivery") },
    { label: "Mentor", value: getFact("mentor") },
    { label: "What you need", value: getFact("requirements") },
    { label: "Certificate", value: getFact("certificates") },
    { label: "Fees", value: getFact("fees") },
  ];
}
