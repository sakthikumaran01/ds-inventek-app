import content from "@/data/content.json";

/**
 * The curriculum PDFs: id → the file name the visitor gets. The files are in
 * data/curriculum-pdfs/<id>.pdf, never in public/: they open after the lead form
 * (app/api/course-pdf/[id]/route.js). They are finished, approved documents.
 */
export const PDF_NAMES = {
  "champion-pathway-curriculum": "DS_Inventek_Champion_Pathway_Curriculum.pdf",
  "champion-pathway-proposal": "DS_Inventek_Champion_Pathway_Proposal.pdf",
  "balance-bot": "DS_Inventek_Balance_Bot_Curriculum_Guide.pdf",
  "crazyflie-drone": "DS_Inventek_Crazyflie_Drone_Curriculum_Guide.pdf",
  "dogzilla": "DS_Inventek_DOGZILLA_Lite_Curriculum_Guide.pdf",
  "mechdog": "DS_Inventek_MechDog_Curriculum_Guide.pdf",
};

/**
 * The PDF served for an id, or null. A stage has no PDF of its own: its id gives
 * the main programme PDF.
 */
export function findPdfId(id) {
  if (Object.hasOwn(PDF_NAMES, id)) return id;
  const isStage = content.courses.list.some((c) => c.id === id && c.track === "core");
  return isStage ? content.programme.downloads[0].id : null;
}
