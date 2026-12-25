/**
 * The rule for the 3D scenes on /products: no graphics chip, no 3D. A processor that
 * has to draw the scenes itself keeps the whole page waiting for many seconds, so such
 * a device gets the finished pictures at once. Small and on its own, because the page
 * asks it before it fetches a scene.
 */

// What a renderer is called when the processor does the drawing.
const NO_CHIP = /swiftshader|llvmpipe|software|basic render/i;
let missing = false;

/** True once a scene has found no graphics chip. The scenes after it need not ask again, nor fetch their code. */
export const chipMissing = () => missing;

/** The renderer's name, where the browser tells it. Chrome and Safari keep it behind an extension; Firefox gives it at once. */
function rendererName(gl) {
  const name = gl.getParameter(gl.RENDERER) || "";
  if (name !== "WebKit WebGL") return name;
  const more = gl.getExtension("WEBGL_debug_renderer_info");
  return (more && gl.getParameter(more.UNMASKED_RENDERER_WEBGL)) || name;
}

/**
 * WebGL 2 on a graphics chip, or null. `failIfMajorPerformanceCaveat` makes the browser
 * refuse when it could only draw with the processor. Where a browser gives a context
 * all the same, the renderer's name tells, and the context goes back at once.
 */
export function onChip(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  if (gl && !NO_CHIP.test(rendererName(gl))) return gl;
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  missing = true;
  return null;
}
