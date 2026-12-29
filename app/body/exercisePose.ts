import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import type { Detail, Piece } from "./explore";
import { head, left, right, pelvis, trunk, strideRig, forearmLink } from "./strideRig";
import { strideWeights, strideFloor } from "./walkingAnatomy";
import { smooth, walkingSignal, signalIntensity } from "./walking";

type Surface = T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
export const stridePieces: ReadonlySet<Piece> = new Set<Piece>([
  "skin",
  "muscle",
  "bones",
  "vessels",
  "veins",
]);
const skull = new Set<Piece>([
  "brain",
  "face",
  "cerebral",
  "pituitary",
  "pineal",
  "ventricles",
  "hippocampi",
  "callosum",
]);
function rigid(key: Piece) {
  return skull.has(key) ? head : key === "bladder" || key === "outlet" ? pelvis : trunk;
}

// Skin and vessel trees span several joints. Use the same two-bone
// influences as the neighbouring muscles, blending into the trunk at
// the armpit. Arms hang clear of the hips on this atlas.
function outer(x: number, y: number, z: number, link: T.Vector3) {
  const k = x < 0 ? right : left,
    w = Math.abs(x);
  if (y > 1450) return link.set(trunk, head, smooth(1450, 1520, y));
  if (y >= 1145) {
    const span = smooth(1145, 1230, y);
    return link.set(trunk, k.arm, smooth(151 - 21 * span, 162 + 32 * span, w));
  }
  if (y > 690 && w > 157 + 35 * (1 - smooth(920, 1110, y)))
    return y < 1060 ? forearmLink(k, y, link) : link.set(k.forearm, k.arm, smooth(1060, 1145, y));
  if (y > 950) return link.set(pelvis, trunk, smooth(950, 1110, y));
  if (y > 660)
    return link.set(
      k.femur,
      pelvis,
      Math.max((1 - smooth(0, 42, w)) * smooth(717, 788, y), smooth(725, 904, y)),
    );
  if (y > 231) return link.set(k.tibia, k.femur, smooth(377, 541, y));
  if (y > 80) return link.set(k.foot, k.tibia, smooth(80, 155, y));
  return link.set(k.foot, k.toes, smooth(62, 107, z));
}
function linksFor(key: Piece, g: T.BufferGeometry, refined?: Detail) {
  const p = g.getAttribute("position"),
    links = new T.BufferAttribute(new Uint8Array(3 * p.count), 3);
  const segments = key === "muscle" || key === "bones" ? strideWeights(g, refined) : undefined;
  const link = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    // Across the neck even a long muscle has to move with the same
    // blend as the skin above it. A rigid trunk attachment leaves
    // its upper end outside the skin when the head turns.
    if (p.getY(i) <= 1450 && segments && (segments.skinWeight.getX(i) || segments.skinWeight.getY(i))) {
      links.setXYZ(
        i,
        segments.skinIndex.getX(i),
        segments.skinIndex.getY(i),
        segments.skinWeight.array[i * 4 + 1],
      );
    } else {
      outer(p.getX(i), p.getY(i), p.getZ(i), link);
      links.setXYZ(i, link.x, link.y, Math.round(link.z * 255));
    }
  }
  return links;
}

