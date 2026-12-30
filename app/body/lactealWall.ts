import * as T from "three";
import type { Section } from "./cells";
import { v3, bump, sin, cos, pi, smooth, sheet, tissue } from "./tissue";

// One illustrated intercellular route into a villus lacteal. Keep the
// modeled meal quantities separate from this enlarged, reversible motion.
// The two lips are free between short junctions. No solid tube remains
// behind them. The shaft follows the same curved axis as the lymph flow.
export const lactealRadius = 4.08;
const radius = lactealRadius;
const columns = 84;
const flexRows = 21;
const flexLength = 6.9;
export function lactealWall(
  scene: Section,
  path: T.Curve<T.Vector3>,
  fluid: T.MeshStandardMaterial,
  entry: { u: number; p: T.Vector3; vessel: T.Vector3 },
  parent?: T.Group,
) {
  const length = path.getLength();
  const up = path.getTangentAt(entry.u);
  const offset = entry.p.clone().sub(entry.vessel);
  const height = offset.dot(up);
  const face = offset.projectOnPlane(up).normalize();
  const across = v3().crossVectors(face, up);
  const normal = v3(),
    rotate = new T.Quaternion(),
    p = v3();
  fluid.vertexColors = true;

  const edge = tissue(0xa1e1c6, "vessel", 0.29, parent ? 1.3 : 2.4, parent ? 0.021 : 0.06);
  edge.vertexColors = true;
  edge.transparent = true;
  edge.depthWrite = false;
  edge.opacity = 0.82;

  function side(sign: number) {
    const extent = (sign > 0 ? 1 - entry.u : entry.u) * length;
    // Beside an individual villus the opening can be less than one
    // flex length from the dome. Keep the dome and the shaft fixed.
    const span = Math.min(flexLength, extent);
    const shaft = flexRows + Math.ceil((extent - span) / 0.42);
    // Continue the cell surface into the closed dome of the blind tip.
    const rows = shaft + (sign > 0 ? 15 : 0);
    const g = new T.TubeGeometry(path, rows, radius, columns);
    const surface = g.getAttribute("position") as T.BufferAttribute;
    const colors = new T.BufferAttribute(new Float32Array(3 * surface.count), 3);
    g.setAttribute("color", colors);
    const mesh = scene.add("lymph", new T.Mesh(g, fluid), parent);
    mesh.userData.lactealLip = sign;
    mesh.renderOrder = 11;
    const flex: { i: number; rest: T.Vector3; bend: T.Vector3 }[] = [];
    for (let j = 0; j <= rows; j++) {
      // Closely spaced rings at the free edge, coarser down the shaft.
      const dome = (Math.max(0, j - shaft) * pi) / 30;
      const d =
        j <= flexRows
          ? (span * j) / flexRows
          : j >= shaft
            ? extent
            : span + ((extent - span) * (j - flexRows)) / (shaft - flexRows);
      const u = T.MathUtils.clamp(entry.u + (sign * d) / length, 0, 1);
      const c = path.getPointAt(u),
        axis = path.getTangentAt(u);
      c.addScaledVector(axis, 5.72 * sin(dome));
      rotate.setFromUnitVectors(up, axis);
      for (let k = 0; k <= columns; k++) {
        const i = (sign === 1 ? j : rows - j) * (columns + 1) + k;
        const a = 2 * pi * (k / columns - 0.5),
          x = radius * a;
        normal.copy(face).multiplyScalar(cos(a)).addScaledVector(across, sin(a)).applyQuaternion(rotate);
        // A row of irregular, interlocking, flattened endothelial cells.
        const first = 1 - smooth(0, span, d);
        const along = Math.abs(x);
        const seam =
          (0.45 * sin(5 * a) + 0.2 * sin(10 * a) + 0.09 * sin(17 * a)) *
            (0.16 + 0.84 * smooth(0.9, 4.9, along)) +
          height * smooth(5.6, 2.2, along);
        const s = sign * d + 5.72 * sin(dome);
        const ring = 0.63 * s + 0.48 * cos(4 * a + sin(0.55 * s)) + 0.38 * sin(9 * a - 0.72 * s);
        const edge = 5 * a + 1.35 * sin(0.51 * s + sign) + 0.9 * sin(1.36 * s + 2 * a) + 0.37 * sin(13 * a);
        const margin = Math.min(Math.abs(sin(0.5 * edge)), first + Math.abs(sin(0.5 * ring)));
        const mid = 0.5 + 0.5 * cos(3 * a + 0.29 * s);
        const nucleus = bump(cos(0.5 * (5 * a + sin(0.47 * s))) / 0.39) * bump(cos(0.5 * ring) / 0.47);
        const rim = bump(d / 0.45);
        const tie = bump((along - 5.44) / 0.65) * bump(d / 0.48);
        const relief =
          0.13 * sin(4 * a + 0.43 * s) +
          0.08 * cos(0.79 * s - 5 * a) +
          0.038 * cos(12 * a + 2 * s) +
          0.4 * nucleus -
          0.145 * bump(margin / 0.21) +
          0.13 * rim +
          0.125 * tie;
        // At rest one cell lies slightly beneath its neighbour.
        const shift = first * (seam - 0.41 * sign);
        p.copy(c)
          .addScaledVector(normal, (radius + relief - 0.26 * sign * rim) * cos(dome))
          .addScaledVector(axis, shift);
        surface.setXYZ(i, p.x, p.y, p.z);
        const key =
          0.67 + 0.19 * mid + 0.12 * cos(a * 7 + 0.41 * s) - 0.32 * bump(margin / 0.28) + 0.42 * rim;
        colors.setXYZ(
          i,
          key * (0.71 - 0.5 * nucleus) + 1.92 * tie,
          key * (1.0 - 0.83 * nucleus) + 1.22 * tie,
          key * 1.12 + 0.65 * nucleus + 0.92 * tie,
        );
        if (j < flexRows && along < 5.32) {
          const arch = smooth(5.32, 1.59, along) * first * (span / flexLength);
          // Both cell edges turn inward. Endpoints stay joined.
          const bend = axis.clone().multiplyScalar(sign * (3.51 + 0.16 * cos(3 * a)) * arch);
          bend.addScaledVector(normal, -(sign === 1 ? 0.84 : 0.32) * arch);
          flex.push({ i, rest: p.clone(), bend });
        }
      }
    }
    // The borders use matching wall vertices. Only a narrow collar at
    // the entry is a separate target. The pale attachment patches stay put.
    const collar = sheet(38, 4);
    const band = scene.add("junction", new T.Mesh(collar.g, edge), parent);
    band.renderOrder = 12;
    const first = (sign === 1 ? 0 : rows) * (columns + 1) + (columns - collar.rows) / 2;
    function updateBorder() {
      for (let j = 0, k = 0; j <= collar.rows; j++) {
        const x = j - collar.rows / 2;
        const fixed = bump((Math.abs(x) - 18) / 1.45);
        for (let i = 0; i <= collar.columns; i++, k++) {
          const index = first + j + sign * i * (columns + 1);
          p.fromBufferAttribute(surface, index);
          normal.fromBufferAttribute(g.attributes.normal, index);
          p.addScaledVector(normal, 0.025 + 0.108 * sin((pi * i) / collar.columns));
          collar.points.setXYZ(k, p.x, p.y, p.z);
          const shade = (0.89 + 0.18 * cos(x * 1.54 + sign)) * (1 - (0.53 * i) / collar.columns);
          collar.color.setXYZ(k, shade + fixed * 1.67, shade + 0.58 * fixed, shade - 0.13 * fixed);
        }
      }
      collar.finish();
    }
    g.computeVertexNormals();
    updateBorder();
    return (open: number, tracing: boolean) => {
      band.visible = tracing;
      if (open === last) return;
      for (const { i, rest, bend } of flex) {
        p.copy(rest).addScaledVector(bend, open);
        surface.setXYZ(i, p.x, p.y, p.z);
      }
      surface.needsUpdate = true;
      g.computeVertexNormals();
      g.boundingSphere = null;
      updateBorder();
    };
  }
  const lower = side(-1),
    upper = side(1);
  let last = 0;
  return (time: number | undefined) => {
    const opening = time === undefined ? 0 : smooth(0.497, 0.595, time) * smooth(0.735, 0.665, time);
    lower(opening, time !== undefined);
    upper(opening, time !== undefined);
    last = opening;
  };
}
