import * as T from "three";
import { diorama, tissue, sat, v3, type InteriorScene } from "./tissue";
import { type BodyMeshes } from "./anatomy";
import { hepaticFlow } from "./hepaticFlow";
import { regionOverlay } from "./liverSurface";
import { namedBranch } from "./hepaticBranches";
import { contour, section } from "./incision";

// A frontal dissection in atlas mm. Parenchyma is removed from the
// front while intact vessels and ducts remain in their original places.
function liverFace(stored: { value: number }) {
  const m = tissue(0x8e342e, "vessel", 0.405, 1.52, 0.19);
  const base = m.onBeforeCompile;
  m.customProgramCacheKey = () => "liver-section";
  m.onBeforeCompile = (shader, renderer) => {
    base.call(m, shader, renderer);
    shader.uniforms.stored = stored;
    shader.fragmentShader =
      "uniform float stored;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    #include <roughnessmap_fragment>
    vec2 loc=posLocal.xy*.41+.32*medium;
    float d1=3.,d2=3.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 q=floor(loc)+vec2(i,j);
      vec2 off=vec2(hashPatch(vec3(q,2.)),hashPatch(vec3(3.,q)));
      float d=length(loc-q-.16-.68*off);
      if(d<d1){d2=d1;d1=d;}else d2=min(d,d2);
    }
    float edge=1.-smoothstep(.0,.095,d2-d1);
    float pit=1.-smoothstep(.011,.14,d1);
    diffuseColor.rgb*=.97+.23*edge-.41*pit;
    diffuseColor.rgb+=vec3(.168,.060,.014)*stored*(.21+.79*pores)*smoothstep(.06,.42,d1);
    `,
      );
  };
  return m;
}

export function liverSection(body?: BodyMeshes): InteriorScene {
  const d = diorama();
  const copy = body!.get("liver")!.geometry.clone();
  // Tilt the dissection slightly to keep a continuous cut face into
  // the thinner left lobe. The branch positions stay in atlas space.
  const tilt = Math.atan(0.32);
  const sectionFrame = copy.clone().rotateY(tilt);
  const plane = new T.Plane(v3(0.32, 0, -1).normalize(), 113);
  const outer = tissue(0x983d32, "vessel", 0.305, 0.84, 0.14);
  outer.clippingPlanes = [plane];
  const shell = d.add("capsule", new T.Mesh(copy, outer));
  // A faint outer contour preserves the extent of the tissue removed.
  const edge = new T.MeshStandardMaterial({
    color: 0x9c4a3d,
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
    side: T.FrontSide,
  });
  const removed = plane.clone().negate();
  edge.clippingPlanes = [removed];
  edge.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
  diffuseColor.a*=.24+2.15*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
  #include <opaque_fragment>
 `,
    );
  };
  const envelope = d.add("capsule", new T.Mesh(copy, edge));
  envelope.raycast = () => {};
  const stored = { value: 0 };
  const cap = d.add("tissue", new T.Mesh(new T.BufferGeometry(), liverFace(stored)));
  const trees = hepaticFlow(d, body!);
  const mapped = regionOverlay(copy, body!.structures);
  d.group.add(mapped.shell);
  const materials = new Map<string, Set<T.Material>>();
  for (const { id, role, branch } of trees.routes) {
    if (!materials.has(role)) materials.set(role, new Set());
    materials.get(role)!.add(branch.material);
    branch.userData.identity = id;
  }
  let last = -1;
  function cut(t: number) {
    if (last === t) return;
    last = t;
    // Keep the far surface even at full reveal. A tiny non-grid offset
    // avoids the quantized vertex rows in the display mesh.
    const z = (114.407 - 83 * t) * Math.cos(tilt);
    plane.constant = z;
    removed.constant = -z;
    envelope.visible = t > 0;
    const loops = t ? contour(sectionFrame, "z", z) : [];
    cap.visible = loops.length !== 0;
    if (cap.visible) {
      cap.geometry.dispose();
      cap.geometry = section(loops).translate(0, 0, z).rotateY(-tilt);
    }
  }
  let picked = "";
  return {
    ...d,
    connect: trees.connect,
    dispose() {
      mapped.dispose();
      sectionFrame.dispose();
      d.dispose();
    },
    pick(ray) {
      const through = materials.has(picked) || !!namedBranch(picked);
      return ray.intersectObjects(d.group.children, false).find(({ object, point: p }) => {
        if (!(object instanceof T.Mesh) || !object.visible) return false;
        if (object === shell) return !through && plane.distanceToPoint(p) >= 0;
        if (object === cap) return !through;
        return object.name !== "FJ3079" || p.y >= 1133;
      })?.object.name;
    },
    update(frame, dt, _breath, target, opening, _elapsed, _late, study) {
      const protein = study?.parent === "protein-body";
      const changed = picked !== target;
      picked = target;
      cut(opening);
      trees.update(frame, dt, protein);
      stored.value = protein ? 0 : sat(frame.mealLiver / 15);
      d.focus(target, materials.get(target));
      if (changed) {
        mapped.show(target);
        for (const { branch, id, role } of trees.routes) {
          const mat = branch.material;
          mat.emissive.set(mapped.shell.visible && id === target ? 0x025f56 : 0);
          if (mapped.shell.visible && id !== target) mat.opacity = role === "portal" ? 0.18 : 0.046;
        }
      }
    },
  };
}
