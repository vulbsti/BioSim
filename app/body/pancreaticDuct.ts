import * as T from "three";
import { refine } from "../pulse/refine";
import { tissue, v3 } from "./tissue";
export { juiceSignal } from "./pancreasConnections";
import type { Section } from "./cells";

// The cut surface and the travelling view meet at this side branch.
export const ductInlet: [number, number, number] = [5.12, 1132, 34.86];

// FJ1896 has a branch to a second, higher opening in the duodenum.
// The split below follows the branch point in this anatomy. Do not
// superimpose FJ2630, an alternative rendering of the same duct system.
export function ductWalls(source: T.BufferGeometry, split: boolean) {
  const g = refine(source, 2),
    a = g.getAttribute("position"),
    norm = g.getAttribute("normal");
  const main: number[] = [],
    side: number[] = [];
  for (let j = 0; j < g.index!.count; j += 3) {
    const f = [g.index!.getX(j), g.index!.getX(j + 1), g.index!.getX(j + 2)];
    const mean = v3();
    for (const k of f) mean.add(v3().fromBufferAttribute(a, k));
    mean.divideScalar(3);
    const accessory = mean.x < -21.8 && mean.y > 1117.35 && mean.z < 33.61;
    (split && accessory ? side : main).push(...f);
  }
  for (let i = 0; i < a.count; i++) {
    const p = v3()
      .fromBufferAttribute(a, i)
      .addScaledVector(v3().fromBufferAttribute(norm, i), split ? 0.26 : 0.4);
    a.setXYZ(i, p.x, p.y, p.z);
  }
  const walls = new Map<"juice" | "accessory", T.BufferGeometry>();
  for (const [name, ix] of [
    ["juice", main],
    ["accessory", side],
  ] as const) {
    if (!ix.length) continue;
    const b = g.clone();
    b.setIndex(ix);
    b.boundingSphere = null;
    walls.set(name, b);
  }
  g.dispose();
  return walls;
}

export function pancreaticDuct(
  s: Section,
  source: T.BufferGeometry,
  split: boolean,
  clock: { value: number },
  juice: { value: number },
) {
  for (const [name, b] of ductWalls(source, split)) {
    const mat = tissue(name === "juice" ? 0x32bdad : 0x6cdace, "vessel", 0.3, 1.22, 0.088);
    const prepare = mat.onBeforeCompile;
    mat.customProgramCacheKey = () => "pancreatic-juice-" + name;
    mat.onBeforeCompile = (sh, r) => {
      prepare.call(mat, sh, r);
      Object.assign(sh.uniforms, { seconds: clock, supply: juice });
      sh.fragmentShader =
        "uniform float seconds,supply;\n" +
        sh.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `
       #include <emissivemap_fragment>
       // Keep the wave heading to the intestinal wall on both branches.
       float k=1.-smoothstep(-29.,-20.,posLocal.x);
       float side=k*smoothstep(1116.,1119.,posLocal.y);
       float pathMm=-posLocal.x-(.32+.36*k)*(posLocal.y-1112.)+side*(posLocal.y-1118.);
       float glint=pow(max(0.,.5+.5*cos(pathMm*.44-seconds*4.4+.2*medium)),3.5);
       totalEmissiveRadiance+=vec3(.29,1.,.79)*supply*(.036+glint);
       diffuseColor.rgb*=.63+.39*supply;
      `,
        );
    };
    s.add(name, new T.Mesh(b, mat));
  }
}
