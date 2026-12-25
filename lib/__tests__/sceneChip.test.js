import { describe, expect, it, vi } from "vitest";
import { chipMissing, onChip } from "@/lib/scene3d/chip";

/** The rule for the 3D scenes on /products: no graphics chip, no 3D. */
describe("onChip", () => {
  const RENDERER = 0x1f01, UNMASKED = 0x9246;
  /** A canvas whose browser tells these names: `plain` at once, `hidden` behind the extension. */
  function canvas({ plain = "WebKit WebGL", hidden, refuses = false }) {
    const lose = vi.fn(), asked = [];
    const gl = {
      RENDERER,
      getParameter: (what) => ({ [RENDERER]: plain, [UNMASKED]: hidden })[what],
      getExtension(name) {
        asked.push(name);
        if (name === "WEBGL_lose_context") return { loseContext: lose };
        return name === "WEBGL_debug_renderer_info" && hidden ? { UNMASKED_RENDERER_WEBGL: UNMASKED } : null;
      },
    };
    const getContext = vi.fn(() => (refuses ? null : gl));
    return { getContext, gl, lose, asked };
  }

  it("knows nothing about the device before a scene has asked", () => {
    expect(chipMissing()).toBe(false);
    const c = canvas({ hidden: "Apple GPU" });
    expect(onChip(c)).toBe(c.gl);
    expect(chipMissing()).toBe(false);
  });

  it("asks the browser to refuse when it could only draw with the processor", () => {
    const c = canvas({ refuses: true });
    expect(onChip(c)).toBeNull();
    expect(c.getContext).toHaveBeenCalledTimes(1);
    expect(c.getContext).toHaveBeenCalledWith("webgl2", expect.objectContaining({ failIfMajorPerformanceCaveat: true }));
    expect(chipMissing()).toBe(true); // the next scenes need not ask
  });

  it.each([
    ["Chrome", { hidden: "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)" }],
    ["Chrome, older", { hidden: "Google SwiftShader" }],
    ["Windows", { hidden: "ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)" }],
    ["Linux", { hidden: "ANGLE (Mesa, llvmpipe (LLVM 15.0.7 256 bits), OpenGL 4.5)" }],
    ["Firefox on Linux", { plain: "llvmpipe, or similar" }],
    ["Safari", { hidden: "Apple Software Renderer" }],
  ])("gives no 3D when the processor draws: %s", (_, names) => {
    const c = canvas(names);
    expect(onChip(c)).toBeNull();
    expect(c.lose).toHaveBeenCalledTimes(1); // the context is given back at once
  });

  it.each([
    ["a Mac in Chrome", { hidden: "ANGLE (Intel, ANGLE Metal Renderer: Intel(R) Iris(TM) Plus Graphics 645, Unspecified Version)" }],
    ["a Mac in Safari", { hidden: "Apple GPU" }],
    ["Windows in Chrome", { hidden: "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)" }],
    ["an Android phone", { hidden: "ANGLE (Qualcomm, Adreno (TM) 640, OpenGL ES 3.2)" }],
    ["another Android phone", { hidden: "Mali-G78" }],
    ["Firefox", { plain: "Intel(R) HD Graphics 400, or similar" }],
    ["a browser that tells no name", {}],
  ])("keeps the 3D of a graphics chip: %s", (_, names) => {
    const c = canvas(names);
    expect(onChip(c)).toBe(c.gl);
    expect(c.lose).not.toHaveBeenCalled();
  });

  it("does not ask Firefox for the extension, which only brings a warning there", () => {
    const c = canvas({ plain: "Intel(R) HD Graphics 400, or similar", hidden: "Intel(R) HD Graphics 400, or similar" });
    onChip(c);
    expect(c.asked).toEqual([]);
  });
});
