/**
 * Replaces {programme}, {grades}, {gradesLong}, {totalHours}, {stages},
 * {stagesWord}, {stage1Hours}…, {totalHour}, {tagline} and {identity} in every string with the values
 * held once in data/content.json. Pure and dependency-free, so both the site
 * (lib/programme.js, lib/pages.js) and scripts/generate-llms-txt.js can use it.
 */
const WORDS = ["zero", "one", "two", "three", "four", "five"];

// "200 hours" → "200-hour", as in "a 200-hour programme"
const adjective = (hours) => hours.replace(/ hours$/, "-hour");

/** Returns a function that fills in any value (string, list or object). */
export function createFill(content) {
  const stages = content.courses.list.filter((c) => c.track === "core");
  const { name, grades, totalHours, tagline } = content.programme;
  const [from, to] = grades.match(/\d+/g);
  const values = {
    programme: name,
    grades,
    // The words parents use as well as "Grades".
    gradesLong: `${grades} (${from}th to ${to}th standard)`,
    totalHours,
    totalHour: adjective(totalHours),
    tagline: tagline.replaceAll("{totalHours}", totalHours),
    stages: String(stages.length),
    stagesWord: WORDS[stages.length],
    identity: content.company.identity.replaceAll("{grades}", grades),
    ...Object.fromEntries(stages.flatMap((s, i) => [
      [`stage${i + 1}Hours`, s.duration],
      [`stage${i + 1}Hour`, adjective(s.duration)],
    ])),
  };

  return function fill(value) {
    if (typeof value === "string") {
      return value.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
    }
    if (Array.isArray(value)) return value.map(fill);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fill(v)]));
    }
    return value;
  };
}

export const fillProgramme = (content) => createFill(content)(content);
