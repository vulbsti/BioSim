import * as T from "three";
import { placeHz, type Hearing } from "../simulation/hearing";
import { diorama, sheet, v3, tissue, smooth } from "./tissue";

// Fit an illustrative ribbon to the interface of the two segmented fluid
// spaces in OpenEar ZETA. Samples were traced along scala tympani vertices
// within 0.15 mm of scala vestibuli. The membrane was not itself segmented.
const seam = [
  [2.81, -0.71, -2.79],
  [3.23, -1.08, -2.26],
  [3.8, -1.87, -1.6],
  [4.71, -2.54, -1.43],
  [5.72, -2.99, -1.38],
  [6.83, -3.26, -1.48],
  [8.01, -3.2, -1.39],
  [9.13, -2.81, -1.09],
  [9.97, -1.79, -0.69],
  [10.28, -0.49, -0.46],
  [10.07, 0.74, -0.31],
  [9.26, 1.74, -0.38],
  [8.52, 1.97, -0.48],
  [7.83, 2.02, -0.53],
  [7.16, 1.91, -0.53],
  [6.61, 1.6, -0.5],
  [6.21, 0.97, -0.44],
  [6.02, 0.3, -0.38],
  [6.19, -0.46, -0.3],
  [6.76, -1.04, -0.17],
  [7.72, -1.26, 0.14],
  [8.37, -0.9, 0.42],
  [8.61, -0.14, 0.69],
  [8.13, 0.47, 0.92],
  [7.39, 0.55, 1.17],
  [6.89, 0.2, 1.33],
  [6.94, -0.53, 1.38],
  [7.32, -1.06, 1.38],
  [7.77, -0.77, 1.52],
  [7.81, -0.3, 1.6],
  [7.49, -0.22, 1.67],
].map(([x, y, z]) => v3(x, y, z));

