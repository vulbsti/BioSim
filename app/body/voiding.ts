import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { type InteriorScene, diorama, tissue, v3, noise, pi, sin, cos } from "./tissue";
import { contour, incision, section } from "./incision";
import { refine } from "../pulse/refine";
import { bladderScene } from "./bladder";
import { channel, throat, urethralAxis } from "./urethra";
import { voidAt } from "../simulation/voiding";
import { scatter, smallBall } from "./cells";

export function voidingScene(meshes?: BodyMeshes): InteriorScene {
  const d = diorama();
  const { path, origin } = urethralAxis(meshes!.structures.get("FJ3148")!);
  const prostate = refine(meshes!.structures.get("FJ3139")!, 2)
    .translate(0.69, -origin.y, origin.x)
    .rotateY(-pi / 2);
  const reveal = new T.Plane(v3(-1, 0, 0), -23);
  const shellMat = tissue(0xab5447, "muscle", 0.36, 2.1, 0.061);
  shellMat.vertexColors = false;
  const shell = d.add("prostate", new T.Mesh(prostate, shellMat));
  shell.userData.source = "FJ3139";
  const surface = tissue(0xe29670, "mucosa", 0.44, 2.43, 0.074);
  surface.vertexColors = false;
  surface.clippingPlanes = [reveal];
  const plain = tissue(0xc57751, "muscle", 0.39, 3, 0.081);
  plain.vertexColors = false;
  const wall = d.add("prostate", new T.Mesh(new T.BufferGeometry(), plain));
  const slide = incision(shell, wall, reveal);
  const loops = contour(prostate, "z", 0);
  const cap = d.add("prostate", new T.Mesh(section(loops), surface));
  const acini = scatter(d, "prostate", smallBall(), tissue(0xd38567, "vessel", 0.42, 2.7, 0.075), 230);
  acini.mesh.material.clippingPlanes = [reveal];
  const duct = scatter(d, "prostate", smallBall(), tissue(0x954334, "vessel", 0.36, 3, 0.05), 230);
  duct.mesh.material.clippingPlanes = [reveal];
  // Sparse enlarged gland cross-sections on the actual section face.
  for (let i = 0; i < 221; i++) {
    const x = 24 * noise(i + 61) - 7.7,
      y = -3.13 - 14.99 * noise(5.1 * i + 23);
    if (Math.abs(x - 0.25 * y) < 4.07 || ((x - 1.7) / 12.67) ** 2 + ((y + 9) / 8.25) ** 2 > 0.84) continue;
    const r = 0.132 + 0.385 * noise(723 + i);
    acini.put(x, y, 0.065, r, 1.24 * r, 0.117, cos(i * 1.66));
    duct.put(x, y, 0.162, 0.53 * r, 0.62 * r, 0.042, cos(i * 1.66));
  }
  acini.end();
  duct.end();
  const soft = { radius: 0, squeeze: 0 };
  const bladder = bladderScene(soft);
  bladder.group.position.y = 35;
  // One set of lights across both sections.
  for (const obj of bladder.group.children) if (obj instanceof T.Light) obj.visible = false;
  d.group.add(bladder.group);
  const tube = channel(d, path);
  let key = "";
  return {
    group: d.group,
    dispose() {
      bladder.dispose();
      d.dispose();
    },
    pick(ray) {
      const hit = ray.intersectObjects(d.group.children, true).find(({ object, point }) => {
        if (!object.visible || !object.name) return false;
        const x = reveal.constant;
        if (object === shell) return point.x >= x || point.z <= 0;
        if (object === wall) return point.z >= 0;
        if (object.name === "prostate") return point.x <= x;
        return true;
      })?.object.name;
      return hit === "lining" || hit === "ureters" ? "wall" : hit;
    },
    update(f, dt, _, target, opening, t = 0.51, delayed, study) {
      const mode = study?.outflow?.mode ?? "open";
      const start = study?.outflow?.volume ?? f.bladder;
      const id = [t, mode, start, opening, target].join(":");
      if (key === id) return;
      key = id;
      const s = voidAt(start, t, mode);
      slide(opening);
      tube(s, opening);
      soft.radius = throat(s);
      soft.squeeze = s.squeeze;
      bladder.update({ ...f, bladder: s.remaining, voided: s.passed, urine: 0 }, 0, 0, target, opening);
      d.group.userData.stored = s.remaining;
      d.group.userData.passed = s.passed;
      d.focus(target);
    },
  };
}
