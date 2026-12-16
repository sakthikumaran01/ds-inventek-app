import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Testimonials from "../Testimonials";
import content from "@/data/content.json";

const SAMPLE = [
  { quote: "Sample quote used only by this test.", name: "Test Parent", city: "Puducherry", program: "Level 1", approved: true },
];

describe("Testimonials", () => {
  it("renders the city/program separator as a single correct middle dot, not the mojibake 'Â·'", () => {
    render(<Testimonials testimonials={SAMPLE} />);

    const expectedMeta = `${SAMPLE[0].city} · ${SAMPLE[0].program}`;
    const matches = screen.getAllByText(expectedMeta);
    expect(matches.length).toBeGreaterThan(0);

    for (const el of matches) {
      expect(el.textContent).not.toContain("Â·");
      expect(el.textContent).toBe(expectedMeta);
    }
  });

  it("renders each testimonial exactly once, as a list item", () => {
    render(<Testimonials testimonials={SAMPLE} />);
    expect(screen.getAllByText(SAMPLE[0].quote)).toHaveLength(1);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("leaves the section out entirely when there are no real testimonials", () => {
    const { container } = render(<Testimonials testimonials={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
  it("never shows a draft the named person hasn't approved", () => {
    const drafts = [
      { quote: "Unapproved draft.", name: "Draft Person", role: "Principal", school: "Test School", approved: false },
      { quote: "No approval flag.", name: "Unknown Person", role: "Teacher", school: "Test School" },
    ];
    const { container } = render(<Testimonials testimonials={drafts} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows role and school under the name for an approved school testimonial", () => {
    render(
      <Testimonials
        testimonials={[
          { quote: "Approved quote.", name: "Approved Person", role: "Principal", school: "Test School", approved: true },
          { quote: "Still a draft.", name: "Draft Person", role: "Teacher", school: "Other School", approved: false },
        ]}
      />
    );
    expect(screen.getAllByText("Principal, Test School").length).toBeGreaterThan(0);
    expect(screen.queryByText("Still a draft.")).toBeNull();
  });
  it("shows a parent's own description line when one is given", () => {
    render(
      <Testimonials
        testimonials={[
          { quote: "Parent quote.", name: "Test Parent", meta: "Parent · Engineer", approved: true },
        ]}
      />
    );
    expect(screen.getAllByText("Parent · Engineer").length).toBeGreaterThan(0);
  });

  it("ships only approved testimonials in content.json (drafts live in data/testimonial-drafts.json)", () => {
    // content.json is bundled into the browser, so a draft placed there is
    // publicly readable in the page source even when it isn't displayed.
    for (const t of content.testimonials) {
      expect(t.approved).toBe(true);
    }
  });
});
