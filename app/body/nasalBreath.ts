import * as T from "three";
import { refine } from "../pulse/refine";
import type { BodyMeshes } from "./anatomy";
import { voiceBox } from "./larynx";
import { nasalPassage, panelZ } from "./nasalPassage";
import { facialMargins, softPalate, oralSection } from "./palate";
import { swallowingChest } from "./swallowChest";
import { diorama, tissue, v3, sheet, sin, cos, smooth, pi, type InteriorScene } from "./tissue";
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
  return (bottom: ReturnType<typeof sheet>, cut: number) => {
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
}
export function nasalBreath(meshes?: BodyMeshes): InteriorScene {
  const s = diorama(),
    root = new T.Group(),
    upper = new T.Group();
  s.group.add(root);
  root.add(upper);
  upper.position.copy(noseOffset);
  const end: T.Vector3[] = [];
  const nose = nasalPassage(s, upper, end);
  softPalate(s, upper);
  facialMargins(s, upper);
  if (meshes) oralSection(s, meshes, upper);
  const join = lowerThroat(s, root, end);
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
    join,
  );
  const main = current(s, root),
    high = current(s, root, true);
  const point = v3();
  let cut = 0;
  return {
    group: s.group,
    pick(ray) {
      const lower = chest.intersect(ray);
      for (const hit of ray.intersectObject(root, true)) {
        const m = hit.object;
        if (!(m instanceof T.Mesh) || !m.name || !m.visible || m.material.opacity < 0.056) continue;
        if (["bronchi", "lungs", "diaphragm"].includes(m.name)) continue;
        if (m.userData.septum && m.worldToLocal(point.copy(hit.point)).z > cut) continue;
        return lower && lower.distance < hit.distance ? lower.object.name : m.name;
      }
      return lower?.object.name;
    },
    update(f, _dt, _breath, target, open, _at, _delayed, study, cycle) {
      const b = cycle ?? breathAt(f, 0.16);
      const overview = study?.airwayView === "chest";
      const aperture = overview ? 1 : open;
      cut = panelZ(aperture);
      nose({ t: b.phase, roof: 0, smell: 0 }, aperture);
      s.focus(target);
      const motion = { fill: b.full, flow: b.flow };
      voice(0, 0, aperture, false, motion);
      main(b, target);
      high(b, target);
      chest.update(motion, overview ? "chest" : "neck", target, aperture);
    },
    dispose() {
      chest.dispose();
      s.dispose();
    },
  };
}
