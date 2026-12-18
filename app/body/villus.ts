import * as T from "three";
import {
  v3,
  sheet,
  tissue,
  diorama,
  noise,
  pi,
  sin,
  cos,
  sqrt,
  smooth,
  sat,
  min,
  max,
  type InteriorScene,
} from "./tissue";
import { intestinalState, instancedEnd } from "./intestine";
import type { Frame } from "./model";

export function lymphState(f: Frame) {
  // Optical density illustrates the intestinal pool. Enlarged packages
  // illustrate the rate at which fat enters it across the whole intestine.
  const loading = sat(f.lymphFat / 4.5),
    incoming = sat(f.fatUptake / 0.18);
  return { loading, incoming, parcels: Math.round(31 * incoming), transit: Math.round(40 * loading) };
}

// A greatly enlarged section of one representative villus. Its epithelium,
// capillary loops and lacteal are separate targets. Distances are illustrative.
export function villusScene(): InteriorScene {
  const { group, add, focus, pick, dispose } = diorama();
  const axis = v3(0, 1, 0);
  const sphere = new T.SphereGeometry(1, 20, 12);
  const cell = new T.SphereGeometry(1, 12, 9);
  const obj = new T.Object3D();
  const mound = sheet(78, 52),
    soft = tissue(0xe67562, "mucosa", 0.48, 0.73);
  const rim = tissue(0xffb486, "fluid", 0.4, 0.5),
    nucleus = tissue(0xb8453b, "vessel", 0.36);
  const vessel = tissue(0xd23834, "vessel", 0.37),
    blood = tissue(0x993346, "vessel", 0.32);
  const lymph = tissue(0x81cab1, "fluid", 0.28);
  const clearLymph = new T.Color(0x72c8b1),
    chyle = new T.Color(0xffefbb);
  lymph.transparent = true;
  lymph.opacity = 0.57;
  lymph.depthWrite = false;
  add("epithelium", new T.Mesh(mound.g, soft));
  const stream = new T.Group();
  group.add(stream);
  // Rear rows of villi give the selected projection its spatial context.
  const surrounding = tissue(0xd06458, "mucosa", 0.52, 0.8);
  const rowCount = 3;
  for (let i = 0; i < 16; i++) {
    const row = i % rowCount,
      center = (Math.floor(i / rowCount) - 2.5) * 39 + 9 * sin(i);
    const h = 65 + 42 * noise(11 + i * 41) - 10 * row,
      z = -37 - row * 32;
    const width = 14 + 6 * noise(i + 4);
    const g = sheet(41, 31);
    for (let k = 0; k <= g.rows; k++)
      for (let j = 0; j <= g.columns; j++) {
        const t = k / g.rows,
          a = (2 * pi * j) / g.columns,
          u = smooth(0.8, 1, t);
        const x = center + 7 * sin(i * 32.2) * t + 4 * cos(i + t * 4);
        const y = -72 + h * t;
        const r =
          width *
          (0.94 + 0.08 * cos(t * 10 + i) + 0.035 * cos(6 * a + 17 * t) + 0.017 * sin(31 * a + 54 * t)) *
          sqrt(1 - u * u);
        const idx = k * (g.columns + 1) + j;
        g.points.setXYZ(idx, x + r * cos(a), y + 0.6 * sin(8 * a + 26 * t) * (1 - u), z + r * sin(a));
        const shadow = (0.28 + 0.36 * t) * (0.94 - 0.16 * row) * (0.82 + 0.18 * cos(15 * t + 9 * a));
        g.color.setXYZ(idx, shadow, 0.79 * shadow, 0.82 * shadow);
      }
    g.finish();
    add("epithelium", new T.Mesh(g.g, surrounding));
  }
  const outline = new T.CatmullRomCurve3([
    v3(-28, -51),
    v3(-21, -37),
    v3(-19, -11),
    v3(-19, 20),
    v3(-15, 38),
    v3(-6, 46),
    v3(4, 47),
    v3(15, 39),
    v3(21, 21),
    v3(22, -5),
    v3(22, -31),
    v3(31, -51),
  ]);
  function point(u: number) {
    const p = outline.getPointAt(u),
      d = outline.getTangentAt(u);
    return { p, n: v3(-d.y, d.x, 0) };
  }
  // The cut faces the camera. Behind the capillaries the lamina rounds
  // away toward the far surface, where the section closes.
  for (let i = 0; i <= mound.rows; i++)
    for (let j = 0; j <= mound.columns; j++) {
      const u = i / mound.rows,
        a = (pi * j) / mound.columns;
      const k = i * (mound.columns + 1) + j;
      const phi = pi * 0.5 * max(0, (u - 0.76) / 0.24);
      const w = cos(phi) * (19 + 6 * Math.exp(-9 * u) + 1.44 * sin(7 * u));
      const x = -w * cos(a) + 1.6 * sin(u * 8);
      const y = u < 0.76 ? -52 + (79 * u) / 0.76 : 27 + 19 * sin(phi);
      mound.points.setXYZ(k, x, y, -w * sin(a));
      const shade = 0.74 - 0.34 * sin(a) + 0.08 * sin(i * 0.42 + j * 0.64);
      mound.color.setXYZ(k, shade, shade * 0.79, shade * 0.62);
    }
  mound.finish();
  const cells = add("epithelium", new T.InstancedMesh(sphere, rim, 53));
  const dots = add("epithelium", new T.InstancedMesh(cell, nucleus, 53));
  const brush = add(
    "brush",
    new T.InstancedMesh(new T.CapsuleGeometry(0.23, 2.74, 3, 5), tissue(0xffca8d, "fluid", 0.45), 53 * 21),
  );
  const profile = Array.from({ length: 53 }, (_, i) => point(i / 52));
  function epithelium(time: number) {
    for (const [i, { p, n }] of profile.entries()) {
      obj.quaternion.setFromUnitVectors(axis, n);
      obj.position.copy(p);
      obj.scale.set(2.96, 4.29 + noise(4 * i), 3.28);
      obj.updateMatrix();
      cells.setMatrixAt(i, obj.matrix);
      obj.position.addScaledVector(n, -1.42);
      obj.position.z = 2.52;
      obj.scale.set(0.93, 1.7, 0.72);
      obj.updateMatrix();
      dots.setMatrixAt(i, obj.matrix);
      for (let j = 0; j < 21; j++) {
        const k = i * 21 + j;
        obj.position.copy(p).addScaledVector(n, 5.32 + noise(k) * 0.38);
        obj.position.x += n.y * ((j % 7) - 3) * 0.65;
        obj.position.y -= n.x * ((j % 7) - 3) * 0.65;
        obj.position.z = (Math.floor(j / 7) - 1) * 1.34;
        obj.quaternion.setFromUnitVectors(axis, n);
        obj.rotateZ(0.09 * cos(k * 13) + 0.083 * sin(time * 2 + p.x * 0.6));
        obj.scale.set(1, 1 + 0.29 * noise(2 * k), 1);
        obj.updateMatrix();
        brush.setMatrixAt(k, obj.matrix);
      }
    }
    instancedEnd(brush, 53 * 21);
  }
  epithelium(0);
  function tube(name: string, points: number[][], width: number, material: T.Material) {
    const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => v3(x, y, z)));
    add(name, new T.Mesh(new T.TubeGeometry(path, max(20, points.length * 12), width, 11), material));
    return path;
  }
  const lymphPath = tube(
    "lymph",
    [
      [1, -60, 2],
      [1, -39, 2],
      [0.4, -18, 1],
      [2, 7, 1],
      [0.5, 24, 2],
      [1.5, 28, 2],
    ],
    4.08,
    lymph,
  );
  const tip = add("lymph", new T.Mesh(sphere, lymph));
  tip.position.copy(lymphPath.getPoint(1));
  tip.scale.set(4.12, 5.72, 4.12);
  const a = tube(
    "blood",
    [
      [-38, -56, 5],
      [-12, -47, 6],
      [-10, -29, 5],
      [-12, -13, 4],
      [-10, 3, 4],
      [-12, 18, 4],
      [-8, 31, 5],
      [-3, 37, 6],
      [2, 37, 5],
    ],
    2.08,
    vessel,
  );
  const v = tube(
    "blood",
    [
      [2, 37, 5],
      [9, 33, 5],
      [13, 21, 6],
      [12, 5, 5],
      [14, -7, 5],
      [11, -27, 6],
      [15, -40, 5],
      [26, -47, 6],
      [46, -52, 4],
    ],
    2.8,
    blood,
  );
  const small = tissue(0xb53532, "vessel", 0.42);
  for (let i = 0; i < 7; i++) {
    const b = -39 + i * 10;
    const path = Array.from({ length: 9 }, (_, j) => [
      -11 + 3 * j,
      b + sin(j * 1.8 + i) * 2 + i * 0.4,
      7 + 0.32 * sin(j + i),
    ]);
    tube("blood", path, 0.66 + 0.18 * cos(i * 4), small);
    for (let j = 0; j < 3; j++) {
      const x = -8 + 7 * j + cos(i * 6);
      tube(
        "blood",
        [
          [x, b, 7],
          [x + 2.4, b + 4, 7.5],
          [x + sin(i * 4), b + 10, 7],
        ],
        0.51,
        small,
      );
    }
  }
  // Lymph has a blind tip. The stream runs back down to the base,
  // alongside the capillary return. It cannot start at the blood loop.
  const milk = tissue(0xffefab, "fluid", 0.2, 3);
  milk.emissive.set(0xffda78);
  milk.emissiveIntensity = 0.31;
  const lipid = add("lymph", new T.InstancedMesh(cell, milk, 82));
  const cream = tissue(0xffeda7, "fluid", 0.22);
  const column = add("lymph", new T.Mesh(new T.TubeGeometry(lymphPath, 56, 2.6, 13), cream));
  const surface = column.geometry.getAttribute("position") as T.BufferAttribute;
  const original = surface.clone();
  const knots = Array.from({ length: 57 }, (_, i) => lymphPath.getPointAt(i / 56));
  const core = v3();
  function fillLacteal(f: Frame, t: number) {
    const { loading, incoming, parcels, transit } = lymphState(f);
    lymph.color.copy(clearLymph).lerp(chyle, loading);
    column.visible = loading > 0.002;
    if (column.visible) {
      for (let i = 0; i <= 56; i++) {
        const u = i / 56;
        const r =
          (0.19 + 0.79 * sqrt(loading)) *
          (0.88 + 0.17 * cos(18 * u + 3 * t)) *
          (0.68 + 0.32 * smooth(0, 0.08, 1 - u));
        for (let j = 0; j < 14; j++) {
          const k = i * 14 + j;
          core.fromBufferAttribute(original, k).lerp(knots[i], 1 - r);
          surface.setXYZ(k, core.x, core.y, core.z);
        }
      }
      surface.needsUpdate = true;
      column.geometry.computeVertexNormals();
      column.geometry.boundingSphere = null;
    }
    let n = 0;
    for (let i = 0; i < parcels; i++) {
      const u = (noise(i + 34) + t * 0.29) % 1;
      const k = (i % 2 ? 49 : 3) + (i % 2 ? -1 : 1) * Math.floor(15 * noise(i + 119));
      const { p, n: normal } = profile[k];
      // The packet forms within the lining cell. Raw oil is not shown
      // passing intact from the lumen straight into the vessel.
      const to = lymphPath.getPointAt(sat((p.y + 60) / 88));
      obj.position
        .copy(p)
        .addScaledVector(normal, 1.2)
        .lerp(to, smooth(0.12, 1, u));
      obj.position.z += 3.1 + sin(pi * u) * 2.9;
      obj.position.y += sin(6 * u + i) * 1.3;
      const size = smooth(0, 0.23, u) * smooth(1, 0.93, u) * (0.82 + noise(i + 8) * 0.68);
      obj.scale.set(size * 1.09, size, size);
      obj.updateMatrix();
      lipid.setMatrixAt(n++, obj.matrix);
    }
    for (let i = 0; i < transit; i++) {
      const u = 1 - ((noise(i + 37) + t * (0.093 + 0.084 * incoming)) % 1);
      obj.position.copy(lymphPath.getPointAt(u));
      obj.position.x += sin(i * 3.21 + 9 * u) * 2.29;
      obj.position.z += 2.79 + cos(i + u * 18) * 0.55;
      const size = (0.64 + noise(i + 8) * 0.86) * sat(min(u, 1 - u) * 10);
      obj.scale.set(size, size * 1.12, size);
      obj.updateMatrix();
      lipid.setMatrixAt(n++, obj.matrix);
    }
    instancedEnd(lipid, n);
  }
  const red = add("blood", new T.InstancedMesh(cell, tissue(0xf9725d, "fluid", 0.23), 28));
  const particles = add(
    "uptake",
    new T.InstancedMesh(
      cell,
      new T.MeshStandardMaterial({ color: 0xffb15a, emissive: 0xeeb537, emissiveIntensity: 0.63 }),
      135,
    ),
  );
  const aminoMaterial = tissue(0xff9778, "fluid", 0.28);
  aminoMaterial.emissive.set(0xff6f55);
  aminoMaterial.emissiveIntensity = 0.7;
  const amino = add("uptake", new T.InstancedMesh(cell, aminoMaterial, 60));
  const absorbed = add("uptake", new T.InstancedMesh(cell, particles.material, 87));
  const flow = add("contents", new T.InstancedMesh(cell, tissue(0xffb44b, "fluid", 0.29), 59), stream);
  let time = 0;
  function update(f: Frame, dt: number, _breath: number, target: string) {
    time += dt;
    focus(target);
    fillLacteal(f, time);
    const state = intestinalState(f);
    const glow = particles.material as T.MeshStandardMaterial;
    glow.color.set(state.water ? 0x8dd8ff : 0xffca55);
    glow.emissive.set(state.water ? 0x1eaeff : 0xf2a526);
    (flow.material as T.MeshStandardMaterial).color.set(state.water ? 0xa1e4ff : 0xffac4a);
    if (dt) epithelium(time);
    const rate = 0.074 + 0.038 * sqrt(f.gutFlow);
    for (let i = 0; i < 28; i++) {
      const p = i < 14 ? a : v,
        u = (i / 14 + time * rate) % 1;
      obj.position.copy(p.getPointAt(u));
      obj.position.z += i < 14 ? 1.87 : 2.5;
      obj.quaternion.setFromUnitVectors(axis, p.getTangentAt(u));
      obj.scale.set(1.36, 2.15, 0.6);
      obj.updateMatrix();
      red.setMatrixAt(i, obj.matrix);
    }
    instancedEnd(red, 28);
    const moving = state.visible ? Math.ceil(58 * state.load) : 0;
    for (let i = 0; i < moving; i++) {
      const u = (noise(i + 0.8) + time * (0.08 + 0.055 * state.source)) % 1;
      const sign = i % 2 === 0 ? -1 : 1;
      obj.position.set(
        sign * (33 + 24 * noise(i * 5 + 9)) + 4 * sin(11 * u + i),
        -35 + 104 * u,
        6 + 7 * cos(21 * u + i),
      );
      const w = (0.43 + 1.12 * noise(i + 2)) * sat(14 * min(u, 1 - u));
      obj.scale.set(w, w * 1.3, w);
      obj.rotation.set(i, u, i + time);
      obj.updateMatrix();
      flow.setMatrixAt(i, obj.matrix);
    }
    instancedEnd(flow, moving);
    let n = 0,
      proteins = 0;
    const aminoShare = state.uptake ? f.proteinUptake / state.uptake : 0;
    const count = Math.round(39 * state.flux);
    for (let i = 0; i < count; i++) {
      const u = (noise(i * 23) + time * 0.34) % 1;
      const k = 3 + Math.floor(noise(i + 8) * 46);
      const { p, n: normal } = profile[k];
      obj.position.copy(p).addScaledVector(normal, 17 - 26 * u);
      obj.position.z = 2 + 7 * smooth(0.52, 1, u);
      obj.position.y += 0.48 * sin(9 * u + i);
      obj.quaternion.setFromUnitVectors(axis, normal);
      const size = (0.73 + 0.32 * noise(i + 55)) * sat(9 * min(1 - u, u));
      obj.scale.set(size, size * (1.1 + 0.77 * sin(pi * u)), size);
      obj.updateMatrix();
      if (noise(i + 138) < aminoShare) amino.setMatrixAt(proteins++, obj.matrix);
      else particles.setMatrixAt(n++, obj.matrix);
    }
    instancedEnd(particles, n);
    let sugars = 0;
    const out = Math.round(19 * state.flux);
    for (let i = 0; i < out; i++) {
      const u = (time * rate + i / out) % 1;
      obj.position.copy(v.getPointAt(u));
      obj.position.z += 2.84;
      obj.position.x += 1.35 * sin(i * 41 + u * 6);
      obj.scale.setScalar(0.76 * sat(8 * min(u, 1 - u)));
      obj.updateMatrix();
      if (noise(i + 628) < aminoShare) amino.setMatrixAt(proteins++, obj.matrix);
      else absorbed.setMatrixAt(sugars++, obj.matrix);
    }
    instancedEnd(amino, proteins);
    instancedEnd(absorbed, sugars);
  }
  group.rotation.set(0.005, -0.09, 0);
  return { group, update, pick, dispose };
}
