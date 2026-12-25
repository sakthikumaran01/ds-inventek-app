/**
 * A small 3D renderer for the scenes on /products, written for this site: one lamp
 * with soft shadows, a studio to reflect, up to six small lights, glass, a mirror
 * floor and glowing points. WebGL 2 only; `createStage` gives null without it, and
 * the page then keeps its still picture. The start is cut into short steps with a rest
 * in between, so that the page can always answer, also on a slow phone.
 */
import { cross, mul, sub, unit } from "./shape";

const MAX_LIGHTS = 6, MAX_SPOTS = 8, SHADOW = 1536;

const SOLID_VERTEX = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec4 aM;
uniform mat4 uVP, uM, uSun; uniform float uMirror;
out vec3 vP, vN, vC, vS; out vec4 vM;
void main() {
  vec4 w = uM * vec4(aP, 1.);
  vP = w.xyz; vN = mat3(uM) * aN; vC = aC; vM = aM;
  vS = (uSun * w).xyz * .5 + .5;
  if (uMirror > .5) w.y = -w.y;
  gl_Position = uVP * w;
}`;

const SOLID_PIXEL = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vP, vN, vC, vS; in vec4 vM; out vec4 o;
uniform vec3 uEye, uLamp, uLampColor, uSky, uFloor, uTint; uniform vec4 uGroup[8];
uniform vec4 uLightPlace[${MAX_LIGHTS}]; uniform vec3 uLightColor[${MAX_LIGHTS}]; uniform vec4 uSpot[${MAX_SPOTS}];
uniform sampler2DShadow uShadow; uniform sampler2D uPicture;
uniform float uHasPicture, uAlpha, uGlass, uExposure, uSoft, uMirror, uStudio, uSee, uFade;
const float PI = 3.14159;
vec3 studio(vec3 r, float rough) {
  vec3 c = mix(uFloor, uSky, smoothstep(-.7, .8, r.y));
  float w = mix(.015, .75, rough);
  float a = smoothstep(.9 - w, .93 + w * .5, dot(r, normalize(vec3(-.5, .75, .45))));
  float b = smoothstep(.88 - w, .9 + w * .5, dot(r, normalize(vec3(.85, .3, .25))));
  return c + uLampColor * uStudio * (a * .9 + b * .35) * (1. - .8 * rough);
}
vec3 shine(vec3 n, vec3 v, vec3 l, vec3 color, vec3 base, vec3 f0, float rough) {
  float nl = dot(n, l); if (nl <= 0.) return vec3(0.);
  vec3 h = normalize(l + v); float nv = max(dot(n, v), .02), nh = max(dot(n, h), 0.), a = rough * rough, a2 = a * a;
  float d = nh * nh * (a2 - 1.) + 1.; d = a2 / (PI * d * d);
  float k = (rough + 1.) * (rough + 1.) / 8., g = 1. / ((nl * (1. - k) + k) * (nv * (1. - k) + k));
  vec3 f = f0 + (1. - f0) * pow(1. - max(dot(h, v), 0.), 5.);
  return ((1. - f) * base / PI + f * d * g * .25) * color * nl;
}
void main() {
  vec3 n = normalize(vN), v = normalize(uEye - vP);
  if (uMirror > .5) v = normalize(vec3(uEye.x, -uEye.y, uEye.z) - vP);
  if (dot(n, v) < 0. && uGlass > .5) n = -n;
  vec4 group = uGroup[int(vM.w + .5)];
  vec3 base = vC; float alpha = uAlpha;
  if (uHasPicture > .5) { vec4 t = texture(uPicture, vC.xy); base = pow(t.rgb, vec3(2.2)); alpha *= t.a; if (alpha < .01) discard; }
  base *= group.rgb * uTint;
  float rough = clamp(vM.x, .04, 1.), metal = vM.y;
  float lit = 1.;
  if (uSoft > 0. && uMirror < .5 && all(greaterThan(vS, vec3(0.))) && all(lessThan(vS, vec3(1.)))) {
    float turn = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283, sum = 0.;
    for (int i = 0; i < 12; i++) {
      float r = sqrt((float(i) + .5) / 12.), a = float(i) * 2.4 + turn;
      sum += texture(uShadow, vec3(vS.xy + vec2(cos(a), sin(a)) * r * uSoft / ${SHADOW}., vS.z - .0012));
    }
    lit = sum / 12.;
  }
  float ao = 1.;
  for (int i = 0; i < ${MAX_SPOTS}; i++) {
    vec4 s = uSpot[i]; if (s.w <= 0.) continue;
    vec2 d = (vP.xz - s.xy) / s.z; ao *= 1. - s.w * exp(-dot(d, d) * 1.6) * smoothstep(.5, .9, n.y);
  }
  vec3 f0 = mix(vec3(.04), base, metal), flat_ = base * (1. - metal);
  vec3 c = flat_ * mix(uFloor, uSky, n.y * .5 + .5) * ao;
  c += shine(n, v, uLamp, uLampColor * lit * PI, flat_, f0, rough) * mix(1., ao, .4);
  vec3 bright = vec3(0.);
  for (int i = 0; i < ${MAX_LIGHTS}; i++) {
    if (uLightPlace[i].w <= 0. || uMirror > .5) continue; // the reflection is dim: the lamp is enough
    vec3 l = uLightPlace[i].xyz - vP; float d2 = dot(l, l), reach = uLightPlace[i].w;
    float fall = pow(clamp(1. - d2 * d2 / (reach * reach * reach * reach), 0., 1.), 2.) / (d2 + .06);
    bright += shine(n, v, l / sqrt(d2), uLightColor[i] * fall, flat_, f0, max(rough, .3));
  }
  float nv = max(dot(n, v), 0.);
  vec3 f = f0 + (max(vec3(1. - rough), f0) - f0) * pow(1. - nv, 5.);
  vec3 mirror = studio(reflect(-v, n), rough) * f * mix(1., ao, .7);
  c += bright + base * vM.z * group.a;
  if (uGlass > .5) {
    float edge = pow(1. - nv, 2.2);
    alpha *= mix(uSee, .92, edge); c = c * alpha + mirror * 1.5;
  } else { c += mirror; }
  c *= uExposure;
  c = clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.);
  c = pow(c, vec3(1. / 2.2)) + (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) - .5) / 255.;
  if (uFade > 0.) alpha *= 1. - smoothstep(uFade * .55, uFade, length(vP.xz));
  o = uGlass > .5 ? vec4(c, alpha) : vec4(c * alpha, alpha);
}`;

