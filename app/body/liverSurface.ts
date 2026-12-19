import * as T from "three";
import tags from "./liverRegions.json";
import { labelledSurface, mergeSites } from "./surfaceRanges";
import { closeUp, detailsFor } from "./explore";
import { refine } from "../pulse/refine";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Site } from "./surfaceParts";
import { address } from "./depth";

// These broad areas identify a place on the reference surface. They do
// not predict a person's perfusion territories. A branch is an example.
const areas: Record<string, { name: string; text: string; veins: string[] }> = {
  lateral: {
    name: "Left lateral",
    text: "This thin end of the liver reaches over the stomach. Open a branch of the left portal vein to follow blood arriving from the intestine.",
    veins: ["FJ3126", "FJ3125"],
  },
  medial: {
    name: "Left medial",
    text: "This part of the left liver lies near the middle of the body. It receives branches from the left portal vein. Trace one into the tissue.",
    veins: ["FJ3127", "FJ3128"],
  },
  anterior: {
    name: "Right anterior",
    text: "This broad region faces the front of the body. Two branches of the right portal vein reach its upper and lower parts. Open one inside.",
    veins: ["FJ3074", "FJ3073"],
  },
  posterior: {
    name: "Right posterior",
    text: "Rotate to see this region on the back of the liver. Follow a branch of the right portal vein into this part of the organ.",
    veins: ["FJ3113", "FJ3112", "FJ3111"],
  },
  caudate: {
    name: "Caudate lobe",
    text: "This small lobe lies near the vena cava behind the liver. It can receive portal branches from both sides. Follow one from the left.",
    veins: ["FJ3124", "FJ1914"],
  },
};
export function liverSite(code: string, parent: string): Site {
  const { name, text, veins } = areas[code];
  return {
    name,
    text,
    scope: "Whole liver and portal blood",
    action: ["Trace inflow", address("liver-cut", parent, veins[0])],
  };
}
export function liverRanges(g: T.BufferGeometry) {
  const sites = Object.fromEntries(
    Object.keys(areas).map((code) => [code, liverSite(code, "surface~" + code)]),
  );
  return labelledSurface(g, "liver", tags, sites);
}
export function regionForBranch(id: string) {
  return Object.keys(areas).find((k) => areas[k].veins.includes(id));
}
export function regionalName(id: string) {
  const code = regionForBranch(id);
  return code && areas[code].name;
}
// The smoothed envelope knows which area is under the pointer. It
// doesn't contain the internal partitions. Use the matching solid atlas
// meshes when selecting that area. Keep one of each overlapping pair.
const tissue: Record<string, string[]> = {
  caudate: ["FJ2816"],
  lateral: ["FJ2818", "FJ2819"],
  medial: ["FJ2820"],
  anterior: ["FJ2821", "FJ2824"],
  posterior: ["FJ2822", "FJ2823"],
};
export const liverParts = Object.values(tissue).flat();
export function tissueBlock(structures: Map<string, T.BufferGeometry>, key: string) {
  const source = tissue[key]?.map((id) => structures.get(id));
  if (!source?.length || source.some((g) => !g)) return;
  const pieces = source.map((g) => refine(g!, 1));
  const block = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  const n = block.getAttribute("position").count;
  block.setAttribute("kind", new T.BufferAttribute(new Uint8Array(n).fill(9), 1));
  for (const name of ["contact", "fat", "lobe"])
    block.setAttribute(name, new T.BufferAttribute(new Float32Array(n), 1));
  block.computeBoundingSphere();
  return block;
}
// Keep a warm outline of the corresponding surface while inspecting one
// intrahepatic branch. Its original vertices line up with the cutaway.
// A highlighted region is neither a watershed nor a local flow reading.
export function regionOverlay(g: T.BufferGeometry, structures: Map<string, T.BufferGeometry>) {
  const part = mergeSites(detailsFor(g));
  const layer = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexShader: `varying vec3 E,N;
    void main(){vec4 eye=modelViewMatrix*vec4(position,1.);E=-eye.xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*eye;}`,
    fragmentShader: `varying vec3 E,N;
      void main(){
        vec3 n=normalize(N),v=normalize(E);
        float rim=pow(max(0.,1.-abs(dot(n,v))),2.7);
        float l=max(0.,dot(n,normalize(vec3(-.27,.4,.94))));
        gl_FragColor=vec4(vec3(.91,.38,.2)+vec3(.046,.27,.12)*(l+rim),.083+.066*l+.42*rim);
      }`,
  });
  const shell = new T.Mesh(new T.BufferGeometry(), layer);
  shell.name = "portal territory";
  shell.visible = false;
  shell.raycast = () => {};
  shell.renderOrder = 1;
  let shown = "";
  return {
    shell,
    show(id: string) {
      const key = regionForBranch(id);
      shell.visible = !!key;
      if (!key || shown === key) return;
      const entry = part.find((p) => p.id === "surface~" + key);
      if (!entry) {
        shell.visible = false;
        return;
      }
      shell.geometry.dispose();
      shell.geometry = tissueBlock(structures, key) ?? closeUp(g, entry, false);
      shell.userData.region = shown = key;
    },
    dispose() {
      shell.geometry.dispose();
      layer.dispose();
    },
  };
}
