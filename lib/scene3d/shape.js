/**
 * Solid shapes for the scenes on /products, made from numbers: no model files.
 * A Shape collects points with a colour and a surface; the engine draws it.
 * The drawing is only noted down here. `stage.meshes` does it later in small steps, so
 * that the page can answer in between, also on a slow phone.
 *   new Shape().use("#fff", { rough: 0.3 }).at(0, 1, 0).box(2, 1, 1, 0.1)
 */

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = ([x, y, z]) => { const l = Math.sqrt(x * x + y * y + z * z) || 1; return [x / l, y / l, z / l]; };
export const mix = (a, b, k) => a + (b - a) * k;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** 0 before `a`, 1 after `b`, soft at both ends. */
export const ease = (x, a = 0, b = 1) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** "#rrggbb" to the linear light the renderer works with. */
export const light = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);

/** Place, turn (around y, then x, then z) and size, as a 4 × 4 matrix. */
export function place(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
  const [a, b, c, d, e, f] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx), Math.cos(rz), Math.sin(rz)];
  const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s];
  return [
    (a * e + b * d * f) * sx, c * f * sx, (a * d * f - b * e) * sx, 0,
    (b * d * e - a * f) * sy, c * e * sy, (b * f + a * d * e) * sy, 0,
    b * c * sz, -d * sz, a * c * sz, 0,
    x, y, z, 1,
  ];
}

export function mul(a, b) {
  const o = new Array(16);
  for (let c = 0; c < 16; c += 4) for (let r = 0; r < 4; r++) o[c + r] = a[r] * b[c] + a[r + 4] * b[c + 1] + a[r + 8] * b[c + 2] + a[r + 12] * b[c + 3];
  return o;
}

/** A soft curve through the points, `n` steps between two of them. */
export function curve(points, n = 10) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p, q, r, s] = [points[i - 1] || points[i], points[i], points[i + 1], points[i + 2] || points[i + 1]];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push(q.map((_, a) => 0.5 * (2 * q[a] + (r[a] - p[a]) * t + (2 * p[a] - 5 * q[a] + 4 * r[a] - s[a]) * t * t + (3 * q[a] - p[a] - 3 * r[a] + s[a]) * t * t * t)));
    }
  }
  return [...out, points.at(-1)];
}

/** Walks along a line of points: `at(k)` for k from 0 to 1 gives the place and the direction. */
export function path(points) {
  const far = [0];
  for (let i = 1; i < points.length; i++) far.push(far[i - 1] + Math.hypot(...sub(points[i], points[i - 1])));
  const length = far.at(-1);
  return {
    length,
    at(k) {
      const d = clamp(k) * length;
      let i = 1;
      while (i < far.length - 1 && far[i] < d) i++;
      const t = (d - far[i - 1]) / (far[i] - far[i - 1] || 1);
      return { p: points[i - 1].map((v, a) => mix(v, points[i][a], t)), d: unit(sub(points[i], points[i - 1])) };
    },
  };
}

/** Rounds the corners of a flat outline. */
export function round(points, r, steps = 4) {
  return points.flatMap((p, i) => {
    const a = points.at(i - 1), b = points[(i + 1) % points.length];
    const da = unit([a[0] - p[0], a[1] - p[1], 0]), db = unit([b[0] - p[0], b[1] - p[1], 0]);
    const from = [p[0] + da[0] * r, p[1] + da[1] * r], to = [p[0] + db[0] * r, p[1] + db[1] * r];
    return Array.from({ length: steps + 1 }, (_, k) => { const t = k / steps; return [0, 1].map((j) => (1 - t) ** 2 * from[j] + 2 * t * (1 - t) * p[j] + t * t * to[j]); });
  });
}

// Cuts a flat outline (anticlockwise) into triangles.
function triangles(poly) {
  const left = poly.map((_, i) => i), out = [];
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let guard = 0; left.length > 3 && guard < 2000; guard++) {
    for (let i = 0; i < left.length; i++) {
      const [a, b, c] = [left.at(i - 1), left[i], left[(i + 1) % left.length]];
      if (side(poly[a], poly[b], poly[c]) <= 1e-9) continue;
      if (left.some((p) => p !== a && p !== b && p !== c && side(poly[a], poly[b], poly[p]) >= 0 && side(poly[b], poly[c], poly[p]) >= 0 && side(poly[c], poly[a], poly[p]) >= 0)) continue;
      out.push(a, b, c);
      left.splice(i, 1);
      break;
    }
  }
  return [...out, ...left];
}

