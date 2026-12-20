import * as T from "three";
import { smooth, cos, sin, pi, sheet, tissue, v3, noise } from "./tissue";
import type { Section } from "./cells";
import type { gastricState } from "./gastric";

type Grid = ReturnType<typeof sheet>;

// Use the same triangle as the lining. Parameter t follows the long axis
// of the stomach, with twelve rows per section of the reference contour.
function trace(wall: Grid) {
  const p = wall.points,
    normal = wall.g.getAttribute("normal");
  const step = wall.columns + 1;
  const scratch = v3(),
    inward = v3();
  return (t: number, a: number, opening: number, lift: number, out: T.Vector3) => {
    const y = 12 * t - 23,
      x = ((a + opening) * wall.columns) / (pi + 2 * opening);
    const i = Math.floor(y),
      j = Math.floor(x),
      k = i * step + j;
    const h = y - i,
      v = x - j;
    const other = k + (h > v ? step : 1);
    const base = 1 - Math.max(h, v),
      middle = Math.abs(h - v),
      top = Math.min(h, v);
    out
      .fromBufferAttribute(p, k)
      .multiplyScalar(base)
      .addScaledVector(scratch.fromBufferAttribute(p, other), middle)
      .addScaledVector(scratch.fromBufferAttribute(p, k + step + 1), top);
    inward
      .fromBufferAttribute(normal, k)
      .multiplyScalar(-base)
      .addScaledVector(scratch.fromBufferAttribute(normal, other), -middle)
      .addScaledVector(scratch.fromBufferAttribute(normal, k + step + 1), -top)
      .normalize();
    return out.addScaledVector(inward, lift);
  };
}

// Slow, enlarged rivulets make secretion visible. The glints mark
// gastric juice as a whole. They do not encode pH or secretion rate.
export function gastricFilm(scene: Section, wall: Grid) {
  const follow = trace(wall);
  const paint = tissue(0xffdea0, "fluid", 0.11, 1.2, 0.017);
  paint.transparent = true;
  paint.opacity = 0.8;
  paint.depthWrite = false;
  const finish = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "gastric-rivulets";
  paint.onBeforeCompile = function (shader, renderer) {
    finish.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
       float glintY=surfaceUV.y+.052*(medium-.46)+.08*sin(surfaceUV.x*7.)+.041*sin(surfaceUV.x*18.);
       float glint=exp(-255.*(glintY-.28)*(glintY-.28))+.65*exp(-664.*(glintY-.86)*(glintY-.86));
       float end=exp(-222.*(surfaceUV.x-.898)*(surfaceUV.x-.898));
       float pearl=smoothstep(.32,.83,pores);
       float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
       outgoingLight=outgoingLight*(.69+.29*medium+.18*pearl)+vec3(1.,.89,.62)*(.47*rim+glint*(.19+.87*pearl+.95*end));
       diffuseColor.a*=.54+.26*glint+.21*end+.18*rim;
       #include <opaque_fragment>
    `,
    );
  };
  const rose = tissue(0xe8795e, "vessel", 0.32, 0.76, 0.014);
  const dark = tissue(0x6d241e, "vessel", 0.38, 0.82, 0.045);
  const points = Array.from({ length: 20 }, (_, i) => ({
    angle: 0.65 + 1.83 * noise(i + 812),
    origin: 3 + 2.27 * noise(i * 2 + 134),
    offset: noise(i + 45),
    seed: noise(i + 77),
    field: sheet(51, 12),
  }));
  const pits = scene.add("juice", new T.InstancedMesh(new T.SphereGeometry(1, 15, 8), dark, points.length));
  const rims = scene.add(
    "juice",
    new T.InstancedMesh(new T.TorusGeometry(0.72, 0.23, 8, 24), rose, points.length),
  );
  pits.userData.mouth = true;
  const trails = points.map(({ field }, i) => {
    const coat = scene.add("juice", new T.Mesh(field.g, paint));
    coat.userData.stream = i + 1;
    coat.renderOrder = 2;
    return coat;
  });
  const sample = new T.Object3D(),
    out = v3(),
    up = v3(0, 0, 1),
    n = v3();
  return (load: ReturnType<typeof gastricState>, phase: number, opening: number) => {
    const fed = load.amountVisible && !load.water;
    const count = fed ? 8 + Math.round(12 * load.fill) : 3;
    for (let i = 0; i < points.length; i++) {
      const mesh = trails[i];
      mesh.visible = i < count;
      if (!mesh.visible) continue;
      const { origin, angle, field, offset, seed } = points[i];
      follow(origin, angle, opening, 0.092, sample.position);
      follow(origin, angle, opening, 1, n).sub(sample.position).normalize();
      sample.quaternion.setFromUnitVectors(up, n);
      sample.scale.set(0.87, 1.16, 0.62);
      sample.updateMatrix();
      rims.setMatrixAt(i, sample.matrix);
      sample.scale.set(0.58, 0.74, 0.125);
      sample.updateMatrix();
      pits.setMatrixAt(i, sample.matrix);
      const cycle = (phase * 2 + offset) % 1;
      const head = Math.pow(cycle, 1.18);
      const width = (fed ? 0.022 : 0.016) * (0.68 + 0.67 * seed);
      for (let j = 0; j <= field.rows; j++) {
        const s = j / field.rows;
        const v = head - (1 - s) * Math.min(head, 0.285 + 0.13 * seed);
        const t = origin + v * (8.2 - origin);
        const wave = sin(v * 19 + 0.58 * i);
        const a = angle + 0.056 * sin(5 * v + i) * sin(3.5 * v) + 0.011 * wave;
        const front = Math.exp(-131 * (s - 0.906) ** 2);
        const neck = smooth(0, 0.125, s) * Math.sqrt(Math.max(0, 1 - Math.max(0, (s - 0.919) / 0.081) ** 2));
        const shape =
          (0.17 + 0.34 * s + 0.73 * front + 0.092 * wave) *
          neck *
          smooth(0, 0.032, cycle) *
          smooth(1, 0.89, cycle);
        for (let b = 0; b <= field.columns; b++) {
          const theta = (pi * b) / field.columns;
          const lift = 0.075 + (0.182 + 0.47 * front) * shape * sin(theta);
          const pos = follow(t, a + width * cos(theta) * shape, opening, lift, out);
          field.points.setXYZ(j * (field.columns + 1) + b, pos.x, pos.y, pos.z);
        }
      }
      field.finish();
    }
    paint.emissive.setHex(fed ? 0xbd7843 : 0x77614e);
    paint.emissiveIntensity = 0.235;
    for (const mesh of [pits, rims]) {
      mesh.count = count;
      mesh.boundingSphere = null;
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}
