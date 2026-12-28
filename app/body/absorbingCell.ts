import * as T from "three";

import type { Crossing, CrossingPart } from "./absorptionStudy";
import type { Section } from "./cells";
import { v3, noise, sin, cos, pi, smooth, tissue, sheet } from "./tissue";

// The wall transform can shear neighbouring cells as the fold curves.
// Keep the two contacts fixed but take a circular section perpendicular
// to the brush-to-base axis. Use the same frame to cut the wall.
const across = v3(),
  axis = v3(),
  side = v3();
export function columnFrame(out: T.Matrix4, villus: T.Matrix4, cell: T.Matrix4) {
  out.multiplyMatrices(villus, cell);
  out.extractBasis(across, axis, side);
  const height = axis.length(),
    radius = height * 0.395;
  side.crossVectors(across, axis).setLength(radius);
  across.crossVectors(axis, side).setLength(radius);
  const a = out.elements;
  across.toArray(a, 0);
  side.toArray(a, 8);
  return out;
}

// Finer geometry only for the one open column. Preserve the original
// brush and basal centres so that entry and exit still meet the cell.
export function sectionedColumn() {
  const s = sheet(44, 44);
  for (let i = 0; i <= s.rows; i++) {
    const u = i / s.rows,
      y = 2 * u - 1;
    const taper = (0.775 + 0.21 * smooth(0.04, 0.58, u)) * Math.pow(Math.max(0, sin(pi * u)), 0.155);
    for (let j = 0; j <= s.columns; j++) {
      const a = (j * 2 * pi) / s.columns,
        k = i * (s.columns + 1) + j;
      const seam = 0.025 * cos(9 * a + 3 * y) + 0.017 * cos(20 * a - 3 * y + 2 * sin(y * 7));
      const w = taper * (1 + seam + 0.087 * sin(3 * a - y * 1.58) + 0.029 * cos(7 * y + a * 3));
      const x = w * cos(a),
        z = w * sin(a);
      s.points.setXYZ(k, x, y + 0.016 * sin(4 * a + 1.1) * taper, z);
      const tone = 0.86 + 0.08 * y + 0.04 * sin(7 * a) + 0.12 * cos(65 * y) * smooth(0.59, 1, y);
      s.color.setXYZ(k, tone, tone * (0.73 + 0.2 * u), tone * 0.69);
    }
  }
  s.finish();
  return s.g;
}

