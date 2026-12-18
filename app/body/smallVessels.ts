import * as T from "three";
import { tissue, v3 } from "./tissue";
export function movingBed(returning: boolean, t: { value: number }) {
  const m = tissue(returning ? 0x722e59 : 0xc83431, "vessel", 0.32, 1.4, 0.09),
    init = m.onBeforeCompile;
  m.customProgramCacheKey = () => (returning ? "blood-v" : "blood-a");
  m.onBeforeCompile = (shader, renderer) => {
    init.call(m, shader, renderer);
    shader.uniforms.travel = t;
    shader.fragmentShader =
      "uniform float travel;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    float u=fract(surfaceUV.x*${returning ? "-.044" : ".044"}-travel);
    float burst=smoothstep(.17,.84,u)*(1.-smoothstep(.84,1.,u));
    float pool=sin(surfaceUV.x*.38+pores*1.3);
    diffuseColor.rgb+=${returning ? "vec3(.179,.174,.36)" : "vec3(.5,.203,.097)"}*burst*(.9+.1*pool);
    diffuseColor.rgb*=.87+.13*medium;
    #include <roughnessmap_fragment>`,
      );
  };
  return m;
}

export function tube(dst: T.BufferGeometry[], c: T.CatmullRomCurve3, width: number, end: number, base = 0) {
  const length = c.getLength(),
    n = Math.max(6, Math.ceil(length * 1.4)),
    g = new T.TubeGeometry(c, n, 1, width > 0.38 ? 10 : 6);
  const p = g.getAttribute("position"),
    uv = g.getAttribute("uv"),
    v = v3(),
    center = v3();
  let prev = -1;
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i);
    if (u !== prev) c.getPointAt(u, center);
    prev = u;
    const r = width + (end - width) * u;
    v.fromBufferAttribute(p, i).sub(center).multiplyScalar(r).add(center);
    p.setXYZ(i, v.x, v.y, v.z);
    uv.setX(i, base + length * u);
  }
  dst.push(g);
}
