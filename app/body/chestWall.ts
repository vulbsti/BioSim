import * as T from "three";
import { detailsFor, type Detail } from "./explore";

export function inWall(p: Detail) {
  return p.key === "bones" && /\brib\b|sternum|manubrium|costal cartilage|xiphoid/i.test(p.name);
}
export function ribTarget(view: string) {
  const [key, id] = view.split("~");
  return key === "chest-wall" ? (id ?? "") : undefined;
}
export function ribView(id: string) {
  return "chest-wall" + (id ? "~" + id : "");
}
// Three *paired sheets* in this atlas, not a measurement at each rib.
export const intercostals = [
  {
    id: "outer",
    right: "FJ1451",
    name: "External intercostals",
    label: "Outer layer",
    work: "Look at the slant down and forward from one rib to the next. These outer muscles help lift the ribs during inhalation.",
  },
  {
    id: "middle",
    right: "FJ1455",
    name: "Internal intercostals",
    label: "Middle layer",
    work: "The fibres slant down and back. Compare with the outer layer. Different parts of this layer help with different phases of breathing.",
  },
  {
    id: "deep",
    right: "FJ1454",
    name: "Innermost intercostals",
    label: "Deep layer",
    work: "These thin strips line the inside of the rib cage. Their fibres follow the middle layer. Look for the gaps along the side.",
  },
] as const;
export function layerNumber(id = "") {
  return intercostals.findIndex((s) => id === s.id || id === s.right || id === s.right + "M") + 1;
}
export function layerName(id: string) {
  const row = intercostals[layerNumber(id) - 1];
  if (!row) return;
  return id === row.id ? row.name : (id.endsWith("M") ? "Left " : "Right ") + row.name.toLowerCase();
}

export function ribWork(name: string, target?: string) {
  const row = intercostals[layerNumber(target) - 1];
  if (row) return row.work;
  if (/eleventh|twelfth/i.test(name))
    return "This floating rib attaches at the back. Rotate toward the side and look for its free end in the abdominal wall.";
  if (/eighth|ninth|tenth/i.test(name))
    return "This lower rib swings out to widen the chest. Its indirect connection to the ribs above is incomplete in this atlas.";
  if (/cartilage/i.test(name))
    return "This flexible strip joins a rib to the breastbone. Follow it as the front of the chest lifts with a breath.";
  if (/manubrium/i.test(name))
    return "The top of the breastbone meets the collarbones and first ribs. Compare its motion with the lower end.";
  if (/xiphoid/i.test(name))
    return "This is the lower tip of the breastbone. The diaphragm attaches behind it. Watch the dome descend as the front of the chest rises.";
  if (/sternum/i.test(name))
    return "This flat bone connects the two sides through flexible cartilage. Turn to the side and watch it move forward as air enters.";
  if (name)
    return "Follow this rib from its joint near the spine around to its front end. As the chest fills, the front lifts and the sides swing outward.";
  return "Drag through a breath. The ribs lift and widen as the diaphragm moves down. Tap a rib or a strip of blue cartilage. The motion illustrates one breath.";
}

const ease = T.MathUtils.smoothstep;
// Shared displacement in atlas mm per illustrative 500 mL breath.
// Keep the posterior joints still. Move the anterior arch up and forward,
// the sides out and the belly forward below the lower costal margin.
export function chestMotion(x: number, y: number, z: number, soft: boolean, out: T.Vector3) {
  const a = Math.abs(x);
  if (y < 910 || y > 1495 || a > 182) return out.set(0, 0, 0);
  const front = ease(z, -66, 97),
    side = ease(a, 15, 133);
  const mobile = Math.max(front, side * 0.92) * (1 - ease(y, 1370, 1495)) * (1 - ease(a, 140, 182));
  const cage = mobile * ease(y, 1040, 1185);
  const belly = soft ? ease(y, 910, 1090) * (1 - ease(y, 1100, 1220)) * front * (1 - ease(a, 115, 175)) : 0;
  return out.set(
    Math.sign(x) * (cage * side * 4.15 + belly * side * 1.5),
    cage * (4.2 * front + 2.15 * side),
    cage * front * 4.3 + belly * 4.5,
  );
}
type Surface = T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
const labels = new WeakMap<T.BufferGeometry, Map<string, number>>();
export function attachChestMotion(mesh: Surface) {
  const g = mesh.geometry,
    points = g.getAttribute("position");
  const tags = new Map<string, number>();
  const data = new Int8Array(points.count * 4);
  labels.set(g, tags);
  const soft = mesh.name !== "bones";
  if (!soft || mesh.name === "muscle") {
    const index = g.index!;
    for (const part of detailsFor(g)) {
      const layer = soft ? layerNumber(part.id) : 0;
      if (!layer && !inWall(part)) continue;
      const number = layer
        ? layer * (part.id.endsWith("M") ? -1 : 1)
        : (tags.size + 1) * (/cartilage/i.test(part.name) ? -1 : 1);
      tags.set(part.id, number);
      for (let j = part.start; j < part.start + part.count; j++) data[4 * index.getX(j) + 3] = number;
    }
  }
  const v = new T.Vector3();
  for (let i = 0; i < points.count; i++) {
    const j = 4 * i;
    if (!soft && !data[j + 3]) continue;
    chestMotion(points.getX(i), points.getY(i), points.getZ(i), soft, v);
    data[j] = Math.round(v.x * 16);
    data[j + 1] = Math.round(v.y * 16);
    data[j + 2] = Math.round(v.z * 16);
  }
  const shift = new T.Int8BufferAttribute(data, 4);
  g.setAttribute("chestShift", shift);
  const rest = mesh.getVertexPosition.bind(mesh);
  const state = mesh.material.uniforms.chestMotion;
  // Walking, when present, follows this transform on both CPU and GPU.
  mesh.getVertexPosition = (i, p) => {
    rest(i, p);
    if (state.value.x) p.addScaledVector(v.fromBufferAttribute(shift, i), state.value.x / 16);
    return p;
  };
}
export function ribIndex(g: T.BufferGeometry, id: string) {
  return labels.get(g)?.get(id) ?? 0;
}
