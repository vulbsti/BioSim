import * as T from "three";
import type { Section } from "./cells";
import { valveLeaflet, leafletGroup, leafletIds, bladeNumber } from "../pulse/valveSeat";
import { tissue } from "./tissue";

// Looking upstream, the lamp can fall behind an entire pocket.
// Use the same material coordinates in both poses. A diffuse fill
// from the blood side keeps the shaded belly and free rim visible.
function leafletPaint() {
  const paint = tissue(0xf4c3b4, "vessel", 0.31, 1.42, 0.083);
  const base = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "arterial-cusps";
  paint.onBeforeCompile = (shader, renderer) => {
    base.call(paint, shader, renderer);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <roughnessmap_fragment>",
        `
        float u=surfaceUV.x, t=surfaceUV.y;
        float row=t-.069*sin(u*3.14159)+.014*sin(11.*u+4.*t);
        float fold=tissueField(vec3(u*4.,row*10.,1.4+marbling));
        float fine=1.-smoothstep(.004,.025,length(fwidth(surfaceUV)));
        float arcs=tissueField(vec3(u*14.,row*85.+1.2*fold,5.3));
        float ribs=tissueField(vec3(u*87.+.78*fold,t*12.,.17));
        float relief=.59*(fold-.5)+fine*(.33*(arcs-.5)+.18*(ribs-.5));
        diffuseColor.rgb*=1.+.51*relief;
        bumpHeight=.55*bumpHeight+.93*relief;
        #include <roughnessmap_fragment>`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `
        #include <emissivemap_fragment>
        float wrap=max(0.,dot(normal,normalize(vec3(.44,-.56,.76))));
        float silk=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
        totalEmissiveRadiance+=diffuseColor.rgb*(.14+.21*wrap+.12*silk);
      `,
      );
  };
  return paint;
}

export function semilunar(d: Section, key: "aortic" | "pulmonary", parent = d.group) {
  const cusps = leafletIds
    .filter((k) => leafletGroup(k) === key)
    .map((k) => {
      const g = valveLeaflet(key, k);
      g.morphAttributes.position = [g.getAttribute("opened") as T.BufferAttribute];
      g.morphAttributes.normal = [g.getAttribute("openNormal") as T.BufferAttribute];
      const paint = leafletPaint();
      const rim = g.getAttribute("rim"),
        width = (rim.array as Float32Array).findIndex((v) => v > 0);
      const color = new T.BufferAttribute(new Float32Array(rim.count * 3), 3);
      const marked = color.clone();
      const uv = new T.BufferAttribute(new Float32Array(rim.count * 2), 2);
      const tone = new T.Color(),
        border = new T.Color(1.45, 1.41, 1.39),
        hinge = new T.Color(0.48, 0.213, 0.177);
      for (let i = 0; i < rim.count; i++) {
        const t = rim.getX(i),
          u = (i % width) / (width - 1);
        uv.setXY(i, u, t);
        // Lighter seam where the three mobile margins meet. The
        // regional texture travels with the tissue during the beat.
        const a = Math.abs(u - 0.5),
          band = Math.exp(-31 * (1 - t));
        const middle = Math.exp(-a * a * 165 - (t - 1) ** 2 * 52);
        const threads = Math.sin(54 * t + 3 * Math.cos(4 * u) + 8 * a) * 0.56;
        tone
          .setRGB(0.89 + 0.1 * threads, 0.69 + 0.14 * threads, 0.59 + 0.115 * threads)
          .lerp(border, Math.min(1, 0.23 * t + 0.61 * band + 0.58 * middle));
        const lip = Math.exp(-((t - 0.886) ** 2) * 184);
        tone.lerp(hinge, 1 - T.MathUtils.smoothstep(t, 0.04, 0.52)).lerp(border, 0.51 * lip + 0.39 * middle);
        tone.multiplyScalar(1 - 0.76 * band);
        color.setXYZ(i, tone.r, tone.g, tone.b);
        if (t > 0.89) tone.setRGB(2.25, 1.53, 0.17);
        if (t < 0.064) tone.setRGB(0.085, 2.71, 3.3);
        marked.setXYZ(i, tone.r, tone.g, tone.b);
      }
      paint.vertexColors = true;
      paint.emissive.setHex(0x3b160b);
      g.setAttribute("color", color);
      g.setAttribute("uv", uv);
      // Anchors on the moving belly remain visible even from the
      // near end of the pulmonary slider, when the tips face the wall.
      const fraction = key === "pulmonary" ? [0.38, 0.58, 0.4][bladeNumber(key, k) - 1] : 0.5;
      const row = (rim.count / width - 1) * (key === "pulmonary" ? 0.625 : 0.75);
      g.userData.label = Math.round(row) * width + Math.round((width - 1) * fraction);
      const cusp = d.add(k, new T.Mesh(g, paint), parent);
      const normal = color.array.slice();
      let markedNow = false;
      return (aperture: number, target: string) => {
        cusp.morphTargetInfluences![0] = aperture;
        if (markedNow === (target === k)) return;
        markedNow = !markedNow;
        color.copyArray(markedNow ? marked.array : normal);
        color.needsUpdate = true;
      };
    });
  return (aperture: number, target = "") => {
    for (const cusp of cusps) cusp(aperture, target);
  };
}
