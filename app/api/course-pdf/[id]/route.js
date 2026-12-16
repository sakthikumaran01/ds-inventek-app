import { readFile } from "node:fs/promises";
import path from "node:path";
import content from "@/data/content.json";
import { isValidAccessToken, readAccessCookie } from "@/lib/courseAccess";

export const dynamic = "force-dynamic";

/** Serves a course's curriculum PDF only to visitors who filled the lead form. */
export async function GET(request, { params }) {
  const course = content.courses.list.find((c) => c.id === params.id);
  if (!course) return new Response("Not found", { status: 404 });

  if (!isValidAccessToken(readAccessCookie(request))) {
    return Response.json(
      { error: "Please fill in the short form on the course page to download the curriculum." },
      { status: 401 }
    );
  }

  try {
    const file = await readFile(path.join(process.cwd(), "data", "curriculum-pdfs", `${course.id}.pdf`));
    return new Response(file, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="DS-Inventek-${course.id}-curriculum.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("Curriculum PDF not available yet", { status: 404 });
  }
}
