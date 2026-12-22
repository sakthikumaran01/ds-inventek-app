// Shared toolkit for the interactive 3D robots (high-facet "hard-surface" style).
// Client-only: imported dynamically by components/three/RobotScene.jsx.
import * as THREE from "three";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { THEME_EVENT } from "../theme";

export { THREE, ConvexGeometry };
export const TAU = Math.PI * 2;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const damp = (c, t, k, dt) => c + (t - c) * (1 - Math.exp(-k * dt));
export const angDamp = (c, t, k, dt) => {
  const d = ((t - c + Math.PI) % TAU + TAU) % TAU - Math.PI;
  return c + d * (1 - Math.exp(-k * dt));
};
export function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647), (s - 1) / 2147483646);
}

/** Materials are created per scene so each one can be disposed with it. */
export function makeMaterials() {
  const std = (o) => new THREE.MeshStandardMaterial({ flatShading: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, ...o });
  const M = {
    shell: std({ color: 0xece7dc, roughness: 0.62, metalness: 0 }),
    grey: std({ color: 0x6b7078, roughness: 0.6, metalness: 0.2 }),
    dark: std({ color: 0x2c3036, roughness: 0.7, metalness: 0.25 }),
    red: std({ color: 0xd8504a, roughness: 0.45, metalness: 0.05 }),
    bolt: new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.35, metalness: 0.85 }),
    gear: std({ color: 0x1fb6d4, emissive: 0x0b8fb0, emissiveIntensity: 0.9, roughness: 0.35, metalness: 0.3 }),
    led: new THREE.MeshStandardMaterial({ color: 0x0a2a30, emissive: 0x22d3ee, emissiveIntensity: 6, roughness: 0.3 }),
    ink: new THREE.LineBasicMaterial({ color: 0x1b1f25, transparent: true, opacity: 0.85 }),
    inkSoft: new THREE.LineBasicMaterial({ color: 0x1b1f25, transparent: true, opacity: 0.45 }),
  };
  return M;
}

/** Toolkit bound to one scene's materials. */
export function makeKit(M) {
  /** Shaded solid with its facet edges drawn in ink. */
  function part(geo, mat, { edgeAngle = 6, ink = true } = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true; m.receiveShadow = true;
    if (ink) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edgeAngle), mat === M.shell ? M.ink : M.inkSoft));
    return m;
  }
  const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => (o.position.set(x, y, z), o.rotation.set(rx, ry, rz), o);
  const cyl = (r1, r2, h, seg, mat, o) => part(new THREE.CylinderGeometry(r1, r2, h, seg), mat, o);
  function boltRing(parent, r, n, x, s = 0.018) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.2;
      parent.add(at(cyl(s, s, 0.02, 8, M.bolt, { ink: false }), x, Math.cos(a) * r, Math.sin(a) * r, 0, 0, Math.PI / 2));
    }
  }
  /**
   * High-facet shell: convex hull of staggered, slightly jittered rings of
   * superellipse cross-sections (plus dome caps). The stagger and jitter give
   * dozens of irregular facets, like a hand-made low-poly sculpt. Axis +y.
   */
  function facetedBody({ len, sec, off = () => [0, 0], seed = 1, rings = 8, per = 11, jitter = 0.06, caps = [0.6, 0.6], squareness = 0.62 }) {
    const r = rng(seed * 7919 + 3), pts = [];
    const push = (wx, wz, y, phase, count, sc = 1, o = [0, 0]) => {
      for (let i = 0; i < count; i++) {
        const a = phase + (i / count) * TAU, c = Math.cos(a), s = Math.sin(a), j = 1 + (r() - 0.5) * 2 * jitter;
        pts.push(V(
          o[0] + Math.sign(c) * Math.pow(Math.abs(c), squareness) * wx * sc * j,
          y + (r() - 0.5) * jitter * 0.4 * len / rings,
          o[1] + Math.sign(s) * Math.pow(Math.abs(s), squareness) * wz * sc * j,
        ));
      }
    };
    for (let k = 0; k <= rings; k++) { const u = k / rings, [wx, wz] = sec(u); push(wx, wz, u * len, (k % 2) * Math.PI / per + r() * 0.2, per, 1, off(u)); }
    [[0, -1, caps[0]], [1, 1, caps[1]]].forEach(([u, dir, cf]) => {
      const [wx, wz] = sec(u);
      [0.45, 0.8].forEach((f, n) => push(wx, wz, u * len + dir * Math.min(wx, wz) * cf * f, n * 0.5 + r(), per - 2 - n * 3, Math.sqrt(1 - f * f), off(u)));
    });
    return new ConvexGeometry(pts);
  }
  function facetedDrum({ r: rad, w, seed = 1, per = 12, jitter = 0.07, bulge = 0.12 }) {
    const g = facetedBody({ len: w, sec: (u) => { const b = 1 + bulge * Math.sin(Math.PI * u); return [rad * b, rad * b]; }, seed, rings: 4, per, jitter, caps: [0.25, 0.25], squareness: 0.85 });
    g.translate(0, -w / 2, 0); g.rotateZ(Math.PI / 2); return g;
  }
  function chevrons(w, h, depth, mat) {
    const g = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Shape(), y = -i * h * 0.42;
      s.moveTo(-w / 2, y + h * 0.3); s.lineTo(0, y); s.lineTo(w / 2, y + h * 0.3); s.lineTo(w / 2, y + h * 0.12); s.lineTo(0, y - h * 0.18); s.lineTo(-w / 2, y + h * 0.12); s.closePath();
      g.add(part(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), mat, { edgeAngle: 20 }));
    }
    return g;
  }
  /** Flat text plate (badges), using the site's display font. */
  function badge(text, w, color = "#2a2f37") {
    const c = document.createElement("canvas"); c.width = 512; c.height = 128;
    const g = c.getContext("2d");
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "sans-serif";
    g.font = `700 82px ${family}`; g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, 68);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
  }
  return { part, at, cyl, boltRing, facetedBody, facetedDrum, chevrons, badge };
}