// Local +x is the open side of the section and +y is the brush.
export function cellSectionPaint() {
  const paint = tissue(0xfca683, "mucosa", 0.275, 6.4, 0.022);
  const compile = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "absorptive-cell";
  paint.onBeforeCompile = (shader, renderer) => {
    compile.call(paint, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      float surfaceCap=smoothstep(.72,.97,posLocal.y);
      float band=1.-smoothstep(.014,.066,abs(posLocal.y-.81));
      float edge=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),2.);
      diffuseColor.rgb*=.83+.16*medium+.18*pores+.19*surfaceCap-.34*band;
      float front=smoothstep(-.09,.34,posLocal.x);
      float rim=1.-smoothstep(.02,.18,abs(posLocal.x-.065));
      diffuseColor.a = min(.89,.46+.15*medium+.39*edge+.12*band+.35*rim)*(1.-.88*front)*opacity;
      diffuseColor.rgb*=1.+.33*rim;
      bumpHeight+=.16*speck+.45*band;
      #include <roughnessmap_fragment>
    `,
    );
  };
  paint.transparent = true;
  paint.opacity = 1;
  paint.depthWrite = false;
  paint.emissive.setHex(0xc86b37);
  return paint;
}

// The ordinary column changes to a transparent section in the same pose.
// The brush and nucleus stay fixed while the tracer travels through it.
export function exchangeLens(scene: Section, parent: T.Group, cell: T.Matrix4) {
  const group = new T.Group();
  group.name = "absorbing-cell";
  group.matrixAutoUpdate = false;
  parent.add(group);
  function add<M extends T.Mesh>(mesh: M) {
    scene.add("selectedVillus", mesh, group);
    mesh.raycast = () => {};
    return mesh;
  }
  const paint = cellSectionPaint();
  const membrane = add(new T.Mesh(sectionedColumn(), paint));
  membrane.renderOrder = 4;
  const highlight = tissue(0xffdaa8, "vessel", 0.24, 1.4, 0.02);
  // A moving camera sometimes looks along the brush, sometimes
  // across it. Keep both lips translucent like the open membrane.
  highlight.transparent = true;
  highlight.depthWrite = false;
  highlight.opacity = 0.94;
  highlight.emissive.setHex(0xffb769);
  const hair = new T.CapsuleGeometry(0.03, 0.182, 3, 7);
  const fringe = add(new T.InstancedMesh(hair, highlight, 170));
  fringe.renderOrder = 4;
  const pose = new T.Object3D();
  let n = 0;
  for (let i = -7; i <= 7; i++) {
    for (let j = -7; j <= 7; j++) {
      if (i * i + j * j > 48 || i * i + j * j < 5 || (i >= -1 && Math.abs(j) < 4)) continue;
      const id = i * 46 + j;
      pose.position.set(
        0.121 * i + 0.029 * sin(id),
        1.018 + noise(id) * 0.055 - (0.07 * (i * i + j * j)) / 48,
        0.121 * j + 0.022 * cos(id * 0.5),
      );
      pose.rotation.set(0.21 * sin(id * 2), 0.14, 0.18 * cos(id * 0.79));
      pose.scale.set(1, 0.75 + 0.42 * noise(id + 21), 1);
      pose.updateMatrix();
      fringe.setMatrixAt(n++, pose.matrix);
    }
  }
  fringe.count = n;
  const dark = tissue(0xb85661, "vessel", 0.39, 2, 0.023);
  const nucleus = add(new T.Mesh(new T.SphereGeometry(1, 20, 14), dark));
  nucleus.position.set(-0.32, -0.43, 0.285);
  nucleus.scale.set(0.415, 0.219, 0.386);
  const specks = add(
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), tissue(0xe98464, "vessel", 0.31, 3, 0.01), 148),
  );
  for (let i = 0; i < specks.count; i++) {
    const a = i * 2.4,
      r = 0.38 + noise(i + 23.4) * 0.31;
    pose.position.set(-Math.abs(cos(a)) * r, 1.52 * noise(i + 6.31) - 0.71, sin(a) * r);
    pose.rotation.set(0, a, 0);
    const k = 0.008 + 0.026 * noise(i + 4.6);
    pose.scale.set(k, 0.87 * k, 1.33 * k);
    pose.updateMatrix();
    specks.setMatrixAt(i, pose.matrix);
  }
  const envelope = tissue(0xffbb96, "vessel", 0.33, 2, 0.05);
  envelope.transparent = true;
  envelope.depthWrite = false;
  envelope.opacity = 0.88;
  envelope.emissive.setHex(0xff9258);
  const rim = add(new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), envelope, 56));
  rim.renderOrder = 4;
  let edges = 0;
  for (let i = 0; i < 56; i++) {
    const a = (2 * pi * (i % 28)) / 28;
    if (cos(a) > 0.22) continue;
    pose.position.set(
      (i < 28 ? 0.8 : 0.65) * cos(a),
      i < 28 ? 0.929 : -0.91,
      (i < 28 ? 0.79 : 0.64) * sin(a),
    );
    pose.scale.set(0.072, 0.023, 0.102);
    pose.rotation.set(0, a, 0);
    pose.updateMatrix();
    rim.setMatrixAt(edges++, pose.matrix);
  }
  rim.count = edges;
  function pick(ray: T.Raycaster): CrossingPart | undefined {
    // Test solid structures before the viewing window around them.
    const hits: T.Intersection[] = [];
    T.Mesh.prototype.raycast.call(nucleus, ray, hits);
    if (hits.length) return "nucleus";
    T.InstancedMesh.prototype.raycast.call(fringe, ray, hits);
    if (hits.length) return "brush";
    T.InstancedMesh.prototype.raycast.call(rim, ray, hits);
    T.Mesh.prototype.raycast.call(membrane, ray, hits);
    const nearest = hits.sort((a, b) => a.distance - b.distance)[0];
    if (!nearest) return;
    const y = group.worldToLocal(nearest.point).y;
    return y > 0.8 ? "brush" : y < -0.75 ? "base" : "cell";
  }
  function draw(m: T.Matrix4, t: number, k: Crossing, part?: CrossingPart) {
    columnFrame(group.matrix, m, cell);
    group.matrixWorldNeedsUpdate = true;
    const intake = smooth(0.136, 0.217, t) * smooth(0.323, 0.25, t);
    const exit = smooth(0.373, 0.457, t) * smooth(0.545, 0.48, t);
    const color = k === "water" ? 0x51c8ed : k === "fat" ? 0xffebaa : k === "amino" ? 0xff7c53 : 0xffc754;
    paint.emissive.setHex(color);
    paint.emissiveIntensity = 0.04 + 0.29 * smooth(0.15, 0.249, t) * smooth(0.536, 0.43, t);
    highlight.emissive.setHex(color);
    highlight.emissiveIntensity = 0.095 + 0.38 * intake;
    envelope.emissive.setHex(color);
    envelope.emissiveIntensity = 0.12 + 0.47 * exit;
    const muted = part && part !== "cell";
    paint.opacity = muted ? 0.27 : 1;
    if (part === "cell") paint.emissiveIntensity = 0.49;
    highlight.opacity = muted && part !== "brush" ? 0.16 : 0.94;
    if (part === "brush") highlight.emissiveIntensity = 0.82;
    envelope.opacity = muted && part !== "base" ? 0.22 : 0.88;
    if (part === "base") envelope.emissiveIntensity = 0.76;
    dark.emissive.setHex(part === "nucleus" ? 0xff806e : 0);
    dark.emissiveIntensity = 0.55;
    dark.transparent = !!muted && part !== "nucleus";
    dark.opacity = dark.transparent ? 0.19 : 1;
    dark.depthWrite = !dark.transparent;
    specks.material.transparent = !!muted;
    specks.material.opacity = muted ? 0.13 : 1;
    specks.material.depthWrite = !muted;
  }
  return { draw, pick };
}
