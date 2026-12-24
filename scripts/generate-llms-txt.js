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
  const { simboard, blockCode, sports } = content.products;

  // The browser's own copy of these facts must be the same.
  const typed = await import("../lib/browserFacts.mjs");
  const [from, to] = programme.grades.match(/\d+/g);
  const same = typed.PHONE === company.phone && typed.WHATSAPP_NUMBER === company.whatsappNumber
    && typed.GRADE_OPTIONS[0] === `Grade ${from}` && typed.GRADE_OPTIONS.at(-1) === `Grade ${to}`;
  if (!same) throw new Error("The phone number, WhatsApp number or grades in lib/browserFacts.mjs differ from data/content.json. Change both.");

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

> ${company.identity}

${company.name} is recognised by DPIIT as a startup. It teaches students, and sets up robotics labs and curriculum with teacher training for schools and colleges. Public locations: ${company.locations}. DS Robotics is the competition team of its founders, not another name for the company.

## ${programme.name}

${programme.tagline} For ${programme.grades}. ${programme.facts.experience} ${programme.facts.delivery} ${programme.facts.kits} ${programme.facts.eventsStart} For the programme fee, contact ${company.name}: ${SITE_URL}/courses#fees

All courses: ${SITE_URL}/courses

${courseLines("core")}

## ${content.courses.specialist.title}

${programme.facts.specialist}

${courseLines("specialist")}

## Competition training

- [${content.roboticsSports.title}](${SITE_URL}/courses/${content.roboticsSports.slug}): ${content.roboticsSports.tagline}

## Services

All services: ${SITE_URL}/services

${serviceLines}

## Learning tools and student stories

- [Products](${SITE_URL}/products): Robotics learning software for students. ${simboard.definition} ${simboard.status}: ${simboard.url}. ${blockCode.definition} ${blockCode.live ? `${blockCode.whenLive.status}: ${blockCode.url}` : blockCode.whenNotLive.status}. ${sports.definition} ${sports.status}.
- [Success Stories](${SITE_URL}/success-stories): Students of ${company.name} built their own 1.5 kg robot and took it to Bitva Robotov, the International Robot Battle Championship, in Russia. Photos, the 2025 award and what parents say.

## Company

- [About](${SITE_URL}/about): Company, competition team and competition record.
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
