import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "../Footer";
import content from "@/data/content.json";

vi.mock("next/image", () => ({
  default: (props) => <img {...props} alt={props.alt} />,
}));

describe("Footer", () => {
  it("renders without crashing", () => {
    render(<Footer />);
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("lists every service under its current name, linking to its own page", () => {
    render(<Footer />);

    for (const service of content.services.list) {
      const link = screen.getByRole("link", { name: service.title });
      expect(link).toHaveAttribute("href", `/services/${service.id}`);
    }
  });
});
