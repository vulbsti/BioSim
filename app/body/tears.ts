import { refine } from "../pulse/refine";
import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { detailsFor, closeUp } from "./explore";
import { globe, eyeCentre } from "./eyes";
import { pupilAt, type Eye } from "../simulation/lightResponse";
import { diorama, type InteriorScene, v3, tissue } from "./tissue";
import { eyelid, tearFilm } from "./blink";
import { tearDrainage } from "./tearFlow";
import { tearAt } from "./tearModel";

export function tearScene(meshes?: BodyMeshes, side: Eye = "right"): InteriorScene {
  const s = diorama(),
    root = new T.Group();
  const sign = side === "left" ? 1 : -1;
  root.scale.x = sign;
  s.group.add(root);
  const globeMount = new T.Group();
  root.add(globeMount);
  const eye = globe(s, side, false, globeMount);
  globeMount.position.set(0, 0, 0);
  eye(pupilAt(1360, side, "none"));
  for (const obj of globeMount.children) {
    // The detailed globe supplies the eye, without the test lamp.
    if (obj instanceof T.PointLight) obj.visible = false;
    if (obj.name === "sclera") obj.name = "eyes";
  }
  const top = eyelid(s, root, true),
    bottom = eyelid(s, root, false);
  const film = tearFilm(s, root),
    flow = tearDrainage(s, root);
  const origin = eyeCentre(side),
    face = meshes!.get("face")!.geometry;
  const at = new T.Group();
  at.position.copy(origin).multiplyScalar(-1);
  s.group.add(at);
  // Place the eye against the same atlas orbit as the light circuit.
  // Fade its edges before the adjacent socket and the floor of the nose.
  const orbit = new T.MeshStandardMaterial({
    color: 0xb79e89,
    side: T.FrontSide,
    transparent: true,
    roughness: 0.72,
    opacity: 0.48,
    depthWrite: false,
  });
  orbit.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 orbitXYZ;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\norbitXYZ=position;");
    shader.fragmentShader =
      "varying vec3 orbitXYZ;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
     #include <color_fragment>
     float edge=length(vec2((abs(orbitXYZ.x)+.6)/33.,(orbitXYZ.y+7.)/33.));
     float hole=length(vec2((abs(orbitXYZ.x)-15.)/5.2,(orbitXYZ.y+17.)/16.));
     diffuseColor.a*=(1.-smoothstep(.51,1.,edge))*smoothstep(-38.,-9.,orbitXYZ.z)*(.2+.8*smoothstep(.3,2.,hole));
     if(diffuseColor.a<.009)discard;
   `,
      );
  };
  orbit.customProgramCacheKey = () => "tear-orbit";
  for (const id of [3199, 3200, 3265, 3269, 3272, 3287, 3371, 3375, 3378, 3392, 3394]) {
    const raw = meshes!.structures.get("FJ" + id);
    if (!raw) continue;
    const orbitPiece = refine(raw, 1).translate(-origin.x, -origin.y, -origin.z);
    // Center the vignette on the active eye regardless of its side.
    const key = s.add("orbit", new T.Mesh(orbitPiece, orbit));
    key.renderOrder = 0;
  }
  const outer: { key: string; m: T.MeshStandardMaterial }[] = [];
  for (const piece of detailsFor(face)) {
    const code = piece.id.slice("surface~face-".length);
    const lake = code === side + "-drain",
      gland = code === side + "-gland";
    const nose = code === "conchae" && piece.bounds.getCenter(v3()).x * sign > 0;
    if (!lake && !gland && !nose) continue;
    const key = nose ? "nose" : gland ? "gland" : piece.bounds.min.y < 1582 ? "duct" : "corner";
    const g = closeUp(face, piece, false);
    const pigment = tissue(nose ? 0xc88168 : gland ? 0xd89849 : 0xb57363, "vessel", 0.44, 1.8, 0.069);
    pigment.transparent = !gland;
    pigment.depthWrite = gland;
    const a = s.add(key, new T.Mesh(g, pigment), at);
    a.renderOrder = gland ? 0 : nose ? 4 : 3;
    if (!gland) outer.push({ key, m: pigment });
  }
  return {
    group: s.group,
    dispose: s.dispose,
    pick(ray) {
      let context: string | undefined;
      for (const hit of ray.intersectObject(s.group, true)) {
        const m = hit.object as T.Mesh;
        if (!m.name || !m.visible || !(m.material instanceof T.Material)) continue;
        if (m.material.opacity < 0.065 && m.name !== "film") continue;
        if (
          m.name === "orbit" &&
          (hit.point.distanceToSquared(v3(0, -7, 4)) > 910 || hit.point.z < -29 || orbit.opacity < 0.2)
        )
          continue;
        if (m.name === "orbit" || (m.name === "nose" && m.material.opacity < 0.51)) {
          context ??= m.name;
          continue;
        }
        return m.name;
      }
      return context;
    },
    update(_f, _dt, _air, target, opening, t = 0.73, _late, study) {
      const f = tearAt(t, !!study?.blocked);
      s.focus(target);
      orbit.opacity = target === "orbit" ? 0.95 : target ? 0.086 : 0.59 - 0.25 * opening;
      top(f);
      bottom(f);
      film(f, target);
      flow(f);
      for (const { key, m } of outer) {
        const fading = key === "nose" ? 0.71 : 0.62;
        m.opacity = target === key ? 0.89 : (target ? 0.27 : 1) * (1 - fading * opening);
      }
    },
  };
}
