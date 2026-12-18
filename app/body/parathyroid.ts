import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { refine } from "../pulse/refine";
import { contour, section } from "./incision";
import { diorama, tissue, v3, type InteriorScene } from "./tissue";
import { parathyroids } from "./calciumStudy";
import { chiefCells } from "./parathyroidFace";
import { thyroidShell } from "./thyroid";
import { calciumAt } from "../simulation/mineral";

export function parathyroidScene(meshes?: BodyMeshes): InteriorScene {
  const d = diorama();
  const over = tissue(0xb66353, "vessel", 0.45, 2.87, 0.036);
  over.transparent = true;
  over.opacity = 0.44;
  over.depthWrite = false;
  const neck = d.add("thyroid", new T.Mesh(thyroidShell().rotateY(Math.PI), over));
  const pipe = tissue(0xb49785, "vessel", 0.52, 3.74, 0.02);
  pipe.transparent = true;
  pipe.opacity = 0.28;
  pipe.depthWrite = false;
  pipe.clippingPlanes = [new T.Plane(v3(0, 1, 0), 29)];
  // The thyroid surface and the tiny gland meshes partly overlap.
  // Fade the surrounding landmark around the original gland bounds.
  // The glands themselves stay at their registered positions.
  for (const mat of [over, pipe]) {
    const shade = mat.onBeforeCompile;
    mat.customProgramCacheKey = () => "parathyroid-context";
    mat.onBeforeCompile = (s, r) => {
      shade.call(mat, s, r);
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        float separation=100.;
        ${parathyroids.map(([, , , x, y, z]) => `separation=min(separation,length((posLocal-vec3(${x},${y},${z}))/vec3(3.04,3.87,4.3)));`).join("\n")}
        diffuseColor.a*=.056+.944*smoothstep(.86,1.31,separation);
        #include <opaque_fragment>`,
      );
    };
  }
  const rear = (id: number, n: number) =>
    refine(meshes!.structures.get("FJ" + id)!, n)
      .translate(0.65, -1473, 0)
      .rotateY(Math.PI);
  for (const id of [2541, 2440, 2808]) d.add("windpipe", new T.Mesh(rear(id, 1), pipe));
  const sites = parathyroids.map(([id, , atlas], i) => {
    const g = rear(atlas, 3);
    g.computeBoundingBox();
    const centre = g.boundingBox!.getCenter(v3());
    const edge = g.boundingBox!.max.z + 0.03;
    const plane = new T.Plane(v3(0, 0, -1), edge);
    const capsule = tissue(0xe7a545, "fluid", 0.37, 6.8, 0.012);
    capsule.clippingPlanes = [plane];
    const outside = d.add(id, new T.Mesh(g, capsule));
    const cap = d.add(id, new T.Mesh(new T.BufferGeometry(), tissue(0x9b5447, "vessel", 0.51, 16.2, 0.013)));
    const part = chiefCells(d, i + 7);
    return {
      id,
      part,
      outside,
      cap,
      plane,
      open(amount: number) {
        const z = (plane.constant = edge + (centre.z - edge) * amount);
        const loops = amount ? contour(g, "z", z) : [];
        cap.visible = loops.length > 0;
        if (cap.visible) {
          cap.geometry.dispose();
          cap.geometry = section(loops);
          cap.position.z = z;
        }
        part.open(loops[0], z + 0.001);
      },
    };
  });
  let prev = -1;
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const hits = ray.intersectObject(d.group, true).filter(({ object, point }) => {
        if (!object.visible || !object.name || object.name === "windpipe") return false;
        const lobe = sites.find((p) => p.outside === object);
        return !lobe || point.z <= lobe.plane.constant + 0.00001;
      });
      const selected = hits.find((h) => h.object !== neck) ?? hits[0];
      if (!selected) return;
      if (selected.distance > 40) {
        const lobe = sites.find((p) => p.part.local.some((q) => q === selected.object));
        if (lobe) return lobe.id;
      }
      return selected.object.name;
    },
    update(_f, _delta, _b, target, opening, t = 0.35, _delayed, study) {
      const v = calciumAt(t, study?.calcium);
      for (const site of sites) {
        if (opening !== prev) site.open(opening);
        site.part.update(t, v.release, v.pth);
        site.outside.material.emissive.setRGB(0.46, 0.116, 0.008).multiplyScalar((v.release - 1) * 0.31);
      }
      d.focus(target, sites.find((s) => s.id === target)?.part.mats);
      prev = opening;
    },
  };
}
