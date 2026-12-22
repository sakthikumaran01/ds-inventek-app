#!/usr/bin/env node
/**
 * Regenerates public/llms.txt from data/content.json so the course/service
 * links can never drift out of sync with the real routes. Runs
 * automatically before every build (see package.json "prebuild").
 */
const fs = require("fs");
const path = require("path");

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.dsinventek.com";

async function main() {
  const { fillProgramme } = await import("../lib/fillProgramme.mjs");
  const content = fillProgramme(
    JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "content.json"), "utf8"))
  );
  const { programme, company } = content;

  const courseLines = (track) =>
    content.courses.list
      .filter((c) => c.track === track)
      .map((c) => {
        const length = c.rule ? `${c.duration}, ${c.rule.toLowerCase()}` : c.duration;
        return `- [${c.name}](${SITE_URL}/courses/${c.id}) (${length}): ${c.desc}`;
      })
      .join("\n");

  const serviceLines = content.services.list
    .map((s) => `- [${s.title}](${SITE_URL}/services/${s.id}): ${s.desc}`)
    .join("\n");

  const output = `# ${company.name}

> ${content.meta.home.description}

${company.name} is a DPIIT-recognised robotics and AI education company in India (${company.locations}), founded by combat-robotics World Champions (Games of the Future 2024, Kazan). It offers hands-on robotics courses for students, and turnkey robotics lab setup and curriculum (with teacher training included) for schools and colleges.

## ${programme.name}

${programme.tagline} For ${programme.grades}. ${programme.facts.experience} ${programme.facts.delivery} ${programme.facts.kits} ${programme.facts.eventsStart}

${courseLines("core")}

## ${content.courses.specialist.title}

${programme.facts.specialist}

${courseLines("specialist")}

## Services

${serviceLines}

## Company

- [About](${SITE_URL}/about): Founders, mission, and track record.
- [Contact](${SITE_URL}/contact): ${company.email} · ${company.phone}
- [Careers](${SITE_URL}/careers): Open positions.
`;

  const outPath = path.join(__dirname, "..", "public", "llms.txt");
  fs.writeFileSync(outPath, output);
  console.log(`Wrote ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
