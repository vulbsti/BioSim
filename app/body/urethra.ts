import * as T from "three";
import { type Section } from "./cells";
import { sheet, smooth, v3, tissue, sin, cos, pi, bump } from "./tissue";
import type { Outflow } from "../simulation/voiding";

// Cross the proximal part of FJ3148 at successive heights. Its distal
// curve turns anteriorly, so use coronal planes for the final samples.
// Change the sagittal frame once, looking from the subject's left.
export function urethralAxis(source: T.BufferGeometry) {
  const p = source.getAttribute("position"),
    index = source.index!.array;
  const point = (at: number, horizontal: boolean) => {
    let n = 0,
      y = 0,
      z = 0;
    for (let i = 0; i < index.length; i += 3)
      for (let j = 0; j < 3; j++) {
        const a = index[i + j],
          b = index[i + ((j + 1) % 3)];
        const h0 = horizontal ? p.getY(a) : p.getZ(a),
          h1 = horizontal ? p.getY(b) : p.getZ(b);
        if (!(h0 < at && h1 >= at)) continue;
        const u = (at - h0) / (h1 - h0),
          z0 = p.getZ(a) + u * (p.getZ(b) - p.getZ(a)),
          y0 = p.getY(a) + u * (p.getY(b) - p.getY(a));
        if (horizontal && z0 > -4) continue;
        y += y0;
        z += z0;
        n++;
      }
    if (!n) throw Error("Missing proximal urethral section");
    return v3(-z / n, y / n, 0);
  };
  const origin = point(870, true);
  const samples = [870, 865, 860, 857, 854, 852]
    .map((y) => point(y, true))
    .concat([-8, -4, 0, 5, 11, 16].map((z) => point(z, false)));
  const path = new T.CatmullRomCurve3(samples.map((p) => p.sub(origin)));
  return { path, origin };
}
export function throat(s: Outflow) {
  return 0.115 + 2.87 * s.neck;
}
export function boreAt(s: Outflow, u: number) {
  const neck = 1 - smooth(0.062, 0.205, u),
    ring = bump((u - 0.563) / 0.106),
    constrict = bump((u - 0.247) / 0.104);
  const wide = 2.24 + 0.12 * sin(u * 22);
  const ordinary = wide * (1 - (1 - Math.sqrt(s.area)) * constrict) * (1 - 0.966 * ring * (1 - s.relaxed));
  return ordinary * (1 - neck) + throat(s) * neck;
}

export function channel(d: Section, path: T.CatmullRomCurve3) {
  const stream = sheet(110, 16);
  const mat = tissue(0xffb833, "fluid", 0.21, 2, 0.021);
  const gold = d.add("urine", new T.Mesh(stream.g, mat));
  const time = { value: 0 },
    gloss = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "outlet-liquid";
  mat.onBeforeCompile = (s, r) => {
    gloss.call(mat, s, r);
    s.uniforms.flow = time;
    s.fragmentShader =
      "uniform float flow;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      float glint=pow(.5+.5*sin(47.*surfaceUV.x-39.*flow+3.*medium+1.5*sin(11.*surfaceUV.y)),4.);
      outgoingLight*=.67+glint*.42+.26*medium;
      outgoingLight+=vec3(.3,.22,.072)*glint;
      #include <opaque_fragment>`,
      );
  };
  const frames = Array.from({ length: 111 }, (_, j) => {
    const u = j / 110,
      p = path.getPointAt(u),
      v = path.getTangentAt(u);
    return { u, p, n: v3(-v.y, v.x, 0) };
  });
  const regions = [
    { name: "neck", start: 0, end: 11, coat: 0xad5345 },
    { name: "urethra", start: 11, end: 53, coat: 0xcf8269 },
    { name: "sphincter", start: 53, end: 72, coat: 0xb34841 },
    { name: "urethra", start: 72, end: 110, coat: 0xba695e },
  ].map(({ name, start, end, coat }) => {
    const g = sheet(end - start, 68);
    const mesh = d.add(name, new T.Mesh(g.g, tissue(0xffffff, "muscle", 0.38, 3, 0.077)));
    mesh.userData.section = start;
    return { start, end, g, mesh, color: new T.Color(coat) };
  });
  const lining = new T.Color(0xd77766),
    lip = new T.Color(0xffbf88),
    c = new T.Color();
  return (s: Outflow, opening: number) => {
    time.value = s.amount * 3;
    gold.visible = s.flow > 0;
    gold.userData.flow = s.flow;
    const cut = opening * pi * 0.5;
    for (const { start, end, g, mesh, color } of regions) {
      for (let j = start; j <= end; j++) {
        const { p, n, u } = frames[j],
          r = boreAt(s, u);
        const muscle = bump((u - 0.562) / 0.092);
        const outer = 3.68 + muscle * (2.31 - 1.06 * s.relaxed) + 2.56 * (1 - smooth(0.006, 0.116, u));
        if (j === Math.round((start + end) / 2)) mesh.userData.bore = r;
        for (let i = 0; i <= g.columns; i++) {
          const wall = i < 30 ? 0 : i < 34 ? (i - 30) / 4 : i <= 64 ? 1 : (68 - i) / 4;
          const v = i <= 30 ? i / 30 : i < 34 ? 1 : i < 64 ? (64 - i) / 30 : 0;
          const a = cut + (2 * pi - 2 * cut) * v;
          const fold = 0.063 * sin(12 * a + 0.77 * sin(24 * u)) * (1 - 0.55 * s.relaxed);
          const radius = wall * r * (1 + fold) + (1 - wall) * outer * (1 + 0.017 * sin(a * 6 + u * 31));
          const face = sin(pi * wall);
          const k = (j - start) * (1 + g.columns) + i;
          g.points.setXYZ(
            k,
            p.x + n.x * sin(a) * radius,
            p.y + n.y * sin(a) * radius,
            radius * cos(a) + 0.154 + face * 0.129,
          );
          c.copy(color)
            .lerp(lining, wall)
            .lerp(lip, face * 0.69);
          c.multiplyScalar(
            1 +
              (0.08 + 0.19 * muscle + 0.094 * (1 - smooth(0.08, 0.12, u))) *
                cos(u * 354 + sin(a * 3 + u * 41)),
          );
          g.color.setXYZ(k, c.r, c.g, c.b);
        }
        for (let i = 0; i <= stream.columns; i++) {
          const k = j * (1 + stream.columns) + i,
            w = (i * 2) / stream.columns - 1;
          const tip = r * Math.sqrt(1 - w * w);
          stream.points.setXYZ(
            k,
            p.x + n.x * w * r,
            p.y + n.y * w * r,
            tip * 0.46 + 0.16 + 0.078 * sin(33 * u + time.value),
          );
        }
      }
      g.finish();
      g.color.needsUpdate = true;
    }
    stream.finish();
  };
}
