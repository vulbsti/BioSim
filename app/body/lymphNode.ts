import * as T from "three";
import { type Section } from "./cells";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { v3, tissue, diorama, sin, cos, noise, type InteriorScene } from "./tissue";
import { contour, section, incision } from "./incision";
import { nodeSurface, follicles, sinuses } from "./nodeSinus";
import { venule } from "./venule";
import { patrolAt } from "../simulation/patrol";

function dendritic(d: Section) {
  const ochre = tissue(0xdfb079, "vessel", 0.39, 4.57, 0.004);
  for (const [x, y] of [
    [-0.852, 2.674],
    [1.12, -0.79],
    [-2.972, -1.31],
  ]) {
    const g = new T.SphereGeometry(1, 92, 47),
      p = g.getAttribute("position");
    const processes = Array.from({ length: 11 }, (_, i) => i * 0.571 + 0.423 * noise(x + y + i));
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i),
        b = p.getY(i),
        c = p.getZ(i);
      let r = 0.51 + 0.061 * sin(8 * a + 4 * b) * sin(12 * c);
      for (const theta of processes)
        r +=
          (0.228 + 0.207 * sin(theta * 7 + x)) * Math.pow(Math.max(0, cos(theta) * a + sin(theta) * b), 59);
      p.setXYZ(i, x + r * a, y + r * b, 0.771 + c * 0.481 - 0.212 * r);
    }
    g.computeVertexNormals();
    const stalks: T.BufferGeometry[] = [];
    for (const [i, a] of processes.entries()) {
      const v = v3(cos(a), sin(a), -0.18),
        ortho = v3(-v.y, v.x, 0.073);
      const core = v3(x, y, 0.704);
      const fork = core
        .clone()
        .addScaledVector(v, 0.686)
        .addScaledVector(ortho, 0.127 * cos(i));
      for (const side of [-1, 1]) {
        const bend = fork
          .clone()
          .addScaledVector(v, 0.269)
          .addScaledVector(ortho, 0.153 * side);
        const tip = bend
          .clone()
          .addScaledVector(v, 0.114 + 0.31 * noise(i + 34))
          .addScaledVector(ortho, side * (0.09 + 0.211 * sin(i * 17 + x)));
        stalks.push(
          new T.TubeGeometry(
            new T.CatmullRomCurve3([core, fork, bend, tip]),
            19,
            0.026 + 0.022 * noise(i + 4.36),
            8,
          ),
        );
      }
    }
    d.add("zone", new T.Mesh(g, ochre));
    d.add("zone", new T.Mesh(mergeGeometries(stalks), ochre));
    stalks.forEach((g) => g.dispose());
    d.add(
      "zone",
      new T.Mesh(new T.SphereGeometry(0.288, 19, 12), tissue(0x853750, "fluid", 0.42, 4.55, 0.004)),
    ).position.set(x + 0.085, y, 1.032);
  }
}

export function lymphNodeScene(): InteriorScene {
  const d = diorama(),
    g = nodeSurface(),
    outline = contour(g, "z", 0);
  const paint = tissue(0xca9077, "muscle", 0.46, 2.45, 0.014);
  paint.vertexColors = false;
  const shell = d.add("shell", new T.Mesh(g, paint));
  const edge = d.add("shell", new T.Mesh(new T.BufferGeometry(), tissue(0xa7675f, "vessel", 0.42, 6, 0.025)));
  const plane = new T.Plane(v3(-1, 0, 0)),
    open = incision(shell, edge, plane);
  const flow = sinuses(d);
  // Blood and lymph leave at the hilum, beyond the outline of the
  // cut. Preserve them and the capsule in the closed view.
  const visit = venule(d);
  const artery = new T.CatmullRomCurve3(
    [
      [16, 4.34],
      [13.3, 3.42],
      [9.1, 3.51],
      [6, 4.98],
      [2.6, 5.11],
      [-1.63, 5.94],
      [-3.92, 5.81],
    ].map(([x, y]) => v3(x, y, 0.1)),
  );
  d.add(
    "hev",
    new T.Mesh(new T.TubeGeometry(artery, 86, 0.476, 12), tissue(0xbc3d3c, "vessel", 0.35, 4, 0.01)),
  );
  const external = new Set(d.group.children);
  d.add("zone", new T.Mesh(section(outline), tissue(0x80405c, "vessel", 0.43, 8, 0.02)));
  follicles(d, outline[0]);
  flow.inner();
  dendritic(d);
  const parts = d.group.children.filter((o): o is T.Mesh => o instanceof T.Mesh);
  for (const part of parts) if (!external.has(part)) (part.material as T.Material).clippingPlanes = [plane];
  return {
    group: d.group,
    dispose: d.dispose,
    update(_f, _dt, _b, target, opening, t = 0.27, _i, study) {
      open(opening);
      visit(patrolAt(t, study?.patrol));
      flow.update(t);
      d.focus(target);
    },
    pick(ray) {
      return ray.intersectObjects(parts, false).find(({ object, point }) => {
        if (!object.visible) return false;
        if (object === shell) return point.z <= 0 || point.x >= plane.constant;
        if (object === edge) return point.z >= 0;
        return external.has(object) || point.x <= plane.constant;
      })?.object.name;
    },
  };
}
