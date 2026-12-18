import * as T from "three";
import { diorama, v3, smooth, sin, cos, pi, type InteriorScene } from "./tissue";
import { spot, scatter, type Section } from "./cells";
import { combined, sphereAt, strut } from "./starch";
import { bilayer, traceProtein } from "./ferroportin";
import data from "./aquaporin.json" with { type: "json" };

const nm = (p: number[]) => v3().fromArray(p).multiplyScalar(0.01);
const mean = (p: number[][]) => p.reduce((a, b) => a.add(nm(b)), v3()).divideScalar(p.length);

// Each subunit has an individual pore. Use the two asparagines
// and four groups at the filter as landmarks, not a measured water path.
export const waterCourses = data.map((unit) => {
  const filter = mean(unit.filter),
    middle = mean(unit.npa);
  const out = v3(middle.x, 0, middle.z).normalize();
  middle.addScaledVector(out, -0.264);
  const course = new T.CatmullRomCurve3([
    v3(filter.x, 3.82, filter.z).addScaledVector(out, 0.37),
    v3(filter.x, 1.87, filter.z).addScaledVector(out, 0.04),
    filter,
    middle,
    v3(middle.x, -1.05, middle.z).addScaledVector(out, 0.12),
    v3(middle.x, -1.93, middle.z).addScaledVector(out, 0.46),
    v3(middle.x, -3.88, middle.z).addScaledVector(out, 0.76),
  ]);
  return { course, filter, middle };
});

export function travelPosition(t: number, flat: boolean, unit: number) {
  // A file can move in either direction. Without an imposed gradient
  // the files have only back-and-forth motion and finish where they start.
  const wobble = 0.017 * sin(14 * pi * t + unit * 0.7) * sin(pi * t) + 0.012 * sin(34 * pi * t) * sin(pi * t);
  return flat ? 0.5 + 0.114 * sin(4 * pi * t + (unit * pi) / 2) + wobble : 0.057 + 0.886 * t + wobble;
}

function liquids(scene: Section) {
  const water = scatter(scene, "water", new T.SphereGeometry(1, 17, 12), spot(0x50c5ff, 0.26), 108);
  const tag = scatter(scene, "water", new T.SphereGeometry(1, 22, 16), spot(0xffce0b, 0.81), 1);
  const hydrogen = scatter(scene, "water", new T.SphereGeometry(1, 10, 7), spot(0xe3f7ff, 0.14), 216);
  const p = v3();
  return (t: number, flat: boolean) => {
    for (const [i, { course }] of waterCourses.entries()) {
      const at = travelPosition(t, flat, i);
      const interval = 0.346 / course.getLength();
      for (let j = -24; j <= 24; j++) {
        const f = at + j * interval;
        if (f < 0 || f > 1) continue;
        const special = i === 0 && j === 0;
        const size = (special ? 0.202 : 0.108) * smooth(0, 0.055, f) * smooth(1, 0.951, f);
        course.getPointAt(f, p);
        const fringe = smooth(1.56, 3.68, Math.abs(p.y));
        p.x += fringe * 0.71 * sin(2 * j + i + 7 * t);
        p.z += fringe * 0.49 * cos(17 * t - i + j * 3.4);
        (special ? tag : water).put(p.x, p.y, p.z, size);
        const turn = pi * smooth(0.39, 0.62, f) + 0.28 * sin(f * 13 + j * 21 + t * 18);
        for (const d of [-1, 1]) {
          const phi = turn + d * 0.912;
          const theta = 0.49 * sin(i * 2 + j * 6.4 + t * 28);
          hydrogen.put(
            p.x + size * 0.994 * sin(phi) * cos(theta),
            p.y + size * 0.994 * cos(phi),
            p.z + size * 0.994 * sin(phi) * sin(theta),
            size * 0.517,
          );
        }
      }
    }
    water.end();
    tag.end();
    hydrogen.end();
  };
}
export function aquaporinScene(): InteriorScene {
  const scene = diorama();
  const cut = new T.Plane(v3(0, 0, -1), 5);
  const ribbons: T.Mesh[] = [];
  const lipidPlane = new T.Plane(v3(0, 0, -1), 5);
  const lipids = bilayer(scene, lipidPlane);
  const colors = [0x42b7b1, 0x21496c, 0x426a99, 0x435e8b];
  for (const [i, unit] of data.entries()) {
    const m = spot(colors[i], 0.079);
    m.side = T.DoubleSide;
    m.clippingPlanes = [cut];
    ribbons.push(scene.add("protein", new T.Mesh(traceProtein(unit.body, 1.06), m)));
    for (const [name, pts, color, offset] of [
      ["filter", unit.filter, 0xf36941, 2],
      ["npa", unit.npa, 0xa873f2, 0],
    ] as const) {
      const g = pts.flatMap((a, k) => {
        const end = nm(a),
          start = nm(unit.anchors[k + offset]);
        return [sphereAt(end, 0.113), strut(start, end, 0.052), sphereAt(start, 0.087)];
      });
      scene.add(name, new T.Mesh(combined(g), spot(color, 0.156)));
    }
  }
  const water = liquids(scene);
  return {
    group: scene.group,
    dispose: scene.dispose,
    pick(ray) {
      const hit = ray
        .intersectObjects(
          scene.group.children.filter((o) => o.visible && o.name && o instanceof T.Mesh),
          false,
        )
        .find(({ object, point }) =>
          lipids.some((m) => m === object)
            ? point.z <= lipidPlane.constant
            : !ribbons.includes(object as T.Mesh) || point.z <= cut.constant,
        );
      return hit?.object.name;
    },
    update(_f, _dt, _breath, target, opening, t = 0, _, study) {
      scene.focus(target);
      cut.constant = 4.53 - 2.95 * opening;
      lipidPlane.constant = 5.27 - 4.78 * opening;
      water(t, !!study?.noGradient);
    },
  };
}
