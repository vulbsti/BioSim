// Working side of a chew, in the same atlas frame as jaw.ts.
// Facial surface adaptation CC BY-SA 4.0. See public/ATTRIBUTION.md.
import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { closeUp, detailsFor } from "./explore";
import { pivot, type Chewing } from "./jaw";
import type { Section } from "./cells";
import { smooth, tissue, v3 } from "./tissue";

// The source duct consists of 49 rings of 12 vertices, ordered from
// parotid gland to upper second molar. The stream starts at its last ring.
export function salivaPath(meshes?: BodyMeshes) {
  const g = meshes?.get("face")?.geometry;
  const part = g && detailsFor(g).find((p) => p.id === "surface~face-left-parotid-duct");
  const line: T.Vector3[] = [];
  if (g && part) {
    const f = g.index!,
      v = g.getAttribute("position");
    let first = Infinity,
      last = 0;
    for (let i = part.start; i < part.start + part.count; i++) {
      first = Math.min(first, f.getX(i));
      last = Math.max(last, f.getX(i));
    }
    if (last - first + 1 === 49 * 12)
      for (let i = first; i < last; i += 12) {
        const p = v3();
        for (let j = 0; j < 12; j++) p.add(v3().fromBufferAttribute(v, i + j));
        line.push(p.multiplyScalar(1 / 12));
      }
  }
  return new T.CatmullRomCurve3(
    line.length
      ? line
      : [
          v3(61.73, 1562.33, 19.86),
          v3(55.19, 1557.92, 35.65),
          v3(49.3, 1554.26, 40.7),
          v3(33.63, 1543.83, 42.71),
        ],
  );
}

type Muscle = "masseter" | "fan" | "cheek";

// Blend between the skull and mandible. The free belly changes contour
// as the bite closes. This is skinning of the reference muscles, not a
// calculation of force, volume or fibre recruitment.
export function jawBinding(x: number, y: number, z: number, site: Muscle) {
  const moving =
    site === "fan"
      ? 1 - smooth(1565, 1604, y)
      : site === "masseter"
        ? 1 - smooth(1531, 1571, y)
        : 1 - smooth(1525, 1548, y);
  const belly = 4 * moving * (1 - moving);
  const width = site === "fan" ? 1.86 : site === "masseter" ? 3.31 : -1.2;
  const axis =
    site === "fan"
      ? 45 * Math.atan2(z - 25, Math.max(1, y - 1554))
      : site === "masseter"
        ? z - 0.21 * (y - 1541)
        : y + 0.07 * z;
  return { moving, bulge: belly * width * Math.sign(x + 0.65), axis };
}

function attach(parent: T.Group, s: Section, g: T.BufferGeometry, site: Muscle, ref: string) {
  const mat = tissue(0xb94c3f, "muscle", 0.385, 1.14, 0.092);
  const pressure = { value: 0 };
  const before = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "cheek-fibres";
  mat.onBeforeCompile = (shader, renderer) => {
    before.call(mat, shader, renderer);
    shader.uniforms.closing = pressure;
    shader.fragmentShader =
      "uniform float closing;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
     float f=surfaceUV.x+.52*medium+.33*marbling+.094*pores;
     float lines=.5+.5*sin(5.05*f);
     float bundle=.5+.5*sin(1.63*f+.54*pores);
     float clear=1.-smoothstep(.12,1.2,fwidth(f));
     diffuseColor.rgb*=(.87+.25*bundle+.174*(lines-.5)*clear);
     diffuseColor.rgb+=vec3(.113,.034,.009)*closing*surfaceUV.y*(.38+bundle);
     #include <roughnessmap_fragment>`,
      );
  };
  const mesh = s.add(site, new T.Mesh(g, mat), parent);
  mesh.userData.reference = ref;
  const p = g.getAttribute("position") as T.BufferAttribute;
  const color = new T.BufferAttribute(new Float32Array(3 * p.count), 3),
    uv = new T.BufferAttribute(new Float32Array(2 * p.count), 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const w = jawBinding(x, y, z, site);

    uv.setXY(i, w.axis, 4 * w.moving * (1 - w.moving));
    const tendon =
      site === "fan" ? smooth(1592, 1574, y) : site === "masseter" ? 0.61 * smooth(1560, 1579, y) : 0;
    color.setXYZ(i, 1 + 0.25 * tendon, 0.89 + 1.22 * tendon, 0.78 + 1.38 * tendon);
  }
  g.setAttribute("color", color);
  g.setAttribute("uv", uv);
  const move = moveWithJaw(g, site);
  return (q: Chewing) => {
    pressure.value = q.pressure;
    move(q);
  };
}

