import * as T from "three";
import { diorama, tissue, v3, type InteriorScene } from "./tissue";
import { contour, section } from "./incision";
import { glandSurface, follicleField } from "./thyroidTissue";
import { packedSurface } from "./packedSurface";
import gland from "./thyroidShell.json";
import type { BodyMeshes } from "./anatomy";
import { refine } from "../pulse/refine";
import { thyroidAt } from "../simulation/thyroid";

// BodyParts3D 4.3 FJ3670–72. Two oblique cuts preserve the isthmus
// and expose the long dimension of each lobe. The shell is rebuilt
// for this purpose by scripts/surfaces/thyroid.py. All axes in mm.
export function thyroidShell() {
  return packedSurface(gland.gland);
}
function attach(side: number) {
  const n = v3(0.842 * side, -0.094, 0.532).normalize();
  const x = v3(0, 1, 0).cross(n).normalize(),
    y = n.clone().cross(x);
  return { n, basis: new T.Matrix4().makeBasis(x, y, n) };
}
function skin(g: T.BufferGeometry) {
  const p = g.getAttribute("position"),
    index = g.getIndex()!;
  const parts: number[][] = [[], [], []];
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i),
      b = index.getX(i + 1),
      c = index.getX(i + 2);
    const x = (p.getX(a) + p.getX(b) + p.getX(c)) / 3;
    parts[Math.abs(x) < 4.12 ? 1 : x < 0 ? 0 : 2].push(a, b, c);
  }
  return parts.map((indices) => {
    const part = new T.BufferGeometry();
    part.setAttribute("position", p);
    part.setAttribute("normal", g.getAttribute("normal"));
    part.setIndex(indices);
    return part;
  });
}
export function thyroidScene(body?: BodyMeshes): InteriorScene {
  const d = diorama(),
    g = thyroidShell(),
    pieces: T.Mesh[] = [];
  const time = { value: 0 },
    output = { value: 1 };
  const planes: T.Plane[] = [];
  const sections = [-1, 1].map((side) => {
    const { n, basis } = attach(side);
    const plane = new T.Plane(n.clone().negate(), 17.1);
    planes.push(plane);
    const local = g.clone().applyMatrix4(basis.clone().transpose());
    const face = d.add("follicles", new T.Mesh(new T.BufferGeometry(), follicleField(time, output)));
    pieces.push(face);
    face.quaternion.setFromRotationMatrix(basis);
    return { local, n, plane, face };
  });
  // A lobe includes its working tissue even in a fully open section.
  const onSide = new Map(
    sections.map(({ face }, i) => [i ? "left" : "right", new Set<T.Material>([face.material])]),
  );
  const keys = ["right", "bridge", "left"];
  skin(g).forEach((part, i) => {
    const paint = glandSurface();
    paint.clippingPlanes = planes;
    const mesh = d.add(keys[i], new T.Mesh(part, paint));
    pieces.push(mesh);
  });
  g.dispose();
  const bottom = new T.Plane(v3(0, 1, 0), 33);
  const airway = tissue(0xb69581, "vessel", 0.46, 1.81, 0.044);
  airway.clippingPlanes = [bottom];
  const cartilage = tissue(0xd9bca1, "vessel", 0.51, 1.45, 0.034);
  cartilage.transparent = true;
  cartilage.opacity = 0.39;
  cartilage.depthWrite = false;
  const gold = tissue(0xd99542, "vessel", 0.34, 5, 0.04);
  for (const id of [3673, 3674, 3675, 3676, 2541, 2808, 2440]) {
    const source = body?.structures.get("FJ" + id);
    if (!source) continue;
    const raw = refine(source, id >= 3673 ? 2 : 1).translate(0.65, -1473, 0);
    const [name, mat] =
      id >= 3673
        ? (["calcium", gold] as const)
        : id === 2541
          ? (["trachea", airway] as const)
          : (["cartilage", cartilage] as const);
    pieces.push(d.add(name, new T.Mesh(raw, mat)));
  }
  let last = -1;
  function cut(opening: number) {
    if (last === opening) return;
    last = opening;
    const at = 16.47 - 3.29 * opening;
    for (const { local, n, plane, face } of sections) {
      plane.constant = at;
      const loops = opening > 0 ? contour(local, "z", at) : [];
      face.visible = loops.length > 0;
      if (face.visible) {
        face.position.copy(n).multiplyScalar(at);
        face.geometry.dispose();
        face.geometry = section(loops);
      }
    }
  }
  return {
    group: d.group,
    dispose() {
      for (const { local } of sections) local.dispose();
      d.dispose();
    },
    pick(ray) {
      const hits = ray.intersectObjects(pieces, false).filter(({ object, point }) => {
        if (!object.visible) return false;
        if (keys.includes(object.name)) return planes.every((p) => p.distanceToPoint(point) >= 0);
        return object.name !== "trachea" || point.y >= -33;
      });
      return (hits.find((h) => h.object.name !== "cartilage") ?? hits[0])?.object.name;
    },
    update(_f, _dt, _b, target, opening, t = 0.375, _lag, study) {
      cut(opening);
      const v = thyroidAt(t, study?.thyroid);
      time.value = t * 12.5;
      output.value = v.output;
      d.focus(target, onSide.get(target));
    },
  };
}
