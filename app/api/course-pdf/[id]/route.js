import { readFile } from "node:fs/promises";
import path from "node:path";
import { isValidAccessToken, readAccessCookie } from "@/lib/courseAccess";
import { PDF_NAMES, findPdfId } from "@/lib/coursePdfs";

export const dynamic = "force-dynamic";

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
        "Content-Disposition": `attachment; filename="${PDF_NAMES[pdfId]}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("Curriculum PDF not available yet", { status: 404 });
  }
}
