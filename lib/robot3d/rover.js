// Mecanum-wheel rover in the high-facet style (Courses page header).
// Slides toward the cursor without turning (holonomic drive); click to spin on the spot.
import { THREE, ConvexGeometry, TAU, V, damp, angDamp, makeMaterials, makeKit, createStage, runLoop, toBlueprint, followTheme } from "./core";

export function mountRover(canvas, { reduced = false, lite = false, blueprint = false, windowPointer = false, viewShift = 0, lineOpacity } = {}) {
  const M = makeMaterials();
  const { part, at, cyl, boltRing, facetedBody, chevrons, badge } = makeKit(M);
  // In the page background the canvas is full-screen, so the camera sits much further back.
  const cam = windowPointer ? [6.6, 4.6, 7.2] : [3.5, 2.5, 3.8];
  const st = createStage(canvas, { cam, look: [0, 0.3, 0], lite, blueprint, windowPointer, viewShift });
  const SC = 0.6;
  const bot = new THREE.Group(); bot.scale.setScalar(SC); st.scene.add(bot);
  const led = M.led;

  function facetedRoller(R, len) {
    const prof = [];
    for (let k = 0; k <= 6; k++) { const s = k / 6; prof.push(new THREE.Vector2(R * (0.5 + 0.5 * Math.sin(Math.PI * s)), (s - 0.5) * len)); }
    return new THREE.LatheGeometry(prof, 7);
  }
  // Mecanum wheel: bolt-ringed hub plates, red hub caps, ten barrel rollers at 45° to the axle.
  function mecanumWheel(R, W, hand) {
    const g = new THREE.Group(), rr = R * 0.21, rl = W * 1.3;
    for (const sx of [-1, 1]) {
      g.add(at(cyl(R * 0.62, R * 0.58, 0.05, 12, M.grey), sx * W * 0.5, 0, 0, 0, 0, Math.PI / 2));
      boltRing(g, R * 0.42, 6, sx * (W * 0.5 + 0.03), 0.014);
      g.add(at(cyl(R * 0.15, R * 0.18, 0.05, 10, M.red), sx * (W * 0.5 + 0.045), 0, 0, 0, 0, Math.PI / 2));
    }
    g.add(at(cyl(R * 0.24, R * 0.24, W * 1.02, 10, M.dark), 0, 0, 0, 0, 0, Math.PI / 2));
    const geo = facetedRoller(rr, rl);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const radial = V(0, Math.cos(a), Math.sin(a)), tangent = V(0, -Math.sin(a), Math.cos(a));
      const axis = tangent.multiplyScalar(Math.SQRT1_2).add(V(hand * Math.SQRT1_2, 0, 0)).normalize();
      const r = part(geo, M.dark, { edgeAngle: 10 });
      r.position.copy(radial.multiplyScalar(R - rr)); r.quaternion.setFromUnitVectors(V(0, 1, 0), axis); g.add(r);
    }
    return g;
  }
  // Shell running tail (−z) to nose (+z): sec(u) = [half-width, half-height], h(u) = centre height.
  function carShell({ len, sec, h, seed, rings = 9, per = 14, jitter = 0.05, caps = [0.35, 0.5], squareness = 0.45 }) {
    const geo = facetedBody({ len, sec, off: (u) => [0, -h(u)], seed, rings, per, jitter, caps, squareness });
    geo.rotateX(Math.PI / 2); geo.translate(0, 0, -len / 2); return geo;
  }

  // Body, canopy, under-tray, splitter
  bot.add(part(carShell({ len: 2.6, seed: 61,
    sec: (u) => [0.6 + 0.1 * Math.sin(Math.PI * u) - 0.08 * u, 0.2 + 0.08 * Math.sin(Math.PI * u * 0.9) - 0.06 * u],
    h: (u) => 0.6 + 0.06 * Math.sin(Math.PI * u) - 0.12 * u }), M.shell));
  bot.add(at(part(carShell({ len: 1.25, seed: 67, rings: 6, per: 12, caps: [0.6, 0.8], squareness: 0.55,
    sec: (u) => [0.44 - 0.06 * u, 0.12 + 0.03 * Math.sin(Math.PI * u)], h: () => 0.86 }), M.shell), 0, 0, -0.2));
  bot.add(part(carShell({ len: 2.4, seed: 71, rings: 5, per: 12, caps: [0.2, 0.3], squareness: 0.3, sec: () => [0.6, 0.07], h: () => 0.3 }), M.grey));
  bot.add(part(new ConvexGeometry([V(-0.5, 0.2, 1.15), V(0.5, 0.2, 1.15), V(-0.55, 0.2, 1.45), V(0.55, 0.2, 1.45), V(-0.45, 0.32, 1.2), V(0.45, 0.32, 1.2), V(-0.5, 0.28, 1.42), V(0.5, 0.28, 1.42), V(0, 0.24, 1.5)]), M.dark));
  // Sensor bar with cyan LED chevron and ToF eyes
  bot.add(part(new ConvexGeometry([V(-0.48, 0.42, 1.18), V(0.48, 0.42, 1.18), V(-0.46, 0.62, 1.16), V(0.46, 0.62, 1.16), V(-0.44, 0.44, 1.4), V(0.44, 0.44, 1.4), V(-0.4, 0.58, 1.38), V(0.4, 0.58, 1.38), V(0, 0.5, 1.43)]), M.grey));
  const chevCurve = new THREE.CatmullRomCurve3([V(-0.38, 0.555, 1.39), V(-0.18, 0.54, 1.41), V(0, 0.505, 1.435), V(0.18, 0.54, 1.41), V(0.38, 0.555, 1.39)], false, "catmullrom", 0.1);
  bot.add(part(new THREE.TubeGeometry(chevCurve, 40, 0.017, 6), led, { ink: false }));
  for (const sx of [-1, 1]) bot.add(at(cyl(0.045, 0.045, 0.03, 10, M.dark), sx * 0.3, 0.47, 1.41, Math.PI / 2));
  // Rear light bar, red tow hooks, side vents, badge
  bot.add(at(part(new THREE.BoxGeometry(0.7, 0.03, 0.03), led, { ink: false }), 0, 0.7, -1.43));
  for (const sx of [-1, 1]) bot.add(at(part(new THREE.TorusGeometry(0.05, 0.016, 5, 8), M.red), sx * 0.35, 0.36, -1.42));
  for (const sx of [-1, 1]) { const v = chevrons(0.2, 0.14, 0.015, M.dark); v.position.set(sx * 0.72, 0.62, -0.45); v.rotation.set(0, sx * Math.PI / 2, -Math.PI / 2); bot.add(v); }
  const plate = badge("DS INVENTEK", 0.56); plate.rotation.x = -Math.PI / 2; plate.position.set(0, 1.025, -0.15); bot.add(plate);
  // Lidar puck (spins) + antenna
  const lidar = new THREE.Group(); lidar.position.set(0, 1.03, -0.75); bot.add(lidar);
  lidar.add(at(cyl(0.16, 0.18, 0.06, 12, M.grey), 0, 0.03, 0));
  const head = new THREE.Group(); head.position.y = 0.1; lidar.add(head);
  head.add(cyl(0.13, 0.14, 0.1, 10, M.dark));
  head.add(at(part(new THREE.BoxGeometry(0.06, 0.04, 0.02), led, { ink: false }), 0, 0, 0.135));
  bot.add(at(cyl(0.012, 0.012, 0.4, 6, M.bolt, { ink: false }), 0.42, 1.0, -1.05));

  // Wheels in X configuration + axles
  const R = 0.4, W = 0.34, wheels = [];
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const hand = sx * sz;
    const w = mecanumWheel(R, W, hand); w.position.set(sx * 0.98, R, sz * 0.85); bot.add(w);
    bot.add(at(cyl(0.06, 0.06, 0.3, 8, M.dark), sx * 0.74, R, sz * 0.85, 0, 0, Math.PI / 2));
    wheels.push({ w, sx, hand });
  }

  const target = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.16, 32), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
  target.rotation.x = -Math.PI / 2; target.position.y = 0.012; st.scene.add(target);

  const ground = new THREE.Plane(V(0, 1, 0), 0), hit = V();
  const s = { x: 0, z: 0, yaw: 0, vx: 0, vz: 0, w: 0, spin: -1 };
  const onClick = () => { if (s.spin < 0) s.spin = 0; };
  canvas.addEventListener("click", onClick);

  const themed = [[target.material, "--robot-accent"]];
  if (blueprint) {
    const { line, accent } = toBlueprint(bot, M, { opacity: lineOpacity ?? 0.55 });
    themed.push([line, "--robot-line"], [accent, "--robot-accent"]);
  }
  const unfollow = followTheme(themed, st.render);

  const stop = runLoop(st, canvas, (t, dt) => {
    const aim = V();
    if (st.pointer.inside && st.ray().ray.intersectPlane(ground, hit)) aim.set(THREE.MathUtils.clamp(hit.x, -0.75, 0.75), 0, THREE.MathUtils.clamp(hit.z, -0.6, 0.6));   // stay inside the frame
    else if (!reduced) aim.set(Math.sin(t * 0.5) * 0.6, 0, Math.sin(t * 1.0) * 0.35);    // idle figure-eight, never turning
    target.position.set(aim.x, 0.012, aim.z);
    target.visible = st.pointer.inside;
    const dx = aim.x - s.x, dz = aim.z - s.z, dist = Math.hypot(dx, dz), speed = Math.min(0.8, dist * 1.8);
    s.vx = damp(s.vx, dist > 0.02 ? (dx / dist) * speed : 0, 5, dt); s.vz = damp(s.vz, dist > 0.02 ? (dz / dist) * speed : 0, 5, dt);
    let wT = 0;
    if (s.spin >= 0) { s.spin += dt / 1.6; wT = Math.sin(Math.PI * Math.min(1, s.spin)) * 5; if (s.spin >= 1) s.spin = -1; }
    s.w = damp(s.w, wT, 6, dt);
    if (!reduced) { s.x += s.vx * dt; s.z += s.vz * dt; s.yaw += s.w * dt; }
    if (s.spin < 0) s.yaw = angDamp(s.yaw, 0, 1.5, dt);
    bot.position.set(s.x, 0, s.z); bot.rotation.y = s.yaw;
    // mecanum inverse kinematics: v_i = forward + hand_i·sideways − side_i·ω·(half-track + half-wheelbase)
    const c = Math.cos(-s.yaw), sn = Math.sin(-s.yaw);
    const fwd = s.vx * sn + s.vz * c, right = -(s.vx * c - s.vz * sn), k = (0.98 + 0.85) * SC;
    wheels.forEach(({ w, sx, hand }) => { w.rotation.x += ((fwd + hand * right - sx * s.w * k) / (R * SC)) * dt; });
    head.rotation.y += dt * 6;
    led.emissiveIntensity = (lite ? 3 : 5) + Math.min(4, Math.hypot(s.vx, s.vz) * 2.5) + Math.abs(s.w) * 0.8;
  }, { reduced });

  return () => { stop(); unfollow(); canvas.removeEventListener("click", onClick); st.dispose(); };
}
