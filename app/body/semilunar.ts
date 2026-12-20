import * as T from "three";
import type { Section } from "./cells";
import { valveLeaflet, leafletGroup, leafletIds } from "../pulse/valveSeat";
import { tissue } from "./tissue";

export function semilunar(d: Section, key: "aortic" | "pulmonary", parent = d.group) {
  const cusps = leafletIds
    .filter((k) => leafletGroup(k) === key)
    .map((k) => {
      const g = valveLeaflet(key, k);
      g.morphAttributes.position = [g.getAttribute("opened") as T.BufferAttribute];
      g.morphAttributes.normal = [g.getAttribute("openNormal") as T.BufferAttribute];
      const paint = tissue(0xf3b792, "vessel", 0.3, 1.75, 0.09);
      const rim = g.getAttribute("rim"),
        width = (rim.array as Float32Array).findIndex((v) => v > 0);
      const color = new T.BufferAttribute(new Float32Array(rim.count * 3), 3);
      const marked = color.clone();
      const tone = new T.Color(),
        border = new T.Color(1.45, 1.41, 1.39),
        hinge = new T.Color(0.48, 0.213, 0.177);
      for (let i = 0; i < rim.count; i++) {
        const t = rim.getX(i),
          u = (i % width) / (width - 1);
        // Lighter seam where the three mobile margins meet. The
        // regional texture travels with the tissue during the beat.
        const a = Math.abs(u - 0.5),
          band = Math.exp(-31 * (1 - t));
        const middle = Math.exp(-a * a * 165 - (t - 1) ** 2 * 52);
        const threads = Math.sin(54 * t + 3 * Math.cos(4 * u) + 8 * a);
        tone
          .setRGB(0.89 + 0.1 * threads, 0.69 + 0.14 * threads, 0.59 + 0.115 * threads)
          .lerp(border, Math.min(1, 0.23 * t + 0.61 * band + 0.58 * middle));
        if (key === "aortic") {
          const lip = Math.exp(-((t - 0.886) ** 2) * 245);
          tone.lerp(hinge, 1 - T.MathUtils.smoothstep(t, 0.04, 0.62)).lerp(border, 0.43 * lip + 0.4 * middle);
          tone.multiplyScalar(1 - 0.8 * band);
        }
        color.setXYZ(i, tone.r, tone.g, tone.b);
        if (t > 0.89) tone.setRGB(2.25, 1.53, 0.17);
        if (t < 0.064) tone.setRGB(0.085, 2.71, 3.3);
        marked.setXYZ(i, tone.r, tone.g, tone.b);
      }
      paint.vertexColors = true;
      paint.emissive.setHex(key === "aortic" ? 0x341607 : 0x773f26);
      g.setAttribute("color", color);
      g.userData.label = Math.floor((rim.count / width - 1) * 0.75) * width + Math.floor(width / 2);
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
