import * as T from "three";
import type { Section } from "./cells";
import { v3, bump, sin, cos, pi, sheet, tissue } from "./tissue";

// Fenestrae are small windows in flattened endothelium. Show one
// enlarged, open pore facing the absorbing cell. This is a fixed piece
// of the wall, independent of the sample or the direction of playback.
export function capillaryWall(
  scene: Section,
  tube: T.Mesh<T.TubeGeometry>,
  entry: { u: number; p: T.Vector3; vessel: T.Vector3 },
) {
  const patch = capillarySleeve(scene, tube.geometry.parameters, entry);
  return {
    ...patch,
    show(active: boolean) {
      tube.visible = !active;
      patch.show(active);
    },
  };
}

export function capillarySleeve(
  scene: Section,
  { path, radius }: { path: T.Curve<T.Vector3>; radius: number },
  entry: { u: number; p: T.Vector3; vessel: T.Vector3 },
  parent?: T.Group,
) {
  const axis = path.getTangentAt(entry.u);
  const radial = entry.p.clone().sub(entry.vessel);
  const along = path.getLength(),
    at = entry.u * along + radial.dot(axis);
  const face = radial.projectOnPlane(axis).normalize();
  const side = v3().crossVectors(face, axis);
  const rotation = new T.Quaternion(),
    n = v3(),
    p = v3();
  const outer = 2.08;
  function surface(x: number, y: number, r = 0) {
    const u = T.MathUtils.clamp((at + y) / along, 0, 1);
    rotation.setFromUnitVectors(axis, path.getTangentAt(u));
    n.copy(face)
      .multiplyScalar(cos(x / radius))
      .addScaledVector(side, sin(x / radius))
      .applyQuaternion(rotation);
    return path.getPointAt(u, p).addScaledVector(n, radius + r);
  }
  const wall = tissue(0x9c364e, "vessel", 0.39, parent ? 0.92 : 1.7, parent ? 0.014 : 0.09);
  wall.vertexColors = true;
  wall.opacity = 0.287;
  wall.transparent = true;
  wall.depthWrite = false;
  const edge = tissue(0xfe9c7d, "vessel", 0.26, parent ? 1.2 : 2.4, parent ? 0.015 : 0.06);
  edge.vertexColors = true;
  edge.transparent = true;
  edge.depthWrite = false;
  edge.opacity = 0.93;

  // Run two sheets from the actual rim to either end of the vessel.
  // Outside the pore their end rows meet. No transparent disc spans it.
  function sleeve(sign: number) {
    const length = sign === 1 ? along - at : at;
    const band = sheet(22 + Math.ceil(length / 1.75), 64);
    const mesh = scene.add("blood", new T.Mesh(band.g, wall), parent);
    mesh.renderOrder = 6;
    for (let j = 0; j <= band.columns; j++) {
      // The 32 central columns share vertices with the circular lip.
      const k = (j - 32) / 16,
        a = (k * pi) / 2;
      const x =
        Math.abs(k) <= 1
          ? outer * sin(a)
          : Math.sign(k) * (outer + (Math.abs(k) - 1) * (pi * radius - outer));
      const end = Math.abs(k) < 1 ? outer * cos(a) : 0;
      for (let i = 0; i <= band.rows; i++) {
        const t = i / band.rows;
        const y = sign * (end + (length - end) * t * (0.35 + 0.65 * t));
        // A shallow ridge where elongated cells abut. Thin near the opening.
        const seam = bump((2.75 * sin((x / radius) * 1.5 + 0.23 * sin(y * 0.58) + 0.11 * y) + 0.22) * 4.3);
        const swell =
          bump((x + 0.98) / 1.35) * bump((y + 6.3) / 2.38) + bump((x - 3) / 1.4) * bump((y - 7.8) / 2.8);
        const ridge = 0.067 * seam + 0.23 * swell;
        surface(x, y, ridge * Math.min(1, Math.max(0, Math.hypot(x, y) - outer)));
        const idx = i * (band.columns + 1) + j;
        band.points.setXYZ(idx, p.x, p.y, p.z);
        const light = 0.95 + 0.22 * seam - 0.4 * swell;
        band.color.setXYZ(idx, light, light - 0.2 * swell, light + 0.59 * swell);
      }
    }
    band.finish();
    return mesh;
  }
  const before = sleeve(-1),
    after = sleeve(1);
  const lip = sheet(10, 64);
  const rim = scene.add("pore", new T.Mesh(lip.g, edge), parent);
  rim.renderOrder = 7;
  rim.userData.poreFace = face;
  for (let j = 0; j <= lip.columns; j++) {
    const a = (j * 2 * pi) / lip.columns;
    for (let i = 0; i <= lip.rows; i++) {
      const v = i / lip.rows;
      const r = outer - (0.583 + 0.04 * sin(5 * a) + 0.024 * cos(11 * a)) * sin(v * pi * 0.63);
      surface(r * cos(a), r * sin(a), 0.158 * sin(v * pi * 1.4));
      const idx = i * (lip.columns + 1) + j;
      lip.points.setXYZ(idx, p.x, p.y, p.z);
      const ridge = 0.57 + 0.52 * sin(pi * v) + 0.08 * cos(a * 17 + v);
      lip.color.setXYZ(idx, ridge, ridge * (0.5 + 0.51 * v), ridge * (0.56 + 0.59 * v));
    }
  }
  lip.finish();
  return {
    rim,
    wall,
    show(active: boolean) {
      before.visible = after.visible = rim.visible = active;
    },
  };
}
