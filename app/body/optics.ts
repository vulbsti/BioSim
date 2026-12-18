import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { focusAt, lensX, pupilX, retinaX, corneaX, type Optics } from "../simulation/focus";
import { sheet, pi, v3, sin, cos, noise, diorama, tissue, type InteriorScene } from "./tissue";

type Sample = (t: number, s: Optics) => [number, number];
// Cut the near half away in angle. The far wall stays behind the optical axis.
// Each tissue is swept through the same angle, with a rim at each cut edge.
export function opticalScene(): InteriorScene {
  const d = diorama(),
    update: ((s: Optics, cut: number) => void)[] = [];
  const wall = tissue(0xe3d9bc, "vessel", 0.37, 5, 0.04),
    choroid = tissue(0x592228, "vessel", 0.51, 10, 0.08),
    back = tissue(0xc06848, "vessel", 0.63, 6, 0.075),
    outer = new T.MeshStandardMaterial({ side: T.DoubleSide, color: 0xe7baa1, roughness: 0.5 });
  function sweep(id: string, m: T.Material, path: Sample, rows = 32, columns = 72, flute = 0) {
    const a = sheet(rows, columns);
    const mesh = d.add(id, new T.Mesh(a.g, m));
    update.push((s, cut) => {
      if (!columns) return;
      for (let i = 0; i <= rows; i++) {
        const [x, r] = path(i / rows, s);
        for (let j = 0; j <= columns; j++) {
          const angle = pi * ((2 - cut) * (j / columns - 0.5) + 0.5);
          const k = i * (columns + 1) + j;
          const radius = r + flute * cos(72 * angle);
          a.points.setXYZ(k, x, radius * cos(angle), -radius * sin(angle));
        }
      }
      a.finish();
    });
    return mesh;
  }
  function edges(id: string, m: T.Material, a: Sample, b: Sample, steps = 36) {
    for (const end of [-1, 1]) {
      const geo = sheet(steps, 1);
      const mesh = d.add(id, new T.Mesh(geo.g, m));
      update.push((s, cut) => {
        mesh.visible = cut > 0.0001;
        if (!mesh.visible) return;
        const angle = pi * (0.5 + end * (1 - cut / 2));
        for (let i = 0; i <= steps; i++) {
          for (let j = 0; j <= 1; j++) {
            const [x, r] = (j === 0 ? a : b)(i / steps, s);
            geo.points.setXYZ(2 * i + j, x, r * cos(angle), -r * sin(angle));
          }
        }
        geo.finish();
      });
    }
  }
  function round(radius: number, arc = 2.56, centre = 0): Sample {
    return (u) => [centre + radius * cos(u * arc), radius * sin(u * arc)];
  }
  const outside = round(12.58),
    under = round(11.96),
    base = round(11.59),
    retina = round(retinaX);
  sweep("shell", wall, outside, 64);
  sweep("shell", choroid, under, 60);
  sweep("retina", back, retina, 64);
  edges("shell", outer, outside, under);
  edges("shell", choroid, under, base);
  edges("retina", new T.MeshStandardMaterial({ side: T.DoubleSide, color: 0xea9870 }), base, retina);
  const limbus: Sample = (t) => [(12.58 - 1.58 * t) * cos(2.56), (12.58 - 1.58 * t) * sin(2.56)];
  sweep("shell", outer, limbus, 3);
  const glass = (color: number, opacity: number) =>
    new T.MeshPhongMaterial({
      color,
      side: T.DoubleSide,
      specular: 0xbfd8ed,
      shininess: 62,
      transparent: true,
      opacity,
      depthWrite: false,
    });
  const clear = glass(0x86d7f9, 0.22),
    blue = glass(0xbae0ef, 0.64);
  const dome =
    (r: number): Sample =>
    (t) => [-6.65 - r * cos(1.033 * t), r * sin(1.033 * t)];
  sweep("cornea", clear, dome(7.66));
  edges("cornea", blue, dome(7.66), dome(7.1));
  const iris = tissue(0x2f716c, "vessel", 0.38, 9, 0.06);
  const irisFace =
    (x: number): Sample =>
    (t, s) => [pupilX + x + 0.39 * t * t, s.pupilDiameter * 0.5 + (6.63 - s.pupilDiameter * 0.5) * t];
  sweep("iris", iris, irisFace(-0.17), 12);
  sweep("iris", iris, irisFace(0.17), 12);
  edges("iris", iris, irisFace(-0.17), irisFace(0.17));
  sweep("iris", iris, (t, s) => [pupilX - 0.17 + 0.34 * t, s.pupilDiameter / 2], 3);
  const lensProfile =
    (sign: number): Sample =>
    (t, s) => {
      const a = (t * pi) / 2;
      return [
        lensX + sign * cos(a) * (1.76 + s.fraction * (sign < 0 ? 0.53 : 0.21)),
        sin(a) * (4.94 - 0.34 * s.fraction),
      ];
    };
  const lens = glass(0x72bfdf, 0.55);
  for (const sign of [1, -1]) sweep("lens", lens, lensProfile(sign));
  edges("lens", glass(0x94d4ec, 0.52), lensProfile(-1), lensProfile(1));
  const ciliary = tissue(0x8d3e31, "vessel", 0.57, 9, 0.08);
  const cBody: Sample = (t, s) => [
    -7.82 + 2.15 * cos(2 * pi * t),
    7.68 - 0.61 * s.fraction + 1.62 * sin(2 * pi * t),
  ];
  sweep("ciliary", ciliary, cBody, 36, 288, 0.14);
  edges(
    "ciliary",
    ciliary,
    (t, s) => cBody(t / 2, s),
    (t, s) => cBody(1 - t / 2, s),
  );
  // Spokes from the ciliary ring to the equator. In accommodation the ring
  // contracts, tension falls and the lens equator moves slightly inward.
  const fibres = new T.MeshStandardMaterial({ color: 0xffdeb4 });
  const zonule = d.add(
    "ciliary",
    new T.InstancedMesh(new T.CylinderGeometry(0.028, 0.03, 1, 5), fibres, 104),
  );
  const dummy = new T.Object3D(),
    up = v3(0, 1, 0),
    v = v3();
  update.push((s, cut) => {
    for (let i = 0; i < zonule.count; i++) {
      const a = pi * (0.5 + (i / (zonule.count - 1) - 0.5) * (2 - cut));
      const r = 4.9 - 0.33 * s.fraction,
        b = i % 2 ? 1 : -1;
      const start = v3(lensX + 0.31 * b, cos(a) * r, -sin(a) * r);
      const end = v3(
        lensX + b * 0.74,
        cos(a) * (6.4 - 0.59 * s.fraction),
        -sin(a) * (6.4 - 0.59 * s.fraction),
      );
      dummy.position.lerpVectors(start, end, 0.5);
      v.subVectors(end, start);
      dummy.scale.set(1, v.length(), 1);
      dummy.quaternion.setFromUnitVectors(up, v.normalize());
      dummy.updateMatrix();
      zonule.setMatrixAt(i, dummy.matrix);
    }
    zonule.instanceMatrix.needsUpdate = true;
    zonule.boundingSphere = null;
  });

  // Small vessels on the sclera share its angular cut. Keep them anchored
  // to the same patch of tissue rather than redistributing with the slider.
  const surfaceTubes: T.BufferGeometry[] = [];
  for (let i = 0; i < 56; i++) {
    const angle = 2 * pi * noise(134 + i);
    for (let arm = 0; arm < 2; arm++) {
      const pts = [];
      const limit = 2.22 + 0.32 * noise(i + 193);
      for (let j = 0; j <= 16; j++) {
        const v = (arm ? 0.64 : 0) + ((arm ? 0.36 : 1) * j) / 16;
        const arc = 0.85 + (limit - 0.85) * v;
        const a = angle + 0.076 * sin(8 * v + i) + 0.014 * sin(28 * v + i) + arm * 0.29 * (v - 0.64);
        pts.push(v3(cos(arc), sin(arc) * cos(a), -sin(arc) * sin(a)).multiplyScalar(12.581));
      }
      surfaceTubes.push(
        new T.TubeGeometry(new T.CatmullRomCurve3(pts), 34, arm ? 0.017 : 0.026 + noise(i + 1) * 0.022, 4),
      );
    }
  }
  const red = new T.MeshStandardMaterial({ color: 0x9a3833, transparent: true, opacity: 0.53 });
  const edge = { value: 1 };
  red.onBeforeCompile = (shader) => {
    shader.uniforms.rim = edge;
    shader.vertexShader =
      "varying vec3 localPoint;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nlocalPoint=position;");
    shader.fragmentShader =
      "varying vec3 localPoint;uniform float rim;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\nif(localPoint.z>rim*length(localPoint.yz))discard;",
      );
  };
  red.customProgramCacheKey = () => "scleral-vessels";
  const veins = d.add("shell", new T.Mesh(mergeGeometries(surfaceTubes), red));
  veins.raycast = () => {};
  surfaceTubes.forEach((g) => g.dispose());
  update.push((s, cut) => {
    edge.value = cos((cut * pi) / 2);
  });
  const tail = new T.CatmullRomCurve3([
    v3(10.7, -1.97, -1.33),
    v3(13, -2.26, -1.86),
    v3(16, -3, -2.1),
    v3(20.3, -2.7, -2.7),
  ]);
  d.add(
    "nerve",
    new T.Mesh(new T.TubeGeometry(tail, 36, 1.51, 32), tissue(0xe0bd8f, "vessel", 0.42, 6, 0.08)),
  );
  const disc = d.add(
    "nerve",
    new T.Mesh(new T.SphereGeometry(1, 30, 22), tissue(0xf3b977, "vessel", 0.4, 5)),
  );
  disc.position.set(10.55, -1.96, -1.35);
  disc.scale.set(0.43, 1.2, 1);
  // Vessels arc from the disc over the far retinal surface.
  for (const side of [-1, 1]) {
    const tubes: T.BufferGeometry[] = [];
    for (let i = 0; i < 15; i++) {
      const theta = side * 0.04 + 0.16 + i * 0.18 + 0.07 * noise(i * 61),
        points = [];
      for (let j = 0; j <= 22; j++) {
        const t = j / 22,
          a = t * (0.88 + 0.99 * noise(i + 53));
        const b = theta + side * 0.12 * sin(t * 5) + 0.037 * sin(t * 16 + i);
        const c = v3(cos(a), sin(a) * cos(b) - 0.18 * (1 - t), -sin(a) * sin(b) - 0.12 * (1 - t)).setLength(
          10.93,
        );
        points.push(c);
      }
      tubes.push(new T.TubeGeometry(new T.CatmullRomCurve3(points), 36, 0.026 + 0.021 * noise(i), 5));
    }
    const g = mergeGeometries(tubes);
    tubes.forEach((t) => t.dispose());
    d.add(
      "retina",
      new T.Mesh(g, new T.MeshStandardMaterial({ color: side > 0 ? 0x963735 : 0x742923, roughness: 0.56 })),
    );
  }
  const gold = new T.MeshBasicMaterial({
    color: 0xffdf84,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  const rayObjects: T.Mesh[] = [];
  // A fan in the cut plane. Never occlude the surfaces during picking.
  const coords = [-20, corneaX, pupilX, lensX, retinaX];
  for (const k of [-1, -0.52, 0, 0.52, 1]) {
    const ray = sheet(coords.length - 1, 1);
    const m = d.add("beam", new T.Mesh(ray.g, gold));
    m.renderOrder = 6;
    rayObjects.push(m);
    update.push((s, cut) => {
      m.visible = cut > 0.04;
      coords.forEach((x, i) => {
        const y = k * s.height(x);
        ray.points.setXYZ(2 * i, x, y - 0.065, 0.05);
        ray.points.setXYZ(2 * i + 1, x, y + 0.065, 0.05);
      });
      ray.finish();
    });
  }
  const point = d.add(
    "beam",
    new T.Mesh(new T.SphereGeometry(0.19, 32, 20), new T.MeshBasicMaterial({ color: 0xffffd6 })),
  );
  rayObjects.push(point);
  update.push((s, cut) => {
    point.position.set(retinaX - 0.06, 0, 0);
    point.visible = cut > 0.04;
    point.scale.set(0.65, 1 + s.blur * 2, 1 + s.blur * 2);
  });
  const targets: T.Mesh[] = [];
  d.group.traverse((m) => {
    if (m instanceof T.Mesh && !rayObjects.includes(m)) targets.push(m);
  });
  let saved: Optics | undefined,
    open = -1;
  return {
    group: d.group,
    pick(ray) {
      return ray.intersectObjects(
        targets.filter((t) => t.visible),
        false,
      )[0]?.object.name;
    },
    dispose: d.dispose,
    update(_, dt, b, name, cut, t, det, study) {
      const s = study?.optics ?? focusAt(true, 0, 5.4);
      if (saved !== s || open !== cut) {
        for (const fn of update) fn(s, cut);
        saved = s;
        open = cut;
      }
      d.focus(name);
    },
  };
}
