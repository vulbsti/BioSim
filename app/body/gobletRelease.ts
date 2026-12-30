import * as T from "three";
import type { Section } from "./cells";
import type { cryptField } from "./colonCrypts";
import { cos, pi, sheet, sin, smooth, tissue, v3 } from "./tissue";

export type Cup = ReturnType<typeof cryptField>["locations"][number];

// Local illustration of release and expansion, independent of the rate
// of salt uptake. A compact bead widens into a thin, folded gel. It is
// rooted at the same apical opening as the selected cell.
export function mucusPatch(d: Section, enlarged = false) {
  const film = sheet(32, 36);
  const coat = tissue(0x77dbbd, "fluid", 0.165, 2.85, 0.047);
  coat.transparent = true;
  coat.forceSinglePass = true;
  coat.depthWrite = false;
  coat.vertexColors = true;
  const base = coat.onBeforeCompile;
  coat.customProgramCacheKey = () => "mucus-patch";
  coat.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      float side=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),2.2);
      float strand=1.-smoothstep(.01,.075,abs(.48-tissueField(q*vec3(.33,.88,.51)+vec3(.28*medium))));
      outgoingLight+=vec3(.061,.25,.181)*(.36+side+.43*strand)+vec3(.26,.39,.36)*side;
      diffuseColor.a*=min(1.,.36+.61*side+.28*strand+.28*(1.-surfaceUV.x)+.19*pores);
      #include <opaque_fragment>
    `,
    );
  };
  const mesh = d.add(enlarged ? "gel" : "held-cup", new T.Mesh(film.g, coat));
  mesh.userData.release = true;
  mesh.renderOrder = 5;
  const p = v3(),
    width = v3(),
    height = v3();
  return (cup: Pick<Cup, "apex" | "inward" | "inner"> | undefined, step: number, dim = false) => {
    mesh.visible = !!cup && step > 0 && step < 1;
    if (!cup || !mesh.visible) return;
    const { apex, inward, inner } = cup;
    // A patch inside a gland runs along its wall. At the surface it
    // opens sideways into the overlying gel.
    if (Math.abs(inward.y) < 0.87) width.set(0, 1, 0);
    else width.set(1, 0, 0);
    height.crossVectors(inward, width).normalize();
    width.crossVectors(height, inward);
    const release = smooth(0, 0.42, step);
    const spread = smooth(0.25, 0.89, step);
    const reach = (inner ? 3.81 : 4.83) * release - (inner ? 1.68 : 0.64) * spread;
    const neck = smooth(0.53, 0.81, step);
    coat.opacity = (dim ? 0.13 : 0.98) * smooth(0, 0.1, step) * smooth(1, 0.78, step);
    for (let i = 0, k = 0; i <= film.rows; i++) {
      const h = i / film.rows;
      const radial = Math.pow(Math.max(0, sin(pi * h)), 0.58) * (0.62 + 0.82 * h);
      const stalk = (1 - h) ** 5 * (1 - neck) * 0.74;
      const g = (0.22 + 1.26 * release + (enlarged ? 4.38 : 2.97) * spread) * radial + stalk;
      const far = h * reach - 0.42 + neck * 0.44;
      for (let j = 0; j <= film.columns; j++, k++) {
        const a = (2 * pi * j) / film.columns;
        const lobe =
          sin(3 * a + 6 * h - 2 * step) + 0.52 * cos(7 * a + 8 * h + step) + 0.28 * sin(10 * a - 9 * h);
        const r = g * (1 + (0.05 + 0.064 * spread) * lobe);
        const along = r * cos(a) + spread * h * (inner ? 3.96 : 1.2);
        const across = r * sin(a) * (0.72 - 0.16 * spread);
        p.copy(apex)
          .addScaledVector(
            inward,
            far +
              0.168 * spread * lobe * radial +
              0.13 * radial * sin(6 * h + 3 * a) +
              spread * radial * 0.38 * sin(a + 5 * h),
          )
          .addScaledVector(width, along)
          .addScaledVector(height, across);
        film.points.setXYZ(k, p.x, p.y, p.z);
        const tint = 1 + 0.18 * lobe;
        film.color.setXYZ(k, tint * 0.84, tint, tint * 0.93);
      }
    }
    film.finish();
    mesh.geometry.boundingSphere = null;
  };
}
