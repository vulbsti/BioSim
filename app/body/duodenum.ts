import * as T from "three";
import {
  diorama,
  v3,
  sheet,
  tissue,
  pi,
  sin,
  cos,
  noise,
  sat,
  bump,
  smooth,
  type InteriorScene,
} from "./tissue";
import { oilCluster, oilPhase } from "./oil";
import { villusShape, instancedEnd } from "./intestine";
import { mixingSeconds } from "./mixingStudy";

// Representative mucosal patch. The papilla and inner folds are not in
// the outer atlas surface. Both streams emerge through this one opening.
const cx = -47,
  cy = 32;
function landscape(x: number, y: number) {
  const distance = Math.hypot((x - cx) * 1.07, (y - cy) * 0.91);
  const fold =
    y * 0.21 -
    1.18 * cos(x * 0.06 + y * 0.026) +
    0.58 * sin(0.097 * x - 0.02 * y) +
    0.34 * sin(x * 0.27 + y * 0.03);
  const ridge = (0.5 + 0.5 * cos(fold)) ** 3;
  const shelf = 1 - smooth(10, 24, distance);
  const pit = bump(distance / 6.7);
  const ribs = 9 * ridge + 1.8 * sin(0.14 * x + 0.1 * y) + 1.3 * cos(0.17 * x - 0.24 * y);
  const fine = sin(0.66 * y + 0.43 * x + cos(x * 0.12)) * 0.78 + 0.43 * sin(0.7 * x - 0.46 * y);
  return (
    -17 +
    ribs * (1 - shelf) +
    15 * shelf -
    17 * pit +
    fine +
    5 * bump((y + 19) / 13) +
    2.5 * sin(0.032 * x - 0.05 * y)
  );
}
export function mixingScene(): InteriorScene {
  const d = diorama(),
    { group, add, focus, pick, dispose } = d;
  const wall = sheet(224, 168);
  for (let i = 0, k = 0; i <= wall.rows; i++)
    for (let j = 0; j <= wall.columns; j++, k++) {
      const x = (i / wall.rows - 0.5) * 330,
        y = (j / wall.columns - 0.5) * 224,
        z = landscape(x, y);
      wall.points.setXYZ(k, x, y, z);
      const a = 0.86 + 0.23 * sin(0.056 * x + 0.23 * y) + noise(k) * 0.1;
      wall.color.setXYZ(k, a, 0.87 * a, 0.82 * a);
    }
  wall.finish();
  add("wall", new T.Mesh(wall.g, tissue(0xae5144, "mucosa", 0.4, 0.75, 0.18)));

  const villi = add("wall", new T.InstancedMesh(villusShape(), tissue(0xde715d, "vessel", 0.48, 0.7), 9100));
  const o = new T.Object3D(),
    up = v3(0, 1, 0),
    normal = v3();
  let n = 0;
  // Villi emerge perpendicular to each crest, interleaved to break up rows.
  for (let i = 0; i < 118; i++)
    for (let j = 0; j < 76; j++) {
      const k = i * 76 + j,
        x = (i - 59 + 0.73 * noise(k)) * 2.2,
        y = (j - 38 + 0.85 * noise(k + 53)) * 2.23;
      if (Math.hypot(x - cx, y - cy) < 20) continue;
      const z = landscape(x, y);
      normal.set(0.68 * (z - landscape(x + 1, y)), 0.68 * (z - landscape(x, y + 1)), 1).normalize();
      o.quaternion.setFromUnitVectors(up, normal);
      o.position.set(x, y, z - 0.3);
      const height = 1.2 + 1.55 * noise(k + 18);
      o.scale.set(1.65 + 0.45 * noise(k), height, 1.6 + 0.6 * noise(k + 33));
      o.updateMatrix();
      villi.setMatrixAt(n, o.matrix);
      const brightness = 0.63 + 0.28 * noise(k + 39);
      villi.setColorAt(n++, new T.Color(brightness, brightness * 0.93, brightness * 0.84));
    }
  instancedEnd(villi, n);
  // The raised lips join a longitudinal fold and an actual recessed mouth.
  const lip = sheet(32, 88);
  for (let i = 0, k = 0; i <= lip.rows; i++)
    for (let j = 0; j <= lip.columns; j++, k++) {
      const u = i / lip.rows,
        t = (j * 2 * pi) / lip.columns;
      const a = 3.3 + 17 * u * u;
      const pleat = sin(12 * t + 2 * u) + 0.38 * sin(21 * t - 4 * u);
      const r = a * (1 + 0.043 * pleat + 0.04 * sin(4 * t));
      const x = cx + r * cos(t),
        y = cy + 1.16 * r * sin(t);
      const z = -10 + 21 * smooth(0, 0.34, u) - 14 * smooth(0.42, 1, u) + 1.2 * pleat * sin(pi * u);
      lip.points.setXYZ(
        k,
        x,
        y,
        z * (1 - smooth(0.68, 1, u)) + (landscape(x, y) - 0.65) * smooth(0.68, 1, u),
      );
      const lit = (0.22 + 0.8 * smooth(0, 0.4, u)) * (0.91 + 0.12 * pleat);
      lip.color.setXYZ(k, lit, lit * 0.72, lit * 0.79);
    }
  lip.finish();
  add("papilla", new T.Mesh(lip.g, tissue(0xe28c74, "mucosa", 0.31, 0.98)));
  const throat = add(
    "papilla",
    new T.Mesh(new T.SphereGeometry(3.67, 28, 12), new T.MeshStandardMaterial({ color: 0x320b0a })),
  );
  throat.position.set(cx, cy, -3.9);
  const path = new T.CatmullRomCurve3([
    v3(cx, cy, -4),
    v3(cx, cy, 7),
    v3(cx + 4, cy - 3, 16),
    v3(-31, 16, 20),
    v3(-23, 4, 18),
    v3(-6, -8, 15),
    v3(16, -12, 11),
    v3(63, -31, 6),
  ]);
  const steps = 64,
    sides = 20,
    basis = path.computeFrenetFrames(steps, false);
  const stream = sheet(steps, sides);
  const mist = tissue(0xc7c94b, "fluid", 0.2, 0.97);
  mist.transparent = true;
  mist.opacity = 0.81;
  mist.depthWrite = false;
  const clock = { value: 0 };
  const shaderBase = mist.onBeforeCompile;
  mist.customProgramCacheKey = () => "papilla-flow";
  mist.onBeforeCompile = function (s, r) {
    shaderBase.call(this, s, r);
    s.uniforms.mixTime = clock;
    s.fragmentShader =
      "uniform float mixTime;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      float t=surfaceUV.x,theta=surfaceUV.y*6.283;
      float streak=tissueField(vec3(5.*sin(theta),t*11.-mixTime*9.,cos(theta)*2.));
      float crest=pow(.5+.5*sin(42.*t-6.283*mixTime*5.+sin(theta*4.)+.36*streak),4.);
      outgoingLight+=vec3(.19,.32,.11)*(streak+.42*crest);
      diffuseColor.a*=(1.-smoothstep(.16,1.,t))*(.23+.73*streak)*(.8+.2*crest);
      #include <opaque_fragment>`,
      );
  };
  const jet = add("bile", new T.Mesh(stream.g, mist));
  const points = Array.from({ length: steps + 1 }, (_, i) => path.getPointAt(i / steps));
  const film = sheet(144, 54);
  const wet = tissue(0xa56b29, "chyme", 0.2, 0.66, 0.08);
  wet.transparent = true;
  wet.opacity = 0.51;
  wet.side = T.DoubleSide;
  wet.depthWrite = false;
  const surface = add("wall", new T.Mesh(film.g, wet));
  const showOil = oilCluster(d);

  const pos = v3(),
    follow = v3();
  return {
    follow,
    group,
    dispose,
    pick,
    update(f, _dt, _breath, target, _opening, elapsed = 0) {
      const u = Math.min(1, Math.max(0, elapsed / mixingSeconds));
      clock.value = u;
      showOil(f, u);
      const drop = oilPhase(f, u);
      follow.set(drop.x, drop.y, drop.z);
      const supplied = sat(f.bileRelease / 1.16);
      jet.visible = supplied > 0.001;
      surface.visible = f.gut + f.gutProtein + f.gutFat > 0.001;
      // A user may pick a later process from the list. Preserve the
      // visible context until the selected object actually exists.
      focus(target && group.children.some((obj) => obj.name === target && obj.visible) ? target : "");
      if (jet.visible) {
        for (let i = 0, k = 0; i <= steps; i++)
          for (let j = 0; j <= sides; j++, k++) {
            const t = i / steps,
              theta = (2 * pi * j) / sides;
            const a = theta + sin(8 * t + 2 * pi * u);
            const radius =
              (1.2 + 1.35 * supplied) *
              (1 + 1.5 * t + 0.22 * sin(46 * t - 14 * pi * u) + 0.13 * sin(6 * a - 10 * pi * u)) *
              (1 + 0.52 * t);
            const width = radius * (1 + smooth(0.14, 0.6, t) * 2.34);
            pos
              .copy(points[i])
              .addScaledVector(basis.normals[i], width * cos(theta))
              .addScaledVector(basis.binormals[i], radius * sin(theta));
            pos.y += t * (1.4 * sin(18 * t - 6 * pi * u) + sin(6 * t + 4 * pi * u));
            stream.points.setXYZ(k, pos.x, pos.y, pos.z);
          }
        stream.finish();
      }
      if (surface.visible) {
        for (let i = 0, k = 0; i <= film.rows; i++)
          for (let j = 0; j <= film.columns; j++, k++) {
            const x = (i / film.rows - 0.5) * 320,
              v = j / film.columns;
            const wave =
              sin(0.18 * x + v * 15 - u * 8 * pi) +
              sin(33 * v + 0.092 * x - u * 6 * pi) +
              0.45 * cos(0.51 * x - u * 10 * pi - 15 * v);
            const y = -103 + v * 100 + 8 * sin(0.052 * x + 6 * v - u * 2 * pi) + wave;
            film.points.setXYZ(k, x, y, 38 - 36 * v + 2.2 * wave);
            film.color.setXYZ(k, 0.93 + 0.11 * wave, 0.83 + 0.13 * wave, 0.6 + 0.14 * wave);
          }
        film.finish();
      }
    },
  };
}
