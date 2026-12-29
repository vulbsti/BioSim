import * as T from "three";
import { sheet, tissue, cos, sin, smooth, pi, v3 } from "./tissue";
import type { Section } from "./cells";
import type { Surface } from "./clearance";
import { airwayLining } from "./airwayLining";
import { branches, sleeve, ductLength, ductLayout, outlet } from "./airPockets";

type Wall = (u: number, a: number, loss: number) => number;
type Panel = ReturnType<typeof sheet>;

// The small airway scene compresses intervening generations. Keep an
// open lumen at each end of the transition. Both viewpoints use these
// same surfaces and the same downstream expansion.
export function respiratoryFork(d: Section, point: Surface, lumen: Wall, outer: Wall) {
  const elements = new Map<string, Set<T.Material>>();
  const limbs = [1, -1].map((side) => {
    const arm = side === 1 ? "upper" : "lower";
    const paints = new Set<T.Material>();
    elements.set(arm, paints);
    const section = new T.Group();
    section.name = arm + "-duct";
    d.group.add(section);
    const tilt = side === 1 ? 0.37 : -0.27;
    section.rotation.set(0, side === 1 ? 0.104 : -0.094, tilt);
    const peel = sleeve(d, section, true, true, ductLayout(arm));
    // Keep the next two exits open in both views.
    for (const wall of section.children) if (wall instanceof T.Mesh) wall.material.color.multiplyScalar(0.42);
    const onward = new T.Group();
    section.add(onward);
    const divide = branches(d, onward);
    const recess: T.MeshStandardMaterial[] = [];
    onward.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.material.color.multiplyScalar(o.name === "rims" && o.parent === onward ? 0.46 : 0.86);
        recess.push(o.material);
      }
    });
    section.traverse((child) => {
      if (child instanceof T.Mesh) {
        child.userData.fork = arm;
        paints.add(child.material);
      }
    });
    function panel(
      rows: number,
      cols: number,
      material: T.MeshStandardMaterial,
      detail: string,
      parent = d.group,
    ) {
      const panel = sheet(rows, cols);
      const mesh = d.add("sacs", new T.Mesh(panel.g, material), parent);
      mesh.userData.fork = arm;
      mesh.userData.layer = detail;
      paints.add(material);
      return { panel, mesh };
    }
    // Match the parent rim vertex for vertex and continue its cell relief.
    const { mat: lining, cue } = airwayLining();
    const inside = panel(34, 142, lining, "passage");
    const uv = inside.panel.g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.42 + 0.21 * uv.getX(i), 0.28 + 0.53 * uv.getY(i));
    const coat = panel(34, 142, tissue(0xa73735, "muscle", 0.48, 0.77), "muscle");
    const cuts = [0, 1].map(() => panel(34, 11, tissue(0xd77d69, "edge", 0.41, 0.77), "cut"));
    const cuffs = panel(142, 9, tissue(0xe1856f, "edge", 0.44, 0.84), "cuff");
    const arcAxis = v3(),
      q = v3(),
      dest = v3(),
      tan = v3();
    const tangent = v3(1, 0, 0).applyQuaternion(section.quaternion);

    // Both medial half circles start along the same folded divider.
    // The opposite halves continue the parent's circumference directly.
    function patch(panel: Panel, surface: Wall, arc: number, muscle: boolean) {
      const rows = panel.rows,
        cols = panel.columns;
      for (let j = 0; j <= cols; j++) {
        const a = ((2 * j) / cols - 1) * arc;
        const x = 1 - cos(a),
          seam = sin(a) ** 2;
        if (a >= 0) point(1, side * a, surface(1, side * a, 0), arcAxis);
        else {
          point(1, 0, surface(1, 0, 0), arcAxis);
          point(1, pi, surface(1, pi, 0), q);
          arcAxis.lerp(q, x * 0.5);
          arcAxis.x += (muscle ? 2.75 : -0.61 + 1.17 * cos(3 * a)) * seam;
          // Share an asymmetric saddle and a vertical tangent at its crest.
          arcAxis.y += seam * (0.86 * cos(3.1 * a + 0.4) + 0.42 * sin(5.2 * a - 0.8) + 0.16 * sin(8.1 * a));
        }
        const scale = muscle ? 1.46 : 1;
        const entry = muscle
          ? 0.83 + 0.15 * sin(51 + side * 2 * a)
          : 0.83 + 0.16 * (20 - surface(1, side * a, 0));
        dest.set(0, scale * sin(a), -scale * cos(a)).applyMatrix4(section.matrix);
        const lip = a < 0 ? seam : 0;
        tan.set(21 * (1 - smooth(0, 0.23, lip)), side * lip * 18, 0);
        for (let i = 0; i <= rows; i++) {
          const u = i / rows,
            w = smooth(0, 1, u);
          const k = i * (cols + 1) + j;
          const pulse = sin(pi * u) ** 2;
          const fold = cos(9 * a + 2 * u + 0.24 * sin(16 * a - 7 * u));
          const ridge = (muscle ? 0.18 : 0.39) * fold * pulse * (1 - 0.5 * lip);
          q.copy(arcAxis)
            .lerp(dest, w)
            .addScaledVector(tan, u * (1 - u) ** 2)
            .addScaledVector(tangent, -19 * (1 - u) * u * u);
          q.y += side * ridge * sin(a);
          q.z -= ridge * cos(a);
          panel.points.setXYZ(k, q.x, q.y, q.z);
          const grain = 0.83 + 0.15 * cos(9 * a - 4 * u) + 0.03 * sin(20 * a + 13 * u);
          const join = smooth(0, 0.34, u) + lip * (1 - smooth(0, 0.34, u));
          const patina = grain * (1 - 0.23 * w + 0.084 * cos(14 * u)) * (1 - 0.39 * lip * (1 - u));
          const shade = (entry + (patina - entry) * join) * (muscle ? 1 - 0.38 * w : 0.7 - 0.28 * w);
          panel.color.setXYZ(k, shade, shade * (0.88 + 0.14 * w), shade * (0.94 - 0.071 * w));
        }
      }
      panel.finish();
    }
    const r = v3();
    function join(panel: Panel, offset: (i: number) => number) {
      for (let i = 0; i <= panel.rows; i++) {
        const k = offset(i);
        r.fromBufferAttribute(inside.panel.points, k);
        dest.fromBufferAttribute(coat.panel.points, k);
        for (let j = 0; j <= panel.columns; j++) {
          const h = j / panel.columns,
            index = i * (panel.columns + 1) + j;
          q.copy(r).lerp(dest, h);
          panel.points.setXYZ(index, q.x, q.y, q.z);
          const cells = 1 - smooth(0.17, 0.22, h),
            band = smooth(0.49, 0.57, h) - smooth(0.89, 0.99, h);
          const tint = 0.83 + 0.065 * cos(225 + i * 1.83 + 6 * h) + 0.19 * cells - 0.41 * band;
          panel.color.setXYZ(index, tint + 0.21 * band, tint * (0.68 + 0.25 * cells), tint * 0.72);
        }
      }
      panel.finish();
    }
    let lastArc = 0;
    // Finish each flow cue through the daughter on its own side of
    // the divider. The far end follows the expanding ring of pockets.
    const tail = v3(),
      next = v3();
    const exits = [outlet(-1).matrix, outlet(1).matrix];
    const trace = (s: number, a: number, radius: number, p: T.Vector3) => {
      const k = Math.min(1, s * 2.37);
      point(1, a, radius, p);
      const h = 0.47 * sin(a * 3),
        zz = -0.42 * cos(a);
      const along = ductLength * Math.max(0, 1.73 * Math.min(s, 1) - 0.73);
      tail.set(along, h, zz);
      // Steer to one side of the next ridge before passing it. Keep
      // each stroke on the same route when scrubbing backwards.
      const sign = h >= 0 ? 1 : -1;
      tail.y += sign * 0.24 * smooth(0.82, 1, s);
      if (s > 1) {
        next
          .set(ductLength * smooth(1.13, 1.46, s), h * 0.65, zz * 0.75)
          .applyMatrix4(exits[sign > 0 ? 1 : 0]);
        tail.lerp(next, smooth(1, 1.13, s));
      }
      tail.applyMatrix4(section.matrix);
      p.x += (tail.x - p.x) * k;
      p.y += (tail.y - p.y) * smooth(0, 1, k);
      p.z += (tail.z - p.z) * smooth(0, 1, k);
      return p;
    };
    // The last bend begins on the parent axis and ends tangent to the
    // moving duct. Both the outlet and the eye follow the same breath.
    const path = new T.CubicBezierCurve3();
    function approach(eye: T.Vector3, direction: T.Vector3, fraction: number) {
      path.v0.copy(eye);
      path.v3.set(ductLength * 0.035, 0, 0).applyMatrix4(section.matrix);
      const span = path.v3.x - eye.x;
      path.v1.copy(eye).x += span * 0.33;
      path.v2.copy(path.v3).addScaledVector(tangent, -span * 0.31);
      path.getPoint(fraction, eye);
      path.getTangent(fraction, direction);
    }
    return {
      trace,
      approach,
      update(scale: number, bore: boolean, chosen: string, flow: number, fill: number) {
        const selected = chosen === "upper" || chosen === "lower";
        cue(fill, bore && (!selected || chosen === arm) ? flow : 0);
        if (bore && selected && chosen !== arm) {
          lining.opacity = 0.55;
          lining.depthWrite = true;
          for (const surface of recess) {
            surface.opacity = 0.68;
            surface.depthWrite = true;
          }
        }
        // A transparent mucosa should not expose the silhouette of
        // the external muscle coat when looking down the lumen.
        coat.mesh.visible = cuffs.mesh.visible = !bore;
        divide(true, !bore);
        const arc = pi * (bore ? 1 : 0.536);
        const radius = (side === 1 ? 9.22 : 8.69) * scale;
        // Keep the same proportions from the side, along the lumen and in the magnified duct.
        section.scale.set(radius, side * radius, radius);
        section.position.set(
          side === 1 ? 58.8 : 59.8,
          side * (7.18 + 7.64 * scale),
          side === 1 ? -0.26 : 1.26,
        );
        section.updateMatrix();
        patch(inside.panel, lumen, arc, false);
        patch(coat.panel, outer, arc, true);
        const stride = inside.panel.columns + 1;
        for (const [index, cut] of cuts.entries()) {
          cut.mesh.visible = !bore;
          if (!bore) join(cut.panel, (i) => i * stride + index * (stride - 1));
        }
        join(cuffs.panel, (i) => inside.panel.rows * stride + i);
        if (lastArc !== arc) {
          peel(bore ? 0 : 1);
          lastArc = arc;
        }
      },
    };
  });
  elements.set("sacs", new Set([...elements.values()].flatMap((group) => [...group])));
  return {
    approach(arm: "upper" | "lower", eye: T.Vector3, direction: T.Vector3, fraction: number) {
      limbs[arm === "upper" ? 0 : 1].approach(eye, direction, fraction);
    },
    trace: (s: number, a: number, radius: number, p: T.Vector3) =>
      limbs[sin(a) >= 0 ? 0 : 1].trace(s, a, radius, p),
    select: (name: string) => elements.get(name),
    update(fill: number, tidal: number, bore: boolean, chosen: string, flow: number) {
      const scale = Math.cbrt(0.83 + 0.72 * fill * Math.min(1.19, tidal / 930));
      for (const limb of limbs) limb.update(scale, bore, chosen, flow, fill);
    },
  };
}
