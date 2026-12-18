import * as T from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { diorama, v3, smooth, type InteriorScene } from "./tissue";
import { spot } from "./cells";
import { traceProtein } from "./ferroportin";
import { combined, sphereAt, strut, starchAt, chain } from "./starch";
import data from "./amylases.json" with { type: "json" };

// A thin envelope over the resolved backbone helps locate the groove.
// The ribbon is the reference trace. The envelope only indicates volume.
export function envelope(
  trace: typeof data.mouth,
  coat: T.MeshStandardMaterial,
  extent = 4.72,
  offset = 1.16,
) {
  const surface = new MarchingCubes(67, coat, false, false, 50000);
  surface.scale.setScalar(extent);
  surface.position.z = -offset;
  surface.isolation = 66;
  surface.reset();
  for (const part of trace)
    for (const [x, y, z] of part.trace) {
      surface.addBall(
        0.5 + (x * 0.01) / (2 * extent),
        0.5 + (y * 0.01) / (2 * extent),
        0.5 + (z * 0.01 + offset) / (2 * extent),
        (66 + 32) * (0.312 / (2 * extent)) ** 2,
        32,
      );
    }
  surface.update();
  return surface;
}
export function amylaseScene(pancreatic = false): InteriorScene {
  const s = diorama();
  const trace = pancreatic ? data.pancreas : data.mouth;
  const sites = pancreatic ? data.pancreatic : data.salivary;
  const ribbon = spot(0x246385, 0.072),
    coat = spot(0x4783a1, 0.043);
  coat.transparent = true;
  coat.opacity = 0.22;
  coat.depthWrite = false;
  coat.roughness = 0.33;
  s.add("enzyme", new T.Mesh(traceProtein(trace, 1.04), ribbon));
  const face = s.add("enzyme", envelope(trace, coat));
  const catalyst = spot(0x53eab7, 0.18),
    cool = new T.Color(0x6b8694),
    live = new T.Color(0x38dcad);
  const acid = sites.flatMap((row) => {
    const pts = row.map((p) => v3().fromArray(p).multiplyScalar(0.01));
    const out: T.BufferGeometry[] = pts.map((p) => sphereAt(p, 0.067));
    for (let k = 1; k < pts.length; k++) {
      const parent = Math.min(k - 1, pts.length - 3);
      out.push(strut(pts[parent], pts[k], 0.047));
    }
    return out;
  });
  s.add("site", new T.Mesh(combined(acid), catalyst));
  const pose = chain(s);
  return {
    group: s.group,
    dispose: s.dispose,
    pick: (ray) => {
      // The translucent envelope must leave the substrate pickable.
      const hits = ray.intersectObjects(
        s.group.children.filter((o) => o !== face),
        true,
      );
      return (
        hits.find((h) => h.object.visible && h.object.name)?.object.name ??
        (ray.intersectObject(face).length ? "enzyme" : undefined)
      );
    },
    update(_f, _dt, _breath, target, _opening, t = 0.2, _delay, study) {
      const inactive = !!study?.blocked;
      const q = starchAt(t, inactive);
      catalyst.color.copy(inactive ? cool : live);
      catalyst.emissive.copy(catalyst.color);
      catalyst.emissiveIntensity = inactive
        ? 0.01
        : 0.16 + 0.44 * smooth(0.23, 0.4, t) * (1 - smooth(0.55, 0.74, t));
      pose(q);
      s.focus(target);
    },
  };
}