export function cochlea(
  d: ReturnType<typeof diorama>,
  coil: boolean,
  mesh: (id: "tympani" | "vestibuli" | "auditory") => T.BufferGeometry,
) {
  const layers: T.Mesh[] = [];
  function space(id: "tympani" | "vestibuli", color: number) {
    const m = new T.MeshPhongMaterial({
      color,
      transparent: true,
      opacity: coil ? 0.21 : 0.32,
      depthWrite: false,
      side: T.FrontSide,
      shininess: 53,
      specular: 0x8db8cf,
    });
    const q = d.add(coil ? id : "coil", new T.Mesh(mesh(id), m));
    layers.push(q);
    return m;
  }
  const low = space("tympani", 0x3c89bd),
    high = space("vestibuli", 0x71bad2);
  const sensor = tissue(0xc29452, "vessel", 0.44, 9, 0.02);
  sensor.transparent = true;
  sensor.opacity = coil ? 0.32 : 0.46;
  sensor.depthWrite = false;
  const shade = sensor.onBeforeCompile;
  sensor.customProgramCacheKey = () => "auditory cut";
  sensor.onBeforeCompile = (s, r) => {
    shade.call(sensor, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    diffuseColor.a*=1.-smoothstep(11.,14.,posLocal.x);
    if(diffuseColor.a<.01) discard;
    #include <opaque_fragment>`,
    );
  };
  const nerve = d.add(coil ? "nerve" : "coil", new T.Mesh(mesh("auditory"), sensor));
  layers.push(nerve);
  const path = new T.CatmullRomCurve3(seam);
  const n = coil ? 392 : 224,
    col = coil ? 14 : 6,
    partition = sheet(n, col);
  const paint = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  const wall = d.add(coil ? "partition" : "coil", new T.Mesh(partition.g, paint));
  const axis = v3(-0.36, 0.22, 1).normalize();
  const centres = path.getSpacedPoints(n);
  const normals = centres.map((_, i) =>
    path
      .getTangentAt(i / n)
      .cross(axis)
      .normalize(),
  );
  const base = new T.Color(0x986465),
    quiet = new T.Color(0x8a5f48),
    hot = new T.Color(0xffdc46);
  // The pin is a crossbar attached to the local membrane, so it rides
  // that place even when the gold peak moves round another turn.
  const patch = sheet(16, 10);
  const tag = coil
    ? d.add(
        "partition",
        new T.Mesh(
          patch.g,
          new T.MeshBasicMaterial({
            side: T.DoubleSide,
            vertexColors: true,
            depthTest: false,
            depthWrite: false,
          }),
        ),
      )
    : undefined;
  if (tag) {
    tag.visible = false;
    tag.renderOrder = 4;
  }
  const pin = (f: Hearing) => {
    const origin = path.getPointAt(f.site),
      along = path.getTangentAt(f.site);
    const width = along.clone().cross(axis).normalize();
    for (let i = 0, k = 0; i <= patch.rows; i++)
      for (let j = 0; j <= patch.columns; j++, k++) {
        const u = (i / patch.rows) * 2 - 1,
          v = (j / patch.columns) * 2 - 1;
        const h = 1.88 * u;
        const rib = 0.115 + 0.106 * smooth(0.55, 0.93, Math.abs(u));
        p.copy(origin)
          .addScaledVector(along, rib * v)
          .addScaledVector(width, (0.205 + 0.185 * f.site) * h)
          .addScaledVector(axis, 0.69 * f.displacement(f.site) * Math.max(0, 1 - h * h) + 0.052);
        patch.points.setXYZ(k, p.x, p.y, p.z);
        const cap = Math.abs(u) > 0.77 || Math.abs(v) > 0.73;
        patch.color.setXYZ(k, cap ? 0.32 : 0.008, cap ? 1.7 : 0.49, cap ? 1.95 : 1.45);
      }
    patch.finish();
  };
  const c = new T.Color(),
    p = v3();
  let current: Hearing | undefined;
  let wasPinned = false;
  return {
    pick(ray: T.Raycaster) {
      const solid = ray.intersectObject(wall, false);
      if (tag?.visible && ray.intersectObject(tag, false)[0]) {
        d.group.userData.siteHz = current?.siteHz;
        return "partition";
      }
      if (solid.length) {
        const u = solid[0].uv?.x;
        if (coil && current && u !== undefined) {
          d.group.userData.siteHz = Math.abs(u - current.peak) < 0.012 ? current.hz : placeHz(u);
        }
        return wall.name;
      }
      return ray.intersectObjects(layers, false).find((hit) => hit.object !== nerve || hit.point.x < 13.7)
        ?.object.name;
    },
    update(f: Hearing, pinned = false) {
      if (current === f && wasPinned === pinned) return;
      wasPinned = pinned;
      if (tag) {
        tag.visible = pinned;
        if (pinned) pin(f);
      }
      current = f;
      // Alternating pressures at the two windows drive the membrane.
      high.emissive.setRGB(0.022, 0.18, 0.28).multiplyScalar(Math.max(0, f.piston));
      low.emissive.setRGB(0.015, 0.13, 0.24).multiplyScalar(Math.max(0, -f.piston));
      for (let i = 0, k = 0; i <= n; i++) {
        const u = i / n,
          env = f.response(u),
          s = f.displacement(u);
        for (let j = 0; j <= col; j++, k++) {
          const v = (2 * j) / col - 1;
          p.copy(centres[i])
            .addScaledVector(normals[i], (0.205 + 0.185 * u) * v)
            .addScaledVector(axis, 0.69 * s * (1 - v * v));
          partition.points.setXYZ(k, p.x, p.y, p.z);
          c.copy(f.linked ? base : quiet).lerp(hot, Math.pow(env, 0.8));
          c.multiplyScalar(
            (0.87 + 0.32 * s + 0.5 * env) * (1 - 0.42 * v * v) * (1 + 0.085 * Math.cos(i * 2.5)),
          );
          if (coil) {
            // Fine radial bands and two long margins make the motion legible on a tight turn.
            const ridge = Math.pow(Math.abs(Math.cos(0.096 * i + 2.7 * v)), 10);
            c.multiplyScalar(0.84 + 0.17 * Math.cos(i * 2.96) + 0.24 * ridge);
            if (j === 0 || j === col) c.multiplyScalar(1.52);
          }
          partition.color.setXYZ(k, c.r, c.g, c.b);
        }
      }
      partition.finish();
    },
  };
}
