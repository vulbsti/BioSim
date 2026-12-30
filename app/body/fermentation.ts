import * as T from "three";
import { glucoseShapes } from "./starch";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { openMicrobe } from "./openMicrobe";
import { sin, cos, smooth, pi, v3 } from "./tissue";
import { spot, type Section } from "./cells";

// The public replay is a magnified sequence of events in a community.
// It doesn't assign a species or a molecular yield to any visible cell.
export const fibreSite = 6;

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
    .map((p) => new T.SphereGeometry(0.556, 22, 14).translate(...p.toArray()));
  const oxygen = atoms.slice(4).map((p) => new T.SphereGeometry(0.512, 20, 16).translate(...p.toArray()));
  for (let i = 1; i < atoms.length; i++) {
    const a = atoms[Math.min(i - 1, 3)],
      b = atoms[i];
    carbon.push(new T.TubeGeometry(new T.LineCurve3(a, b), 3, 0.186, 10));
  }
  const skeleton = mergeGeometries(carbon),
    tips = mergeGeometries(oxygen);
  for (const m of [...carbon, ...oxygen]) m.dispose();
  return { skeleton, tips, atoms };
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

// Two acetyl groups contribute carbon to the four-carbon backbone.
// Only their carbons are shown. The carriers and subsequent intermediate
// reactions are omitted. The pairs end exactly where the product begins.
function carbonPairs(d: Section, atoms: T.Vector3[]) {
  const shapes = [
    new T.SphereGeometry(0.556, 18, 12).translate(0, -0.68, 0),
    new T.SphereGeometry(0.556, 18, 12).translate(0, 0.68, 0),
    new T.CylinderGeometry(0.186, 0.186, 1.36, 10),
  ];
  const pairShape = mergeGeometries(shapes);
  for (const part of shapes) part.dispose();
  const pairs = [0, 2].map((i) =>
    d.add("acetyl", new T.Mesh(pairShape, spot(i ? 0xffbe3e : 0xffed7c, 0.62))),
  );
  const up = v3(0, 1, 0),
    tilt = new T.Quaternion();
  return (origin: T.Vector3, phase: number, active: boolean) => {
    const approach = smooth(0.311, 0.368, phase);
    const size = 0.64 * smooth(0.278, 0.312, phase);
    for (const [j, m] of pairs.entries()) {
      m.visible = active && phase < 0.368 && size > 0.001;
      if (!m.visible) continue;
      const first = atoms[j * 2],
        second = atoms[j * 2 + 1];
      m.position.copy(first).lerp(second, 0.5).multiplyScalar(0.64).add(origin);
      m.position.x += (j ? 1 : -1) * 1.64 * (1 - approach);
      m.position.y += (j ? 0.24 : -0.38) * sin(pi * approach);
      m.quaternion.setFromUnitVectors(up, second.clone().sub(first).normalize());
      tilt.setFromAxisAngle(v3(0, 0, 1), (j ? -0.67 : 0.58) * (1 - approach));
      m.quaternion.premultiply(tilt);
      m.scale.setScalar(size);
    }
  };
}

function shortChain(d: Section) {
  // A simplified, enlarged row of sugar rings represents just part of
  // a longer wall polymer. The cut frees only the last two rings.
  const chain = new T.Group();
  chain.name = "wall sugars";
  d.group.add(chain);
  const sugar = glucoseShapes(2.98),
    gold = spot(0xffdf70, 0.68),
    amber = spot(0xff7228, 0.41);
  const rings = Array.from({ length: 7 }, () => ({
    ring: d.add("fibre", new T.Mesh(sugar.skeleton, gold), chain),
    o: d.add("fibre", new T.Mesh(sugar.oxygen, amber), chain),
  }));
  const bond = new T.CylinderGeometry(0.128, 0.128, 1, 8);
  const links = rings.slice(1).map(() => d.add("fibre", new T.Mesh(bond, amber), chain));
  const up = v3(0, 1, 0);
  return function draw(edge: T.Vector3, phase: number, size: number) {
    const release = smooth(0.136, 0.236, phase),
      enter = smooth(0.224, 0.303, phase);
    const reveal = smooth(0.003, 0.069, phase) * smooth(0.462, 0.31, phase) * size;
    for (const [i, { ring, o }] of rings.entries()) {
      const end = i > 4;
      const k = end ? reveal * (1 - enter) : reveal;
      const p = edge
        .clone()
        .add(v3(-5.25 + 1.48 * i, 0.94 + 0.29 * sin(1.4 * i) - 0.071 * i, 2.17 + 0.47 * i));
      if (end)
        p.add(
          v3(
            1.28 * release - (2.43 + (i - 5) * 1.48) * enter,
            -release * (2.87 - 0.17 * (i - 5)) - 1.54 * enter,
            0.67 * release - 1.87 * enter,
          ),
        );
      for (const part of [ring, o]) {
        part.position.copy(p);
        part.rotation.set(
          0.21 * sin(1.4 * i) + (end ? 0.6 * release : 0),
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
  const { body: microbe, section } = openMicrobe(d);
  const peel = shortChain(d);
  const { skeleton, tips, atoms } = product();
  const form = carbonPairs(d, atoms);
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
      microbe.visible = active;
      const opening = local ? smooth(0.224, 0.287, phase) * smooth(0.51, 0.418, phase) : 0;
      section(opening);
      microbe.position.copy(edge).add(v3(1, -3.95, 2.25));
      const turn = local ? 0.17 : 1;
      microbe.rotation.set(turn * 0.68 * sin(t * 0.74), turn * 0.083 * sin(t * 0.7), 0.106 * cos(0.63 * t));
      microbe.scale.setScalar(size);
      peel(edge, phase, size);
      const reaction = smooth(0.265, 0.309, phase) * smooth(0.45, 0.37, phase);
      const origin = microbe.position.clone().add(v3(0, 0.25, 1.51));
      form(origin, phase, local && active);
      const p = crossingPoint(edge, cell, phase);
      const exit = smooth(0.372, 0.477, phase);
      if (local) p.lerp(origin, 1 - exit);
      if (local) p.z -= 2.33 * smooth(0.772, 0.924, phase);
      const scale =
        size *
        (local ? (phase < 0.368 ? 0 : 0.64 + 0.36 * exit) : smooth(0.368, 0.45, phase)) *
        smooth(0.965, 0.855, phase);
      core.visible = head.visible = scale > 0.001;
      for (const m of [core, head]) {
        m.position.copy(p);
        m.scale.setScalar(scale);
        const turn = local ? exit : 1;
        m.rotation.set(
          turn * 0.35 * sin(8 * phase),
          turn * 0.76 * sin(11 * phase),
          turn * (-0.46 + 2.3 * phase + sin(12 * phase)),
        );
      }
      const arrival =
        smooth(0.818, 0.91, phase) * (local ? 0.59 - 0.39 * smooth(0.929, 1, phase) : smooth(1, 0.94, phase));
      light.position.copy(p);
      light.position.z += 2.42;
      light.intensity =
        !active || (target && !["acetyl", "fuel", "cells"].includes(target))
          ? 0
          : (reaction * 6 + scale * 4.38 + arrival * 31) * size;
      follow.copy(microbe.position).lerp(p, smooth(0.342, 0.462, phase));
      if (local) {
        follow.y += 2.41 * smooth(0.32, 0.18, phase) - 4.41 * smooth(0.857, 0.975, phase);
        follow.z += 1.1 * smooth(0.46, 0.31, phase);
      }
    },
  };
}