// Lining and muscle use the same upper attachment and lower sweep.
export function moveWithJaw(g: T.BufferGeometry, site: Muscle) {
  const p = g.getAttribute("position") as T.BufferAttribute,
    rest = p.clone();
  const weights = new Float32Array(p.count),
    bulge = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const w = jawBinding(p.getX(i), p.getY(i), p.getZ(i), site);
    weights[i] = w.moving;
    bulge[i] = w.bulge;
  }
  return (q: Chewing) => {
    const c = Math.cos(q.opening),
      zSin = Math.sin(q.opening);
    for (let i = 0; i < p.count; i++) {
      const x = rest.getX(i),
        y = rest.getY(i),
        z = rest.getZ(i),
        w = weights[i];
      const dy = y - pivot.y,
        dz = z - pivot.z;
      p.setXYZ(
        i,
        x + w * q.lateral + q.pressure * bulge[i],
        y + w * ((c - 1) * dy - zSin * dz),
        z + w * (q.forward + zSin * dy + (c - 1) * dz),
      );
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
    g.computeBoundingSphere();
    if (g.boundingBox) g.computeBoundingBox();
  };
}

export function jawMuscles(s: Section, group: T.Group, meshes?: BodyMeshes) {
  const cover = new T.Group();
  group.add(cover);
  const moves: ((q: Chewing) => void)[] = [];
  const copy = (key: "face" | "bones", id: string) => {
    const source = meshes?.get(key)?.geometry;
    const part = source && detailsFor(source).find((p) => p.id === id);
    return source && part ? closeUp(source, part, false) : undefined;
  };
  const bone = tissue(0xeec9a3, "vessel", 0.53, 1.1, 0.094);
  bone.transparent = true;
  bone.depthWrite = false;
  bone.opacity = 0.245;
  for (const n of [3200, 3269, 3272, 3274, 3281, 3287, 3309, 3375, 3378, 3380, 3386, 3392, 3394]) {
    const g = copy("bones", "FJ" + n);
    if (!g) continue;
    // The alveolar processes are already present in the close tooth set.
    if (n === 3269 || n === 3375) {
      const p = g.getAttribute("position"),
        f = g.index!,
        tri: number[] = [];
      for (let i = 0; i < f.count; i += 3) {
        const a = f.getX(i),
          b = f.getX(i + 1),
          c = f.getX(i + 2);
        if (Math.max(p.getY(a), p.getY(b), p.getY(c)) >= 1563.8) tri.push(a, b, c);
      }
      g.setIndex(tri);
    }
    const m = s.add("", new T.Mesh(g, bone), cover);
    m.renderOrder = -1;
  }
  for (const side of ["left", "right"]) {
    const key = "surface~face-" + side + "-";
    for (const [part, site] of [
      ["masseter", "masseter"],
      ["deep-masseter", "masseter"],
      ["temporalis", "fan"],
      ["buccinator", "cheek"],
    ] as const) {
      const id = key + part,
        g = copy("face", id);
      if (g) moves.push(attach(cover, s, g, site, id));
    }
  }
  const gland = copy("face", "surface~face-left-parotid");
  if (gland) {
    const m = s.add("saliva", new T.Mesh(gland, tissue(0xe39957, "vessel", 0.43, 1.84, 0.18)), cover);
    m.userData.reference = "surface~face-left-parotid";
  }
  cover.visible = false;
  let last = -1;
  return (q: Chewing, show: boolean) => {
    cover.visible = show;
    if (!show || q.t === last) return;
    for (const move of moves) move(q);
    last = q.t;
  };
}

export function chewHit(ray: T.Raycaster, group: T.Group) {
  for (const hit of ray.intersectObject(group, true)) {
    const m = hit.object;
    if (
      !(m instanceof T.Mesh) ||
      !m.name ||
      m.material.opacity < 0.08 ||
      m.material.userData.receded ||
      m.userData.passThrough
    )
      continue;
    let p: T.Object3D | null = m;
    while (p && p !== group && p.visible) p = p.parent;
    if (p === group) return m.name;
  }
}
