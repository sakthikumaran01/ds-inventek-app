/**
 * Replaces {programme}, {grades}, {totalHours}, {stages}, {stagesWord} and
 * {tagline} in every string of data/content.json with the values held once
 * in its `programme` block. Pure and dependency-free, so both the site
 * (lib/programme.js) and scripts/generate-llms-txt.js can use it.
 */
const WORDS = ["zero", "one", "two", "three", "four", "five"];

export function fillProgramme(content) {
  const stages = content.courses.list.filter((c) => c.track === "core").length;
  const { name, grades, totalHours, tagline } = content.programme;
  const values = {
    programme: name,
    grades,
    totalHours,
    tagline: tagline.replaceAll("{totalHours}", totalHours),
    stages: String(stages),
    stagesWord: WORDS[stages],
  };

  const fill = (value) => {
    if (typeof value === "string") {
      return value.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
    }
    if (Array.isArray(value)) return value.map(fill);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fill(v)]));
    }
    return value;
  };

  return fill(content);
}
