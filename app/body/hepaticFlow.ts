import * as T from "three";
import type { VesselGraph } from "../physical/vessel-flow";
import { refine } from "../pulse/refine";
import { type BodyMeshes } from "./anatomy";
import { type Section } from "./cells";
import { hepaticBranches, type Tree } from "./hepaticBranches";
import { stations, alongRoute } from "./vascular";
import { sat, v3 } from "./tissue";
import type { Frame } from "./model";

const pigment: Record<Tree, number> = {
  portal: 0x247c84,
  supply: 0xc5402d,
  hepatic: 0x495b99,
  ducts: 0xa8b448,
};
const light: Record<Tree, number> = {
  portal: 0x6ad6ba,
  supply: 0xff9c64,
  hepatic: 0x8b99f4,
  ducts: 0xcee86d,
};

// Show flow only on a branch with a centerline in the atlas graph.
// Co-located walls belong to different vessels and can run in
// opposite directions. Never project a vertex onto a nearby tree.
export function hepaticFlow(s: Section, body: BodyMeshes) {
  const elapsed = { value: 0 },
    sugar = { value: 0 },
    tint = { value: new T.Vector3(1, 0.528, 0.036) },
    beat = { value: 0 };
  const bottom = new T.Plane(v3(0, 1, 0), -1133);
  const routes = hepaticBranches.flatMap(([id, role]) => {
    const source = body.structures.get(id);
    if (!source) return [];
    const g = refine(source, 1),
      position = g.getAttribute("position");
    const path = new T.BufferAttribute(new Float32Array(position.count), 1);
    g.setAttribute("pathMm", path);
    const enabled = { value: 0 };
    const mat = new T.MeshStandardMaterial({ color: pigment[role], roughness: 0.32, side: T.DoubleSide });
    if (id === "FJ3079") mat.clippingPlanes = [bottom];
    mat.customProgramCacheKey = () => "liver-" + role;
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        elapsed,
        sugar,
        tint,
        beat,
        enabled,
        accent: { value: new T.Color(light[role]) },
      });
      shader.vertexShader =
        "attribute float pathMm;varying float mm;\n" +
        shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nmm=pathMm;");
      shader.fragmentShader =
        "uniform float elapsed,sugar,beat,enabled;uniform vec3 accent,tint;varying float mm;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `
       #include <color_fragment>
       vec3 hue=accent;
       float speed=elapsed*4.6;
       ${role === "supply" ? "speed=beat*6.283185;" : ""}
       ${role === "portal" ? "hue=mix(hue,tint,sugar);diffuseColor.rgb=mix(diffuseColor.rgb,tint*.38,sugar*.58);" : ""}
       float wave=pow(max(0.,.59+.41*cos(mm*.225-speed)),5.);
       diffuseColor.rgb+=hue*(.063+.84*wave*enabled);
      `,
        );
    };
    const branch = s.add(id, new T.Mesh(g, mat));
    branch.userData.tree = role;
    return [{ id, role, branch, position, path, enabled }];
  });
  const p = v3();
  function connect(graph: VesselGraph) {
    const paths = stations(graph);
    for (const { id, position, path, enabled, branch } of routes) {
      const seq = paths.get(id);
      if (!seq?.length) continue;
      for (let j = 0; j < position.count; j++)
        path.setX(j, alongRoute(p.fromBufferAttribute(position, j), seq));
      path.needsUpdate = true;
      enabled.value = 1;
      branch.userData.traced = true;
    }
  }
  function update(f: Frame, dt: number, protein = false) {
    elapsed.value += dt;
    beat.value = (beat.value + (dt * f.heartRate) / 60) % 100;
    tint.value.set(1, protein ? 0.193 : 0.528, protein ? 0.136 : 0.036);
    sugar.value = Math.sqrt(sat(protein ? f.proteinPortal / 69 : f.taggedPortal / 157));
  }
  return { routes, connect, update, sugar, tint, elapsed };
}
