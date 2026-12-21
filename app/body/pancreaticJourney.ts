import * as T from "three";
import { refine } from "../pulse/refine";
import { ductWalls, juiceSignal } from "./pancreaticDuct";
import { outerPaint } from "./biliary";
import { duodenalPapilla } from "./duodenalLining";
import { ductOpening, ductEnds, taperToOpening } from "./inletGeometry";
import { conduit, type Point } from "./ducts";
import type { BodyMeshes } from "./anatomy";
import { diorama, tissue, v3, smooth, sat, type InteriorScene } from "./tissue";

// Atlas millimetres. Section centres through a small tributary of
// FJ1896 and its main channel. Use the same final join as the bowel.
export const juiceStations: Point[] = [
  [5.12, 1132, 34.86],
  [4.73, 1131.45, 34.83],
  [4.68, 1131, 34.87],
  [5.2, 1130, 35.18],
  [5.52, 1129.4, 35.45],
  [5.63, 1128.8, 35.95],
  [5.47, 1128.14, 36.17],
  [4.1, 1127.65, 36.5],
  [1.7, 1127.1, 36.69],
  [-1, 1126.53, 36.93],
  [-5, 1125.8, 37.1],
  [-9, 1124.63, 37.1],
  [-13, 1123.2, 36.8],
  [-17, 1121.56, 36.14],
  [-21, 1119.24, 35.15],
  [-23, 1118.35, 34.72],
  [-25, 1117.1, 34.3],
  [-26.3, 1116, 34.1],
  [-27.9, 1114, 33.8],
  [-28.7, 1112, 33.6],
  [-29.7, 1110, 33.4],
  [-30.5, 1108, 32.9],
  [-31.7, 1106, 31.1],
  [-33.5, 1104, 28.1],
  [-35, 1102.91, 25.6],
  [-37.3, 1101.9, 22.96],
  [-40, 1101.2, 20.9],
  ...ductEnds.juice,
];
const line = new T.CatmullRomCurve3(juiceStations.map((p) => v3(...p)));
line.arcLengthDivisions = 900;
const lengths = line.getLengths((juiceStations.length - 1) * 32);
const stops = [
  [0, 0],
  [0.18, 6],
  [0.27, 8],
  [0.58, 15],
  [0.77, 21],
  [0.93, 28],
  [1, juiceStations.length - 1],
];
// Slow down at the junction and opening. Distance on the illustrated
// clock is independent of the model's meal time and supply reading.
export function fluidDistance(t: number) {
  const step = stops.findIndex(([end]) => end > t);
  if (step < 0) return 1;
  if (step === 0) return 0;
  const [start, i] = stops[step - 1],
    [end, j] = stops[step];
  return T.MathUtils.lerp(lengths[i * 32], lengths[j * 32], (t - start) / (end - start)) / lengths.at(-1)!;
}
export const juicePosition = (t: number) => line.getPointAt(fluidDistance(t));