// One treadmill example shared with Walk. The effort control drives
// the circulation model independently of this recorded gait cycle.
export function exercisePose(body: BodyMeshes, scene: T.Scene) {
  const { pose, rig } = strideRig(),
    floor = strideFloor(),
    joint = rig.bones.map((b) => b.matrixWorld);
  const enabled = { value: false },
    palette = { value: joint },
    q = new T.Vector3(),
    link = new T.Vector3();
  const rigidParts: [Surface, number][] = [];
  function bend(p: T.Vector3, a: number, b: number, w: number) {
    if (!w) return p.applyMatrix4(joint[a]);
    if (w === 1) return p.applyMatrix4(joint[b]);
    q.copy(p).applyMatrix4(joint[b]);
    return p.applyMatrix4(joint[a]).lerp(q, w);
  }
  for (const [key, mesh] of body) {
    if (!stridePieces.has(key)) {
      rigidParts.push([mesh, rigid(key)]);
      continue;
    }
    const g = mesh.geometry,
      m = mesh.material,
      links = linksFor(key, g);
    g.setAttribute("strideLink", links);
    m.defines.STEP = 1;
    m.uniforms.walkingJoints = palette;
    m.uniforms.takingStep = enabled;
    m.needsUpdate = true;
    // Three's raycaster goes through getVertexPosition. Apply the
    // exact same joint weights here as on the GPU, only on pick.
    const rest = mesh.getVertexPosition.bind(mesh);
    mesh.getVertexPosition = (i, p) => {
      rest(i, p);
      if (enabled.value) bend(p, links.getX(i), links.getY(i), links.getZ(i) / 255);
      return p;
    };
  }
  floor.belt.visible = false;
  scene.add(floor.belt);
  function place(mesh: Surface, j: number) {
    mesh.matrixAutoUpdate = !enabled.value;
    mesh.updateMatrix();
    if (enabled.value) mesh.matrix.premultiply(joint[j]);
    mesh.matrixWorldNeedsUpdate = true;
  }
  function fitPart(part: Detail, t: number, box: T.Box3) {
    const g = body.get(part.key)!.geometry;
    const points = g.getAttribute("position"),
      indices = g.index!,
      links = g.getAttribute("strideLink");
    const vertex = new T.Vector3();
    pose(4, t);
    box.makeEmpty();
    for (const piece of part.pieces ?? [part]) {
      for (let j = piece.start; j < piece.start + piece.count; j++) {
        const i = indices.getX(j);
        vertex.fromBufferAttribute(points, i);
        box.expandByPoint(bend(vertex, links.getX(i), links.getY(i), links.getZ(i) / 255));
      }
    }
  }

  function show(active: boolean, t: number, selection?: Surface, key?: Piece, detail?: Detail) {
    if (active || enabled.value) {
      enabled.value = active;
      floor.belt.visible = active;
      if (active) {
        const f = pose(4, t);
        floor.set(rig, right, 0, f.right.m.force);
        floor.set(rig, left, 1, f.left.m.force);
      }
      for (const [mesh, j] of rigidParts) place(mesh, j);
    }
    if (selection && key) {
      if (stridePieces.has(key)) {
        // The highlighted copy uses the same attributes and palette.
        if (key === "muscle") {
          const channel = active && detail ? walkingSignal(detail.id) : undefined;
          selection.material.uniforms.walkSignal.value =
            channel && detail ? signalIntensity(channel, t, detail.id.endsWith("M")) : 0;
        }
        if (active && detail) {
          // The GPU can move a hand or foot entirely beyond its rest sphere.
          // Only this one highlighted copy needs to bypass the static cull.
          selection.frustumCulled = false;
          if (!selection.geometry.hasAttribute("strideLink"))
            selection.geometry.setAttribute("strideLink", linksFor(key, selection.geometry, detail));
          if (!selection.material.defines.STEP) {
            selection.material.defines.STEP = 1;
            selection.material.needsUpdate = true;
          }
        }
        if (selection.material.defines.STEP) {
          selection.material.uniforms.walkingJoints = palette;
          selection.material.uniforms.takingStep = enabled;
        }
      } else place(selection, rigid(key));
    }
  }
  function project(p: T.Vector3, key: Piece, selected?: Surface, index = 0) {
    if (!enabled.value) return;
    if (!stridePieces.has(key)) {
      p.applyMatrix4(joint[rigid(key)]);
      return;
    }
    const data = selected?.geometry.getAttribute("strideLink");
    if (data) bend(p, data.getX(index), data.getY(index), data.getZ(index) / 255);
    else {
      outer(p.x, p.y, p.z, link);
      bend(p, link.x, link.y, link.z);
    }
  }
  return {
    show,
    fitPart,
    project,
    get active() {
      return enabled.value;
    },
    dispose() {
      floor.belt.geometry.dispose();
      floor.belt.material.dispose();
      rig.dispose();
    },
  };
}
