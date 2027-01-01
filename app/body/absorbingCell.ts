import * as T from "three";

import { fatAssembly } from "./fatAssembly";
import peptide from "./pept1.json" with { type: "json" };
import { intestinalPump } from "./intestinalPump";
import { carrierPose, carrierTrace } from "./cotransport";
import { transporter } from "./hepaticCrossing";
import { type Crossing, type CrossingPart, fatRelease, leaveCell } from "./absorptionStudy";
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
export function sectionedColumn(adjacent = false) {
  const s = sheet(44, 44);
  for (let i = 0; i <= s.rows; i++) {
    const u = i / s.rows,
      y = 2 * u - 1;
    // Cells along the rest of the section share nearly straight sides.
    // A softer taper leaves the isolated cell's entry and exit exposed.
    const edge = Math.max(0, sin(pi * u));
    const taper = adjacent
      ? (0.952 + 0.05 * u) * Math.pow(edge, 0.052)
      : (0.775 + 0.21 * smooth(0.04, 0.58, u)) * Math.pow(edge, 0.155);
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

// Lateral walls curve around the open column and meet the surrounding
// lining. The inside of a section needs a cut surface even when no
// neighbouring nucleus lies behind it. Fade its far edges into the fold.
function cutFace() {
  const skin = sheet(68, 64);
  for (let i = 0; i <= skin.rows; i++) {
    const u = i / skin.rows,
      y = 2 * u - 1;
    const taper = 0.78 + 0.21 * smooth(0, 0.58, u);
    for (let j = 0; j <= skin.columns; j++) {
      const d = (j / skin.columns) * 2 - 1;
      const k = i * (skin.columns + 1) + j;
      const side = 2.16 * d;
      const seam = Math.abs(side) - 1.035 - 0.053 * sin(7 * y + side * 2) - 0.029 * cos(15 * y - side);
      const ridge = Math.exp(-seam * seam * 28);
      const x =
        -0.57 +
        0.65 * ridge -
        0.11 * Math.cos(4 * side) +
        0.034 * sin(27 * side + 3 * y) +
        0.029 * sin(23 * y + side * 7);
      const z = side * taper * (1 + 0.02 * cos(10 * y + side) + 0.021 * sin(21 * y + side * 4));
      skin.points.setXYZ(k, x, y * (0.93 + 0.086 * ridge) + 0.028 * cos(7 * side + 2 * y), z);
      const tone =
        0.82 +
        0.15 * sin(18 * side + 3 * sin(3 * y + 2 * side)) +
        0.063 * cos(43 * y + 3 * side) +
        0.22 * ridge;
      skin.color.setXYZ(k, tone, 0.74 * tone + 0.25 * ridge, 0.68 * tone + 0.19 * ridge);
    }
  }
  skin.finish();
  const cut = tissue(0xe58564, "mucosa", 0.32, 5.72, 0.032);
  cut.vertexColors = true;
  cut.transparent = true;
  cut.depthWrite = false;
  cut.forceSinglePass = true;
  const finish = cut.onBeforeCompile;
  cut.customProgramCacheKey = () => "villus-cut-surface";
  cut.onBeforeCompile = (shader, renderer) => {
    finish.call(cut, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      float dist = abs(2.*surfaceUV.y-1.);
      float ends = abs(2.*surfaceUV.x-1.);
      diffuseColor.a*=.96*(1.-smoothstep(.55,.99,dist))*(1.-smoothstep(.81,.995,ends));
      diffuseColor.rgb*=(.68+.52*medium+.25*speck)*mix(vec3(.51,.39,.51),vec3(1.),smoothstep(.09,.59,dist));
      #include <roughnessmap_fragment>
    `,
    );
  };
  const m = new T.Mesh(skin.g, cut);
  m.renderOrder = 2;
  return m;
}

// The sample crosses y=+1 and -1. Use the same shapes as the close
// transport studies, aligned to the cell's two membrane faces.
// Retain the far half so the path remains visible in the opened cell.
export function carrierFaces(add: <M extends T.Mesh>(m: M, part: "brush" | "base") => M) {
  function protein(g: T.BufferGeometry, y: number, r: number, tag: string) {
    const apical = y > 0;
    const material = new T.MeshStandardMaterial({
      color: tag === "PepT1" ? 0x1577a5 : apical ? 0x129761 : 0xadf2ff,
      vertexColors: !apical,
      roughness: 0.31,
      side: T.DoubleSide,
      transparent: true,
      forceSinglePass: true,
      emissive: tag === "PepT1" ? 0x4acaf9 : apical ? 0x5ce29c : 0x59bbef,
    });
    // Deepen the illustrative section near contact, leaving the back of
    // the carrier around the sugar. This plane also clips the pick ray.
    const cut = { value: 0 };
    material.customProgramCacheKey = () => "glucose-faces";
    material.onBeforeCompile = (s) => {
      s.uniforms.sectionPlane = cut;
      s.vertexShader =
        "varying float sectionX;\n" +
        s.vertexShader.replace(
          "#include <project_vertex>",
          "#include <project_vertex>\nsectionX=transformed.x;",
        );
      s.fragmentShader =
        "uniform float sectionPlane; varying float sectionX;\n" +
        s.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          "if(sectionX>sectionPlane)discard;\n#include <roughnessmap_fragment>",
        );
    };
    const mesh = new T.Mesh(g, material);
    mesh.userData.transport = tag;
    mesh.userData.sectionPlane = cut;
    mesh.position.y = y;
    mesh.renderOrder = 3;
    mesh.scale.set(r, 0.395 * r, r);
    return add(mesh, apical ? "brush" : "base");
  }
  const entry = protein(carrierTrace(), 1, 0.224, "SGLT1");
  const exit = protein(transporter(), -1, 0.44, "GLUT2");
  // GLUT2's outward face points into tissue here.
  exit.rotation.x = pi;
  // Register during construction so the villus includes the carrier
  // in its brush selection and in-place transparency pass.
  const pair = protein(carrierTrace(peptide.carrier), 1, 0.221, "PepT1");
  pair.visible = false;
  return {
    entry,
    exit,
    pair,
    update(kind: Crossing | undefined, t: number, part?: CrossingPart | null) {
      if (kind === "amino") {
        // The peptide is held around the brush contact. Show the outward,
        // occupied and sealed traces. Release inward is shown in the close-up.
        pair.visible = true;
        pair.morphTargetInfluences![0] = 1 - smooth(0.14, 0.203, t) + smooth(0.278, 0.355, t);
        pair.morphTargetInfluences![1] = smooth(0.214, 0.247, t) * (1 - smooth(0.259, 0.278, t));
        const contact = smooth(0.13, 0.185, t) * smooth(0.302, 0.24, t);
        pair.userData.sectionPlane.value = -0.86 * contact;
        pair.material.emissiveIntensity = part === "brush" ? 0.47 : 0.15 + 0.16 * contact;
        if (part !== null) {
          const muted = !!part && part !== "brush" && part !== "cell" && part !== "cargo";
          pair.material.opacity = muted ? 0.2 : 1;
          pair.material.depthWrite = !muted;
        }
      } else pair.visible = false;
      const visible = kind === "glucose";
      entry.visible = exit.visible = visible;
      if (!visible) return;
      const q = carrierPose(0.44 + 0.56 * smooth(0.167, 0.306, t), false);
      entry.morphTargetInfluences![0] = q.outer;
      entry.morphTargetInfluences![1] = q.inner;
      for (const [protein, key, at] of [
        [entry, "brush", 0.21],
        [exit, "base", 0.45],
      ] as const) {
        const muted = !!part && part !== key && part !== "cell";
        const contact = 1 - smooth(0.009, 0.082, Math.abs(t - at));
        protein.userData.sectionPlane.value = -(key === "brush" ? 0.86 : 0.47) * contact;
        protein.material.emissiveIntensity = part === key ? 0.48 : 0.065 + 0.24 * contact;
        // The freestanding villus uses its own material selection pass.
        if (part === null) continue;
        protein.material.opacity = muted ? 0.21 : 1;
        protein.material.depthWrite = !muted;
      }
    },
  };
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
  const bed = add(cutFace());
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
  nucleus.position.set(-0.326, -0.446, 0.421);
  nucleus.scale.set(0.39, 0.219, 0.34);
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
  // Reuse the open enterocyte's machinery on the selected villus.
  // Its long axis points to the brush (+Y) and the cut faces +X.
  // Keep the lens in column space as the underlying fold leans.
  const machinery: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  const local = v3(),
    inverse = new T.Matrix4();
  function mountPackaging() {
    const inside = new T.Group();
    group.add(inside);
    inside.matrixAutoUpdate = false;
    inside.matrix.makeBasis(v3(0, 0.2, 0), v3(0, 0, 0.5), v3(0.5, 0, 0));
    const draw = fatAssembly(
      inside,
      (mesh, _, holder) => {
        scene.add("selectedVillus", mesh, holder);
        mesh.raycast = () => {};
        machinery.push(mesh);
        return mesh;
      },
      -5,
    );
    // Place the stack at the Golgi pause in this shorter section.
    const stack = machinery.find((m) => m.userData.organelle === "Golgi")!;
    stack.position.set(-1.45, -0.54, 0);
    return draw;
  }
  let packing: ReturnType<typeof mountPackaging> | undefined;
  let gates: ReturnType<typeof carrierFaces> | undefined;
  let pump: ReturnType<typeof intestinalPump> | undefined;
  function pick(ray: T.Raycaster): CrossingPart | undefined {
    // Test solid structures before the viewing window around them.
    const hits: T.Intersection[] = [];
    if (gates?.entry.visible || gates?.pair.visible) {
      for (const m of gates.pair.visible ? [gates.pair] : [gates.entry, gates.exit]) {
        T.Mesh.prototype.raycast.call(m, ray, hits);
        if (hits.some((h) => m.worldToLocal(h.point).x <= m.userData.sectionPlane.value))
          return m === gates.exit ? "base" : "brush";
        hits.length = 0;
      }
    }
    if (pump?.pick(ray)) return "sodium";
    for (const m of machinery) {
      if (!m.visible) continue;
      if (m instanceof T.InstancedMesh) T.InstancedMesh.prototype.raycast.call(m, ray, hits);
      else T.Mesh.prototype.raycast.call(m, ray, hits);
      if (hits.length) return "packing";
    }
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
  function draw(m: T.Matrix4, t: number, k: Crossing, cursor: T.Vector3, part?: CrossingPart) {
    columnFrame(group.matrix, m, cell);
    // A selected villus can switch from the main current to a film.
    // The other column can still be mounted, hidden on the same fold.
    group.updateWorldMatrix(true, false);
    scene.group.userData.absorbingFrame = group.matrixWorld;
    if (k === "glucose" || k === "amino") gates ??= carrierFaces(add);
    if (k === "glucose") pump ??= intestinalPump(add);
    if (k === "fat") packing ??= mountPackaging();
    packing?.(
      t,
      k === "fat" ? local.copy(cursor).applyMatrix4(inverse.copy(group.matrix).invert()) : undefined,
    );
    const subdued = !!part && part !== "packing" && part !== "cell";
    for (const m of machinery) {
      if (m.visible && m.userData.organelle === "vesicle") m.material.emissiveIntensity += 0.14;
      m.material.transparent = subdued;
      m.material.depthWrite = !subdued;
      m.material.opacity = subdued ? 0.22 : 1;
    }
    pump?.draw(t, k === "glucose", part);
    gates?.update(k, t, part === "sodium" && t <= 0.26 ? "brush" : part);
    const intake = smooth(0.136, 0.217, t) * smooth(0.323, 0.25, t);
    const atBase = k === "fat" ? t - (fatRelease - leaveCell) : t;
    const exit = smooth(0.373, 0.457, atBase) * smooth(0.545, 0.48, atBase);
    const color = k === "water" ? 0x51c8ed : k === "fat" ? 0xffebaa : k === "amino" ? 0xff7c53 : 0xffc754;
    paint.emissive.setHex(color);
    paint.emissiveIntensity = 0.04 + 0.125 * smooth(0.15, 0.249, t) * smooth(0.536, 0.43, t);
    highlight.emissive.setHex(color);
    highlight.emissiveIntensity = 0.095 + 0.38 * intake;
    envelope.emissive.setHex(color);
    envelope.emissiveIntensity = 0.12 + 0.47 * exit;
    const muted = part && part !== "cell";
    bed.material.opacity = muted ? 0.62 : 1;
    paint.opacity = muted ? 0.41 : 1;
    if (part === "cell") paint.emissiveIntensity = 0.49;
    highlight.opacity = muted && part !== "brush" ? 0.16 : k === "amino" ? 0.93 - 0.67 * intake : 0.94;
    if (part === "brush") highlight.emissiveIntensity = 0.82;
    envelope.opacity = muted && part !== "base" ? 0.22 : 0.88;
    if (part === "base") envelope.emissiveIntensity = 0.76;
    dark.emissive.setHex(part === "nucleus" ? 0xff806e : 0);
    dark.emissiveIntensity = 0.55;
    dark.transparent = !!muted && part !== "nucleus";
    dark.opacity = dark.transparent ? 0.38 : 1;
    dark.depthWrite = !dark.transparent;
    specks.material.transparent = !!muted;
    specks.material.opacity = muted ? 0.13 : 1;
    specks.material.depthWrite = !muted;
  }
  return { draw, pick };
}