export class Shape {
  constructor() {
    this.data = [];
    this.index = [];
    this.count = 0;
    this.todo = [];
    this.base = place();
    this.m = this.base;
    this.use("#ffffff");
  }

  /** `glow`: shines by itself. `group`: 1 to 7, so the scene can dim or colour it while it runs. */
  use(color, { rough = 0.55, metal = 0, glow = 0, group = 0 } = {}) {
    this.surface = [...(typeof color === "string" ? light(color) : color), rough, metal, glow, group];
    return this;
  }

  at(...where) { this.m = mul(this.base, place(...where)); return this; }

  /** Everything drawn in `draw` sits on this place. */
  on(where, draw) {
    const before = this.base;
    this.base = mul(before, place(...where));
    this.m = this.base;
    draw(this);
    this.base = before;
    this.m = before;
    return this;
  }

  /** Notes one step, with the place and the surface of this moment. */
  later(draw) {
    const { m, surface } = this;
    this.todo.push(() => { this.m = m; this.surface = surface; draw(); });
    return this;
  }

  /** Does the noted steps, one at a time. */
  *steps() {
    const { m, surface } = this;
    for (const step of this.todo.splice(0)) { step(); yield; }
    this.m = m;
    this.surface = surface;
  }

  point([x, y, z], [i, j, k]) {
    const m = this.m, s = this.surface;
    const n = unit([m[0] * i + m[4] * j + m[8] * k, m[1] * i + m[5] * j + m[9] * k, m[2] * i + m[6] * j + m[10] * k]);
    this.data.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], n[0], n[1], n[2], s[0], s[1], s[2], s[3], s[4], s[5], s[6]);
    return this.count++;
  }

  grid(w, h, make) {
    const first = this.count;
    for (let v = 0; v <= h; v++) for (let u = 0; u <= w; u++) this.point(...make(u, v));
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) {
      const a = first + v * (w + 1) + u;
      this.index.push(a, a + 1, a + w + 2, a, a + w + 2, a + w + 1);
    }
    return this;
  }

  /** A box with round edges. */
  box(w, h, d, r = 0.05, k = 2) {
    return this.later(() => {
      const size = [w / 2, h / 2, d / 2];
      r = Math.min(r, ...size);
      for (const [n, u, v] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const s of [1, -1]) {
        const on = (i) => { const far = i > k; return [far ? 1 : -1, Math.tan((((far ? i - k - 1 : i - k) / k) * Math.PI) / 4)]; };
        this.grid(2 * k + 1, 2 * k + 1, (iu, iv) => {
          const [su, au] = on(iu), [sv, av] = on(s > 0 ? iv : 2 * k + 1 - iv);
          const dir = [0, 0, 0];
          dir[n] = s; dir[u] = au; dir[v] = av;
          const nn = unit(dir), p = [0, 0, 0];
          p[n] = s * (size[n] - r) + nn[n] * r;
          p[u] = su * (size[u] - r) + nn[u] * r;
          p[v] = sv * (size[v] - r) + nn[v] * r;
          return [p, nn];
        });
      }
    });
  }

  /** Turns an outline of [radius, height] points around the upright axis. Goes from the bottom to the top. */
  lathe(outline, seg = 32) {
    return this.later(() => {
      const lines = outline.slice(1).map((p, i) => { const [r, y] = outline[i]; return unit([p[1] - y, r - p[0], 0]); });
      lines.forEach((n, i) => {
        const soft = (o) => (o && o[0] * n[0] + o[1] * n[1] > 0.7 ? unit([n[0] + o[0], n[1] + o[1], 0]) : n);
        const ends = [soft(lines[i - 1]), soft(lines[i + 1])];
        this.grid(seg, 1, (u, v) => {
          const a = (-u / seg) * Math.PI * 2, [r, y] = outline[i + v], m = ends[v];
          return [[Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * m[0], m[1], Math.sin(a) * m[0]]];
        });
      });
    });
  }

  /** An upright round bar with a soft edge, standing on y = 0. */
  rod(r, h, soft = 0.03, seg = 28) {
    const e = Math.min(soft, r, h / 2), q = e * 0.3;
    return this.lathe([[0, 0], [r - e, 0], [r - q, q], [r, e], [r, h - e], [r - q, h - q], [r - e, h], [0, h]], seg);
  }

  ball(r, seg = 28) {
    return this.lathe(Array.from({ length: 15 }, (_, i) => { const a = (i / 14 - 0.5) * Math.PI; return [Math.max(0, Math.cos(a) * r), Math.sin(a) * r]; }), seg);
  }

  /** A cable along the points. */
  tube(points, r, seg = 12) {
    return this.later(() => {
      let side = null;
      const rings = points.map((p, i) => {
        const d = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]));
        side = unit(cross(cross(d, side || (Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), d));
        return { p, a: side, b: cross(d, side) };
      });
      this.grid(seg, points.length - 1, (u, v) => {
        const t = (u / seg) * Math.PI * 2, { p, a, b } = rings[v];
        const n = add(a.map((x) => x * Math.cos(t)), b, Math.sin(t));
        return [add(p, n, r), n];
      });
    });
  }

  /** A thin line drawn on a table: flat, so that it stays even when it is only a pixel wide. */
  strip(w, d) {
    return this.later(() => {
      this.grid(1, 1, (u, v) => [[(u - 0.5) * w, 0, (0.5 - v) * d], [0, 1, 0]]);
    });
  }

  /** A flat card facing +z that shows a picture (see `picture` in engine.js). */
  card(w, h) {
    return this.later(() => {
      const { surface } = this;
      this.grid(1, 1, (u, v) => { this.surface = [u, v, 0, ...surface.slice(3)]; return [[(u - 0.5) * w, (v - 0.5) * h, 0], [0, 0, 1]]; });
      this.surface = surface;
    });
  }

  /** A flat outline (anticlockwise [x, y] points) with a thickness and soft edges; faces +z. */
  plate(outline, depth, r = 0.05) {
    return this.later(() => {
      const n = outline.length, z = depth / 2;
      const edge = outline.map((p, i) => { const q = outline[(i + 1) % n]; return unit([q[1] - p[1], p[0] - q[0], 0]); });
      const bend = outline.map((_, i) => {
        const a = edge.at(i - 1), b = edge[i], m = unit([a[0] + b[0], a[1] + b[1], 0]);
        return [m, r / Math.max(0.4, m[0] * a[0] + m[1] * a[1])];
      });
      const inner = outline.map((p, i) => [p[0] - bend[i][0][0] * bend[i][1], p[1] - bend[i][0][1] * bend[i][1]]);
      const cut = triangles(outline);
      for (const s of [1, -1]) {
        const first = this.count;
        inner.forEach((p) => this.point([p[0], p[1], z * s], [0, 0, s]));
        for (let i = 0; i < cut.length; i += 3) this.index.push(...(s > 0 ? [cut[i], cut[i + 1], cut[i + 2]] : [cut[i], cut[i + 2], cut[i + 1]]).map((c) => c + first));
      }
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, e = edge[i];
        const na = e[0] * edge.at(i - 1)[0] + e[1] * edge.at(i - 1)[1] > 0.75 ? bend[i][0] : e;
        const nb = e[0] * edge[j][0] + e[1] * edge[j][1] > 0.75 ? bend[j][0] : e;
        const row = (v) => [[inner[i], inner[j], -z, [0, 0, -1]], [outline[i], outline[j], -z + r, 0], [outline[i], outline[j], z - r, 0], [inner[i], inner[j], z, [0, 0, 1]]][v];
        this.grid(1, 3, (u, v) => {
          const [a, b, h, flat] = row(v), p = u ? b : a, m = u ? nb : na;
          return [[p[0], p[1], h], flat ? unit([m[0] * 0.5, m[1] * 0.5, flat[2]]) : m];
        });
      }
    });
  }
}
