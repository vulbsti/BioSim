import * as T from "three";
import { refine } from "../pulse/refine";
import type { BodyMeshes } from "./anatomy";
import { voiceBox } from "./larynx";
import { nasalPassage, panelZ } from "./nasalPassage";
import { facialMargins, softPalate, oralSection } from "./palate";
import { swallowingChest } from "./swallowChest";
import { diorama, tissue, v3, sheet, sin, cos, smooth, pi, type InteriorScene } from "./tissue";
import { bronchialCast, onBranch } from "./bronchialCast";
import { insideBreath } from "./insideBreath";
import { vestibule } from "./airwayFork";
import { current, noseOffset } from "./airCurrent";
import { breathAt } from "./breathing";
import type { Section } from "./cells";

// Bridge the lower edge of the illustrated pharyngeal wall to the voice
// box. At the inlet the posterior wall continues behind the upright leaf.
function lowerThroat(s: Section, root: T.Group, top: T.Vector3[]) {
  const a = sheet(54, top.length - 1);
  const surface = s.add("throat", new T.Mesh(a.g, tissue(0xc86961, "mucosa", 0.34, 1.56, 0.131)), root);
  surface.userData.junction = true;
  const v1 = v3(),
    v2 = v3();
  const join = (bottom: ReturnType<typeof sheet>, cut: number) => {
    // Select the posterior half of the last ring. With the near wall
    // present it spans only the middle half of the vertices in the ring.
    const edge = Math.max(0, (0.5 * pi - cut) / (2 * pi - 2 * cut));
    for (let j = 0; j <= a.columns; j++) {
      const v = j / a.columns;
      const t = bottom.columns * (edge + v * (1 - 2 * edge));
      const q = Math.min(bottom.columns - 1, Math.floor(t));
      const n = bottom.rows * (bottom.columns + 1) + q;
      v1.fromBufferAttribute(bottom.points, n).lerp(v2.fromBufferAttribute(bottom.points, n + 1), t - q);
      const first = top[j];
      for (let i = 0; i <= a.rows; i++) {
        const u = i / a.rows,
          mid = sin(pi * u),
          f = smooth(0, 1, u);
        const k = i * (a.columns + 1) + j;
        const x = first.x + (v1.x - first.x) * f - mid * (0.63 + 0.38 * sin(15 * v + 9 * u));
        const y = first.y + (v1.y - first.y) * u;
        const z = first.z + (v1.z - first.z) * f - mid * (0.3 + 1.6 * sin(v * pi));
        a.points.setXYZ(k, x, y, z);
        const shade = 0.63 + 0.2 * cos(pi * v) ** 2 + 0.047 * cos(u * 9 + v * 11);
        a.color.setXYZ(k, shade, shade * 0.96, shade * 0.91);
      }
    }
    a.finish();
  };
  return { join, surface };
}
// The far side of the throat joins the cut edge of the oral
// lining. Start each row on the reference wall so that the bend stays
// closed when the visitor looks past the palate from above.
function lateralWall(s: Section, parent: T.Group, rim: ReturnType<typeof sheet>) {
  const side = sheet(rim.rows, 34),
    a = v3();
  for (let i = 0; i <= side.rows; i++) {
    const u = i / side.rows;
    a.fromBufferAttribute(rim.points, i * (rim.columns + 1) + Math.floor(rim.columns * 0.5));
    const span = 21 + 6 * smooth(0.2, 0.45, u);
    for (let j = 0; j <= side.columns; j++) {
      const v = j / side.columns,
        k = i * (side.columns + 1) + j;
      const z = a.z + v * (span - 47 - a.z);
      const fold = sin(15 * v - 5 * u + 0.53 * sin(19 * u)) + sin(26 * v + 4 * u) * 0.32;
      const x = a.x + (-20 - a.x) * v + sin(pi * v) * (1.1 * fold + 1.9 * sin(13 * u));
      const y = a.y + v * (2 * sin(8 * u) - 5 * (1 - smooth(0.02, 0.42, u)));
      side.points.setXYZ(k, x, y, z);
      const light = 0.46 + 0.19 * cos(pi * v) + 0.07 * fold;
      side.color.setXYZ(k, light, light * 0.91, light * 0.87);
    }
  }
  side.finish();
  s.add("throat", new T.Mesh(side.g, tissue(0xb1534e, "mucosa", 0.34, 1.35, 0.105)), parent);
}
export function nasalBreath(meshes?: BodyMeshes): InteriorScene {
  const s = diorama(),
    root = new T.Group(),
    upper = new T.Group();
  s.group.add(root);
  root.add(upper);
  upper.position.copy(noseOffset);
  const end: T.Vector3[] = [];
  let top!: ReturnType<typeof sheet>, ring!: ReturnType<typeof sheet>;
  const nose = nasalPassage(s, upper, (wall) => {
    top = wall;
    for (let i = wall.columns + 1; i > 0; i--)
      end.push(
        v3()
          .fromBufferAttribute(wall.points, wall.points.count - i)
          .add(upper.position),
      );
  });
  softPalate(s, upper);
  facialMargins(s, upper, true);
  if (meshes) {
    oralSection(s, meshes, upper, true);
    lateralWall(s, upper, top);
  }
  const { join, surface } = lowerThroat(s, root, end);
  let following = false;
  const inlet = vestibule(s, root, top, noseOffset);
  const chest = swallowingChest(root, meshes);
  const voice = voiceBox(
    s.add,
    (id, label, color, opacity, parent) => {
      const data = meshes?.structures.get("FJ" + id);
      if (!data) return;
      const paint = tissue(color, "vessel", 0.37, 2, 0.086);
      paint.opacity = opacity;
      paint.transparent = opacity < 1;
      paint.depthWrite = opacity === 1;
      const part = s.add(label === "hyoid" ? "throat" : label, new T.Mesh(refine(data, 1), paint), parent);
      part.userData.reference = "FJ" + id;
      return part;
    },
    root,
    (wall, cut) => {
      ring = wall;
      join(wall, cut);
    },
  );
  const main = current(s, root),
    high = current(s, root, true);
  const stage = new T.Group();
  s.group.add(stage);
  stage.add(root);
  const travel = insideBreath(s, stage, upper);
  const point = v3();
  let cut = 0;
  let lumen: ReturnType<typeof bronchialCast> | undefined;
  return {
    group: s.group,
    pick(ray) {
      if (following && lumen) {
        const hit = ray.intersectObject(lumen.wall, false)[0];
        return hit ? lumen.branch(hit) : undefined;
      }
      const lower = chest.intersect(ray);
      for (const hit of ray.intersectObject(root, true)) {
        const m = hit.object;
        if (!(m instanceof T.Mesh) || !m.name || !m.visible || m.material.opacity < 0.056) continue;
        if (["bronchi", "lungs", "diaphragm"].includes(m.name)) continue;
        if (m === lumen?.wall) {
          const code = lumen.branch(hit);
          if (!code || code === "FJ2541") return "airway";
          if (code === "FJ2539") return "right-main";
          if (code === "FJ2450") return "left-main";
          // From the windpipe a ray can pass an entrance and hit a
          // smaller branch beyond it. Select the opening we can see.
          return m.worldToLocal(point.copy(hit.point)).x < 0 ? "right-main" : "left-main";
        }
        if (m.userData.septum && m.worldToLocal(point.copy(hit.point)).z > cut) continue;
        return lower && lower.distance < hit.distance ? lower.object.name : m.name;
      }
      return lower?.object.name;
    },
    update(f, _dt, _breath, target, open, _at, _delayed, study, cycle) {
      const b = cycle ?? breathAt(f, 0.16);
      following = !!study?.bronchus;
      const overview = study?.airwayView === "chest";
      const inside = study?.airwayView === "inside";
      const aperture = inside ? 0 : overview ? 1 : open;
      cut = panelZ(aperture);
      nose({ t: b.phase, roof: 0, smell: 0 }, aperture);
      const atFork =
        inside && (following || target === "right-main" || target === "left-main" || target === "airway");
      s.focus(atFork ? "" : target);
      const motion = {
        fill: b.full,
        flow: b.flow,
        gentleClosure: 0.15 * (1 - cos(2 * pi * (b.phase - 0.18))),
      };
      voice(0, 0, aperture, false, inside ? { ...motion, flow: motion.flow * 0.22, tunnel: true } : motion);
      surface.visible = !inside;
      if (inside) {
        lumen ??= bronchialCast(s, root, ring);
        lumen.update(b, target, study?.bronchus);
      } else lumen?.hide();
      inlet(inside, ring);
      main(b, target);
      high(b, target);
      travel(inside, open, b, study?.bronchus ? onBranch(study.bronchus, open) : undefined);
      chest.update(motion, overview ? "chest" : "neck", target, aperture);
    },
    dispose() {
      chest.dispose();
      s.dispose();
    },
  };
}
