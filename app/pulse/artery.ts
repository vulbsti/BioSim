import * as T from "three";
import { passage, radiusAt, start, end, type Circulation } from "./model";

/** Stylized longitudinal cut through a coronary branch, in reference radii. */
export function artery() {
  const group = new T.Group();
  const rows = 128,
    sides = 70;
  // Profile from inner lining around the cut edge and back to the outside.
  const layers = [
    [0, 0, 0xc76a60],
    [0, 0.045, 0xf5b5a2],
    [1, 0.07, 0xffc46d],
    [1, 0.13, 0x9f342c],
    [1, 0.27, 0xda5545],
    [1, 0.35, 0x8e3934],
    [1, 0.4, 0xc57465],
  ];
  const profile = [
    ...Array.from({ length: sides + 1 }, (_, i) => [i / sides, 0]),
    ...layers.slice(1, -1).map((_, i) => [1, i + 1]),
    ...Array.from({ length: sides + 1 }, (_, i) => [1 - i / sides, layers.length - 1]),
    ...layers.slice(1, -1).map((_, i) => [0, layers.length - 2 - i]),
  ];
  const stride = profile.length;
  const wall = new T.BufferGeometry(),
    coords = new T.BufferAttribute(new Float32Array((rows + 1) * stride * 3), 3);
  const colors = new T.BufferAttribute(new Float32Array(coords.count * 3), 3);
  const idx: number[] = [];
  const color = new T.Color();
  const plaque = new T.Color(0xffbb50);
  function shape(radius: number) {
    for (let j = 0; j <= rows; j++) {
      const x = start + (j / rows) * (end - start),
        r = radiusAt(x, radius);
      for (let i = 0; i < stride; i++) {
        const [f, k] = profile[i],
          t = -0.52 + f * 3.82;
        const [outer, d, hue] = layers[k];
        const irregular =
          0.018 * Math.sin(8 * x + t * 9) * Math.sin(x * 5 - 4 * t) + 0.009 * Math.cos(27 * x + t * 21);
        const rad = (outer ? 1 : r) + d + irregular;
        const y = (outer ? 0 : 1 - r) - rad * Math.cos(t),
          z = -rad * Math.sin(t);
        const a = j * stride + i;
        coords.setXYZ(a, x, y, z);
        color.setHex(hue);
        if (k === 2) color.lerp(new T.Color(0xaf5744), 1 - Math.min(1, (1 - r) * 3));
        if (k === 0) color.lerp(plaque, Math.min(0.72, (1 - r) * Math.max(0, Math.cos(t))));
        color.multiplyScalar(0.85 + irregular * 4 + 0.08 * Math.sin(31 * t + 3 * x));
        colors.setXYZ(a, color.r, color.g, color.b);
      }
    }
    coords.needsUpdate = colors.needsUpdate = true;
    wall.computeVertexNormals();
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < stride; i++) {
      const a = j * stride + i,
        b = j * stride + ((i + 1) % stride);
      idx.push(a, b, a + stride, b, b + stride, a + stride);
    }
  // Close the exposed annulus at both ends.
  for (const base of [0, rows * stride]) {
    const far = base + 2 * sides + layers.length - 1;
    for (let i = 0; i < sides; i++) {
      const a = base + i,
        b = far - i;
      idx.push(a, a + 1, b, b, a + 1, b - 1);
    }
  }
  wall.setIndex(idx);
  wall.setAttribute("position", coords);
  wall.setAttribute("color", colors);
  const lining = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.38 });
  group.add(new T.Mesh(wall, lining));
  group.rotation.z = -0.31;
  const path: T.Vector2[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = (Math.PI * i) / 20;
    path.push(new T.Vector2(0.105 * Math.sin(t), -0.105 * Math.cos(t) * (0.23 + 0.7 * Math.sin(t) ** 2)));
  }
  const geo = new T.LatheGeometry(path, 16);
  const material = new T.MeshStandardMaterial({
    color: 0xb01f1d,
    roughness: 0.32,
    emissive: 0x370306,
    side: T.DoubleSide,
  });
  const cells = new T.InstancedMesh(geo, material, 325);
  cells.frustumCulled = false;
  group.add(cells);
  const ambient = new T.HemisphereLight(0xffdfd7, 0x4d1f21, 1.12);
  const key = new T.DirectionalLight(0xffe6de, 1.8);
  key.position.set(-2, 6, 3);
  const rim = new T.DirectionalLight(0xff8467, 2.5);
  rim.position.set(2, 3, -4);
  group.add(ambient, key, rim);
  const m = new T.Object3D();
  let seed = 189;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tracers = Array.from({ length: cells.count }, () => ({
    u: rand(),
    angle: rand() * 2 * Math.PI,
    r: Math.sqrt(rand()),
    turn: rand() * 4,
    spin: rand() - 0.5,
    size: 0.73 + rand() * 0.55,
  }));
  let previous = -1,
    tube = passage(1);
  return {
    group,
    update(model: Circulation, travel: number) {
      const { radius } = model;
      if (previous !== radius) {
        shape(radius);
        tube = passage(radius);
        previous = radius;
        cells.count = Math.round((tracers.length * tube.total) / (end - start));
      }
      for (let i = 0; i < cells.count; i++) {
        const c = tracers[i];
        const x = tube.position((((c.u + (travel * (1.1 - 0.2 * c.r * c.r)) / tube.total) % 1) + 1) % 1);
        const r = radiusAt(x, radius),
          offset = c.r * (r - 0.14);
        m.position.set(x, 1 - r + offset * Math.cos(c.angle), offset * Math.sin(c.angle));
        m.rotation.set(c.turn + c.spin * travel, c.angle, c.turn + 0.23 * travel);
        m.scale.setScalar(c.size * Math.min(1, (x - start) * 6, (end - x) * 6));
        m.updateMatrix();
        cells.setMatrixAt(i, m.matrix);
      }
      cells.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      cells.dispose();
      geo.dispose();
      material.dispose();
      lining.dispose();
      wall.dispose();
    },
  };
}
