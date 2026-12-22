// 6-axis industrial arm in the high-facet style (Home page hero).
// Reaches for the cursor (inverse kinematics); click toggles the gripper.
import { THREE, ConvexGeometry, TAU, V, damp, angDamp, makeMaterials, makeKit, createStage, runLoop, toBlueprint, followTheme } from "./core";

export function mountArm(canvas, { reduced = false, lite = false, onState, blueprint = false, windowPointer = false, viewShift = 0, lineOpacity } = {}) {
  const M = makeMaterials();
  const { part, at, cyl, boltRing, facetedBody, facetedDrum, chevrons, badge } = makeKit(M);
  const st = createStage(canvas, { cam: [9.6, 2.9, 3.3], look: [0, 1.75, 0.7], lite, blueprint, windowPointer, viewShift });
  const root = new THREE.Group(); st.scene.add(root);
  const L1 = 1.35, L2 = 1.15, TOOL = 0.7;

  // Exposed elbow gearbox: grey cage with window bars, end flanges, cyan reduction gear inside.
  function gearCage(r, w) {
    const g = new THREE.Group();
    for (const sx of [-1, 1]) { g.add(at(cyl(r * 1.06, r * 1.06, 0.06, 18, M.grey), sx * (w / 2), 0, 0, 0, 0, Math.PI / 2)); boltRing(g, r * 0.88, 10, sx * (w / 2 + 0.032)); }
    const bars = 7;
    for (let i = 0; i < bars; i++) {
      const a = (i / bars) * TAU;
      const bar = part(new THREE.BoxGeometry(w * 0.94, r * 0.16, r * 0.34), M.grey, { edgeAngle: 20 });
      bar.position.set(0, Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98); bar.rotation.x = -a; g.add(bar);
      const rib = part(new THREE.BoxGeometry(0.03, r * 0.14, r * 0.5), M.grey, { edgeAngle: 20 });
      rib.position.set(0, Math.cos(a + Math.PI / bars) * r * 0.97, Math.sin(a + Math.PI / bars) * r * 0.97); rib.rotation.x = -(a + Math.PI / bars); g.add(rib);
    }
    const gear = new THREE.Group(); g.add(gear);
    gear.add(at(cyl(r * 0.72, r * 0.72, w * 0.6, 20, M.gear, { ink: false }), 0, 0, 0, 0, 0, Math.PI / 2));
    for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; const t = part(new THREE.BoxGeometry(w * 0.6, r * 0.1, r * 0.09), M.gear, { ink: false }); t.position.set(0, Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76); t.rotation.x = -a; gear.add(t); }
    for (const dx of [-w * 0.22, w * 0.22]) gear.add(at(cyl(r * 0.2, r * 0.2, w * 0.25, 12, M.gear, { ink: false }), dx, r * 0.35, 0, 0, 0, Math.PI / 2));
    g.add(at(cyl(r * 0.25, r * 0.25, w * 1.02, 12, M.dark), 0, 0, 0, 0, 0, Math.PI / 2));
    return { g, gear };
  }

  // Base: faceted drum on feet, chevron emboss, red ring, electronics box
  root.add(at(part(facetedBody({ len: 0.56, sec: (u) => [0.62 - u * 0.04, 0.62 - u * 0.04], seed: 2, rings: 3, per: 16, jitter: 0.015, caps: [0.02, 0.02], squareness: 1 }), M.grey), 0, 0.07, 0));
  root.add(at(cyl(0.64, 0.64, 0.035, 20, M.dark), 0, 0.42, 0));
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; root.add(at(cyl(0.018, 0.018, 0.02, 8, M.bolt, { ink: false }), Math.cos(a) * 0.6, 0.6, Math.sin(a) * 0.6)); }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; root.add(at(cyl(0.035, 0.05, 0.08, 8, M.dark), Math.cos(a) * 0.5, 0.04, Math.sin(a) * 0.5)); }
  const chev = chevrons(0.26, 0.2, 0.02, M.dark); chev.position.set(-0.18, 0.32, 0.6); chev.rotation.y = -0.3; root.add(chev);
  root.add(part(new ConvexGeometry([V(0.55, 0.06, -0.5), V(0.82, 0.06, -0.5), V(0.55, 0.06, -0.15), V(0.82, 0.06, -0.15), V(0.56, 0.36, -0.48), V(0.78, 0.32, -0.48), V(0.56, 0.36, -0.17), V(0.78, 0.32, -0.17)]), M.grey));
  root.add(at(cyl(0.65, 0.65, 0.06, 24, M.red), 0, 0.66, 0));

  // J1 housing + shoulder lobes
  const j1 = new THREE.Group(); j1.position.y = 0.69; root.add(j1);
  j1.add(part(facetedBody({ len: 0.36, sec: (u) => [0.6 - u * 0.08, 0.58 - u * 0.1], seed: 5, rings: 3, per: 13, jitter: 0.05, caps: [0.05, 0.3] }), M.grey));
  j1.add(at(part(facetedBody({ len: 0.62, sec: (u) => [0.5 - u * 0.08, 0.42 + Math.sin(Math.PI * u) * 0.08], seed: 9, rings: 5, per: 12, jitter: 0.07, caps: [0.1, 0.5] }), M.shell), 0, 0.28, -0.08));
  const SH = 0.95;
  for (const sx of [-1, 1]) j1.add(at(part(facetedDrum({ r: 0.4, w: 0.16, seed: sx > 0 ? 11 : 13, per: 14, bulge: 0.03, jitter: 0.05 }), M.shell), sx * 0.34, SH, 0));

  // Upper arm with fork cheeks around the elbow
  const j2 = new THREE.Group(); j2.position.y = SH; j1.add(j2);
  j2.add(at(part(facetedBody({ len: L1 - 0.62, sec: (u) => [0.27 - u * 0.02, 0.32 - u * 0.04 + Math.sin(Math.PI * u) * 0.05], seed: 17, rings: 8, per: 12, jitter: 0.07, caps: [0.25, 0.35] }), M.shell), 0, 0.18, 0));
  for (const sx of [-1, 1]) j2.add(at(part(facetedBody({ len: 0.5, sec: (u) => [0.07, 0.3 - u * 0.04], seed: sx > 0 ? 41 : 43, rings: 4, per: 10, jitter: 0.06, caps: [0.2, 0.9] }), M.shell), sx * 0.37, L1 - 0.46, 0));
  for (const sx of [-1, 1]) j2.add(at(part(new THREE.BoxGeometry(0.03, L1 * 0.42, 0.22), M.grey, { edgeAngle: 20 }), sx * 0.285, L1 * 0.42, 0));
  const vent = chevrons(0.16, 0.12, 0.015, M.dark); vent.position.set(0, L1 * 0.32, 0.33); j2.add(vent);

  // Elbow gearbox + forearm
  const j3 = new THREE.Group(); j3.position.y = L1; j2.add(j3);
  const cage = gearCage(0.3, 0.6); j3.add(cage.g);
  j3.add(at(part(facetedBody({ len: L2 - 0.36, sec: (u) => [0.23 - u * 0.06, 0.27 - u * 0.09 + Math.sin(Math.PI * u * 0.8) * 0.05], seed: 29, rings: 8, per: 12, jitter: 0.07, caps: [0.4, 0.25] }), M.shell), 0, 0.36, 0));
  j3.add(at(cyl(0.2, 0.24, 0.12, 14, M.grey), 0, 0.33, 0));
  const plate = badge("DS INVENTEK", 0.5); plate.position.set(0.27, L2 * 0.62, 0); plate.rotation.set(0, Math.PI / 2, -Math.PI / 2); j3.add(plate);

  // Wrist (red ring) + gripper with toothed jaws
  const j4 = new THREE.Group(); j4.position.y = L2; j3.add(j4);
  j4.add(at(cyl(0.16, 0.16, 0.3, 14, M.grey), 0, 0, 0, 0, 0, Math.PI / 2));
  const wr = new THREE.Group(); j4.add(wr);
  wr.add(at(part(facetedBody({ len: 0.22, sec: () => [0.15, 0.15], seed: 31, rings: 2, per: 10, jitter: 0.05, caps: [0.1, 0.1], squareness: 0.9 }), M.shell), 0, 0.06, 0));
  wr.add(at(cyl(0.165, 0.165, 0.06, 18, M.red), 0, 0.31, 0));
  wr.add(at(cyl(0.14, 0.15, 0.08, 16, M.grey), 0, 0.38, 0));
  wr.add(part(new ConvexGeometry([V(-0.17, 0.42, -0.09), V(0.17, 0.42, -0.09), V(-0.17, 0.42, 0.09), V(0.17, 0.42, 0.09), V(-0.15, 0.56, -0.08), V(0.15, 0.56, -0.08), V(-0.15, 0.56, 0.08), V(0.15, 0.56, 0.08), V(0, 0.58, 0.1), V(0, 0.4, 0.11)]), M.shell));
  for (const dz of [-0.05, 0.05]) wr.add(at(cyl(0.012, 0.012, 0.34, 8, M.bolt, { ink: false }), 0, 0.58, dz, 0, 0, Math.PI / 2));
  const jaws = [-1, 1].map((s) => {
    const j = new THREE.Group(); j.position.set(s * 0.09, 0.58, 0); wr.add(j);
    j.add(part(new ConvexGeometry([V(-0.03, 0, -0.07), V(0.03, 0, -0.07), V(-0.03, 0, 0.07), V(0.03, 0, 0.07), V(-0.02, 0.22, -0.05), V(0.025, 0.25, -0.05), V(-0.02, 0.22, 0.05), V(0.025, 0.25, 0.05)]), M.grey));
    for (let k = 0; k < 4; k++) j.add(at(part(new THREE.BoxGeometry(0.018, 0.022, 0.09), M.dark, { edgeAngle: 20 }), -s * 0.03, 0.08 + k * 0.04, 0));
    j.scale.x = s; return { j, s };
  });

  const marker = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.13, 32), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  marker.rotation.x = -Math.PI / 2; st.scene.add(marker);

  let open = true;
  const onClick = () => { open = !open; onState && onState({ open }); };
  canvas.addEventListener("click", onClick);
  const plane = new THREE.Plane(), hit = V(), cd = V(), tgt = V();
  const q = { yaw: 0.3, a1: 0.3, a2: 1.4, a3: 1.4, g: 1 };
  const SHY = 0.69 + SH;
  let prevA2 = q.a2;

  const themed = [[marker.material, "--robot-target"]];
  if (blueprint) {
    const { line, accent } = toBlueprint(root, M, { opacity: lineOpacity ?? 0.55 });
    themed.push([line, "--robot-line"], [accent, "--robot-accent"]);
  }
  const unfollow = followTheme(themed, st.render);

  const stop = runLoop(st, canvas, (t, dt) => {
    if (st.pointer.inside) {
      st.camera.getWorldDirection(cd);
      plane.setFromNormalAndCoplanarPoint(cd.clone().negate(), V(0, 1.4, 1.5));
      if (st.ray().ray.intersectPlane(plane, hit)) tgt.copy(hit);
    } else tgt.set(0.45 * Math.sin(t * 0.42), 2.2 + 0.35 * Math.sin(t * 0.75), 1.65 + 0.15 * Math.cos(t * 0.42));
    tgt.y = THREE.MathUtils.clamp(tgt.y, 0.35, windowPointer ? 2.35 : 2.9); if (tgt.z < 0.5) tgt.z = 0.5;   // in the background, keep the gripper on screen
    const yawT = Math.atan2(tgt.x, tgt.z), r = THREE.MathUtils.clamp(Math.hypot(tgt.x, tgt.z), 1.1, 2.3);
    marker.position.set(Math.sin(yawT) * r, 0.01, Math.cos(yawT) * r);
    const h = tgt.y + TOOL - SHY, d = THREE.MathUtils.clamp(Math.hypot(r, h), 0.3, L1 + L2 - 0.02), phi = Math.atan2(r, h);
    const al = Math.acos(THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const be = Math.acos(THREE.MathUtils.clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
    const a1 = phi - al, a2 = Math.PI - be, a3 = Math.PI - a1 - a2;
    q.yaw = angDamp(q.yaw, yawT, 4, dt); q.a1 = damp(q.a1, a1, 4, dt); q.a2 = damp(q.a2, a2, 4, dt); q.a3 = damp(q.a3, a3, 4.5, dt);
    j1.rotation.y = q.yaw; j2.rotation.x = q.a1; j3.rotation.x = q.a2; j4.rotation.x = q.a3;
    cage.gear.rotation.x += (q.a2 - prevA2) * 18; prevA2 = q.a2;   // 18:1 reduction: the gear turns faster than the joint
    wr.rotation.y = Math.sin(t * 0.5) * 0.35;
    q.g = damp(q.g, open ? 1 : 0, 9, dt); jaws.forEach(({ j, s }) => { j.position.x = s * (0.05 + 0.07 * q.g); });
  }, { reduced });

  return () => { stop(); unfollow(); canvas.removeEventListener("click", onClick); st.dispose(); };
}
