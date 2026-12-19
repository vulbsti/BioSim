import * as T from "three";
import { pi, sin, cos, sat, smooth, tissue, v3, bump } from "./tissue";
import type { Section } from "./cells";
import { conduit, current } from "./ducts";

// One enlarged travelling pocket, followed by a closing ring. Each
// ureter has its own phase. Both respond to the single urine rate.
export function pocketAt(t: number, wave: number, side: number) {
  const phase = wave + (side > 0 ? 0.5 : 0);
  const offset = t - 1 - (phase - 0.25 - Math.round(phase - 0.25 - (t - 1) / 1.27)) * 1.27;
  const pocket = bump(offset / 0.135),
    ring = bump((offset + 0.165) / 0.083);
  return { pocket, ring };
}
export function bladderInlet(scene: Section, side: number) {
  const id = side < 0 ? "right-inlet" : "left-inlet";
  const finish = tissue(0xcb7c57, "vessel", 0.39, 0.86, 0.082);
  finish.vertexColors = true;
  const duct = conduit(
    [
      [side * 42, 54, -24],
      [side * 44, 45, -27],
      [side * 44.12, 32, -26.5],
      [side * 46, 16, -30],
      [side * 43, 2, -32],
      [side * 35, -6.4, -29],
      [side * 24, -11.5, -23.45],
      [side * 13, -20, -10],
    ],
    (t) => 2.56 - 0.21 * t + 0.12 * sin(t * 14 + side),
    84,
    18,
  );
  const colors = new T.BufferAttribute(new Float32Array(duct.attributes.position.count * 3).fill(1), 3);
  duct.setAttribute("color", colors);
  const material = current(0xe9b344, 0xffdf87, 1.45, 0.24);
  material.paint.transparent = true;
  material.paint.opacity = 0.89;
  material.paint.depthWrite = false;
  const stream = conduit(
    [
      [0, 0, 0],
      [-side * 1.8, 1.4, 3],
      [-side * 4, 3.5, 6.9],
      [-side * 5, 8.4, 10.8],
    ],
    (t) => 1.51 * (1 - t) + 0.65 * sin(t * pi),
  );
  const jet = scene.add(id, new T.Mesh(stream, material.paint));
  jet.renderOrder = 3;
  const mouthPaint = tissue(0xffb187, "vessel", 0.31, 1.2, 0.061);
  const capPaint = tissue(0x611c17, "vessel", 0.47, 0.84, 0.055);
  const top = duct.parameters.path.getPointAt(0);
  const rim = scene.add(id, new T.Mesh(new T.TorusGeometry(1.79, 0.67, 9, 23), mouthPaint));
  rim.position.copy(top);
  const axis = duct.parameters.path.getTangentAt(0);
  rim.quaternion.setFromUnitVectors(v3(0, 0, 1), axis);
  const lumen = scene.add(id, new T.Mesh(new T.CircleGeometry(1.79, 24), capPaint));
  lumen.position.copy(top).addScaledVector(axis, 0.43);
  lumen.quaternion.copy(rim.quaternion);
  const mouth = scene.add(id, new T.Mesh(new T.TorusGeometry(2.15, 0.63, 13, 36), mouthPaint));
  const cap = scene.add(id, new T.Mesh(new T.SphereGeometry(1, 23, 14), capPaint));
  const lip = scene.add(id, new T.Mesh(new T.TorusGeometry(2.98, 0.53, 12, 45), mouthPaint));
  scene.add(id, new T.Mesh(duct, finish));
  const paints = [finish, mouthPaint, capPaint, material.paint];
  const centers = Array.from({ length: 85 }, (_, i) => duct.parameters.path.getPointAt(i / 84));
  const pos = duct.attributes.position;
  const offsets = Array.from({ length: pos.count }, (_, i) =>
    v3()
      .fromBufferAttribute(pos, i)
      .sub(centers[Math.floor(i / 19)]),
  );
  const toward = v3(),
    rest = v3(13 * side, -20, -10);
  let changed = true,
    prev = -1,
    last = -1;
  function join(x: number, y: number, z: number) {
    toward.set(x, y, z).sub(rest);
    mouth.position.set(x, y, z);
    mouth.rotation.set(-0.31, -side * 0.55, side * 0.19);
    cap.position.set(x, y, z - 0.24);
    cap.rotation.copy(mouth.rotation);
    lip.position.copy(mouth.position);
    lip.position.z -= 0.285;
    lip.rotation.copy(mouth.rotation);
    jet.position.set(x, y, z + 0.51);
    changed = true;
  }
  function update(dt: number, wave: number, speed: number, amount: number, opening: number) {
    const arriving = pocketAt(1, wave, side).pocket;
    const gate = arriving * sat(3 * speed);
    const h = 0.35 + 0.415 * gate;
    lip.scale.set(1.06, h + 0.076, 1);
    mouth.scale.set(1.11, h, 1);
    cap.scale.set(2.39, 2.07 * h, 0.54);
    jet.visible = amount > 6 && opening > 0.15 && gate > 0.032;
    jet.scale.set(0.46 + 0.94 * gate, 0.3 + 1.05 * gate, 0.24 + 1.11 * gate);
    material.update(dt, gate, 2.1);
    if (!changed && prev === wave && last === speed) return;
    prev = wave;
    last = speed;
    changed = false;
    for (let i = 0; i <= 84; i++) {
      const t = i / 84,
        p = centers[i],
        d = smooth(0.23, 1, t);
      const q = pocketAt(t, wave, side);
      const active = sat(speed * 3);
      const rise = active * q.pocket,
        rest = active * q.ring;
      const scale =
        (1 + 0.034 * cos(t * 16) + smooth(0.01, 0.056, t) * (rise * 0.43 - rest * 0.27)) *
        (1 - 0.71 * smooth(0.954, 1, t));
      for (let j = 0; j <= 18; j++) {
        const k = i * 19 + j,
          offset = offsets[k];
        pos.setXYZ(
          k,
          p.x + toward.x * d + offset.x * scale,
          p.y + toward.y * d + offset.y * scale,
          p.z + toward.z * d + offset.z * scale,
        );
        colors.setXYZ(
          k,
          1 + 0.71 * rise - 0.34 * rest,
          0.871 + 1.83 * rise - 0.36 * rest,
          0.79 + 0.46 * rise - 0.26 * rest,
        );
      }
    }
    pos.needsUpdate = colors.needsUpdate = true;
    duct.computeVertexNormals();
    duct.boundingSphere = null;
  }
  return { side, join, update, paints };
}
