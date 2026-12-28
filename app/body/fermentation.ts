import * as T from "three";
import { glucoseShapes } from "./starch";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { sin, cos, noise, sheet, smooth, pi, v3, tissue } from "./tissue";
import { spot, type Section } from "./cells";

// The public replay is a magnified sequence of events in a community.
// It doesn't assign a species or a molecular yield to any visible cell.
export const fibreSite = 6;

function texturedCell() {
  const h = sheet(73, 56);
  for (let i = 0, k = 0; i <= h.rows; i++) {
    const f = (i / h.rows - 0.5) * pi,
      x = sin(f);
    const r = 1.91 * Math.sqrt(Math.max(0.0001, 1 - x ** 6));
    for (let j = 0; j <= h.columns; j++, k++) {
      const a = (j * 2 * pi) / h.columns;
      const wrinkle =
        0.038 * cos(11 * x + a * 3) +
        0.015 * sin(37 * x - 5 * a) +
        0.02 * cos(41 * x + sin(3 * a)) +
        0.014 * sin(12 * a + 3 * x);
      const d = r * (1 + wrinkle);
      h.points.setXYZ(k, x * 4.86, d * cos(a) + 0.55 * x * x, d * sin(a) + 0.26 * sin(3 * x));
      const c = 0.94 + 1.8 * wrinkle - 0.18 * x * x - 0.091 * cos(2 * a + 5 * x);
      h.color.setXYZ(k, 0.93 * c, c, c * (0.89 + 0.135 * sin(2 * x)));
    }
  }
  h.finish();
  return h.g;
}
function product() {
  // Four carbons and the two oxygens of the carboxylate. Hydrogen
  // omitted. Different sizes and colors identify this enlarged example.
  const atoms = [
    v3(-1.82, 0.34, 0),
    v3(-0.68, -0.41, 0),
    v3(0.52, 0.31, 0.1),
    v3(1.66, -0.41, 0.15),
    v3(2.68, 0.19, 0.46),
    v3(1.7, -1.57, -0.15),
  ];
  const carbon: T.BufferGeometry[] = atoms
    .slice(0, 4)
    .map((p) => new T.SphereGeometry(0.67, 22, 14).translate(...p.toArray()));
  const oxygen = atoms.slice(4).map((p) => new T.SphereGeometry(0.61, 20, 16).translate(...p.toArray()));
  for (let i = 1; i < atoms.length; i++) {
    const a = atoms[Math.min(i - 1, 3)],
      b = atoms[i];
    carbon.push(new T.TubeGeometry(new T.LineCurve3(a, b), 3, 0.26, 10));
  }
  const skeleton = mergeGeometries(carbon),
    tips = mergeGeometries(oxygen);
  for (const m of [...carbon, ...oxygen]) m.dispose();
  return { skeleton, tips };
}

export function crossingPoint(edge: T.Vector3, cell: T.Vector3, q: number) {
  const u = smooth(0.371, 0.954, q);
  const p = edge
    .clone()
    .add(v3(1, -4.26, 3.8))
    .lerp(cell, u);
  // A loose winding path in liquid. The local field doesn't model
  // diffusion rates or active transport at the membrane.
  const drift = sin(pi * u);
  p.x += drift * (1.88 * sin(10 * u) + 1.23 * cos(14 * u));
  p.z += drift * (4 + 1.62 * cos(12 * u));
  return p;
}

function shortChain(d: Section) {
  // A simplified, enlarged row of sugar rings represents just part of
  // a longer wall polymer. The cut frees only the last two rings.
  const chain = new T.Group();
  chain.name = "wall sugars";
  d.group.add(chain);
  const sugar = glucoseShapes(2.51),
    gold = spot(0xfbb641, 0.57),
    amber = spot(0xff7228, 0.41);
  const rings = Array.from({ length: 7 }, () => ({
    ring: d.add("fibre", new T.Mesh(sugar.skeleton, gold), chain),
    o: d.add("fibre", new T.Mesh(sugar.oxygen, amber), chain),
  }));
  const bond = new T.CylinderGeometry(0.128, 0.128, 1, 8);
  const links = rings.slice(1).map(() => d.add("fibre", new T.Mesh(bond, amber), chain));
  const up = v3(0, 1, 0);
  return function draw(edge: T.Vector3, phase: number, size: number) {
    const release = smooth(0.146, 0.268, phase),
      enter = smooth(0.246, 0.305, phase);
    const reveal = smooth(0.003, 0.069, phase) * smooth(0.462, 0.31, phase) * size;
    for (const [i, { ring, o }] of rings.entries()) {
      const end = i > 4;
      const k = end ? reveal * (1 - enter) : reveal;
      const p = edge
        .clone()
        .add(v3(-5.4 + 1.27 * i, 1.65 + 0.23 * sin(1.4 * i) - 0.074 * i, 0.46 + 0.49 * i));
      if (end)
        p.add(
          v3(
            1.21 * release - 0.53 * enter,
            -release * (2.53 - 0.15 * (i - 5)) - 0.66 * enter,
            1.29 * release - 0.9 * enter,
          ),
        );
      for (const part of [ring, o]) {
        part.position.copy(p);
        part.rotation.set(
          0.21 * sin(1.4 * i) + (end ? 0.92 * release : 0),
          0.36,
          0.26 * cos(i) + (end ? 0.63 * release : 0),
        );
        part.scale.setScalar(k);
        part.visible = k > 0.002;
      }
      if (i === 0) continue;
      const link = links[i - 1],
        a = rings[i - 1].ring.position;
      const span = p.clone().sub(a);
      const thickness = k * (i === 5 ? smooth(0.159, 0.115, phase) : 1);
      link.visible = thickness > 0.002;
      link.position.copy(p).lerp(a, 0.5);
      link.scale.set(thickness, Math.max(0, span.length() - 0.73 * k), thickness);
      link.quaternion.setFromUnitVectors(up, span.normalize());
    }
  };
}

