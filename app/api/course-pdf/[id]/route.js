import { readFile } from "node:fs/promises";
import path from "node:path";
import content from "@/data/content.json";
import { isValidAccessToken, readAccessCookie } from "@/lib/courseAccess";

export const dynamic = "force-dynamic";

/**
 * PDF served for an id: one of the programme PDFs, or a specialist course's
 * syllabus. A stage id gives the main programme PDF, as stages have no
 * separate syllabus.
 */
function findPdfId(id) {
  const { downloads } = content.programme;
  if (downloads.some((d) => d.id === id)) return id;
  const course = content.courses.list.find((c) => c.id === id);
  if (!course) return null;
  return course.track === "core" ? downloads[0].id : course.id;
}

/** Serves the curriculum PDFs only to visitors who filled the lead form. */
export async function GET(request, props) {
  const params = await props.params;
  const pdfId = findPdfId(params.id);
  if (!pdfId) return new Response("Not found", { status: 404 });

  if (!isValidAccessToken(readAccessCookie(request))) {
    return Response.json(
      { error: "Please fill in the short form on the course page to download the curriculum." },
      { status: 401 }
    );
  }

  try {
    const file = await readFile(path.join(process.cwd(), "data", "curriculum-pdfs", `${pdfId}.pdf`));
    return new Response(file, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="DS-Inventek-${pdfId}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("Curriculum PDF not available yet", { status: 404 });
  }
}
