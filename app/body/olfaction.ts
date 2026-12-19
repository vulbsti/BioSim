import * as T from "three";
import { diorama, v3, pi, sin, cos, smooth, sheet, tissue, noise, bump, type InteriorScene } from "./tissue";
import { type Section, scatter, smallBall } from "./cells";
import { threads } from "./olfactoryCilia";
import { surface, fibers } from "./olfactoryFibers";
import { plate } from "./cribriform";
import { olfactionAt } from "./olfactionSignal";

// Broad, nucleated apical bodies taper into slender basal feet.
// Cutting back the near row exposes the sensory cells in place.
function support(s: Section) {
  const clothing = tissue(0xffded1, "edge", 0.32, 1.98, 0.066);
  const near: { mesh: T.Mesh; from: number; until: number }[] = [];
  const nuc = new T.Color(0x7b434c),
    tone = new T.Color();
  const hair = scatter(s, "support", smallBall(), tissue(0xf0aa7c, "vessel", 0.29, 3.6, 0.075), 720);
  const basal = scatter(
    s,
    "support",
    new T.SphereGeometry(1, 16, 11),
    tissue(0xb96877, "vessel", 0.37, 2, 0.084),
    120,
  );
  const centers = scatter(s, "support", smallBall(), tissue(0x713752, "vessel", 0.42, 3.7, 0.071), 120);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 16; i++) {
      const seed = i + 17 * j;
      const nearFace = j === 3;
      const x = 5.47 * (i - 7.5) + 0.55 * sin(seed + 2.15 * j);
      const z = (nearFace ? 11.37 : -12 + 5.44 * j) + 0.28 * sin(i * 8.1);
      const y0 = surface(x, z);
      const g = sheet(34, 17);
      const base = new T.Color([0xe39772, 0xbe7470, 0xe78f76, 0xd08075, 0xd09472][seed % 5]);
      const center = 0.213 + 0.095 * noise(seed + 0.39);
      for (let u = 0; u <= g.rows; u++) {
        const t = u / g.rows;
        const wide = 1 - 0.64 * smooth(0.29, 0.67, t) + 0.23 * bump((t - 0.892) / 0.12);
        const r = (0.53 + 2.58 * wide) * smooth(0, 0.086, t) ** 0.345 * smooth(1, 0.928, t) ** 0.445;
        const p = v3(x + 1.59 * sin(6 * t + seed) * t, y0 + (14.44 - y0) * t, z + 0.66 * cos(seed + 6.2 * t));
        for (let w = 0; w <= g.columns; w++) {
          const k = u * (g.columns + 1) + w,
            theta = (w / g.columns) * 2 * pi;
          const dist = Math.hypot(sin(theta * 0.5) / 0.405, (t - center) / 0.106);
          const dark = 1 - smooth(0.78, 1.05, dist);
          const d = r * (0.973 + 0.063 * sin(6 * theta + t * 3 + seed) + 0.074 * dark);
          g.points.setXYZ(k, p.x + d * sin(theta), p.y, p.z + d * cos(theta));
          tone
            .copy(base)
            .lerp(nuc, 0.834 * dark)
            .multiplyScalar(
              (0.89 + 0.18 * cos(theta) + 0.063 * sin(13 * theta + 6 * t)) * (0.68 + 0.32 * wide),
            );
          g.color.setXYZ(k, tone.r, tone.g, tone.b);
        }
      }
      g.finish();
      const m = s.add("support", new T.Mesh(g.g, clothing));
      if (nearFace) {
        const k = Math.abs(x) / 45;
        near.push({ mesh: m, from: 0.025 + k * 0.731, until: 0.269 + k * 0.731 });
      } else {
        for (let h = 0; h < 11; h++) {
          const a = h * 2.4,
            r = 2.07 * Math.sqrt(h / 11);
          hair.put(
            x + r * cos(a),
            y0 - 0.12,
            z + r * sin(a),
            0.151,
            0.56 + 0.75 * noise(seed + h),
            0.14,
            0.26 * sin(a + seed),
          );
        }
      }
    }
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 20; i++) {
      const n = i * 5 + j;
      const x = (i - 9.5) * 4.4 + 0.68 * sin(n * 7.1);
      const z = -12 + 3.99 * j + 0.28 * sin(i + n);
      const y = 12.42 + 1.41 * noise(n + 0.39);
      const scale = 1.82 + 0.533 * noise(n + 0.87);
      basal.put(x, y, z, scale, scale * 1.14, scale * 0.92, 0.61 * cos(n));
      centers.put(x, y, z + scale * 0.647, scale * 0.51, scale * 0.62, scale * 0.32, 0.53 * cos(n));
    }
  hair.end();
  basal.end();
  centers.end();
  let was = -1;
  return (open: number) => {
    if (was === open) return;
    was = open;
    for (const { mesh, from, until } of near) {
      const left = 1 - smooth(from, until, open);
      mesh.visible = left > 0.005;
      // This row stands in front of the fixed neurons, around z = 11.
      mesh.scale.z = left;
      mesh.position.z = (1 - left) * 6.47;
      mesh.scale.x = 0.35 + left * 0.65;
      const bounds = mesh.geometry.boundingBox;
      if (!bounds) mesh.geometry.computeBoundingBox();
      const b = mesh.geometry.boundingBox!;
      mesh.position.x = (b.max.x + b.min.x) * 0.5 * (1 - mesh.scale.x);
    }
  };
}
// A cut back wall keeps connective tissue behind the nerve bundles.
function deepWall(s: Section) {
  const layer = sheet(74, 36),
    tone = new T.Color(0xe29883);
  for (let i = 0; i <= layer.rows; i++)
    for (let j = 0; j <= layer.columns; j++) {
      const x = 88 * (i / layer.rows - 0.5),
        t = j / layer.columns;
      const y = 12.25 + t * 15.84;
      const edge = 1 + 0.18 * cos(0.33 * x + 0.127 * y);
      const z = -5.32 + edge * (0.91 * cos(0.165 * x + 1.21 * t) + 0.28 * sin(0.529 * x + 0.532 * y));
      const k = i * (layer.columns + 1) + j;
      const shade =
        (0.48 + 0.11 * cos(0.39 * x + 0.79 * y) + 0.06 * sin(0.7 * x - 0.37 * y)) * smooth(1, 0.88, t);
      layer.points.setXYZ(k, x, y, z);
      layer.color.setXYZ(k, tone.r * shade, tone.g * shade, tone.b * shade);
    }
  layer.finish();
  s.add("", new T.Mesh(layer.g, tissue(0xe38684, "mucosa", 0.47, 1.73, 0.169)));
}
export function smellCells(): InteriorScene {
  const s = diorama();
  const openWall = support(s),
    activity = fibers(s),
    film = threads(s);
  plate(s);
  deepWall(s);
  let was = -1,
    pinched = false;
  return {
    group: s.group,
    pick: s.pick,
    dispose: s.dispose,
    update(_f, _dt, _b, target, open, t = 0.75, _delay, study) {
      openWall(open);
      if (was !== t || pinched !== !!study?.blocked) {
        pinched = !!study?.blocked;
        was = t;
        const q = olfactionAt(t, pinched);
        activity(q);
        film(q);
      }
      s.focus(target);
    },
  };
}
