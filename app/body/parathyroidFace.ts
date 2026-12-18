import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { contains } from "./neurohypophysis";
import { type Section, scatter, smallBall } from "./cells";
import { noise, sin, cos, v3, tissue } from "./tissue";

// Representative enlarged cell clusters are fitted to each cut outline.
// Sampling a new section changes the illustrated tissue on that plane.
export function chiefCells(d: Section, seed: number) {
  const chief = tissue(0xac564f, "fluid", 0.47, 3.11, 0.017);
  const nuclei = tissue(0x642542, "vessel", 0.46, 2, 0.012);
  const lipid = tissue(0xf6c87d, "fluid", 0.33, 3, 0.024);
  const cell = scatter(d, "chief", new T.IcosahedronGeometry(1, 1), chief, 2200);
  const dark = scatter(d, "chief", new T.IcosahedronGeometry(1, 0), nuclei, 2200);
  const fat = scatter(d, "fat", smallBall(), lipid, 260);
  const lining = tissue(0xa73245, "vessel", 0.28, 16.8, 0.004);
  const vessel = d.add("bed", new T.Mesh(new T.BufferGeometry(), lining));
  const mats = new Set<T.Material>([chief, nuclei, lipid, lining]);
  const level = { value: 1 },
    time = { value: 0 };
  const prior = lining.onBeforeCompile;
  lining.customProgramCacheKey = () => "pth-bed";
  lining.onBeforeCompile = (s, r) => {
    prior.call(lining, s, r);
    s.uniforms.pth = level;
    s.uniforms.day = time;
    s.fragmentShader =
      "uniform float pth,day;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
     float wave=.5+.5*cos(29.*surfaceUV.x-day*78.);
     vec3 tint=vec3(.33,.108,.77);
     totalEmissiveRadiance+=tint*(.037+pow(wave,4.)*.53)*pth*.79;
     diffuseColor.rgb=mix(diffuseColor.rgb,tint,.29*(pth-1.));
     #include <roughnessmap_fragment>`,
      );
  };
  const local = [vessel, cell.mesh, dark.mesh, fat.mesh];
  function open(loop: T.Vector2[] | undefined, z: number) {
    for (const part of local) {
      part.visible = !!loop;
      part.position.z = z;
    }
    if (!loop) return;
    const box = new T.Box2().setFromPoints(loop),
      size = box.getSize(new T.Vector2()),
      c = box.getCenter(new T.Vector2());
    if (Math.min(size.x, size.y) < 0.48) {
      for (const o of local) o.visible = false;
      return;
    }
    const w = size.x * 0.46,
      h = size.y * 0.455;
    // Place winding channels along the section. Keep endpoint clusters
    // inside uneven outlines, including when the cut just grazes a lobe.
    const curves: T.CatmullRomCurve3[] = [];
    const field = (i: number) => noise(seed * 93.22 + i * 2.47);
    const inside = (x: number, y: number) => contains(loop, x, y);
    function add(p: T.Vector3[]) {
      if (p.length < 2 || !p.every((q) => inside(q.x, q.y))) return;
      curves.push(new T.CatmullRomCurve3(p));
    }
    const stems = [-1, 1].map((sign) => {
      const nodes = Array.from({ length: 17 }, (_, i) => {
        const y = (i - 8) * 0.115;
        let x = (0.411 + 0.104 * sin(6 * y + seed) + 0.091 * sin(y * 14)) * (1.1 - 0.56 * y * y) * sign;
        let height = y;
        for (let j = 0; j < 10 && !inside(c.x + w * x, c.y + h * height); j++) {
          x *= 0.89;
          height *= 0.929;
        }
        return v3(c.x + w * x, c.y + h * height, 0.048);
      });
      add(nodes);
      return nodes;
    });
    for (let j = 2; j <= 14; j += 4) {
      const a = stems[0][j],
        b = stems[1][j + (j === 10 ? -1 : 1)];
      add([
        a,
        a
          .clone()
          .lerp(b, 0.26)
          .add(v3(0, 0.11 * h, 0)),
        a
          .clone()
          .lerp(b, 0.56)
          .add(v3(0, -0.044 * h, 0)),
        a
          .clone()
          .lerp(b, 0.81)
          .add(v3(0, 0.063 * h, 0)),
        b,
      ]);
      for (const [i, side] of stems.entries()) {
        const start = side[j],
          end = side[j + 2];
        const x = c.x + (i ? 1 : -1) * w * (0.81 - 0.062 * cos(j * seed));
        add([
          start,
          v3(x, start.y + 0.013 * h, 0.043),
          v3(x + 0.17 * cos(j) * w, start.y + 0.141 * h, 0.034),
          end,
        ]);
      }
    }
    const pipes = curves.map(
      (curve, i) => new T.TubeGeometry(curve, i < 2 ? 102 : 37, i < 2 ? 0.046 : 0.031, 9),
    );
    vessel.visible = pipes.length > 0;
    if (pipes.length) {
      vessel.geometry.dispose();
      vessel.geometry = mergeGeometries(pipes);
      for (const g of pipes) g.dispose();
    }
    const adipose: T.Vector3[] = [];
    for (let j = 0; j < 11; j++) {
      const x = c.x + w * (field(j) * 1.89 - 0.97);
      const y = c.y + h * (field(j + 24) * 1.92 - 0.96);
      for (let i = 0; i < 8; i++) {
        const px = x + 0.31 * sin(i * 4 + j),
          py = y + 0.34 * cos(i * 4 + j * 0.77),
          r = 0.103 + 0.061 * field(j + 17 * i + 0.74);
        if (
          !inside(px, py) ||
          !inside(px + r, py) ||
          !inside(px - r, py) ||
          !inside(px, py - r) ||
          !inside(px, py + r)
        )
          continue;
        if (adipose.some((a) => Math.hypot(a.x - px, a.y - py) < 0.86 * (r + a.z))) continue;
        adipose.push(v3(px, py, r));
        fat.put(px, py, 0.026, r, r * 0.91, 0.058, i);
      }
    }
    const spacing = 0.183;
    let index = 0;
    for (let i = 0; i * spacing * 0.895 < size.y; i++) {
      const line = box.min.y + i * spacing * 0.895;
      for (let j = 0; j * spacing < size.x; j++, index++) {
        const x =
          box.min.x +
          (j + 0.44 * (i % 2)) * spacing +
          0.151 * sin(3.16 * line + seed) +
          0.099 * (field(index + 97) - 0.5);
        const y = line + 0.056 * cos(4 * x + seed) + 0.078 * (field(index + 27) - 0.5);
        if (!inside(x, y) || adipose.some((a) => (a.x - x) ** 2 + (a.y - y) ** 2 < a.z * a.z)) continue;
        const s = 0.083 + 0.038 * field(index + 1.35),
          height = 0.008 + 0.024 * field(index * 2.65);
        cell.put(x, y, height, s * (0.91 + 0.28 * field(index - 1)), s * 0.89, 0.038, 0.62 * sin(y * 13 + x));
        dark.put(
          x + 0.043 * (field(index + 1) - 0.5),
          y + 0.033 * (field(index - 0.21) - 0.5),
          height + 0.04,
          s * 0.39,
          s * 0.35,
          0.009,
          x,
        );
      }
    }
    cell.end();
    dark.end();
    fat.end();
  }
  return {
    open,
    mats,
    local,
    update: (t: number, release: number, pth: number) => {
      time.value = t;
      level.value = pth;
      chief.emissive.setRGB(0.54, 0.19, 0.009).multiplyScalar(0.037 + 0.49 * (release - 1));
    },
  };
}