/**
 * Studio stage: lighting, soft shadows and a pool of light on the floor.
 * `lite` (phones / coarse pointers) lowers resolution and shadow quality.
 * `bloom` adds an LED glow pass, but makes the canvas opaque, so it is off
 * by default (the site draws these over photos and gradients).
 */
export function createStage(canvas, { cam, look, fov = 28, lite = false, bloom = false, floorGlow = false, blueprint = false, windowPointer = false, viewShift = 0 }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(lite ? 1.5 : 2, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = !blueprint; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(renderer), 0.04);
  scene.environment = envRT.texture;
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 100);
  camera.position.set(...cam); camera.lookAt(...look);

  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(5, 8, 6); key.castShadow = true;
  key.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048); key.shadow.radius = 7; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4, near: 1, far: 30 }); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8be6ff, 1.2); rim.position.set(-6, 4, -5); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xeef4ff, 0x1a2133, 0.7));

  const pool = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
    const rg = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    rg.addColorStop(0, "rgba(170,195,235,0.45)"); rg.addColorStop(0.6, "rgba(90,120,170,0.12)"); rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; return m;
  })();
  if (floorGlow) scene.add(pool);    // off on the site: the canvas edge would clip it into a visible box
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.4 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.001; shadow.receiveShadow = true; if (!blueprint) scene.add(shadow);

  let composer = null;
  if (bloom && !lite) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.6, 0.3, 2.6));   // only the LEDs are bright enough to glow
    composer.addPass(new OutputPass());
  }

  const pointer = { x: 0, y: 0, inside: false };
  let idleTimer = 0;
  const onMove = (e) => {
    if (e.pointerType === "touch" && windowPointer) return;   // don't chase fingers while scrolling
    const b = canvas.getBoundingClientRect(); pointer.x = ((e.clientX - b.left) / b.width) * 2 - 1; pointer.y = -(((e.clientY - b.top) / b.height) * 2 - 1); pointer.inside = true;
    if (windowPointer) { clearTimeout(idleTimer); idleTimer = setTimeout(() => { pointer.inside = false; }, 5000); }
  };
  const onLeave = () => { pointer.inside = false; };
  const moveTarget = windowPointer ? window : canvas;
  const leaveTarget = windowPointer ? document.documentElement : canvas;
  moveTarget.addEventListener("pointermove", onMove, { passive: true });
  leaveTarget.addEventListener("pointerleave", onLeave);
  // On narrow (portrait) canvases, pull the camera back so the model stays in frame.
  const lookAt = V(...look), offset = V(...cam).sub(lookAt);
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); if (composer) composer.setSize(w, h);
    camera.aspect = w / h;
    const pull = camera.aspect < 1.1 ? Math.min(1.7, 1.1 / camera.aspect) : 1;
    camera.position.copy(lookAt).addScaledVector(offset, pull); camera.lookAt(lookAt);
    if (viewShift && camera.aspect > 1.1) camera.setViewOffset(w, h, -w * viewShift, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const ray = () => (ndc.set(pointer.x, pointer.y), rc.setFromCamera(ndc, camera), rc);
  const render = () => (composer ? composer.render() : renderer.render(scene, camera));

  function dispose() {
    moveTarget.removeEventListener("pointermove", onMove);
    leaveTarget.removeEventListener("pointerleave", onLeave);
    clearTimeout(idleTimer);
    ro.disconnect();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
    });
    envRT.dispose(); pmrem.dispose();
    if (composer) composer.passes.forEach((p) => p.dispose && p.dispose());
    renderer.dispose();
  }
  return { renderer, scene, camera, pointer, ray, render, resize, dispose };
}