const DEPTH_VERTEX = `#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uSun, uM; void main() { gl_Position = uSun * uM * vec4(aP, 1.); }`;
const DEPTH_PIXEL = `#version 300 es
precision mediump float; void main() {}`;

// Points of light, smoke, sparks: flat squares that always face the visitor.
const GLOW_VERTEX = `#version 300 es
layout(location=0) in vec2 aQ; layout(location=1) in vec4 aPlace; layout(location=2) in vec4 aColor; layout(location=3) in vec4 aAxis;
uniform mat4 uVP; uniform vec3 uRight, uUp, uEye; out vec2 vQ; out vec4 vColor; flat out float vKind;
void main() {
  float len = length(aAxis.xyz); vec3 p = aPlace.xyz, toEye = normalize(uEye - p);
  vec3 up = uUp * aPlace.w, side = uRight * aPlace.w;
  if (len > 0.) { vec3 a = aAxis.xyz / len; up = a * (len * .5 + aPlace.w * .5); side = normalize(cross(a, toEye)) * aPlace.w; }
  if (aAxis.w > 4.5) { side = vec3(aPlace.w, 0., 0.); up = vec3(0., 0., aPlace.w); }
  vQ = aQ; vColor = aColor; vKind = aAxis.w;
  gl_Position = uVP * vec4(p + side * aQ.x + up * aQ.y, 1.);
}`;
const GLOW_PIXEL = `#version 300 es
precision mediump float; in vec2 vQ; in vec4 vColor; flat in float vKind; out vec4 o;
void main() {
  float d = length(vQ), k = 0.;
  if (vKind < .5) { k = max(0., 1. - d); k = k * k * (.35 + .65 * k); }
  else if (vKind < 1.5) k = smoothstep(1., .72, d);
  else if (vKind < 2.5) { k = max(0., 1. - d * d); k *= k; }
  else if (vKind < 3.5 || vKind > 4.5) k = smoothstep(.16, 0., abs(d - .82));
  else { float t = vQ.y * .5 + .5; k = smoothstep(1., 0., abs(vQ.x) / mix(1., .12, t)) * t * t; }
  if (k <= 0.) discard;
  o = vec4(vColor.rgb * k, vColor.a * k);
}`;
/** Kinds of glow. GLOW, DOT, RING and BEAM add light; SMOKE covers what is behind it. WAVE is a ring that lies on the floor. */
export const GLOW = 0, DOT = 1, SMOKE = 2, RING = 3, BEAM = 4, WAVE = 5;

