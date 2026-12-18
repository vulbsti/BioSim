import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { diorama, tissue, type InteriorScene } from "./tissue";
import { pulp, pulpMaterial } from "./pulp";
import { contour, incision, section } from "./incision";

// Local frame in mm, fitted to the principal axes of BodyParts3D FJ2561.
// From the body's left, the notch at the hilum sits just above the center.
const horizontal = new T.Vector3(-0.299, 0.455, -0.839).normalize();
const outward = new T.Vector3(0.948, 0.242, -0.207).normalize();
const upright = outward.clone().cross(horizontal).normalize();
horizontal.crossVectors(upright, outward);
export function splenicFrame(g: T.BufferGeometry) {
  return g
    .clone()
    .translate(-86, -1163, 7)
    .applyMatrix4(new T.Matrix4().makeBasis(horizontal, upright, outward).transpose());
}
export function spleenScene(meshes?: BodyMeshes): InteriorScene {
  const scene = diorama();
  const source = meshes!.get("spleen")!.geometry;
  const g = splenicFrame(source),
    pulse = { value: 0 };
  const reveal = new T.Plane(new T.Vector3(-1, 0, 0), -60);
  const shellPaint = tissue(0x842b42, "muscle", 0.31, 1.16, 0.1);
  shellPaint.vertexColors = false;
  const shell = scene.add("capsule", new T.Mesh(g, shellPaint));
  const wall = scene.add("red", new T.Mesh(new T.BufferGeometry(), pulpMaterial(pulse)));
  const slide = incision(shell, wall, reveal);
  const loops = contour(g, "z", 0);
  const pigment = pulpMaterial(pulse);
  pigment.clippingPlanes = [reveal];
  const surface = scene.add("red", new T.Mesh(section(loops), pigment));
  const base = pulp(scene, loops[0], reveal, pulse);
  const exposed = [surface, ...base.parts];
  const hilum: T.Mesh[] = [];
  for (const id of ["FJ2562", "FJ3640", "FJ3641"]) {
    const q = meshes!.structures.get(id);
    if (!q) continue;
    const hot = id !== "FJ3641";
    const paint = tissue(hot ? 0xa63436 : 0x572445, "vessel", 0.43);
    paint.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, 1), 36), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    hilum.push(scene.add(hot ? "artery" : "vein", new T.Mesh(splenicFrame(q), paint)));
  }
  let beat = 0;
  return {
    group: scene.group,
    pick(ray) {
      // Raycaster sees complete triangles. Use the very same half-spaces
      // as the renderer so an opened wall never steals a tap on the pulp.
      const x = reveal.constant;
      const hit = ray
        .intersectObjects([shell, wall, ...exposed, ...hilum], false)
        .find(({ object, point: p }) => {
          if (!object.visible) return false;
          if (object === shell) return p.x >= x || p.z <= 0;
          if (object === wall) return p.z >= 0;
          if (hilum.includes(object as T.Mesh)) return p.z <= 0 && p.z >= -36;
          return p.x <= x;
        });
      return hit?.object.name;
    },
    update(f, dt, _breath, target, opening) {
      slide(opening);
      beat = (beat + (dt * f.heartRate) / 60) % 100;
      base.update(beat);
      scene.focus(target);
    },
    dispose: scene.dispose,
  };
}