/**
 * Animation loop that only runs while the canvas is on screen.
 * With reduced motion, the scene is drawn once in its resting pose.
 */
export function runLoop(st, canvas, update, { reduced = false } = {}) {
  let frame = 0, visible = false, stopped = false;
  const clock = new THREE.Clock();
  const tick = () => {
    if (stopped || !visible) { frame = 0; return; }
    frame = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    update(clock.elapsedTime, dt);
    st.render();
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (reduced) { if (visible) { update(0, 1); st.render(); } return; }
    if (visible && !frame) { clock.getDelta(); frame = requestAnimationFrame(tick); }
  });
  io.observe(canvas);
  return () => { stopped = true; io.disconnect(); if (frame) cancelAnimationFrame(frame); };
}

/**
 * Gives materials their colour from the theme (app/theme.css) and keeps them in
 * step when it changes. `pairs`: [material, name of the CSS variable].
 * Returns a function that stops following.
 */
export function followTheme(pairs, redraw) {
  const paint = () => {
    const css = getComputedStyle(document.documentElement);
    pairs.forEach(([material, name]) => material.color.set(css.getPropertyValue(name).trim()));
  };
  const onChange = () => { paint(); redraw(); };
  paint();
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
}

/**
 * Blueprint drawing mode: surfaces become invisible depth-only "paper" (so
 * hidden lines are removed and the page grid shows through) and every edge is
 * drawn as a line; accent parts (red rings, LEDs, gears) are drawn orange.
 * Returns the two line materials for followTheme.
 */
export function toBlueprint(root, M, { opacity = 0.55 } = {}) {
  const paper = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const line = new THREE.LineBasicMaterial({ transparent: true, opacity });
  const accent = new THREE.LineBasicMaterial({ transparent: true, opacity: Math.min(1, opacity + 0.2) });
  const isAccent = (m) => m === M.red || m === M.led || m === M.gear;
  const meshes = [];
  root.traverse((o) => { if (o.isMesh && o.material && o.material !== paper) meshes.push(o); });
  meshes.forEach((o) => {
    if (!(o.material instanceof THREE.MeshStandardMaterial)) return;   // leave markers / badges alone
    const accentPart = isAccent(o.material);
    let edges = o.children.find((c) => c.isLineSegments);
    if (!edges) { edges = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 20)); o.add(edges); }
    edges.material = accentPart ? accent : line;
    o.material = paper; o.castShadow = false; o.receiveShadow = false;
  });
  root.traverse((o) => { if (o.isMesh && o.material && o.material.map) o.visible = false; });   // hide text badges
  return { line, accent };
}