function program(gl, vertex, pixel) {
  const p = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, pixel]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  const places = {};
  return { p, at: (name) => (name in places ? places[name] : (places[name] = gl.getUniformLocation(p, name))) };
}

const look = (eye, target) => {
  const z = unit(sub(eye, target)), x = unit(cross([0, 1, 0], z)), y = cross(z, x);
  const dot = (a) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, dot(x), dot(y), dot(z), 1];
};

export async function createStage(canvas, { maxSharp = 2, minSharp = 1 } = {}) {
  await breathe();
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  await breathe();
  const solid = program(gl, SOLID_VERTEX, SOLID_PIXEL), depth = program(gl, DEPTH_VERTEX, DEPTH_PIXEL), glow = program(gl, GLOW_VERTEX, GLOW_PIXEL);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  let sharp = Math.min(window.devicePixelRatio || 1, maxSharp), view = null, gone = false;

  const shadowMap = gl.createTexture(), shadowFrame = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, shadowMap);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
  for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  // One square, drawn once for every glowing point.
  const glowArray = gl.createVertexArray(), glowData = gl.createBuffer(), square = gl.createBuffer();
  gl.bindVertexArray(glowArray);
  gl.bindBuffer(gl.ARRAY_BUFFER, square);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, glowData);
  for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
  gl.bindVertexArray(null);

  const stage = {
    canvas,
    get lost() { return gone || gl.isContextLost(); },
    /**
     * Resolves when the drawing programs are ready, without holding up the page. `flush`
     * sends the work off now: without it the browser may keep it for a long time. After
     * three seconds it stops asking and simply waits for the answer.
     */
    ready: () => new Promise((resolve, reject) => {
      const from = performance.now();
      gl.flush();
      const check = () => {
        if (stage.lost) return reject(new Error("no graphics"));
        if (parallel && performance.now() - from < 3000 && ![solid, depth, glow].every(({ p }) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR))) return setTimeout(check, 30);
        return [solid, depth, glow].every(({ p }) => gl.getProgramParameter(p, gl.LINK_STATUS)) ? resolve() : reject(new Error("no program"));
      };
      setTimeout(check, 0);
    }),

    /** Makes the shapes ready to draw, in small steps: { name: shape } → { name: mesh }. */
    async meshes(shapes) {
      const out = {}, soon = pace();
      for (const name in shapes) {
        for (const _ of shapes[name].steps()) await soon();
        out[name] = stage.mesh(shapes[name]);
        await soon();
      }
      return out;
    },

    mesh(shape) {
      const array = gl.createVertexArray(), data = gl.createBuffer(), index = gl.createBuffer();
      gl.bindVertexArray(array);
      gl.bindBuffer(gl.ARRAY_BUFFER, data);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shape.data), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(shape.index), gl.STATIC_DRAW);
      [3, 3, 3, 4].reduce((from, size, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 52, from); return from + size * 4; }, 0);
      gl.bindVertexArray(null);
      return { array, count: shape.index.length };
    },

    /** A canvas with words or lines, used as the surface of a flat part. Call `update()` after drawing on it. */
    picture(width, height, draw) {
      const c = document.createElement("canvas");
      c.width = width;
      c.height = height;
      const pen = c.getContext("2d"), tex = gl.createTexture();
      const update = (...args) => {
        pen.clearRect(0, 0, width, height);
        draw(pen, ...args);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        const wide = gl.getExtension("EXT_texture_filter_anisotropic");
        if (wide) gl.texParameterf(gl.TEXTURE_2D, wide.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      };
      return { tex, update };
    },

    /** Makes everything a little less sharp when the device cannot hold the pace. The new size itself costs about 0.1 seconds. */
    easier() { if (sharp <= minSharp) return false; sharp = Math.max(minSharp, sharp - (sharp > 1 ? 0.35 : 0.12)); return true; },

    /**
     * Draws a few pictures and looks at the clock. False when this device needs more than
     * a tenth of a second for each, also with less sharpness: no graphics chip, for example.
     * The page then shows its still picture and stays quick. A device that is only a little
     * too slow for 60 pictures a second starts less sharp, so nothing has to change later.
     */
    async fast(draw) {
      const pixel = new Uint8Array(4), one = () => { const from = performance.now(); draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return performance.now() - from; };
      // The first one also loads everything. It takes the longest, so the page does not stand still for it.
      await breathe();
      draw();
      await drawn(gl);
      let took = one();
      if (took > 100) { await breathe(); took = Math.min(took, one()); }
      if (took * (minSharp / sharp) ** 2 > 100) return false;
      while (took > 18 && stage.easier()) { await breathe(); one(); await breathe(); took = one(); }
      return took <= 100;
    },

    /** Where a point of the scene is on the canvas, from 0 to 1. */
    project([x, y, z]) {
      const w = view[3] * x + view[7] * y + view[11] * z + view[15];
      return [((view[0] * x + view[4] * y + view[8] * z + view[12]) / w + 1) / 2, (1 - (view[1] * x + view[5] * y + view[9] * z + view[13]) / w) / 2];
    },

    /**
     * eye, target; fit: [width, height] that must be visible at the target;
     * lamp: { from, color, reach, soft }; sky, floor: colours of the room;
     * parts: [{ mesh, m, groups, picture, glass, alpha, noShadow, noMirror }];
     * lights: [{ p, color, reach }]; spots: [[x, z, size, strength]] soft contact shadows;
     * glows: flat list of 12 numbers each: x y z size, r g b cover, axis x y z, kind;
     * mirror: strength of the reflection in the floor part (`floorPart`).
     */
    draw({ eye, target, fit, lamp, sky, floor, parts, lights = [], spots = [], glows = [], groups = [], exposure = 1, studio = 1, floorPart = null, mirror = 0 }) {
      if (stage.lost) return;
      const w = Math.max(1, Math.round(canvas.clientWidth * sharp)), h = Math.max(1, Math.round(canvas.clientHeight * sharp));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const far = Math.hypot(...sub(eye, target)), half = Math.max(fit[1] / 2, (fit[0] / 2) * (h / w)) / far;
      const near = far * 0.1, back = far * 6;
      const lens = [1 / (half * (w / h)), 0, 0, 0, 0, 1 / half, 0, 0, 0, 0, (back + near) / (near - back), -1, 0, 0, (2 * back * near) / (near - back), 0];
      const eyes = look(eye, target);
      view = mul(lens, eyes);

      const from = unit(lamp.from), reach = lamp.reach, center = lamp.center || target;
      const lampEye = center.map((v, i) => v + from[i] * reach * 2);
      const sun = mul([1 / reach, 0, 0, 0, 0, 1 / reach, 0, 0, 0, 0, -1 / (reach * 2), 0, 0, 0, -1, 1], look(lampEye, center));

      // 1. What the lamp sees
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame);
      gl.viewport(0, 0, SHADOW, SHADOW);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(depth.p);
      gl.uniformMatrix4fv(depth.at("uSun"), false, sun);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(2, 3);
      for (const part of parts) {
        if (part.noShadow || part.glass || part.picture) continue;
        gl.uniformMatrix4fv(depth.at("uM"), false, part.m);
        gl.bindVertexArray(part.mesh.array);
        gl.drawElements(gl.TRIANGLES, part.mesh.count, gl.UNSIGNED_INT, 0);
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);

      // 2. The scene
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(solid.p);
      const u = solid.at;
      gl.uniformMatrix4fv(u("uVP"), false, view);
      gl.uniformMatrix4fv(u("uSun"), false, sun);
      gl.uniform3fv(u("uEye"), eye);
      gl.uniform3fv(u("uLamp"), from);
      gl.uniform3fv(u("uLampColor"), lamp.color);
      gl.uniform3fv(u("uSky"), sky);
      gl.uniform3fv(u("uFloor"), floor);
      gl.uniform1f(u("uExposure"), exposure);
      gl.uniform1f(u("uStudio"), studio);
      gl.uniform1f(u("uSoft"), lamp.soft ?? 5);
      const place = new Float32Array(MAX_LIGHTS * 4), color = new Float32Array(MAX_LIGHTS * 3), dark = new Float32Array(MAX_SPOTS * 4);
      lights.slice(0, MAX_LIGHTS).forEach((l, i) => { place.set([...l.p, l.reach], i * 4); color.set(l.color, i * 3); });
      spots.slice(0, MAX_SPOTS).forEach((s, i) => dark.set(s, i * 4));
      gl.uniform4fv(u("uLightPlace"), place);
      gl.uniform3fv(u("uLightColor"), color);
      gl.uniform4fv(u("uSpot"), dark);
      gl.uniform1i(u("uShadow"), 0);
      gl.uniform1i(u("uPicture"), 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, shadowMap);
      gl.activeTexture(gl.TEXTURE1);

      const all = new Float32Array(32);
      const show = (part) => {
        for (let i = 0; i < 8; i++) all.set((part.groups && part.groups[i]) || groups[i] || [1, 1, 1, 1], i * 4);
        gl.uniform4fv(u("uGroup"), all);
        gl.uniform3fv(u("uTint"), part.tint || [1, 1, 1]);
        gl.uniform1f(u("uAlpha"), part.alpha ?? 1);
        gl.uniform1f(u("uGlass"), part.glass ? 1 : 0);
        gl.uniform1f(u("uSee"), part.see ?? 0.25);
        gl.uniform1f(u("uFade"), part.fade || 0);
        gl.uniform1f(u("uHasPicture"), part.picture ? 1 : 0);
        if (part.picture) gl.bindTexture(gl.TEXTURE_2D, part.picture.tex);
        gl.uniformMatrix4fv(u("uM"), false, part.m);
        gl.bindVertexArray(part.mesh.array);
        gl.drawElements(gl.TRIANGLES, part.mesh.count, gl.UNSIGNED_INT, 0);
      };
      const solidParts = parts.filter((p) => !p.glass && !p.picture && !(p.alpha < 1) && !p.fade), soft = parts.filter((p) => !solidParts.includes(p));
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (floorPart && mirror > 0) {
        gl.uniform1f(u("uMirror"), 1);
        gl.frontFace(gl.CW);
        for (const part of solidParts) if (!part.noMirror) show(part);
        gl.enable(gl.BLEND);
        for (const part of soft) if (part.mirrored) show(part);
        gl.frontFace(gl.CCW);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.BLEND);
      }
      gl.uniform1f(u("uMirror"), 0);
      // The floor comes after what stands on it, so that hidden floor costs nothing.
      for (const part of solidParts) show(part);
      gl.enable(gl.BLEND);
      if (floorPart) show(mirror > 0 ? { ...floorPart, alpha: 1 - mirror } : floorPart);
      gl.depthMask(false);
      for (const part of soft) if (!part.glass) show(part);
      for (const part of soft) if (part.glass) { gl.cullFace(gl.FRONT); show(part); gl.cullFace(gl.BACK); show(part); }

      // 3. Light in the air
      if (glows.length) {
        gl.useProgram(glow.p);
        gl.disable(gl.CULL_FACE);
        gl.uniformMatrix4fv(glow.at("uVP"), false, view);
        gl.uniform3fv(glow.at("uEye"), eye);
        gl.uniform3f(glow.at("uRight"), eyes[0], eyes[4], eyes[8]);
        gl.uniform3f(glow.at("uUp"), eyes[1], eyes[5], eyes[9]);
        gl.bindVertexArray(glowArray);
        gl.bindBuffer(gl.ARRAY_BUFFER, glowData);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(glows), gl.DYNAMIC_DRAW);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, glows.length / 12);
      }
      gl.depthMask(true);
      gl.bindVertexArray(null);
    },

    dispose() { gone = true; gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
  return stage;
}

