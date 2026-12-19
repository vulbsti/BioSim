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
// The right section follows the broad axes of FJ3130, including
// the adjacent strip of FJ3580. It is not a mirrored left section.
const front = v3(-0.587342, 0.059657, 0.807137).normalize();
const high = v3(0.574931, 0.732667, 0.364216);
const across = high.clone().cross(front).normalize();
high.crossVectors(front, across);
const rightPlane = new T.Matrix4().makeBasis(across, high, front).transpose();
export function adrenalFrame(g: T.BufferGeometry, other = false) {
  if (other)
    return g.clone().translate(42.644, -1146.438, 10.322).applyMatrix4(rightPlane).translate(-3, 0, 0);
  return g.clone().translate(-48.72, -1166.49, 27.73).applyMatrix4(plane);
}
export function adrSignals(f: Frame) {
  return {
    spark: sat((f.epinephrineRelease - 1) / 3.5),
    blood: sat((f.adrenaline - 1) / 3.5),
    salt: sat((f.aldoRelease - 0.62) / 0.84),
  };
}
export function adrenalScene(body?: BodyMeshes, rightSide = false): InteriorScene {
  const scene = diorama(),
    { add } = scene;
  const mesh = refine(body!.structures.get(rightSide ? "FJ3130" : "FJ3129")!, 2);
  const g = adrenalFrame(mesh, rightSide);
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
  if (rightSide) {
    const trunk = axon(
      [
        [-18.55, 3.95, 0.199],
        [-16.1, 4.45, 0.37],
        [-14.83, 5.48, 0.53],
        [-12.1, 5.33, 0.51],
        [-9.35, 5.74, 0.49],
      ],
      0.269,
      0.206,
    );
    const distal = axon(
      [
        [-9.35, 5.74, 0.49],
        [-7.54, 6.41, 0.288],
        [-5.24, 6.29, 0.42],
        [-3.9, 5.61, 0.53],
        [-2.5, 4.36, 0.37],
      ],
      0.202,
      0.086,
      trunk,
    );
    axon(
      [
        [-12.1, 5.33, 0.51],
        [-12.8, 4.08, 0.35],
        [-12.48, 2.71, 0.28],
        [-11.49, 1.92, 0.33],
      ],
      0.17,
      0.052,
      trunk - 2.8,
    );
    axon(
      [
        [-12.8, 4.08, 0.35],
        [-11.9, 3.78, 0.44],
        [-11.18, 3.95, 0.29],
        [-10.45, 4.51, 0.32],
      ],
      0.114,
      0.042,
      trunk - 1.37,
    );
    axon(
      [
        [-9.35, 5.74, 0.49],
        [-9.32, 7.38, 0.34],
        [-10.13, 8.39, 0.39],
        [-10.55, 9.29, 0.21],
      ],
      0.176,
      0.043,
      trunk,
    );
    axon(
      [
        [-7.54, 6.41, 0.288],
        [-6.86, 7.65, 0.34],
        [-7.09, 8.83, 0.26],
        [-6.2, 9.39, 0.18],
      ],
      0.148,
      0.05,
      trunk + 1.97,
    );
    axon(
      [
        [-5.24, 6.29, 0.42],
        [-5.01, 5.24, 0.28],
        [-6.87, 4.33, 0.29],
        [-7.17, 3.34, 0.25],
      ],
      0.14,
      0.053,
      distal - 3.25,
    );
    axon(
      [
        [-3.9, 5.61, 0.53],
        [-3.33, 6.89, 0.33],
        [-1.98, 7.17, 0.23],
      ],
      0.102,
      0.046,
      distal - 1.84,
    );
  } else {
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
  }
  const electric = current(0x8f74a4, 0xf7d2ff, 0.052);
  electric.paint.clippingPlanes = [cut];
  const trunkMesh = add("nerve", new T.Mesh(mergeGeometries(nerve), electric.paint));
  for (const g of nerve) g.dispose();

  // Large vessels use source coordinates. Only show the section near the
  // gland and under the moving cut. The uptake into small tributaries is
  // illustrated by a travelling change in color, without a rate in mL.
  // Illustrated drainage tributaries meet the atlas vein in each section.
  const channels: T.BufferGeometry[] = [];
  function drain(coords: number[][], width: number, end: number) {
    tube(channels, new T.CatmullRomCurve3(coords.map(([x, y, z = 0.11]) => v3(x, y, z))), width, end);
  }
  if (rightSide) {
    drain(
      [
        [-11.64, 0.82],
        [-10.64, 2.84],
        [-9.91, 3.91],
        [-8.19, 4.26],
        [-6.61, 5.36],
        [-6.99, 7.45],
        [-7.55, 9.17],
        [-8.1, 11.54, 0.316],
        [-9.35, 13.42, 0.26],
      ],
      0.091,
      0.52,
    );
    drain(
      [
        [-5.36, 3.77],
        [-4.65, 4.84],
        [-2.73, 5.22],
        [-1.36, 6.6],
        [2.28, 6.29],
        [4.04, 5.93, 0.38],
        [7.12, 5.96, 1.37],
      ],
      0.095,
      0.51,
    );
    drain(
      [
        [-13.44, 1.74],
        [-12.24, 2.68],
        [-10.64, 2.84],
      ],
      0.073,
      0.23,
    );
    drain(
      [
        [-12.33, 6.66],
        [-10.55, 6.2],
        [-8.75, 5.66],
        [-6.61, 5.36],
      ],
      0.064,
      0.29,
    );
    drain(
      [
        [-10.21, 8.82],
        [-9.15, 8.18],
        [-8.36, 7.78],
        [-6.99, 7.45],
      ],
      0.057,
      0.281,
    );
    drain(
      [
        [-4.13, 7.42],
        [-5.02, 8.31],
        [-7.55, 9.17],
      ],
      0.095,
      0.258,
    );
    drain(
      [
        [-2.17, 7.22],
        [-2.85, 8.43],
        [-5.02, 8.31],
      ],
      0.067,
      0.166,
    );
    drain(
      [
        [-0.92, 4.11],
        [-1.58, 5.92],
        [-1.36, 6.6],
      ],
      0.056,
      0.27,
    );
    drain(
      [
        [-3.54, 2.44],
        [-4.17, 3.37],
        [-4.65, 4.84],
      ],
      0.066,
      0.18,
    );
  } else {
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
  }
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
  const vessels = rightSide ? ["FJ3580", "FJ3584", "FJ3586"] : ["FJ3480", "FJ3467", "FJ3472"];
  for (const id of [...vessels, "tributaries"]) {
    const vein = id === vessels[0] || id === "tributaries";
    const vessel = body!.structures.get(id);
    const paint = tissue(vein ? 0x672446 : 0xb32c2d, "vessel", 0.32, 2, 0.07);
    paint.clippingPlanes = planes;
    const init = paint.onBeforeCompile;
    paint.customProgramCacheKey = () => "suprarenal-" + vein;
    paint.onBeforeCompile = (s, r) => {
      init.call(paint, s, r);
      Object.assign(s.uniforms, {
        progress,
        rapid,
        margin: { value: field.texture },
        pathAxis: { value: rightSide ? new T.Vector2(0.72, 0.63) : new T.Vector2(-0.84, -0.34) },
      });
      s.fragmentShader =
        `uniform float progress,rapid; uniform vec2 pathAxis; uniform sampler2D margin;\n` +
        s.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
      vec4 field=texture2D(margin,(posLocal.xy+vec2(34.,24.))/vec2(64.,352./7.));
      if(field.a<.55)discard;
      float path=dot(posLocal.xy,pathAxis);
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
      const raw = adrenalFrame(vessel, rightSide),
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
