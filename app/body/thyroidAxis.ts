import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { refine } from "../pulse/refine";
import { diorama, tissue, v3, type InteriorScene } from "./tissue";
import { thyroidAt } from "../simulation/thyroid";
import { thyroidShell } from "./thyroid";
import { pituitaryCut, sagittal } from "./pituitary";
import { thyrotropes } from "./anteriorPituitary";

// Both glands use a common midsagittal frame in millimetres. The open
// portal network appears on the same cut as the posterior pituitary.
export function thyroidAxis(meshes?: BodyMeshes): InteriorScene {
  const d = diorama();
  const { plane, exposed, open, brain, gland, pick } = pituitaryCut(d, meshes!);
  const portal = thyrotropes(d, brain, gland, plane);
  exposed.push(...portal.parts);
  function ghost(shade: number, opacity: number) {
    const mat = tissue(shade, "vessel", 0.52, 0.68, 0.039);
    mat.transparent = true;
    mat.depthWrite = false;
    mat.opacity = opacity;
    mat.side = T.FrontSide;
    // When looking inside the stalk, fade the surrounding landmarks out.
    const original = mat.onBeforeCompile;
    mat.customProgramCacheKey = () => "thyroid-landmarks";
    mat.onBeforeCompile = (s, r) => {
      original.call(mat, s, r);
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
       float scale=smoothstep(75.,205.,length(cameraPosition));
       diffuseColor.a*=scale;
       if(diffuseColor.a<.002)discard;
       #include <opaque_fragment>`,
      );
    };
    return mat;
  }
  const bone = ghost(0xfbc39a, 0.14),
    bone2 = ghost(0xf9d9a2, 0.23),
    base = ghost(0xecac84, 0.38);
  const brainStem = ghost(0xc88173, 0.39),
    windpipe = ghost(0x8a8991, 0.42);
  const shown: T.Mesh[] = [];
  const carotid = tissue(0xb94946, "vessel", 0.38, 3.39, 0.023);
  const shade = carotid.onBeforeCompile;
  const available = { value: 1 },
    day = { value: 0 };
  carotid.customProgramCacheKey = () => "feedback-sample";
  carotid.transparent = true;
  carotid.onBeforeCompile = (s, r) => {
    shade.call(carotid, s, r);
    s.uniforms.available = available;
    s.uniforms.clock = day;
    s.fragmentShader =
      "uniform float available,clock;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
    float bright=.5+.5*cos(.32*posLocal.y-84.*clock+1.3*marbling);
    float load=clamp(3.*(available-.69),0.,1.);
    float mixLevel=load*(.52+.39*bright);
    outgoingLight=mix(outgoingLight,vec3(.06,.58,.52)*(.64+.46*medium+.42*bright),mixLevel);
    diffuseColor.a*=.13+.87*smoothstep(90.,170.,length(cameraPosition));
    #include <opaque_fragment>`,
      );
  };
  for (const n of [
    ...Array.from({ length: 28 }, (_, i) => 1254 + i),
    3199,
    3200,
    3265,
    3269,
    3272,
    3287,
    3371,
    3375,
    3378,
    3392,
    3394,
    3274,
    3380,
    3281,
    3386,
    3309,
    3289,
    1775,
    1822,
    1742,
    1830,
    1831,
    3176,
    3177,
    3161,
    3164,
    3167,
    3170,
    3172,
    2808,
    2440,
    2772,
    2541,
    1682,
    3564,
    "RECON-ICA-R",
  ]) {
    const g = meshes?.structures.get(typeof n === "number" ? "FJ" + n : n);
    if (!g) continue;
    const vessel = n === 1682 || n === 3564 || typeof n === "string";
    const mat = vessel
      ? carotid
      : n < 1400
        ? bone2
        : n < 2000
          ? brainStem
          : n === 2541
            ? windpipe
            : n < 3100
              ? base
              : n < 3180
                ? bone2
                : bone;
    const geo = sagittal(refine(g, vessel ? 2 : 1));
    const part = d.add(vessel ? "artery" : "context", new T.Mesh(geo, mat));
    if (vessel) shown.push(part);
    else part.renderOrder = -2;
  }
  const glandMat = tissue(0xc96a4b, "fluid", 0.42, 1.64, 0.052);
  const thyroid = sagittal(thyroidShell().translate(-0.65, 1473, 0));
  shown.push(d.add("thyroid", new T.Mesh(thyroid, glandMat)));
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      return pick(ray) ?? ray.intersectObjects(shown, false)[0]?.object.name;
    },
    update(_f, _dt, _b, target, opening, t = 0.375, _lag, study) {
      for (const slide of open) slide(opening);
      const v = thyroidAt(t, study?.thyroid);
      portal.update(v.tsh, t, target);
      glandMat.emissive.setRGB(0.64, 0.25, 0.018).multiplyScalar(Math.max(0, v.output - 0.52));
      available.value = v.hormone;
      day.value = t;
      d.focus(target);
    },
  };
}