/** Waits until the graphics chip has finished the picture, a second at most; the page can answer meanwhile. */
async function drawn(gl) {
  const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), from = performance.now();
  gl.flush();
  do await breathe(); while (done && gl.getSyncParameter(done, gl.SYNC_STATUS) === gl.UNSIGNALED && performance.now() - from < 1000);
  gl.deleteSync(done);
}

/** A short rest between two heavy steps, so that the page can answer in between. */
export const breathe = () => new Promise((resolve) => { setTimeout(resolve, 0); });

/** For work in many small steps: `await soon()` after each one rests only when 5 milliseconds are over. */
export function pace(most = 5) {
  let from = performance.now();
  return async () => { if (performance.now() - from > most) { await breathe(); from = performance.now(); } };
}

/**
 * Calls `frame(step, passed)` for every picture while `el` can be seen and the tab is
 * open. `step`: seconds for everything that moves, never more than 0.05, so that nothing
 * jumps. `passed`: the seconds that really passed since the last picture, 0.5 at most.
 * `frame` gives back false when nothing moves any more; `wake()` starts it again.
 * `busy()`: somebody is playing. Less sharpness then waits for the next pause, because
 * the change is a short stutter; only a really slow device gets it at once.
 */
export function play(el, stage, frame, busy = () => false) {
  let raf = 0, last = 0, owed = false, seen = false, asleep = false, slow = 0, count = 0;
  const tick = (now) => {
    raf = 0;
    const gap = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    // One picture in five too late: draw a little less sharp.
    if (gap < 0.5) { count++; if (gap > 1 / 42) slow++; if (count === 45) { owed ||= slow > 9; if (owed && (slow > 30 || !busy())) { stage.easier(); owed = false; } count = 0; slow = 0; } }
    asleep = frame(Math.min(gap, 0.05), Math.min(gap, 0.5)) === false;
    if (!asleep) next(); else last = 0;
  };
  const next = () => { if (!raf && seen && !document.hidden && !stage.lost) raf = requestAnimationFrame(tick); };
  const rest = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  // A busy browser reports several changes at once: only the last one counts.
  const watch = new IntersectionObserver((changes) => { seen = changes.at(-1).isIntersecting; if (seen) next(); else rest(); }, { rootMargin: "80px" });
  const onTab = () => (document.hidden ? rest() : next());
  // A new size needs a new picture, also when nothing moves.
  const size = new ResizeObserver(next);
  watch.observe(el);
  size.observe(el);
  document.addEventListener("visibilitychange", onTab);
  return {
    wake: next,
    stop() { rest(); watch.disconnect(); size.disconnect(); document.removeEventListener("visibilitychange", onTab); },
  };
}
