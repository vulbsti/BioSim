import * as T from "three";
import type { Section } from "./cells";
import { capillarySleeve } from "./capillaryWall";
import { lactealRadius, lactealWall } from "./lactealWall";
import type { villusNetwork } from "./selectedVillus";
import { tissue } from "./tissue";

type Network = ReturnType<typeof villusNetwork>;
export const milkRadius = 0.076;
export const loopRadius = 0.0235;
export const lymphStart = 0.083;

// Fit the entry structures used in the enlarged section to this
// villus's own centre lines. Neither needs its own transport clock.
// The blind tip is the first point of the local lymph path and the
// last point of the enlarged one, so reverse only that construction.
export function vesselEntry(scene: Section, core: T.Group, paths: Network, exit: T.Vector3, fat: boolean) {
  const body = new T.Group();
  body.name = fat ? "lacteal-entry" : "capillary-entry";
  core.add(body);
  const source = fat ? paths.lymph : paths.branches[paths.blood.index];
  const radius = fat ? milkRadius : loopRadius;
  const unit = radius / (fat ? lactealRadius : 2.2);
  const points = source.points.map((p) => p.clone().multiplyScalar(1 / unit));
  const path = new T.CatmullRomCurve3(fat ? points.reverse() : points);
  body.scale.setScalar(unit);
  const u = fat ? 1 - lymphStart : paths.blood.entry / paths.blood.junction;
  const vessel = path.getPointAt(u);
  // Intersect the trajectory from the cell with the side of the
  // receiving vessel. The particle enters obliquely, not radially.
  const tangent = path.getTangentAt(u);
  const ray = exit
    .clone()
    .multiplyScalar(1 / unit)
    .sub(vessel);
  const distance = ray.clone().projectOnPlane(tangent).length();
  const p = vessel.clone().addScaledVector(ray, radius / (unit * distance));
  const entry = { u, p, vessel };
  let screenHit: ReturnType<typeof capillarySleeve>["screenHit"] | undefined;
  let move: (phase: number) => void;
  if (fat) {
    const skin = tissue(0x67e4c4, "vessel", 0.29, 1.14, 0.019);
    skin.transparent = true;
    skin.depthWrite = false;
    skin.emissive.setHex(0x12684e);
    skin.emissiveIntensity = 0.42;
    vesselTint(skin, true);
    move = lactealWall(scene, path, skin, entry, body);
  } else {
    const wall = capillarySleeve(scene, { path, radius: radius / unit }, entry, body);
    screenHit = wall.screenHit;
    wall.wall.color.setHex(0xc25757);
    wall.wall.emissive.setHex(0xae2037);
    wall.wall.emissiveIntensity = 0.13;
    vesselTint(wall.wall);
    wall.show(true);
    move = () => {};
  }
  const meshes = body.children.filter(
    (m): m is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> => m instanceof T.Mesh,
  );
  const rim = (m: T.Mesh) => m.name === "junction" || m.name === "pore";
  for (const mesh of meshes) {
    // Use the local pick pass so that a hidden wall cannot intercept
    // anything in a different view of the fold.
    mesh.raycast = () => {};
    mesh.renderOrder = rim(mesh) ? 12 : 11;
    mesh.userData.entry = rim(mesh);
    if (rim(mesh)) {
      if (!fat) mesh.material.color.setHex(0xffc3ac);
      mesh.material.emissive.setHex(fat ? 0x489e86 : 0xf26648);
      mesh.material.emissiveIntensity = 0.47;
    }
  }
  function draw(phase: number | undefined, focus?: string) {
    body.visible = phase !== undefined;
    if (phase === undefined) return;
    move(phase);
    const muted = focus && focus !== (fat ? "lymph" : "blood") && focus !== "entry";
    // A loop can pass directly in front of the open cell on a leaning
    // fold. Let the section show through until the cargo leaves the cell.
    const exposure =
      focus === "entry" || focus === "blood" || focus === "lymph"
        ? 1
        : 0.21 + 0.79 * T.MathUtils.smoothstep(phase, 0.434, 0.561);
    // On a leaning villus the near lip can line up with the far one.
    // Thin the tint while the sample is in the opening. Selecting the
    // rim itself restores its full contrast.
    const throughPore =
      !fat && !focus
        ? T.MathUtils.smoothstep(phase, 0.593, 0.627) * (1 - T.MathUtils.smoothstep(phase, 0.656, 0.691))
        : 0;
    for (const mesh of meshes) {
      const material = mesh.material;
      mesh.userData.poreContact = throughPore > 0;
      material.opacity =
        exposure *
        (muted ? 0.23 : 1) *
        (rim(mesh)
          ? 0.86 - 0.27 * throughPore
          : focus === "entry"
            ? 0.21
            : fat
              ? 0.41
              : 0.34 - 0.09 * throughPore);
      if (rim(mesh))
        material.emissiveIntensity = fat
          ? focus === "entry"
            ? 0.85
            : 0.43
          : focus === "entry"
            ? 0.57
            : 0.21;
    }
  }
  function hits(ray: T.Raycaster, list: T.Intersection[]) {
    if (!body.visible) return;
    const hit = screenHit?.(ray);
    if (hit) list.push(hit);
    for (const mesh of meshes) if (mesh.visible) T.Mesh.prototype.raycast.call(mesh, ray, list);
  }
  return { draw, hits };
}

function vesselTint(paint: T.MeshStandardMaterial, lymph = false) {
  // The lacteal is a consistently wound tube drawn in two passes.
  // Keep the far sheet green against the tissue behind it. The blood
  // vessel's two halves are wound in opposite directions around a pore.
  // In the tracking view this same wall can fill the whole image.
  // Let the outline and cell seams carry its shape. The thin face
  // directly over the sample tints it gently after the crossing.

  const compile = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "villus-endothelium-" + lymph;
  paint.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `#include <roughnessmap_fragment>
      float side=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
      float border=smoothstep(.19,.92,side);
      float joint=1.-smoothstep(.024,.094,abs(tissueField(posLocal*vec3(.34,.19,.38)+.14*medium)-.51));
      diffuseColor.rgb*=.94+.17*medium+.22*border-.37*joint;
      float coating=.32+.96*border+.18*joint;
      ${
        lymph
          ? ""
          : `// The wider stretches after entry are easier to follow
      // when a darker rim separates the wall from the surrounding bed.
      float away=smoothstep(6.,17.,abs(surfaceUV.y));
      float outline=smoothstep(.18,.78,side);
      diffuseColor.rgb*=1.-.34*outline*away;
      coating+=away*(.12+.44*outline);`
      }
      ${lymph ? "" : "coating+=.145*tissueDepth;"}
      ${lymph ? "#ifdef FLIP_SIDED\n coating = max(coating,.98);\n #endif" : ""}
      diffuseColor.a=min(.97,diffuseColor.a*coating);
      bumpHeight+=joint*.32;`,
    );
  };
}
