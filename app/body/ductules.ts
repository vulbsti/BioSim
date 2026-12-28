import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ductInlet } from "./pancreaticDuct";
import { depthAt } from "./pancreaticSlice";
import { conduit } from "./ducts";
import { type Section, scatter, smallBall } from "./cells";
import { tissue, v3, noise, pi, cos, sin } from "./tissue";

// Enlarged illustrations embedded in the curved section. The middle
// fork reaches the section centre where Follow duct starts. Other
// tributaries attach to nearby rendered side branches on the main wall.
const tributaries = [
  [-18, 1125, 36.4, -0.85, 1],
  [-20, 1116, 34.9, 0.84, -1],
  [-8, 1128, 36.7, 0.36, 1],
  [4, 1123, 37.9, -0.93, -1],
  [17, 1137, 28.5, -0.68, 1],
  [26, 1129, 21, 0.13, -1],
  [28, 1137.6, 17, 0.62, 1],
  [40, 1140, 9, 0.65, 1],
  [50, 1138, 5.5, -0.76, -1],
  [...ductInlet, -1.13, 1],
];

function endpoint(mesh: T.Mesh, q: T.Vector3) {
  const p = mesh.geometry.getAttribute("position");
  const at = v3(),
    v = v3();
  let best = Infinity;
  for (let j = 0; j < p.count; j++) {
    const d = v.fromBufferAttribute(p, j).distanceToSquared(q);
    if (d < best) {
      best = d;
      at.copy(v);
    }
  }
  return at;
}
export function smallDucts(s: Section, clock: { value: number }, supply: { value: number }, journey = false) {
  const main = s.group.getObjectByName("juice") as T.Mesh;
  function sample(focus: boolean) {
    const ducts: T.BufferGeometry[] = [];
    const groups = scatter(
      s,
      "ductule",
      smallBall(),
      tissue(0xcd8067, "vessel", 0.41, 2.8, 0.024),
      focus ? 36 : 360,
    );
    // Repeat the orientation and colors of the enlarged acinus. Nuclei
    // sit at the broad bases, granules next to the central opening.
    const cells = focus
      ? {
          nuclei: scatter(s, "ductule", smallBall(), tissue(0x763759, "vessel", 0.41, 2.5, 0.025), 36),
          granules: scatter(s, "ductule", smallBall(), tissue(0xf6af44, "fluid", 0.38, 1.5, 0.016), 160),
          fluid: scatter(s, "ductule", smallBall(), tissue(0x399581, "fluid", 0.38, 2, 0.018), 4),
        }
      : undefined;
    for (const [i, [x, y, z, tilt, sign]] of tributaries.entries()) {
      if ((i === tributaries.length - 1) !== focus) continue;
      const root = focus ? v3(...ductInlet) : endpoint(main, v3(x, y, z));
      const scale = focus ? 1.15 : 0.73 + 0.16 * noise(x);
      const turn = Math.atan2(sign, tilt);
      const along = (origin: T.Vector3, a: number, len: number) => {
        const p = origin.clone().addScaledVector(v3(cos(a), sin(a), 0), scale * len);
        p.z = depthAt(p.x) - 1.65 + 0.26 * noise(p.y);
        return p;
      };
      const twig = (from: T.Vector3, to: T.Vector3, r: number, offset: number, end: number) => {
        const mid = from.clone().lerp(to, 0.46);
        mid.x += 0.17 * cos(x + from.y);
        mid.y += 0.21 * sin(from.y);
        const g = conduit(
          [from.toArray(), mid.toArray(), to.toArray()],
          (t) => r * (0.69 + 0.31 * t),
          focus ? 17 : 10,
          focus ? 14 : 7,
        );
        const uv = g.attributes.uv;
        for (let j = 0; j < uv.count; j++)
          uv.setX(j, offset + (end - offset) * uv.getX(j) + (focus ? 0 : noise(x)));
        ducts.push(g);
      };
      const junction = along(root, turn, 1.52);
      twig(junction, root, 0.39 * scale, 0.63, 1);
      for (const side of [-1, 1]) {
        const angle = turn + side * (focus ? 0.56 : 0.67 + 0.39 * noise(i + side));
        const fork = along(junction, angle, 1.59);
        twig(fork, junction, 0.29 * scale, 0.32, 0.63);
        for (const shift of [-0.61, 0.47]) {
          const end = along(fork, angle + shift, 1.26);
          twig(end, fork, 0.19 * scale, 0, 0.32);
          cells?.fluid.put(end.x, end.y, end.z + 0.026, 0.29, 0.25, 0.16);
          const mouth = angle + shift + pi;
          for (let j = 0; j < 9; j++) {
            const a = mouth + 0.68 + (4.92 * j) / 8 + 0.08 * noise(j + x);
            const size = (0.22 + 0.054 * noise(j + x)) * scale;
            const px = cos(a),
              py = sin(a),
              h = 0.055 * cos(a * 2);
            const vx = (r: number) => end.x + r * scale * px,
              vy = (r: number) => end.y + r * scale * py;
            groups.put(vx(0.46), vy(0.46), end.z + h, size * 1.36, size * 0.77, size * 1.02, a);
            cells?.nuclei.put(vx(0.58), vy(0.58), end.z + h + size * 0.78, 0.121, 0.1, 0.079, a);
            if (cells)
              for (let k = 0; k < 4; k++) {
                const l = 0.27 + 0.053 * (k % 2),
                  t = 0.094 * ((k % 2) - 0.5) + 0.057 * (k < 2 ? 1 : -1);
                cells.granules.put(
                  vx(l) + py * t,
                  vy(l) - px * t,
                  end.z + h + size * (0.69 + 0.085 * (k % 2)),
                  0.041,
                );
              }
          }
        }
      }
    }
    groups.end();
    if (cells) for (const v of Object.values(cells)) v.end();
    const m = tissue(focus ? 0x338978 : 0x467765, "vessel", 0.33, 2.44, 0.027);
    const prepare = m.onBeforeCompile;
    m.customProgramCacheKey = () => "collecting-ducts";
    const gain = { value: focus ? 1 : 0.42 };
    m.onBeforeCompile = (shader, r) => {
      prepare.call(m, shader, r);
      Object.assign(shader.uniforms, { seconds: clock, source: supply, amount: gain });
      shader.fragmentShader =
        "uniform float seconds,source,amount;\n" +
        shader.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `
        #include <emissivemap_fragment>
        float flow=pow(.5+.5*cos((surfaceUV.x-1.)*5.2-5.07-seconds*4.4),3.);
        float rim=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.6);
        float wall=smoothstep(.026,.7,rim);
        float row=smoothstep(.27,.72,fract(14.*surfaceUV.x+.1*sin(15.*surfaceUV.y)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.29,.19)*(.76+.28*row),wall);
        totalEmissiveRadiance+=vec3(.32,.97,.65)*amount*source*(.13+flow)*(.91-.81*wall);
      `,
        );
    };
    const mesh = s.add("ductule", new T.Mesh(mergeGeometries(ducts), m));
    mesh.userData.feedsReplay = focus;
    if (journey) {
      mesh.renderOrder = 1;
      groups.mesh.renderOrder = 1;
    }
    return gain;
  }
  const featured = sample(true),
    others = journey ? undefined : sample(false);
  return (target: string) => {
    featured.value = target === "ductule" ? 1.7 : 1;
    if (others) others.value = target === "ductule" ? 0.18 : 0.42;
  };
}
