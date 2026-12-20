import * as T from "three";
import { v3, smooth, sin, cos, pi, noise, tissue, type sheet } from "./tissue";
import type { gastricState } from "./gastric";
import type { Section } from "./cells";
import { passageEye } from "./insideBend";
type Load = ReturnType<typeof gastricState>;
type Grid = ReturnType<typeof sheet>;

// The planes of the slice and the cavity share local organ coordinates.
// Keep above the current pool. Even an empty example has the same route.
export function stomachEye(u: number, fill: number) {
  const level = Math.max(-48, -63 + 52 * fill);
  const curve = (points: number[][]) =>
    new T.CatmullRomCurve3(
      points.map((x) => v3().fromArray(x)),
      false,
      "catmullrom",
      0.46,
    ).getPoint(u);
  const eye = curve([
    [-35.8, 76, -4.8],
    [-29.8, 59, -4],
    [-23, 41, -3],
    [-10, 32, 0],
    [12, 26, 4],
    [25, 18, 5],
    [26, 9, 1],
    [21, Math.max(2, level + 17), -4],
    [17, level + 16, 0],
    [13, level + 12, 8],
    [8, level + 9, 8],
  ]);
  const aim = curve([
    [-27, 51, -4],
    [-20, 32, -3],
    [0, 22, -3],
    [26, 16, -8],
    [35, 11, -24],
    [26, 5, -24],
    [14, -1, -26],
    [6, level + 3, -18],
    [0, level, -8],
    [-12, level - 4, -4],
    [-25, level - 6, 0],
  ]);
  return viewFrom(eye, aim);
}

// Look across the path of the arriving mouthful from the opposite wall.
export function intakeEye(u: number, fill: number) {
  const y = -63 + 52 * fill;
  const near = smooth(0.62, 1, u);
  const eye = v3(31 - 6 * near, 6 + near * (-8 + 6 * fill), -20 + near * 9);
  const aim = v3(-21, 39, -2).lerp(v3(14.5, y, 6), u);
  return viewFrom(eye, aim);
}
function viewFrom(eye: T.Vector3, aim: T.Vector3) {
  const back = eye.clone().sub(aim).normalize();
  const right = v3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right);
  const origin = eye.clone().addScaledVector(back, -passageEye.radius);
  const frame = new T.Matrix4().makeBasis(right, up, back).setPosition(origin).invert();
  return { eye, aim, frame };
}

export function cavity(s: Section) {
  const lights = s.group.children.filter((o): o is T.Light => o instanceof T.Light);
  const original = lights.map((m) => m.intensity);
  const lamp = new T.PointLight(0xffe2c9, 30, 104, 1.57);
  const dark = s.add(
    "",
    new T.Mesh(
      new T.SphereGeometry(186, 30, 22),
      new T.MeshBasicMaterial({ side: T.BackSide, color: 0x290b0b }),
    ),
  );
  dark.raycast = () => {};
  lamp.visible = dark.visible = false;
  s.group.add(lamp);
  return (inside: boolean, progress: number, load: Load, arriving = false) => {
    const group = s.group;
    if (!inside && group.matrixAutoUpdate) return;
    lamp.visible = dark.visible = inside;
    lights.forEach((l, i) => (l.intensity = original[i] * (inside ? 0.33 : 1)));
    if (!inside) {
      group.matrixAutoUpdate = true;
      group.updateMatrix();
      return;
    }
    const { eye, frame } = arriving ? intakeEye(progress, load.fill) : stomachEye(progress, load.fill);
    group.matrixAutoUpdate = false;
    group.matrix.copy(frame);
    group.matrixWorldNeedsUpdate = true;
    dark.position.copy(eye);
    dark.material.opacity = 1;
    lamp.position.copy(eye);
    lamp.intensity = arriving
      ? 410
      : 17 +
        368 * smooth(0.16, 0.29, progress) -
        125 * smooth(0.4, 0.57, progress) -
        158 * smooth(0.69, 1, progress);
  };
}

// A few illustrative pieces at the liquid surface, including streaks of
// gas and oil. Sample the animated surface so they cannot float in air.
export function onPool(s: Section, top: Grid) {
  const clumps = s.add(
    "meal",
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), tissue(0xfdd387, "morsel", 0.37, 2.4, 0.07), 168),
  );
  const shine = s.add(
    "meal",
    new T.InstancedMesh(new T.SphereGeometry(1, 12, 7), tissue(0xffeab6, "fluid", 0.19), 204),
  );
  clumps.visible = shine.visible = false;
  const tmp = new T.Object3D(),
    scratch = v3(),
    color = new T.Color();
  function place(u: number, v: number) {
    const x = u * top.columns,
      y = v * top.rows,
      i = Math.floor(y),
      j = Math.floor(x);
    const a = x - j,
      b = y - i,
      k = i * (top.columns + 1) + j;
    tmp.position.setScalar(0);
    for (const [index, w] of [
      [k, 1 - Math.max(a, b)],
      [k + (a > b ? 1 : top.columns + 1), Math.abs(b - a)],
      [k + top.columns + 2, Math.min(a, b)],
    ])
      tmp.position.addScaledVector(scratch.fromBufferAttribute(top.points, index), w);
  }
  function show(m: T.InstancedMesh, n: number) {
    m.visible = n > 0;
    m.count = n;
    if (n) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.boundingSphere = null;
    }
  }
  return (load: Load, active: boolean, t: number) => {
    let grains = 0,
      bubbles = 0;
    if (active && load.amountVisible) {
      const q = t * 2 * pi;
      const n = Math.round((load.water ? 44 : 147) * load.fill);
      for (let i = 0; i < n; i++) {
        const seed = noise(39 * i + 0.53);
        const r = Math.sqrt(noise(12 * i + 41));
        const angle = noise(8 * i + 91) * 2 * pi + q;
        const u = 0.51 + 0.41 * r * sin(angle) + 0.025 * sin(5 * angle + seed);
        const v = 0.49 + 0.404 * r * cos(angle) + 0.029 * cos(4 * angle + q);
        place(u, v);
        const chip = !load.water && seed < 0.39;
        const fat = load.fat > 0 && seed > 0.82;
        const size =
          (0.25 + 0.86 * noise(i + 13)) *
          smooth(0, 0.31, load.fill) *
          (chip ? 1.49 - 0.88 * load.broken : fat ? 1.52 : 0.61);
        tmp.position.y -= size * 0.065;
        tmp.rotation.set(chip ? 0.32 * cos(angle * 2) : 0, angle + i, chip ? 0.27 * sin(angle) : 0);
        tmp.scale.set(size * 1.39, size * (chip ? 0.57 : fat ? 0.181 : 0.63), size);
        tmp.updateMatrix();
        const mesh = chip ? clumps : shine;
        const index = chip ? grains++ : bubbles++;
        mesh.setMatrixAt(index, tmp.matrix);
        color.setHex(
          load.water
            ? 0x88f7ff
            : chip
              ? load.protein && seed < 0.097
                ? 0xff857e
                : 0xe6b778
              : fat
                ? 0xffb33e
                : 0xffdfa7,
        );
        mesh.setColorAt(index, color);
      }
    }
    show(clumps, grains);
    show(shine, bubbles);
  };
}
