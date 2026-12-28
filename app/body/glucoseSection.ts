import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { v3, sin, cos, noise, smooth } from "./tissue";
import type { Section } from "./cells";
import { dock, halfThickness, vesicleRadius, type Membrane } from "./recruitment";

// One schematic phospholipid. The front layers have a full head and two
// flexible tails. Farther into the section only the heads are resolved.
function lipid() {
  const head = new T.SphereGeometry(1, 11, 8);
  head.scale(0.335, 0.36, 0.334);
  head.translate(0, halfThickness, 0);
  const parts: T.BufferGeometry[] = [head];
  for (const side of [-1, 1]) {
    const spine = new T.CatmullRomCurve3([
      v3(0.074 * side, 1.53, 0),
      v3(0.139 * side, 1.18, 0.043),
      v3(0.16 * side, 0.84, -0.017),
      v3(0.151 * side, 0.61, side === 1 ? -0.175 : 0.049),
      v3(0.117 * side, 0.32, side === 1 ? -0.122 : 0.028),
      v3(0.141 * side, 0.056, 0.063),
    ]);
    const tail = new T.TubeGeometry(spine, 8, 0.112, 6, false);
    parts.push(tail);
  }
  for (const g of parts) {
    const p = g.getAttribute("position");
    const c = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
    const hue = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (g === head) hue.setHex(0x89dcf6).multiplyScalar(0.58 + 0.44 * smooth(1.33, 1.87, y));
      else hue.setHex(0xf3bb91).multiplyScalar(0.39 + 0.61 * smooth(0.01, 1.4, y));
      c.setXYZ(i, hue.r, hue.g, hue.b);
    }
    g.setAttribute("color", c);
  }
  const g = mergeGeometries(parts);
  for (const m of parts) m.dispose();
  return g;
}

export function glucoseSection(s: Section) {
  const columns = 111,
    rows = 30,
    near = 4;
  const face = s.add(
    "membrane",
    new T.InstancedMesh(
      lipid(),
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.39,
      }),
      2 * columns * near,
    ),
  );
  const back = s.add(
    "membrane",
    new T.InstancedMesh(
      new T.IcosahedronGeometry(0.34, 0).translate(0, halfThickness, 0),
      new T.MeshStandardMaterial({ color: 0x71abca, roughness: 0.53 }),
      2 * columns * (rows - near),
    ),
  );
  face.userData.section = "lipids";
  back.userData.section = "background";
  const p = new T.Object3D(),
    color = new T.Color();
  const positions = Array.from({ length: columns * rows }, (_, i) => {
    const col = (i % columns) - Math.floor(columns / 2);
    const row = Math.floor(i / columns);
    return {
      dx: (col + 0.5 * (row % 2) + 0.15 * (noise(i + 37) - 0.5)) * 0.735,
      dz: -(row + 0.15 * (noise(i + 415) - 0.5)) * 0.662,
      lean: noise(i * 1.98) - 0.5,
      tilt: noise(i + 970) - 0.5,
      angle: noise(i + 520) * Math.PI,
      light: (0.86 + 0.21 * noise(i + 1357)) * (0.38 + 0.62 * Math.exp(-0.135 * row)),
      front: row < near,
    };
  });
  let last = "";
  function draw(
    site: { id: string; x: number; z: number } | undefined,
    m: Membrane,
    proteins: T.Vector3[],
    dim: boolean,
  ) {
    face.visible = back.visible = !!site;
    if (!site) return;
    // Keep a dark, solid edge as context when selecting a single
    // glucose. Alpha-blending every lipid would hide the opening.
    for (const mesh of [face, back]) {
      mesh.material.opacity = 1;
      mesh.material.transparent = false;
      mesh.material.depthWrite = true;
      mesh.material.color.setHex(mesh === face ? 0xffffff : 0x71abca).multiplyScalar(dim ? 0.55 : 1);
    }
    const key = site.id + "/" + proteins.length + "/" + m.neck(0).theta;
    if (key === last) return;
    last = key;
    face.count = back.count = 0;
    const radius = 2 * vesicleRadius;
    for (const { dx, dz, lean, tilt, angle, light, front } of positions) {
      const x = site.x + dx,
        z = site.z + dz;
      // Leave space only for proteins that have actually arrived.
      let d = 1e6;
      for (const center of proteins) {
        const u = x - center.x,
          v = z - center.z;
        d = Math.min(d, u * u + v * v);
      }
      if (d < 6.23) continue;
      const r = Math.hypot(x - dock, z);
      const y = m.opened && r < radius ? m.cap(r / radius).y : 0;
      const wave = 0.085 * sin(0.69 * x + 0.56 * z) + 0.046 * sin(0.83 * z - 0.38 * x);
      const scale = 0.94 + 0.105 * tilt;
      const mesh = front ? face : back;
      for (const sign of [-1, 1]) {
        p.position.set(x, y + wave, z);
        p.rotation.set(0.131 * lean, 0.42 * angle, 0.125 * tilt + (sign < 0 ? Math.PI : 0));
        p.scale.set(scale, 1 + 0.05 * lean, scale);
        p.updateMatrix();
        mesh.setMatrixAt(mesh.count, p.matrix);
        color.setHex(sign > 0 ? 0xf6ffff : 0xccbcff).multiplyScalar(light * (0.8 + 0.2 * smooth(6, 16, d)));
        mesh.setColorAt(mesh.count++, color);
      }
    }
    for (const mesh of [face, back]) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
      mesh.boundingSphere = null;
    }
  }
  return draw;
}
