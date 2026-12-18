import * as T from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { brushMembrane, carrierTrace } from "./cotransport";
import { strut, sphereAt, combined } from "./starch";
import { spot } from "./cells";
import { diorama, v3, smooth, sin, cos, pi, noise, type InteriorScene } from "./tissue";
import states from "./pept1.json" with { type: "json" };

const point = (p: number[]) => v3().fromArray(p).multiplyScalar(0.01);
const residues = states.pair.map((r) => r.map(point));
const tip = residues[0][2],
  other = residues[1][0];

export function crossingAt(t: number, held = false) {
  const arrive = smooth(0.015, 0.3, t);
  const seal = smooth(0.318, 0.443, t);
  const open = held ? 0 : smooth(0.5, 0.63, t);
  const leave = held ? 0 : smooth(0.578, 0.78, t);
  const clear = held ? 0 : smooth(0.79, 0.92, t);
  const release = held ? 0 : smooth(0.83, 0.985, t);
  const lift = held ? 0 : smooth(0.71, 0.88, t);
  const center = v3(
    -0.8 * (1 - arrive) + 0.21 * sin(pi * leave),
    4.65 * (1 - arrive) - 3.54 * leave,
    0.36 + 0.3 * (1 - arrive) + 0.55 * leave,
  );
  const proton = v3(
    1.32 * (1 - arrive) + 0.37 - 1.94 * open,
    4.03 * (1 - arrive) + 0.91 - 5.18 * open,
    0.54 + open * 0.6,
  );
  return {
    arrive,
    seal: seal * (1 - lift),
    open: open * (1 - lift),
    leave,
    outer: 1 - arrive + lift,
    proton,
    center,
    split: release,
    disengage: clear,
  };
}
function residue(i: number) {
  const row = residues[i],
    pieces: T.BufferGeometry[] = row.map((p, j) => sphereAt(p, j === 1 ? 0.086 : 0.066));
  for (let j = 1; j < row.length; j++) {
    const from = j === 4 ? 1 : j - 1;
    pieces.push(strut(row[from], row[j], 0.042));
  }
  if (i === 1) pieces.push(strut(row[10], row[5], 0.042));
  return combined(pieces);
}
// A schematic peptidase below the brush border. The bowl is a visual
// landmark for the second cut, distinct from the surface transporter.
function peptidase() {
  const m = new MarchingCubes(53, spot(0xad596d, 0.079), false, false, 25000);
  m.isolation = 60;
  m.reset();
  for (let i = 0; i < 74; i++) {
    const a = 2 * pi * noise(10 + i),
      d = 0.055 + noise(8.17 + i) * 0.26;
    m.addBall(0.5 + d * cos(a), 0.422 + 0.18 * noise(70 + i) + 0.48 * d, 0.49 + d * sin(a), 0.41, 30);
  }
  m.update();
  m.position.set(0, -5.28, -0.26);
  m.scale.setScalar(2.35);
  return m;
}
export function pept1Scene(): InteriorScene {
  const s = diorama(),
    plane = new T.Plane(v3(0, 0, -1), 0.32);
  brushMembrane(s, plane, 0.32, 8.51);
  const sides = [true, false].map((n) => {
    const paint = spot(n ? 0x348ab9 : 0x259b8f, 0.096);
    paint.side = T.DoubleSide;
    paint.clippingPlanes = [plane];
    const runs = states.carrier.filter((k) => k.n === n);
    return s.add("carrier", new T.Mesh(carrierTrace(runs), paint));
  });
  const lip = spot(0x76f6ce, 0.39);
  const hinges = [states.marker["159"], states.marker["604"], states.marker["57"], states.marker["64"]].map(
    (row) => ({
      marker: s.add("gates", new T.Mesh(new T.SphereGeometry(0.143, 16, 12), lip)),
      path: row.map(point),
    }),
  );
  const pair = residues.map((_, i) =>
    s.add(i ? "phe" : "ala", new T.Mesh(residue(i), spot(i ? 0xffc568 : 0xffedab, 0.3))),
  );
  const bond = s.add("link", new T.Mesh(strut(tip, other, 0.079), spot(0xff503c, 0.62)));
  const ends = s.add("ala", new T.Mesh(new T.SphereGeometry(0.068, 16, 14), spot(0xff7a51, 0.34)));
  const h = new T.Group();
  s.group.add(h);
  s.add("proton", new T.Mesh(new T.SphereGeometry(0.172, 18, 15), spot(0x9967f3, 0.37)), h);
  for (let i = 0; i < 2; i++) {
    const mark = s.add("proton", new T.Mesh(new T.BoxGeometry(0.18, 0.038, 0.035), spot(0xfff1ff, 0.6)), h);
    mark.position.z = 0.17;
    mark.rotation.z = i * pi * 0.5;
  }
  const enzyme = s.add("peptidase", peptidase());

  return {
    group: s.group,
    dispose: s.dispose,
    pick(ray) {
      const hits = ray
        .intersectObjects(s.group.children, true)
        .filter(
          (h) =>
            h.object instanceof T.Mesh &&
            h.object.visible &&
            !(h.object.material.clippingPlanes as T.Plane[] | null)?.some(
              (p) => p.distanceToPoint(h.point) < 0,
            ),
        );
      return hits[0]?.object.name;
    },
    update(_f, _dt, _breath, target, opening, t = 0.14, _late, study) {
      const q = crossingAt(t, !!study?.blocked);
      plane.constant = 4.06 - 3.93 * opening;
      // 7PN1 (empty), 7PMX (loaded), 7PMW (closed) in a common frame.
      // The subsequent swing toward the cytoplasm is an illustration.
      sides.forEach((m, index) => {
        m.morphTargetInfluences![0] = q.outer;
        m.morphTargetInfluences![1] = q.seal;
        const turn = (index === 0 ? -0.265 : 0.138) * q.open;
        m.rotation.z = turn;
        m.position.x = Math.sin(turn) * 0.51;
      });
      hinges.forEach(({ marker, path }, j) => {
        marker.position
          .copy(path[1])
          .multiplyScalar(1 - q.outer - q.seal)
          .addScaledVector(path[0], q.outer)
          .addScaledVector(path[2], q.seal);
        const side = sides[j === 1 ? 1 : 0];
        marker.position.applyEuler(side.rotation).add(side.position);
      });
      const magnify = 1.81 + 0.51 * (1 - q.arrive + q.leave);
      for (const m of [...pair, bond]) {
        m.scale.setScalar(magnify);
        m.position.copy(q.center);
      }
      bond.visible = q.split < 0.05;
      pair[0].position.add(v3(-1.46, -0.36, 0.54).multiplyScalar(q.split));
      pair[1].position.add(v3(1.52, 0.25, 0.4).multiplyScalar(q.split));
      ends.visible = q.split > 0.04;
      ends.position
        .copy(pair[0].position)
        .addScaledVector(tip, magnify)
        .add(v3(0.083, -0.121, 0.13));
      h.position.copy(q.proton);
      enzyme.position.y =
        -5.13 + 0.39 * smooth(0.68, 0.812, t) * (1 - q.disengage) * (study?.blocked ? 0 : 1);
      s.focus(target === "link" && !bond.visible ? "" : target);
    },
  };
}