function core() {
  const g = new T.TubeGeometry(line, 390, 1, 32, false),
    pos = g.attributes.position;
  const terminal = taperToOpening(0.74, 0.2),
    join = fluidDistance(0.906);
  for (let i = 0; i <= 390; i++) {
    const u = i / 390,
      c = line.getPointAt(u);
    const r =
      u > join
        ? terminal((u - join) / (1 - join))
        : 0.21 + 0.34 * smooth(0.043, 0.074, u) + 0.19 * smooth(0.53, 0.76, u);
    for (let j = 0; j <= 32; j++) {
      const k = i * 33 + j;
      const p = v3()
        .fromBufferAttribute(pos, k)
        .sub(c)
        .multiplyScalar(
          r * (1 + 0.037 * Math.cos((5 * j * Math.PI) / 16 + u * 42) + 0.043 * Math.sin(120 * u)),
        )
        .add(c);
      pos.setXYZ(k, p.x, p.y, p.z);
    }
  }
  g.computeVertexNormals();
  const paint = tissue(0x218879, "fluid", 0.16, 4, 0.053),
    front = { value: 0 },
    supply = { value: 0 };
  const prepare = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "pancreatic-current";
  paint.onBeforeCompile = (sh, r) => {
    prepare.call(paint, sh, r);
    Object.assign(sh.uniforms, { front, supply });
    sh.fragmentShader =
      "uniform float front,supply;\n" +
      sh.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
   #include <emissivemap_fragment>
   float along=(surfaceUV.x-front)*73.;
   float around=surfaceUV.y*6.283185;
   float fold=sin(around*3.+along*.74)+.42*sin(around*7.+along*1.35)+.29*cos(around*12.-along*1.85);
   float film=tissueField(vec3(cos(around),sin(around),along*.47)*4.1);
   float x=along+fold*.28+(film-.5)*.63;
   float tip=1.-smoothstep(0.,.87,x);
   float juice=tip*smoothstep(-7.3,-.88,x+fold*.54);
   float highlight=smoothstep(.5,1.48,fold+film*.64);
   float wash=juice*(.47+.64*film+.73*highlight);
   diffuseColor.rgb*=.56+(.47+wash)*supply;
   totalEmissiveRadiance+=vec3(.03,.24,.16)*supply*(.35+highlight)+vec3(.42,1.2,.91)*wash*(.81+1.83*supply);
   `,
      );
  };
  return { paint, g, front, supply };
}

export function juicePathScene(meshes?: BodyMeshes): InteriorScene {
  const stage = diorama(),
    { add, group } = stage,
    follow = v3();
  const pancreatic = meshes?.structures.get("FJ1896");
  const coverings: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  const walls: T.Mesh[] = [];
  function skin(name: string, g: T.BufferGeometry | undefined, color: number, alpha: number) {
    if (!g) return;
    const mat = outerPaint(name === "gland", color);
    mat.transparent = true;
    mat.depthWrite = false;
    mat.opacity = alpha;
    mat.side = T.FrontSide;
    const shell = add(name, new T.Mesh(refine(g, 1), mat));
    shell.renderOrder = 4;
    coverings.push(shell);
  }
  skin("gland", meshes?.get("pancreas")?.geometry, 0xe38e53, 0.36);
  skin("gut", meshes?.structures.get("FJ2573"), 0xed8d69, 0.56);
  // The two atlas volumes overlap at the lower end of FJ3079.
  // Look through the bile duct there while following the fluid.
  const bile = meshes?.structures.get("FJ3079");
  const bilePaint = tissue(0xa9b636, "vessel", 0.36, 1.1, 0.11);
  bilePaint.transparent = true;
  bilePaint.opacity = 0.64;
  bilePaint.side = T.FrontSide;
  bilePaint.depthWrite = false;
  const base = bilePaint.onBeforeCompile,
    seeThrough = { value: 1 };
  bilePaint.customProgramCacheKey = () => "bile-at-juice";
  bilePaint.onBeforeCompile = (sh, r) => {
    base.call(bilePaint, sh, r);
    sh.uniforms.section = seeThrough;
    sh.fragmentShader =
      "uniform float section;\n" +
      sh.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      diffuseColor.a*=1.-.82*section*(1.-smoothstep(1101.,1109.,posLocal.y));
      #include <opaque_fragment>
   `,
      );
  };
  if (bile) walls.push(add("bile", new T.Mesh(refine(bile, 1), bilePaint)));
  walls.push(add("bile", new T.Mesh(conduit(ductEnds.bile, taperToOpening(1.17), 32), bilePaint)));
  function sheath(name: string, g: T.BufferGeometry) {
    const mat = tissue(name === "accessory" ? 0x72cbc4 : 0x6ebfb3, "vessel", 0.33, 3, 0.064);
    mat.transparent = true;
    mat.depthWrite = false;
    mat.opacity = name === "accessory" ? 0.82 : 0.36;
    mat.side = T.FrontSide;
    const duct = add(name, new T.Mesh(g, mat));
    duct.renderOrder = 2;
    walls.push(duct);
  }
  if (pancreatic) for (const [name, g] of ductWalls(pancreatic, true)) sheath(name, g);
  sheath("juice", conduit(ductEnds.juice, taperToOpening(0.97), 32));
  const papilla = duodenalPapilla();
  papilla.position.copy(ductOpening.origin);
  papilla.quaternion.copy(ductOpening.rotation);
  papilla.material.transparent = true;
  papilla.material.depthWrite = false;
  papilla.material.opacity = 0.26;
  papilla.material.side = T.FrontSide;
  papilla.renderOrder = 1;
  walls.push(add("gut", papilla));
  const sample = core(),
    fluid = add("sample", new T.Mesh(sample.g, sample.paint));
  return {
    group,
    follow,
    dispose: stage.dispose,
    pick(ray) {
      const face = ray.intersectObjects(coverings, false)[0];
      if (face && (face.object as (typeof coverings)[number]).material.opacity > 0.7) return face.object.name;
      const tube = ray.intersectObjects(walls, false)[0],
        hit = ray.intersectObject(fluid, false)[0];
      if (
        hit &&
        (!tube ||
          tube.object.name === "juice" ||
          (tube.object.name === "gut" && papilla.material.opacity < 0.55) ||
          (tube.object.name === "bile" && seeThrough.value && tube.point.y < 1106) ||
          tube.distance >= hit.distance)
      )
        return "sample";
      return tube?.object.name ?? face?.object.name;
    },
    update(f, _dt, _breath, target, _opening, t = 0, _delayed, study) {
      const at = fluidDistance(sat(t));
      sample.front.value = at;
      sample.supply.value = juiceSignal(f);
      line.getPointAt(at, follow);
      stage.focus(target);
      papilla.material.opacity = target ? (target === "gut" ? 0.96 : 0.064) : study?.lumen ? 0.32 : 0.16;
      seeThrough.value = target === "bile" ? 0 : 1;
      bilePaint.opacity = target ? (target === "bile" ? 0.95 : 0.075) : study?.lumen ? 0.48 : 0.71;
      for (const mesh of coverings) {
        mesh.material.opacity = target
          ? target === mesh.name
            ? 0.92
            : 0.047
          : study?.lumen
            ? 0.09
            : mesh.name === "gland"
              ? 0.28
              : 0.42;
      }
    },
  };
}