export function fermentation(d: Section, cell: T.Vector3) {
  const skin = tissue(0x4dd2b8, "mucosa", 0.32, 3.9, 0.083);
  const microbe = d.add("flora", new T.Mesh(texturedCell(), skin));
  const coat = tissue(0xaceddb, "fluid", 0.22, 2.1, 0.013);
  coat.transparent = true;
  coat.opacity = 0.14;
  coat.depthWrite = false;
  const veil = d.add("flora", new T.Mesh(microbe.geometry, coat));
  veil.raycast = () => {};
  const ports = d.add(
    "flora",
    new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), tissue(0x17796f, "vessel", 0.37, 2.3), 440),
    microbe,
  );
  const sample = new T.Object3D();
  for (let i = 0; i < ports.count; i++) {
    const x = noise(624 + i) * 2 - 1,
      a = noise(i + 93) * 2 * pi,
      r = 1.9 * Math.sqrt(1 - x ** 6);
    sample.position.set(x * 4.86, r * cos(a) + 0.55 * x * x, r * sin(a) + 0.26 * sin(3 * x));
    sample.scale.set(0.09 + 0.035 * noise(312 + i), 0.082, 0.084);
    sample.updateMatrix();
    ports.setMatrixAt(i, sample.matrix);
  }
  const peel = shortChain(d);
  const { skeleton, tips } = product();
  const core = d.add("fuel", new T.Mesh(skeleton, spot(0xffdc54, 0.54)));
  const head = d.add("fuel", new T.Mesh(tips, spot(0xff792b, 0.47)));
  const light = new T.PointLight(0xffb036, 0, 11, 1.65);
  d.group.add(light);
  const follow = v3();
  return {
    follow,
    draw(t: number, edge: T.Vector3, phase: number, fraction: number, local: boolean, target: string) {
      const size = local ? 1 : smooth(0.04, 0.51, fraction);
      const active = size > 0;
      microbe.visible = ports.visible = veil.visible = active;
      microbe.position.copy(edge).add(v3(1, -2.68, 2.25));
      microbe.rotation.set(0.68 * sin(t * 0.74), 0.083 * sin(t * 0.7), 0.106 * cos(0.63 * t));
      microbe.scale.setScalar(size);
      veil.position.copy(microbe.position);
      veil.scale.set(1.02 * size, 1.075 * size, 1.085 * size);
      veil.rotation.copy(microbe.rotation);
      peel(edge, phase, size);
      const reaction = smooth(0.223, 0.317, phase) * smooth(0.462, 0.376, phase);
      skin.emissive.set(0xff861e);
      skin.emissiveIntensity = 0.4 * reaction;
      const p = crossingPoint(edge, cell, phase);
      if (local) p.z -= 2.33 * smooth(0.772, 0.924, phase);
      const scale = size * smooth(0.368, 0.45, phase) * smooth(0.965, 0.855, phase);
      core.visible = head.visible = scale > 0.001;
      for (const m of [core, head]) {
        m.position.copy(p);
        m.scale.setScalar(scale);
        m.rotation.set(0.35 * sin(8 * phase), 0.76 * sin(11 * phase), -0.46 + 2.3 * phase + sin(12 * phase));
      }
      const arrival =
        smooth(0.818, 0.91, phase) * (local ? 0.59 - 0.39 * smooth(0.929, 1, phase) : smooth(1, 0.94, phase));
      light.position.copy(p);
      light.position.z += 2.42;
      light.intensity =
        !active || (target && target !== "fuel" && target !== "cells")
          ? 0
          : (reaction * 6 + scale * 4.38 + arrival * 31) * size;
      follow.copy(microbe.position).lerp(p, smooth(0.342, 0.462, phase));
      if (local) follow.y -= 4.41 * smooth(0.857, 0.975, phase);
    },
  };
}
