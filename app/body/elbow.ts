import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { refine } from "../pulse/refine";
import { turningTissue, rotateRadius } from "./forearm";
import { upperLimb, limbSource, turnParts } from "./elbowStudy";
import { movementFocus } from "./legMuscles";
import { bump, cos, sin, smooth, noise, pi, v3, diorama, tissue, type InteriorScene } from "./tissue";

// Fit a common flexion axis through the two rounded ends on this
// atlas humerus, in mm. Each side faces the camera on its lateral side.
// Use the source for that side, including the wrist and finger bones.
function frame(left: boolean) {
  const front = left ? -1 : 1;
  const z = v3(-0.16, 0.18, 1).normalize();
  const x = v3(11, 266, -40).cross(z).normalize(),
    y = z.clone().cross(x);
  const axes = new T.Matrix4().makeBasis(x, y, z).transpose();
  const local = new T.Matrix4().set(0, 0, 1, 30.65, 0, 1, 0, -1122.25, -front, 0, 0, -211, 0, 0, 0, 1);
  return new T.Matrix4().makeScale(front, 1, 1).multiply(axes).multiply(local);
}

function arm(parts: BodyMeshes | undefined, left: boolean, turning: boolean) {
  const d = diorama(),
    upper = new T.Group(),
    lower = new T.Group(),
    axes = frame(left);
  d.group.add(upper);
  upper.add(lower);
  const sign = left ? -1 : 1;
  if (turning) upper.rotation.set(0, -sign * (pi * 0.5 - 0.17), -sign * (pi * 0.5 - 0.266), "ZYX");
  const blend = turning ? turningTissue(parts, axes, left) : undefined;
  const movers: ((rad: number) => void)[] = [];
  const layers: { mesh: T.Mesh; mat: T.MeshStandardMaterial; muscle: boolean }[] = [];
  let distal: ((alpha: number) => void) | undefined;
  for (const site of turning ? turnParts : upperLimb)
    for (const source of site.ids) {
      const id = limbSource(source, left);
      const g = parts?.structures.get(id);
      if (!g) continue;
      const { span, tone } = site;
      const muscle = span !== "shoulder" && span !== "hand";
      const front = span === "front" || span === "deep";
      const back = span === "back";
      const moving = muscle && span !== "arm";
      const wrist = span === "wrist";
      const geo = refine(
        g,
        front || back || ["radius", "ulna", "humerus", "brachioradialis"].includes(site.id) ? 2 : 1,
      ).applyMatrix4(axes);
      const pos = geo.getAttribute("position") as T.BufferAttribute;
      const components = site.id === "biceps" ? 4 : 3;
      const colors = new T.BufferAttribute(new Float32Array(components * pos.count), components),
        v = v3();
      const mat = tissue(tone, muscle ? "muscle" : "vessel", muscle ? 0.37 : 0.5, 0.35, muscle ? 0.15 : 0.1);
      mat.vertexColors = true;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const y = v.y;
        const end = front
          ? 1 - smooth(3, 76, y)
          : back
            ? 1 - smooth(19, 87, y)
            : wrist || site.id === "brachioradialis"
              ? 1 - smooth(-241, -145, y)
              : 0;
        const tendon = muscle ? end : 0;
        const streak =
          0.92 + 0.04 * noise(i) + 0.057 * sin(v.x * 1.8 + v.z * 1.23 + 0.19 * y + sin(0.038 * y));
        colors.setXYZ(i, streak + 0.31 * tendon, streak + 5.32 * tendon, streak + 7.6 * tendon);
      }
      if (site.id === "biceps") {
        // The reference stores both heads' common distal strip on
        // this mesh. When the short head is selected keep that strip
        // visible on the very same moving triangles.
        const weights = new Float32Array(pos.count);
        for (let i = 0; i < pos.count; i++) {
          weights[i] = smooth(8, 42, pos.getY(i));
          colors.setW(i, 1);
        }
        let old = 1;
        distal = (alpha) => {
          if (old === alpha) return;
          old = alpha;
          for (let i = 0; i < pos.count; i++) colors.setW(i, 1 - (1 - alpha) * weights[i]);
          colors.needsUpdate = true;
        };
      }
      geo.setAttribute("color", colors);
      const mesh = d.add(
        site.id,
        new T.Mesh(geo, mat),
        span === "hand" && (!turning || site.id !== "ulna") ? lower : upper,
      );
      layers.push({ mesh, mat, muscle });
      if (!moving) continue;
      if (blend) {
        movers.push(blend(geo, site.id));
        continue;
      }
      const base = pos.clone(),
        w = v3();
      movers.push((rad) => {
        const c = cos(rad),
          s = sin(rad),
          fraction = Math.max(0, rad / 1.8);
        const deep = span === "deep";
        const dx = deep ? 7 : 16,
          dy = deep ? -38 : -40;
        const ax = dx * c - dy * s - dx,
          ay = dx * s + dy * c - dy;
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(base, i);
          const x = sign * v.x,
            y = v.y;
          const mix = front
            ? 1 - smooth(-39, deep ? 75 : 145, y)
            : span === "elbow"
              ? 1 - smooth(-25, 10, y)
              : 1 - smooth(-39, 12, y);
          if (front) {
            // Keep the tendon with its insertion and shorten the belly
            // above it. The bow and thickening are illustrative.
            const bulk = fraction * bump((y - 125) / 67) * (deep ? 0.28 : 1);
            const fixed = 1 - smooth(-41, -32, y);
            const toward = deep ? mix * mix : mix;
            w.set(
              x + toward * ax + bulk * (7 + 0.31 * (x - 13)),
              y + mix * ay + bulk * 6,
              v.z * (1 + 0.21 * bulk),
            );
            w.x += (c * x - s * y - w.x) * fixed;
            w.y += (s * x + c * y - w.y) * fixed;
          } else if (back) {
            // The extensor tendon turns round the back of the joint.
            const arc = 21 * rad;
            // Lengthen the tissue leading to the point of the elbow. Around
            // the humerus its path follows the curve instead of a chord.
            const distance = y + arc * Math.min(1, Math.max(0, y / 128));
            const angle = Math.max(0, rad - Math.max(0, distance) / 21);
            const h = distance < 0 ? y : Math.max(0, distance - arc);
            w.set(cos(angle) * x - sin(angle) * h, sin(angle) * x + cos(angle) * h, v.z);
          } else if (site.id === "brachioradialis") {
            // Bend the line from the lateral arm to the distal radius.
            const u = Math.max(0, Math.min(1, (70 - y) / 160)),
              v0 = 1 - u;
            const k0 = 2 * v0 * u,
              k1 = u * u;
            const off = x - (15 - 0.34 * y);
            const a = rad * u;
            const mx = 18 * cos(0.5 * rad) + 10 * sin(0.5 * rad),
              my = 18 * sin(0.5 * rad) - 10 * cos(0.5 * rad);
            w.set(
              x + k0 * (mx - 18) + k1 * (45.6 * c + 90 * s - 45.6) + (cos(a) - 1) * off,
              y + k0 * (my + 10) + k1 * (45.6 * s - 90 * c + 90) + sin(a) * off,
              v.z * (1 + fraction * k0 * 0.22),
            );
            if (y < -90) w.set(c * x - s * y, s * x + c * y, v.z);
          } else {
            w.set(c * x - s * y, s * x + c * y, v.z);
            w.x = x + (w.x - x) * mix;
            w.y = y + (w.y - y) * mix;
          }
          pos.setXYZ(i, sign * w.x, w.y, w.z);
        }
        pos.needsUpdate = true;
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
      });
    }
  const muscular = new Set(layers.filter((l) => l.muscle).map((l) => l.mesh.name));
  const { pick, focus } = movementFocus(d);
  let last = NaN,
    fade = 0,
    chosen = "";
  return {
    ...d,
    pick(ray: T.Raycaster) {
      if (fade >= 0.82) {
        const hits = ray.intersectObjects(
          layers.filter((l) => !l.muscle || l.mesh.name === chosen).map((l) => l.mesh),
          false,
        );
        return hits[0]?.object.name;
      }
      return pick(ray);
    },
    pose(bend: number, target: string, amount: number) {
      if (last !== bend) {
        const rad = (pi * (bend - (turning ? 0 : 14))) / 180;
        if (turning) rotateRadius(lower, sign, rad);
        else lower.rotation.z = sign * rad;
        for (const move of movers) move(rad);
        last = bend;
      }
      focus(target);
      chosen = target;
      fade = amount;
      if (target !== "short-biceps") distal?.(1);
      for (const { mesh, mat, muscle } of layers) {
        if (mesh.name === target) continue;
        // When a muscle is pinned, the slider still needs to reveal
        // the bones underneath it, including its moving attachment.
        const alpha = muscle
          ? (target?.length ? 0.109 : 1) * (1 - 0.985 * amount)
          : !target
            ? 1
            : 0.109 + (muscular.has(target) ? 0.63 * amount : 0);
        const fading = alpha < 1;
        if (mat.transparent !== fading) {
          mat.transparent = fading;
          mat.depthWrite = !fading;
          mat.needsUpdate = true;
        }
        if (mesh.name === "biceps" && target === "short-biceps") {
          distal?.(alpha);
          mat.opacity = 1;
        } else mat.opacity = alpha;
      }
    },
  };
}

export function elbowScene(parts?: BodyMeshes): InteriorScene {
  const group = new T.Group();
  let current: ReturnType<typeof arm> | undefined,
    side: boolean | undefined,
    turning = false;
  return {
    group,
    pick: (ray) => current?.pick(ray),
    update(_f, _dt, _breath, target, opening, _elapsed, _late, study) {
      const k = study?.elbow;
      if (!k) return;
      if (!current || k.left !== side || turning !== (k.turn !== undefined)) {
        if (current) {
          group.remove(current.group);
          current.dispose();
        }
        side = k.left;
        turning = k.turn !== undefined;
        current = arm(parts, side, turning);
        group.add(current.group);
      }
      current.pose(k.turn ?? k.bend, target, opening);
    },
    dispose() {
      current?.dispose();
    },
  };
}
