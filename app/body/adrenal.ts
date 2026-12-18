import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { refine } from "../pulse/refine";
import type { BodyMeshes } from "./anatomy";
import { tissue, diorama, v3, sat, type InteriorScene } from "./tissue";
import { incision, contour, section } from "./incision";
import { adrenocorticalField, adrenalFace, adrenalGroups, layers } from "./cortex";
import { tube } from "./smallVessels";
import { current } from "./ducts";
import type { Frame } from "./model";

// The principal plane through BodyParts3D FJ3129 also runs close to
// much of the visible suprarenal vein. Preserve their registration.
const outward = v3(0.156, 0.197, 0.968).normalize(),
  up = v3(-0.581, 0.811, -0.072).normalize();
const right = up.clone().cross(outward).normalize();
up.crossVectors(outward, right);
const plane = new T.Matrix4().makeBasis(right, up, outward).transpose();
export function adrenalFrame(g: T.BufferGeometry) {
  return g.clone().translate(-48.72, -1166.49, 27.73).applyMatrix4(plane);
}
export function adrSignals(f: Frame) {
  return {
    spark: sat((f.epinephrineRelease - 1) / 3.5),
    blood: sat((f.adrenaline - 1) / 3.5),
    salt: sat((f.aldoRelease - 0.62) / 0.84),
  };
}
export function adrenalScene(body?: BodyMeshes): InteriorScene {
  const scene = diorama(),
    { add } = scene;
  const mesh = refine(body!.structures.get("FJ3129")!, 2);
  const g = adrenalFrame(mesh);
  mesh.dispose();
  const cut = new T.Plane(v3(-1, 0, 0), -32);
  const exterior = tissue(0xd49555, "muscle", 0.36, 2.06, 0.11);
  exterior.vertexColors = false;
  const shell = add("capsule", new T.Mesh(g, exterior));
  const wall = add("capsule", new T.Mesh(new T.BufferGeometry(), tissue(0xd2975b, "vessel", 0.45, 2.5, 0.2)));
  const slide = incision(shell, wall, cut);
  const loops = contour(g, "z", 0);
  const field = adrenocorticalField(loops[0]);
  const face = adrenalFace(field);
  face.paint.clippingPlanes = [cut];
  const surface = add("surface", new T.Mesh(section(loops), face.paint));
  const activity = adrenalGroups(scene, field, cut);
  const nerve: T.BufferGeometry[] = [];
  function axon(coords: number[][], r: number, w: number, delay = 0) {
    const curve = new T.CatmullRomCurve3(coords.map(([x, y, z]) => v3(x, y, z)));
    tube(nerve, curve, r, w, delay);
    return delay + curve.getLength();
  }
  const trunk = axon(
    [
      [-16, 7, 0.15],
      [-13, 6, 0.37],
      [-9, 5, 0.29],
      [-7, 5.8, 0.33],
      [-5, 5.45, 0.52],
    ],
    0.27,
    0.23,
  );
  const mid = axon(
    [
      [-5, 5.45, 0.52],
      [-1, 4.8, 0.41],
      [2, 5.45, 0.35],
      [4.5, 4, 0.43],
      [7.8, 3.8, 0.31],
    ],
    0.23,
    0.11,
    trunk,
  );
  axon(
    [
      [-5, 5.45, 0.52],
      [-1.5, 7, 0.4],
      [1, 7.4, 0.28],
      [2.8, 8.6, 0.25],
    ],
    0.17,
    0.046,
    trunk,
  );
  axon(
    [
      [2, 5.45, 0.35],
      [3.1, 6.7, 0.35],
      [5.7, 6.4, 0.24],
      [8.4, 8.2, 0.25],
    ],
    0.12,
    0.049,
    trunk + 7,
  );
  axon(
    [
      [-5, 5.45, 0.52],
      [-3, 3.7, 0.44],
      [-0.1, 3.15, 0.29],
      [0.65, 2.1, 0.32],
    ],
    0.17,
    0.065,
    trunk,
  );
  axon(
    [
      [4.5, 4, 0.43],
      [5.9, 1.3, 0.33],
      [7.1, 0.2, 0.25],
      [6.6, -1.8, 0.23],
    ],
    0.13,
    0.062,
    mid - 3.3,
  );
  axon(
    [
      [7.8, 3.8, 0.31],
      [8.99, 2.9, 0.22],
      [10.6, 1.45, 0.31],
      [10.4, -0.7, 0.23],
    ],
    0.119,
    0.038,
    mid,
  );
  const electric = current(0x8f74a4, 0xf7d2ff, 0.052);
  electric.paint.clippingPlanes = [cut];
  const trunkMesh = add("nerve", new T.Mesh(mergeGeometries(nerve), electric.paint));
  for (const g of nerve) g.dispose();

  // Large vessels use source coordinates. Only show the section near the
  // gland and under the moving cut. The uptake into small tributaries is
  // illustrated by a travelling change in color, without a rate in mL.
  // Illustrated drainage tributaries from the core to FJ3480.
  const channels: T.BufferGeometry[] = [];
  function drain(coords: number[][], width: number, end: number) {
    tube(channels, new T.CatmullRomCurve3(coords.map(([x, y, z = 0.11]) => v3(x, y, z))), width, end);
  }
  drain(
    [
      [11.2, -1.8],
      [8.55, 0.78],
      [6, 1.17],
      [3.1, 2.64],
      [1.1, 1.8],
      [-0.5, 1.41],
      [-3.6, 2.35],
      [-5.23, 2.27],
      [-7.45, 3.12, 0.72],
    ],
    0.11,
    0.52,
  );
  drain(
    [
      [5.8, 9.4],
      [4, 8.81],
      [2.2, 8.2],
      [0.7, 7.7],
      [-2.9, 7.08],
      [-5.47, 6.02],
      [-8.61, 5.69, 1.22],
    ],
    0.13,
    0.45,
  );
  drain(
    [
      [12.8, 5.9],
      [10.58, 6.2],
      [9, 5.95],
      [6.81, 4.83],
      [6.2, 2.32],
      [6, 1.17],
    ],
    0.066,
    0.26,
  );
  drain(
    [
      [10.2, -3.44],
      [8.1, -1.98],
      [6.3, -0.85],
      [6, 1.17],
    ],
    0.12,
    0.24,
  );
  drain(
    [
      [3.33, -0.2],
      [4.9, 1.37],
      [3.1, 2.64],
    ],
    0.075,
    0.207,
  );
  drain(
    [
      [-6, 0.33],
      [-4.4, 0.87],
      [-3.6, 2.35],
    ],
    0.051,
    0.18,
  );
  drain(
    [
      [4.56, 4.96],
      [3.1, 3.63],
      [3.1, 2.64],
    ],
    0.049,
    0.185,
  );
  drain(
    [
      [11.4, 8.67],
      [6.47, 7.96],
      [4, 8.81],
    ],
    0.083,
    0.166,
  );
  drain(
    [
      [0.5, 5.15],
      [1, 6.52],
      [0.7, 7.7],
    ],
    0.099,
    0.19,
  );
  const progress = { value: 0 },
    rapid = { value: 0 };
  const vesselParts: T.Mesh[] = [];
  const planes = [
    cut,
    new T.Plane(v3(0, 0, 1), 0.05),
    new T.Plane(v3(0, 0, -1), 2.35),
    new T.Plane(v3(1, 0, 0), 32),
    new T.Plane(v3(0, 1, 0), 23),
  ];
  for (const id of ["FJ3480", "FJ3467", "FJ3472", "tributaries"]) {
    const vein = id === "FJ3480" || id === "tributaries";
    const vessel = body!.structures.get(id);
    const paint = tissue(vein ? 0x672446 : 0xb32c2d, "vessel", 0.32, 2, 0.07);
    paint.clippingPlanes = planes;
    const init = paint.onBeforeCompile;
    paint.customProgramCacheKey = () => "suprarenal-" + vein;
    paint.onBeforeCompile = (s, r) => {
      init.call(paint, s, r);
      Object.assign(s.uniforms, { progress, rapid, margin: { value: field.texture } });
      s.fragmentShader =
        `uniform float progress,rapid; uniform sampler2D margin;\n` +
        s.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
      vec4 field=texture2D(margin,(posLocal.xy+vec2(34.,24.))/vec2(64.,352./7.));
      if(field.a<.55)discard;
      float path=dot(posLocal.xy,vec2(-.84,-.34));
      float wave=.5+.5*cos(path*.54${vein ? "-" : "+"}progress*4.4+.35*medium);
      ${
        vein
          ? `
      float signal=rapid;
      totalEmissiveRadiance+=vec3(.97,.357,.171)*(.075+1.2*signal)*wave*wave;
      diffuseColor.rgb+=vec3(.27,.09,.25)*(.25+.75*wave);
      `
          : `diffuseColor.rgb+=vec3(.31,.028,.01)*wave;`
      }`,
        );
    };
    if (id === "tributaries") {
      vesselParts.push(add("vein", new T.Mesh(mergeGeometries(channels), paint)));
      for (const g of channels) g.dispose();
    } else if (vessel) {
      const raw = adrenalFrame(vessel),
        detail = refine(raw, 1);
      raw.dispose();
      vesselParts.push(add(vein ? "vein" : "supply", new T.Mesh(detail, paint)));
    }
  }
  return {
    group: scene.group,
    pick(ray) {
      const at = cut.constant;
      const first = ray
        .intersectObjects([surface, shell, wall, trunkMesh, ...vesselParts], false)
        .find(({ object, point }) => {
          if (!object.visible) return false;
          if (object === shell) return point.z <= 0 || point.x >= at;
          if (object === wall) return point.z >= 0;
          if (object === surface || object === trunkMesh) return point.x <= at;
          return planes.every((p) => p.distanceToPoint(point) >= 0) && field.within(point.x, point.y);
        });
      if (!first) return;
      if (first.object !== surface) return first.object.name;
      return layers[field.at(first.point.x, first.point.y).zone];
    },
    update(f, dt, _breath, target, opening, elapsed) {
      slide(opening);
      scene.focus(target);
      progress.value = elapsed ?? progress.value + dt;
      const { spark, salt } = adrSignals(f);
      rapid.value = spark;
      face.update(target, progress.value, spark, salt);
      electric.update(dt, 0.105 + 0.895 * spark, 0.36 + 0.8 * spark);
      activity(spark, salt, progress.value);
    },
    dispose() {
      scene.dispose();
      field.texture.dispose();
    },
  };
}
