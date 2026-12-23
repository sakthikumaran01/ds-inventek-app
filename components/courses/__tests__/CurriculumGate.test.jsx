import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import CurriculumGate from "../CurriculumGate";
import { siteContent } from "@/lib/programme";

const { downloads } = siteContent.programme;

function renderGate(unlocked) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ unlocked }) }));
  return render(
    <CurriculumGate courseId="basic-electronics" courseName="Stage 1 Explorer" isStage downloads={downloads}>
      <p>Syllabus</p>
    </CurriculumGate>
  );
}

describe("CurriculumGate", () => {
  beforeEach(() => vi.unstubAllGlobals());

  it("offers Grade 4 to Grade 12 and a parent/school enquiry, with no online/centre choice", async () => {
    renderGate(false);
    const options = within(screen.getByLabelText(/grade/i)).getAllByRole("option").map((o) => o.textContent);
    expect(options).toEqual([
      "Select grade",
      ...[4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => `Grade ${g}`),
      "Parent / school enquiry",
    ]);
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("shows the Curriculum as the main download and the Proposal second", async () => {
    renderGate(true);
    const links = await screen.findAllByRole("link", { name: /download/i });
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/api/course-pdf/champion-pathway-curriculum",
      "/api/course-pdf/champion-pathway-proposal",
    ]);
    expect(links[0]).toHaveClass("btn-primary");
    expect(links[1]).toHaveClass("btn-ghost");
  });
});
