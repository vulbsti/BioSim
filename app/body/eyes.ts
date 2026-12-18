import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { refine } from "../pulse/refine";
import type { BodyMeshes } from "./anatomy";
import { pupilAt, type Eye, type LightResponse } from "../simulation/lightResponse";
import { diorama, pi, cos, sin, noise, bump, smooth, sheet, v3, tissue, type InteriorScene } from "./tissue";

type Setup = ReturnType<typeof diorama>;
export function eyeCentre(side: Eye) {
  return v3(side === "right" ? -30.4 : 29.1, 1596, 51.3);
}

// Living iris. Its root stays on the ciliary body while the pupil margin moves.
// Keep the iris markings attached to the shortening tissue throughout the pulse.
export function irisMesh(d: Setup, parent: T.Object3D, side: Eye, site = "iris", high = true) {
  const rows = high ? 42 : 18,
    cols = high ? 416 : 136;
  const s = sheet(rows, cols);
  const m = new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.64 });
  const iris = d.add(site, new T.Mesh(s.g, m), parent);
  const heights = new Float32Array(s.points.count);
  const rgb = new T.Color();
  for (let j = 0; j <= cols; j++) {
    const a = (j / cols) * 2 * pi;
    const n = (k: number) => noise(k + 791 * (side === "left" ? 1 : 2) + (j % cols));
    const collar = 0.27 + 0.056 * sin(19 * a) + 0.025 * sin(5 * a) + 0.022 * n(7);
    const fibre = n(33) * 0.45 + 0.25 * sin(a * 97) + 0.22 * sin(a * 36) + 0.31;
    for (let i = 0; i <= rows; i++) {
      const u = i / rows,
        k = i * (cols + 1) + j;
      const radial = sin(142 * a + 4 * u + sin(49 * a) + 2 * sin(2 * u + a * 4)) * 0.18 + fibre;
      const crypt = bump((u - collar) / 0.052) * (0.5 + 0.5 * cos(68 * a + 0.4 * sin(13 * a)));
      const folds = sin(98 * u + 3 * sin(7 * a + u) + cos(32 * a)) * smooth(0.52, 0.7, u);
      const gold = 1 - smooth(collar - 0.1, collar + 0.14, u);
      rgb.setRGB(0.047 + 0.22 * gold, 0.201 - 0.046 * gold, 0.195 - 0.151 * gold);
      const value =
        (0.56 + 0.7 * radial + 0.24 * noise(k + 9) - 0.64 * crypt + 0.12 * folds) *
        (0.08 + 0.92 * smooth(0, 0.06, u)) *
        (1 - 0.89 * smooth(0.77, 0.96, u));
      rgb.multiplyScalar(Math.max(0.035, value));
      heights[k] =
        0.075 * radial +
        0.081 * folds -
        0.09 * crypt +
        0.07 * noise(k) +
        0.14 * bump((u - collar - 0.045) / 0.036);
      s.color.setXYZ(k, rgb.r, rgb.g, rgb.b);
    }
  }
  let old = 0;
  const vx = Array.from({ length: cols + 1 }, (_, j) => cos((2 * pi * j) / cols)),
    vy = vx.map((_, j) => sin((2 * pi * j) / cols));
  function diameter(mm: number) {
    if (old === mm) return;
    old = mm;
    for (let i = 0; i <= rows; i++) {
      const t = i / rows,
        r = mm * 0.5 * (1 - t) + 6.88 * t;
      for (let j = 0; j <= cols; j++) {
        const k = i * (cols + 1) + j;
        s.points.setXYZ(k, r * vx[j], r * vy[j], 10.36 - t * t * 0.55 + heights[k]);
      }
    }
    s.finish();
  }
  diameter(5.4);
  return { iris, diameter };
}
function vessels() {
  const paths: T.BufferGeometry[] = [];
  for (let j = 0; j < 38; j++) {
    const a = 2 * pi * noise(j + 62);
    function vein(start: number, end: number, offset: number, twist: number, r: number) {
      const pts = [];
      for (let i = 0; i <= 13; i++) {
        const u = i / 13,
          theta = start + (end - start) * u,
          angle = a + offset + twist * u + sin(u * 12 + j * 7) * 0.023 + 0.03 * noise(j * 83 + i);
        pts.push(v3(sin(theta) * cos(angle), sin(theta) * sin(angle), cos(theta)).multiplyScalar(12.61));
      }
      paths.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 22, r, 4));
    }
    const t = 0.57 + 0.31 * noise(j + 827);
    vein(1.74, t, 0, 0.19, 0.022 + noise(j + 21) * 0.018);
    vein(1.15, t + 0.043, 0.11, -0.039, 0.021);
  }
  const out = mergeGeometries(paths);
  paths.forEach((p) => p.dispose());
  return out;
}
export function globe(d: Setup, side: Eye, inside = false, mount?: T.Group) {
  const parent = mount ?? new T.Group();
  if (!mount) d.group.add(parent);
  parent.position.copy(eyeCentre(side));
  const site = (part: string) => (mount ? "eyes" : inside ? "retina" : part);
  const sclera = new T.SphereGeometry(12.6, 104, 68, 0, 2 * pi, 0.554, pi - 0.554).rotateX(pi / 2);
  const white = tissue(0xc4c1b1, "vessel", 0.37, 4, 0.027);
  white.side = T.FrontSide;
  if (inside) {
    white.transparent = true;
    white.opacity = 0.19;
    white.depthWrite = false;
  }
  d.add(site("sclera"), new T.Mesh(sclera, white), parent);
  if (!inside)
    d.add(
      "sclera",
      new T.Mesh(vessels(), new T.MeshBasicMaterial({ color: 0x972f22, transparent: true, opacity: 0.52 })),
      parent,
    );
  const ring = irisMesh(d, parent, side, site("iris"), !inside);
  const hole = d.add(
    site("pupil"),
    new T.Mesh(new T.CircleGeometry(1, 96), new T.MeshBasicMaterial({ color: 0x07080d, side: T.DoubleSide })),
    parent,
  );
  hole.position.z = 10.16;
  const dome = d.add(
    site("cornea"),
    new T.Mesh(
      new T.SphereGeometry(7.65, 80, 40, 0, pi * 2, 0, 1.03).rotateX(pi / 2),
      new T.MeshPhongMaterial({
        color: 0x5e869b,
        transparent: true,
        opacity: 0.095,
        depthWrite: false,
        shininess: 78,
        specular: 0x91c8e0,
      }),
    ),
    parent,
  );
  dome.position.z = 6.71;
  dome.renderOrder = 4;
  const glow = new T.PointLight(0xfff2ce, 0, 36, 2);
  glow.position.set(side === "right" ? -4 : 4, 3.4, 27);
  parent.add(glow);
  const glint = d.add(
    site("cornea"),
    new T.Mesh(new T.SphereGeometry(0.53, 20, 14), new T.MeshBasicMaterial({ color: 0xfff7e1 })),
    parent,
  );
  glint.position.set(-2, 2, 13.91);
  return (p: LightResponse) => {
    const f = p[side];
    glow.intensity = f.lit ? 1540 : 0;
    ring.diameter(f.diameter);
    hole.scale.setScalar(f.diameter / 2 + 0.08);
    glint.scale.setScalar(f.lit ? 1 : 0.27);
  };
}
// Frame the two eyes with their atlas orbits. Fade the skull outside the
// useful field instead of letting the forehead hide a close view on rotation.
export function eyeScene(meshes?: BodyMeshes): InteriorScene {
  const d = diorama();

  const orbits = new T.MeshStandardMaterial({
    color: 0xa8957e,
    side: T.FrontSide,
    transparent: true,
    opacity: 0.91,
    roughness: 0.83,
  });
  orbits.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 xyz;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nxyz=position;");
    shader.fragmentShader =
      "varying vec3 xyz;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\nfloat edge=length(vec2(xyz.x/69.,(xyz.y-1596.)/34.));diffuseColor.a*=(1.-smoothstep(.65,1.,edge))*smoothstep(3.,45.,xyz.z);if(diffuseColor.a<.016)discard;",
      );
  };
  orbits.customProgramCacheKey = () => "orbital";
  function add(ids: number[], site: string, m: T.Material) {
    for (const id of ids) {
      const g = meshes?.structures.get("FJ" + id);
      if (g) d.add(site, new T.Mesh(refine(g, site === "orbit" ? 2 : 1), m));
    }
  }
  add([3199, 3200, 3265, 3269, 3272, 3287, 3371, 3375, 3378, 3392, 3394], "orbit", orbits);
  add(
    [1294, 1295, 1304, 1308, 1322, 1323, 1345, 1346, 1355, 1359, 1373, 1374],
    "motion",
    tissue(0x9b3f30, "vessel", 0.47, 3.6, 0.065),
  );
  const left = globe(d, "left"),
    right = globe(d, "right");
  const content = new T.Group();
  for (const c of [...d.group.children]) if (!(c instanceof T.Light)) content.add(c);
  content.position.set(0.65, -1596, -51.3);
  d.group.add(content);
  const meshesToPick: T.Mesh[] = [];
  d.group.traverse((m) => {
    if (m instanceof T.Mesh) meshesToPick.push(m);
  });
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const hits = ray
        .intersectObjects(meshesToPick)
        .filter(
          (h) =>
            h.object.name !== "orbit" ||
            (Math.hypot(h.point.x / 69, h.point.y / 34) < 0.94 && h.point.z > -43),
        );
      // Reach the aperture and coloured ring through the clear front surface.
      // The curved edge of the dome can be selected from an oblique view.
      if (hits[0]?.object.name === "cornea") {
        const behind = hits.find((h) => h.object.name !== "cornea")?.object.name;
        if (behind === "iris" || behind === "pupil") return behind;
      }
      return hits[0]?.object.name;
    },
    update(_, dt, b, target, open, t, delayed, study) {
      const f = study?.light ?? pupilAt(1400, "right", "none");
      left(f);
      right(f);
      d.focus(target);
    },
  };
}
