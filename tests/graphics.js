// The 3D scenes on /products are only for computers with a graphics chip: see
// `onChip` in lib/scene3d/chip.js. A test computer often has none, and its browser
// then draws WebGL with the processor. The switches for that are here and nowhere
// else: the website itself has no setting that lets a processor draw the scenes.

// The two numbers under which WebGL gives the renderer's name.
const RENDERER = 0x1f01, UNMASKED_RENDERER = 0x9246;

/**
 * For the tests of the scenes themselves: they run also where the processor draws.
 * The page does not hear about the missing graphics chip. With a real one, nothing changes.
 */
export async function allowSoftwareDrawing(page) {
  await page.addInitScript((names) => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, options) {
      return get.call(this, kind, options && { ...options, failIfMajorPerformanceCaveat: false });
    };
    const read = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (what) {
      return names.includes(what) ? "The graphics chip of the tests" : read.call(this, what);
    };
  }, [RENDERER, UNMASKED_RENDERER]);
}

/**
 * A computer without a graphics chip, in every browser, as browsers answer then.
 * "refuses": no WebGL for a page that asks for a quick one, as Chrome and Firefox do.
 * Any other value is the name of a renderer that draws with the processor: the browser
 * gives WebGL all the same and tells that name, behind the extension as Chrome and Safari
 * do. `window.webglGiven` then holds every WebGL the page got.
 */
export async function noGraphicsChip(page, answer) {
  await page.addInitScript(([answer, UNMASKED_RENDERER]) => {
    const get = HTMLCanvasElement.prototype.getContext;
    if (answer === "refuses") {
      HTMLCanvasElement.prototype.getContext = function (kind, options) {
        return /webgl/.test(kind) && options?.failIfMajorPerformanceCaveat ? null : get.call(this, kind, options);
      };
      return;
    }
    window.webglGiven = [];
    HTMLCanvasElement.prototype.getContext = function (kind, options) {
      const context = get.call(this, kind, options && { ...options, failIfMajorPerformanceCaveat: false });
      if (context && /webgl/.test(kind) && !window.webglGiven.includes(context)) window.webglGiven.push(context);
      return context;
    };
    const read = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (what) {
      if (what === this.RENDERER) return "WebKit WebGL";
      return what === UNMASKED_RENDERER ? answer : read.call(this, what);
    };
  }, [answer, UNMASKED_RENDERER]);
}

/** Changes nothing for the page. `window.webglGiven` holds every WebGL the page got. */
export async function watchWebgl(page) {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    window.webglGiven = [];
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
      const context = get.call(this, kind, ...rest);
      if (context && /webgl/.test(kind) && !window.webglGiven.includes(context)) window.webglGiven.push(context);
      return context;
    };
  });
}

/** What the page did with each WebGL it got, for the two functions above. */
export const webglGiven = (page) => page.evaluate(() => window.webglGiven.map((gl) => (gl.isContextLost() ? "given back" : "kept")));

/** Chrome as it really is on a computer without a graphics chip. The first refuses a quick WebGL, the second gives one that the processor draws. */
export const CHROME_WITHOUT_CHIP = [
  { name: "Chrome refuses", args: ["--disable-gpu"], refuses: true },
  { name: "Chrome draws with the processor", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-gpu"], refuses: false },
];
