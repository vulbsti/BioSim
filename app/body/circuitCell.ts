import * as T from "three";
import { diorama, tissue, v3, sin, cos, pi, smooth, noise, type InteriorScene } from "./tissue";
import { cellGeometry, markerVertices, oxygenPerPair } from "./micro";
import { flexibleCell, cupAt } from "./capillaryCell";
import { exchangeTissue, exchangeWindow } from "./circuitExchange";
import { returnTime } from "./carbonStudy";
import { carbonTracer } from "./carbonTrail";
import { runSample } from "./circuitStudy";

// A close camera travels with an illustrative red cell. Counts refer to
// equal volumes of blood, not to molecules on a single membrane.
export function circuitCell(): InteriorScene {
  const d = diorama();
  const air = exchangeTissue(d, true),
    muscle = exchangeTissue(d, false);
  // Tilt the disc into the current as it enters a narrow reach. The
  // labels stay at the same five material points as the rim bends.
  const profile = flexibleCell(),
    seats = markerVertices(profile, [
      [0.145, 0.31],
      [0.855, 0.31],
      [0, 0.257],
      [0.055, 0.48],
      [0.945, 0.48],
    ]);
  const coords = profile.getAttribute("position");
  const pigment = new T.BufferAttribute(new Float32Array(coords.count * 3), 3);
  for (let i = 0; i < coords.count; i++) {
    const r = Math.hypot(coords.getX(i), coords.getZ(i));
    const light = 0.37 + 0.63 * smooth(0.025, 0.365, r);
    pigment.setXYZ(i, light, light ** 1.4, light);
  }
  profile.setAttribute("color", pigment);
  const face = tissue(0xcc2010, "vessel", 0.344, 9.3, 0.003);
  face.vertexColors = true;
  const cell = d.add("cell", new T.Mesh(profile, face));
  const arterial = new T.Color(0xcb2615),
    spent = new T.Color(0x540125);
  const lumen = d.add(
    "wall",
    new T.Mesh(
      new T.CylinderGeometry(0.84, 0.84, 6, 84, 1, true, 0, 2 * pi),
      tissue(0x812039, "vessel", 0.43, 1.15, 0.06),
    ),
  );
  lumen.rotation.z = pi / 2;
  lumen.material.side = T.BackSide;
  const oval = new T.SphereGeometry(1, 36, 20);
  const endothelium = tissue(0xab3448, "vessel", 0.4, 11.7, 0.009);
  const lining = Array.from({ length: 44 }, (_, i) => {
    const m = d.add("wall", new T.Mesh(oval, endothelium));
    const a = pi * (0.049 + 0.091 * (i % 11));
    const r = 0.85 + 0.03 * noise(40 + i);
    m.rotation.set(pi / 2 - a, 0, 0.07 * sin(6 * i));
    m.scale.set(0.66 + 0.11 * noise(i + 70), 0.148 + 0.054 * noise(50 + i), 0.116 + 0.072 * noise(61 + i));
    m.position.set(0, r * cos(a), -r * sin(a));
    return m;
  });
  const others = [-1, 1].map(() => d.add("blood", new T.Mesh(profile, face)));
  const blue = new T.MeshStandardMaterial({
    color: 0x50e7ff,
    roughness: 0.21,
    emissive: 0x0a92e0,
    emissiveIntensity: 0.91,
  });
  const sphere = new T.SphereGeometry(0.042, 24, 18);
  const pairs = Array.from({ length: 5 }, () => {
    const o = new T.Group();
    for (const sign of [-1, 1]) {
      const atom = d.add("oxygen", new T.Mesh(sphere, blue), o);
      atom.position.x = sign * 0.034;
    }
    d.group.add(o);
    return o;
  });
  // As a sample leaves a capillary the vessel wall recedes.
  // Now the surroundings are other red cells passing through
  // a much wider lumen. The density of this field is illustrative.
  const behind = tissue(0x922317, "vessel", 0.46, 8.3, 0.006);
  const company = d.add("stream", new T.InstancedMesh(cellGeometry(), behind, 26));
  const drift = new T.Object3D();
  const origins = lining.map((m) => m.position.clone());
  function surround(t: number, id: string, part: number) {
    const heart = id === "left" || id === "right";
    const passage = heart ? smooth(0, 0.23, part) * (1 - smooth(0.81, 1, part)) : 0;
    const open =
      smooth(0.115, 0.189, t) * (1 - smooth(0.404, 0.475, t)) +
      smooth(0.603, 0.679, t) * (1 - smooth(0.937, 1, t));
    const width = 1 + open * (2.8 + passage * 1.25);
    lumen.scale.set(width, 1, width);
    for (const [j, m] of lining.entries()) {
      m.position.copy(origins[j]).multiplyScalar(width);
      m.scale.x = 0.68 / width;
      m.visible = width < 2;
      m.position.x = ((Math.floor(j / 11) - t * 12 + noise(j % 11) * 2 + 16) % 4) - 2;
    }
    company.visible = open > 0.012;
    behind.color.copy(face.color).multiplyScalar(0.56);
    if (!company.visible) return;
    for (let i = 0; i < company.count; i++) {
      const row = Math.floor(i / 5),
        k = i % 5;
      const lane = noise(49 + row);
      const spin = 2 * pi * t;
      const w = sin(7.1 * row + spin * 2);
      // Stagger two rows and a further stream in depth. They pass
      // behind the tracked cell and part as the chamber opens.
      const delta = 1.1 * k + 0.88 * lane - (row % 2 ? 11 : 16.5) * t;
      drift.position.set(
        ((delta + 22) % 5.5) - 2.75 + passage * 0.15 * w,
        -0.65 + 0.59 * (row % 3) + 0.1 * cos(i + 2 * spin) + 0.25 * w * passage,
        -0.91 - 0.93 * Math.floor(row / 3) - 0.13 * noise(i * 3.13) + 0.084 * cos(spin + i),
      );
      drift.rotation.set(
        0.56 + 0.52 * cos(i + spin) + passage * 0.3 * w,
        0.21 * i + 0.24 * spin,
        0.42 * i + 0.39 * w,
      );
      drift.scale.setScalar(0.78 + 0.09 * noise(i));
      drift.updateMatrix();
      company.setMatrixAt(i, drift.matrix);
    }
    company.instanceMatrix.needsUpdate = true;
  }
  const spot = v3();
  function pass(m: T.Mesh, bend: number, t: number, neighbour = 0) {
    cupAt(m, bend, 0);
    const tilt = (-1.13 + 0.221 * sin(t * 3 + neighbour)) * (1 - bend) + (-0.61 + 0.09 * neighbour) * bend;
    m.rotation.set(
      tilt,
      (0.185 * cos(2 * t + neighbour) + neighbour * 0.35) * (1 - bend),
      0.26 * cos(t * 2 + neighbour) * (1 - bend) - (pi * 0.5 - 0.085 * cos(t * 5)) * bend,
      "ZXY",
    );
    m.updateMatrix();
  }
  let tracer: ReturnType<typeof carbonTracer> | undefined;
  return {
    ...d,
    update(f, _, __, target, ___, t = 0, _late, study) {
      const carbon = study?.carbonLoop ? t : undefined;
      if (carbon !== undefined) t = returnTime(carbon);
      const { low, filled, id, part, tint } = runSample(f, t);
      const load = id === "lung",
        release = id === "muscle";
      const exchange = load || release;
      const angle = 2 * pi * t;
      const bend = exchangeWindow(id, part);
      const side = load ? 1 : release ? -1 : 0;
      air(part, load ? bend : 0);
      muscle(part, release ? bend : 0);
      face.color.copy(spent).lerp(arterial, tint);
      endothelium.color.set(0x942336).lerp(new T.Color(load ? 0xe68d80 : 0xb34926), bend);
      surround(t, id, part);
      for (const [i, m] of others.entries()) {
        m.position.set(
          (i ? 1 : -1) * (1.023 + 0.061 * sin(4 * angle + i)),
          0.051 * (1 - bend) * cos(angle * 3 + i) - side * bend * 0.254,
          (-0.16 - 0.21 * sin(angle * 2 + i)) * (1 - bend),
        );
        pass(m, bend, angle, i ? 1 : -1);
      }
      cell.position.set(
        0.026 * cos(angle * 5),
        0.04 * (1 - bend) * sin(angle * 3) - side * bend * 0.254,
        0.046 * cos(angle * 4) * (1 - bend),
      );
      pass(cell, bend, angle);
      if (carbon !== undefined) tracer ??= carbonTracer(d);
      tracer?.(carbon, cell);
      // A positive remainder can be less than half a symbol. Preserve
      // it with a smaller symbol. The area of each group scales with
      // its share of the original sample even when counts round.
      const retained = low / oxygenPerPair;
      const lost = Math.max(0, f.content / oxygenPerPair - retained);
      const kept = retained > 0 ? Math.max(1, Math.round(retained)) : 0;
      const given = lost > 0 ? Math.max(1, Math.round(lost)) : 0;
      const full = kept + given;
      for (const [j, pair] of pairs.entries()) {
        const moving = j >= kept;
        const depart = 0.05 + (0.36 * (j - kept)) / Math.max(1, full - kept - 1);
        const u = exchange ? smooth(depart, depart + 0.55, release ? 1 - filled : filled) : filled;
        const gap = moving ? (release ? u : 1 - u) : 0;
        pair.visible = carbon === undefined && j < full && gap < 0.997;
        if (!pair.visible) continue;
        pair.scale.setScalar(Math.sqrt(moving ? lost / given : retained / kept));
        cell.getVertexPosition(seats[j], spot).applyMatrix4(cell.matrix);
        pair.position.copy(spot);
        pair.position.z += 0.039;
        if (exchange && gap > 0) {
          // Cross the exposed face of the section, staying visible
          // beyond the cell. In muscle, finish in the striped tissue.
          pair.position.lerp(
            spot.set((j % 2 ? 0.25 : -0.16) + 0.078 * sin(j + 1.4), side * (release ? 0.584 : 0.653), 0.453),
            gap,
          );
          pair.position.z += 0.206 * sin(pi * gap);
          pair.position.x += 0.077 * sin(2 * angle + j) * sin(gap * pi);
          pair.scale.multiplyScalar(1 - smooth(0.83, 1, gap));
        }
        pair.rotation.set(0.22 * sin(angle + j), 0.27 * cos(angle + 2 * j), angle * 2 + 0.7 * j + 4 * gap);
      }
      d.focus(target);
    },
  };
}
