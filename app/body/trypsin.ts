import * as T from "three";
import { diorama, v3, noise, sin, cos, pi, smooth, sat, type InteriorScene } from "./tissue";
import { spot } from "./cells";
import { traceProtein } from "./ferroportin";
import { envelope } from "./amylase";
import { sphereAt, strut, combined } from "./starch";
import { mixingSeconds } from "./mixingStudy";
import type { Frame } from "./model";
import data from "./trypsin.json" with { type: "json" };

// The foreground shows one successful cut. Effective intestinal activity
// controls how many of the surrounding encounters are productive. Counts
// are visual encodings, never a count of molecules supplied by the pancreas.
export function encounters(f: Frame) {
  const pieces = f.gutPeptides + f.longProtein;
  const amount = f.gutProtein > 0.0001 ? 1 + Math.round(9 * sat(Math.sqrt(pieces / 4))) : 0;
  return { amount, active: Math.min(amount, Math.round(amount * sat(f.protease / 1.42))) };
}
const v = (point: number[]) => v3().fromArray(point).multiplyScalar(0.01);
const backbone = data.backbone.map((aa) => aa.map(v));
// The resolved C-alpha positions describe the fold. H bonds, side
// chains beyond the key residues, intermediate products and waters
// outside the active site are omitted.
function peptide(first: number, end: number) {
  const pieces: T.BufferGeometry[] = [];
  for (let i = first; i < end; i++) {
    const row = backbone[i];
    for (let j = 0; j < 4; j++) pieces.push(sphereAt(row[j], j === 1 ? 0.111 : 0.072));
    for (let j = 0; j < 3; j++) pieces.push(strut(row[j], row[j + 1], 0.045));
    if (i > first) pieces.push(strut(backbone[i - 1][2], row[0], 0.054));
  }
  return combined(pieces);
}
function amino(row: number[][], id: number) {
  const points = row.map(v);
  const g: T.BufferGeometry[] = points.map((p) => sphereAt(p, 0.073));
  for (let i = 1; i < points.length; i++) {
    const parent = id === 1 && i === 4 ? 2 : i - 1;
    g.push(strut(points[parent], points[i], 0.046));
  }
  if (id === 0) g.push(strut(points[2], points[6], 0.044));
  return combined(g);
}
export function proteaseScene(): InteriorScene {
  const room = diorama();
  const ribbon = traceProtein(data.enzyme, 1);
  room.add("enzyme", new T.Mesh(ribbon, spot(0x2487a1, 0.095)));
  const coat = spot(0x6ebbd5, 0.12);
  coat.transparent = true;
  coat.opacity = 0.216;
  coat.depthWrite = false;
  const face = room.add("enzyme", envelope(data.enzyme, coat, 3, 0.83));
  const first = room.add("chain", new T.Mesh(peptide(0, 3), spot(0xffb338, 0.25)));
  const pair = room.add("di", new T.Mesh(peptide(3, 5), spot(0xffe6ac, 0.22)));
  const lysine = room.add("lysine", new T.Mesh(amino(data.lysine, 3), spot(0xca89ff, 0.3)));
  const site = room.add("site", new T.Mesh(combined(data.active.map(amino)), spot(0x50e7b3, 0.2)));
  const bond = room.add(
    "bond",
    new T.Mesh(strut(backbone[2][2], backbone[3][0], 0.076), spot(0xff4130, 0.5)),
  );
  const oh = room.add("chain", new T.Mesh(new T.SphereGeometry(0.069, 14, 12), spot(0xec7964, 0.23)));
  // Several smaller complexes sit behind the main pocket. Reuse the
  // same geometries for the cut and the two products at every site.
  const blue = spot(0x246e87, 0.02),
    whole = spot(0xea9331, 0.08),
    last = spot(0xffe3ae, 0.074);
  const field = Array.from({ length: 10 }, (_, i) => {
    const m = (id: string, g: T.BufferGeometry, paint: T.MeshStandardMaterial) =>
      room.add(id, new T.Mesh(g, paint));
    return {
      enzyme: m("enzyme", ribbon, blue),
      a: m("chain", first.geometry, whole),
      b: m("di", pair.geometry, last),
      bond: m("bond", bond.geometry, spot(0xec6940, 0.12)),
    };
  });
  return {
    group: room.group,
    dispose: room.dispose,
    pick(ray) {
      const hits = ray.intersectObjects(room.group.children.filter((o) => o.visible && o !== face));
      return hits[0]?.object.name ?? (ray.intersectObject(face)[0] ? "enzyme" : undefined);
    },
    update(f, _dt, _breath, target, _opening, elapsed = 0) {
      const u = sat(elapsed / mixingSeconds),
        { amount, active } = encounters(f);
      const release = smooth(0.5, 0.85, u);
      const arrive = 1 - smooth(0.015, 0.31, u);
      const x = 1.14 * release;
      const p = v3(-1.89 * arrive, 0.55 * arrive, 1.41 * arrive + 0.05 + 0.81 * release);
      first.position.copy(p).add(v3(-x, 0.51 * release, 0));
      pair.position.copy(p).add(v3(x, -0.52 * release, 0.22 * release));
      lysine.position.copy(first.position);
      bond.position.copy(p);
      const present = amount > 0;
      first.visible = pair.visible = lysine.visible = present;
      bond.visible = present && u < 0.51;
      const formed = smooth(0.53, 0.6, u);
      oh.visible = present && formed > 0.001;
      oh.scale.setScalar(formed);
      oh.position.copy(first.position).add(v3(-0.113, -0.125, 0.04));
      site.material.emissiveIntensity = 0.14 + (present ? 0.55 * (1 - arrive) * (1 - release) : 0);
      for (let i = 0; i < field.length; i++) {
        const row = field[i];
        const a = (((i * 7) % 10) * 0.1 + 0.012 * sin(u * 2 * pi + i) + 0.011) * 2 * pi;
        const at = v3(4.18 * cos(a), 3.08 * sin(a), -1.4 - 2 * noise(87 + i));
        const sz = 0.39 + 0.17 * noise(i + 8.7);
        const engaged = i < active;
        const draw = i < amount;
        row.enzyme.visible = engaged;
        row.enzyme.position.copy(at);
        row.a.visible = row.b.visible = draw;
        const local = sat(u + 0.26 * (noise(11.3 + i) - 0.5)),
          split = smooth(0.5, 0.85, local),
          approach = 1 - smooth(0.015, 0.31, local);
        row.bond.visible = draw && (!engaged || local < 0.51);
        const turn = new T.Euler(0.31 * cos(1 + a + sin(u * 2 * pi)), 0.63 * sin(a), a + 0.35 * sin(a * 5));
        for (const m of Object.values(row)) {
          m.scale.setScalar(sz);
          m.rotation.copy(turn);
        }
        const start = v3(
          -1.48 * approach + (engaged ? 0 : 1.3 * split),
          0.63 * approach,
          0.98 * approach + 0.09 + 0.68 * split,
        );
        row.bond.position.copy(start).applyEuler(turn).multiplyScalar(sz).add(at);
        const d = engaged ? split : 0;
        row.a.position
          .copy(start)
          .add(v3(-1.14 * d, 0.51 * d, 0))
          .applyEuler(turn)
          .multiplyScalar(sz)
          .add(at);
        row.b.position
          .copy(start)
          .add(v3(1.14 * d, -0.52 * d, 0.22 * d))
          .applyEuler(turn)
          .multiplyScalar(sz)
          .add(at);
      }
      room.focus(room.group.children.some((p) => p.name === target && p.visible) ? target : "");
    },
  };
}
