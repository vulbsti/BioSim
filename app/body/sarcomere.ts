import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { diorama, type InteriorScene, v3, noise, pi, sin, cos, smooth } from "./tissue";
import { scatter, smallBall, spot, type Section } from "./cells";
import { thickY, layers, lattice } from "./actomyosin";
import { sarcomereAt, type Band } from "./contraction";

// The discs end one repeat. The springs join each half of the stationary
// thick filaments to the sliding boundary on the same side.
export function supports(scene: Section) {
  const wires: T.BufferGeometry[] = [];
  for (let j = 0; j < 8; j++) {
    const points = Array.from({ length: 51 }, (_, k) => {
      const u = k / 50;
      return v3(
        0.142 * sin(8 * pi * u + pi * (j % 2)),
        9.36 * (u - 0.5),
        0.51 - j * 0.46 + 0.094 * sin(17 * u + j * 2),
      );
    });
    wires.push(new T.TubeGeometry(new T.CatmullRomCurve3(points), 75, 0.107, 6));
  }
  for (let j = 0; j < 33; j++) {
    const points = Array.from({ length: 28 }, (_, k) => {
      const t = k / 27;
      return v3(0.19 * cos(t * 6 + j), -4.49 + 0.28 * j + 0.14 * cos(t * pi * 7 + j), 0.59 - t * 3.32);
    });
    wires.push(new T.TubeGeometry(new T.CatmullRomCurve3(points), 32, 0.086, 6));
  }
  const panel = mergeGeometries(wires);
  for (const g of wires) g.dispose();
  const cross = spot(0x944761, 0.054);
  const center = scene.add("mid", new T.Mesh(panel, cross));
  center.scale.set(0.51, 0.68, 0.89);
  const plates = spot(0xc87789, 0.08);
  const ends = [-1, 1].map(() => scene.add("disc", new T.Mesh(panel, plates)));
  const anchor = spot(0xeeac95, 0.082);
  const knobs = scatter(scene, "disc", smallBall(), anchor, 64);
  // Representative linked domains in two compliant strands. Avoid
  // implying that the protein is a literal metal spring.
  const sections: T.BufferGeometry[] = [];
  const piece = new T.SphereGeometry(1, 7, 5);
  for (const sign of [-1, 1]) {
    const segment = (t: number) =>
      v3(t * 5, 0.1 * sin(11 * t + sign) + sign * (0.092 + 0.039 * cos(45 * t)), 0.12 * cos(34 * t + sign));
    const centers = Array.from({ length: 24 }, (_, i) => segment(i / 23));
    sections.push(new T.TubeGeometry(new T.CatmullRomCurve3(centers), 64, 0.026, 5));
    for (const [k, p] of centers.entries()) {
      sections.push(
        piece
          .clone()
          .scale(0.112, 0.086, 0.075)
          .rotateZ(0.82 * sin(k))
          .translate(p.x, p.y, p.z),
      );
    }
  }
  const helix = mergeGeometries(sections);
  piece.dispose();
  for (const g of sections) g.dispose();
  const titin = spot(0xf7b972, 0.068);
  const springs: T.Mesh[] = [];
  for (const side of [-1, 1])
    for (const y of thickY)
      for (const z of layers) {
        const obj = scene.add("titin", new T.Mesh(helix, titin));
        obj.position.set(7.8 * side, y, z);
        if (side < 0) obj.rotation.y = pi;
        springs.push(obj);
      }
  return (b: Band) => {
    const d = b.span * 5;
    for (const [k, m] of ends.entries()) {
      m.position.x = k ? d : -d;
      for (let j = 0; j < 4; j++)
        for (const z of layers) {
          const y = -4.2 + 2.8 * j;
          knobs.put(m.position.x, y, z, 0.38, 0.39, 0.43);
        }
    }
    for (const spring of springs) spring.scale.x = (d - 7.8) / 5;
    knobs.end();
  };
}
export function calcium(scene: Section) {
  const glints = scatter(scene, "calcium", smallBall(), spot(0x72ffcd, 0.76), 84);
  return (b: Band) => {
    const h = b.calcium ?? 0;
    if (h > 0)
      for (const sign of [-1, 1])
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 6; k++) {
            const r = 0.119 * smooth(0.0, 0.44, h);
            const n = noise(k + j * 6 + sign * 5 + 204);
            const x = sign * (b.span * 5 - 0.92 - k * 1.75) + 0.25 * (1 - h) * sin(b.phase * 12 + n);
            const dy = 0.176 + 0.131 * cos(j + k + n);
            glints.put(x, -4.2 + j * 2.8 + dy + 0.64 * (1 - h) * sin(k), 0.235 + (1 - h) * (0.56 + n), r);
          }
    glints.end();
  };
}
export function sarcomereScene(): InteriorScene {
  const scene = diorama(),
    { group, pick, dispose } = scene;
  const pull = lattice(scene),
    mount = supports(scene),
    signal = calcium(scene);
  return {
    group,
    pick,
    dispose,
    update(_f, _dt, _breath, target, _opening, phase = 0, _late, study) {
      const b = sarcomereAt(phase, study?.knee);
      pull(b, target);
      mount(b);
      signal(b);
      scene.focus(target);
    },
  };
}
