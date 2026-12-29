import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { scatter, spot, type Section } from "./cells";
import { v3, pi, smooth, noise, sin, cos, tissue } from "./tissue";
import { point, endpoint, thickness, targetHeight } from "./sinusoidalWall";
import type { Frame } from "./model";
import type { LiverPass } from "./sinusoidCargo";
import { glucose as glucoseMolecule } from "./glucoseMolecule";
import prediction from "./glut2Surface.json" with { type: "json" };

const tip = endpoint();
export const carrierAt = tip.clone().add(v3(0, -0.31, 0));
const fluid = point(0, 0, thickness + 0.68);

// Only the first part follows the same illustrated approach as insulin.
// One amino acid ends in tissue fluid. Glucose reaches the section through
// the carrier. The ring lies in the cut plane so the path remains visible.
export function soluteAt(t: number, cargo: LiverPass, approach: (time: number) => T.Vector3) {
  const u = cargo.direction < 0 ? 1 - t : t;
  if (u < 0.61) return approach(u);
  if (cargo.kind === "amino") {
    const p = smooth(0.61, 0.97, u);
    return fluid
      .clone()
      .lerp(tip.clone().add(v3(0.73, 1.44, -0.18)), p)
      .add(v3(-0.91 * sin(pi * p), 0, -0.58 * sin(pi * p)));
  }
  if (u < 0.76) {
    const p = smooth(0.61, 0.76, u);
    return fluid
      .clone()
      .lerp(carrierAt.clone().add(v3(0, 1.52, 0.27)), p)
      .add(v3(-0.44 * sin(pi * p), 0, -0.27 * sin(pi * p)));
  }
  return carrierAt.clone().add(v3(0, 1.52 - 4.34 * smooth(0.76, 0.987, u), 0.27));
}

export function transporter() {
  const g = new T.BufferGeometry();
  const xyz: number[] = [],
    rgb: number[] = [];
  for (let k = 0; k < prediction.points.length; k += 4) {
    const a = prediction.points,
      shade = a[k + 3] / 100;
    xyz.push(0.0046 * a[k], 0.0046 * a[k + 1], 0.0046 * a[k + 2]);
    rgb.push(0.27 * shade, 0.83 * shade, shade);
  }
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  g.setIndex(prediction.tri);
  g.computeVertexNormals();
  return g;
}

// Low detail for the surrounding pool. Only the tracked glucose
// uses the complete set of non-hydrogen atoms in the close view.
function solute(amino: boolean) {
  const components: T.BufferGeometry[] = [];
  if (!amino) {
    const points = Array.from({ length: 6 }, (_, i) =>
      v3(0.84 * cos((i * pi) / 3), 0.84 * sin((i * pi) / 3), i % 2 ? 0.094 : -0.094),
    );
    for (const [i, p] of points.entries()) {
      const next = points[(i + 1) % points.length];
      components.push(new T.TubeGeometry(new T.LineCurve3(p, next), 1, 0.159, 10, false));
      components.push(new T.IcosahedronGeometry(i === 1 ? 0.289 : 0.206, 1).translate(p.x, p.y, p.z));
    }
    components.push(new T.CapsuleGeometry(0.125, 0.43, 4, 8).rotateZ(0.72).translate(-0.65, 1.01, -0.05));
  } else {
    for (const [x, y, z, r] of [
      [-0.52, 0.29, -0.13, 0.52],
      [0.15, 0.015, 0.02, 0.56],
      [0.56, -0.59, 0.21, 0.39],
      [0.91, 0.32, -0.17, 0.38],
      [-0.12, -0.44, -0.19, 0.27],
    ])
      components.push(new T.IcosahedronGeometry(r, 2).translate(x, y, z));
  }
  const geometries = components.map((g) => (g.index ? g.toNonIndexed() : g));
  const merged = mergeGeometries(geometries);
  for (const g of new Set([...geometries, ...components])) g.dispose();
  return merged;
}

// Section through the end of one projection. The faces extend along
// the sides of the cut so a molecule can be seen on either side of the
// membrane. The phospholipids and transporter are enlarged together.
function projection(s: Section, blade: T.Plane) {
  const stalk = tissue(0xad563e, "vessel", 0.54, 2, 0.081);
  stalk.clippingPlanes = [blade];
  const finger = s.add(
    "cell",
    new T.Mesh(new T.CylinderGeometry(1.72, 1.62, targetHeight, 48, 3, true), stalk),
  );
  finger.position.copy(carrierAt);
  finger.position.y -= targetHeight * 0.5 + 0.43;
  const cap = tissue(0xb46542, "vessel", 0.52, 1.7, 0.065);
  const field = s.add("cell", new T.Mesh(new T.PlaneGeometry(3.16, targetHeight), cap));
  field.position.copy(finger.position);
  field.position.z = -1.31;
  const lipids = tissue(0xffc076, "fluid", 0.39);
  lipids.clippingPlanes = [blade];
  const chains = tissue(0xef9757, "vessel", 0.52, 1.36, 0.05);
  chains.clippingPlanes = [blade];
  const heads = scatter(s, "cell", new T.IcosahedronGeometry(1, 1), lipids, 1600);
  const tails = scatter(s, "cell", new T.CylinderGeometry(0.51, 0.67, 1, 6), chains, 800);
  const n = v3(),
    up = v3(0, 1, 0),
    p = new T.Object3D();
  let j = 0;
  // Bend both leaflets down along the flanks of the microvillus.
  for (const side of [-1, 1]) {
    for (let a = 0; a <= 34; a++) {
      const arc = Math.min(1, a / 7) * pi * 0.5;
      const x = 1.052 + 0.72 * sin(arc);
      const y = carrierAt.y + 0.72 * (cos(arc) - 1) - Math.max(0, a - 7) * 0.175;
      for (let k = -8; k <= -1; k++) {
        const z = k * 0.179;
        n.set(side * sin(arc), cos(arc), 0);
        const X = side * x + 0.02 * noise(j + 19),
          Y = y + 0.026 * noise(14 * j);
        for (const d of [-0.296, 0.296]) heads.put(X + n.x * d, Y + n.y * d, z, 0.087, 0.09, 0.085);
        p.position.set(X, Y, z);
        p.quaternion.setFromUnitVectors(up, n);
        p.scale.set(0.107, 0.54, 0.107);
        p.updateMatrix();
        tails.mesh.setMatrixAt(j++, p.matrix);
      }
    }
  }
  heads.end();
  tails.mesh.count = j;
  const granules = scatter(s, "cell", new T.IcosahedronGeometry(1, 1), tissue(0xa54b32, "fluid", 0.45), 68);
  for (let i = 0; i < 55; i++) {
    const x = 2.9 * (noise(i * 13.1) - 0.5),
      y = carrierAt.y - 1.86 - 3.61 * noise(i * 3 + 0.4);
    const r = 0.039 + 0.084 * noise(74 * i);
    granules.put(x, y, -0.278, r, r * 0.92, r, 0.74 * i);
  }
  granules.end();
  return (on: boolean) => {
    finger.visible = heads.mesh.visible = tails.mesh.visible = on;
    field.visible = granules.mesh.visible = on && blade.constant < 1.65;
  };
}

// Treat a tap through the ring as a tap on the molecule. Report the
// real depth to the picker so nearer tissue can still intercept it.
function includeRingCenter(mesh: T.Mesh) {
  const center = new T.Sphere();
  const point = v3();
  const surface = mesh.raycast;
  mesh.raycast = function (ray, hits) {
    const before = hits.length;
    surface.call(this, ray, hits);
    if (before !== hits.length) return;
    center.center.setFromMatrixPosition(this.matrixWorld);
    center.radius = 0.44 * this.matrixWorld.getMaxScaleOnAxis();
    if (!ray.ray.intersectSphere(center, point)) return;
    const distance = ray.ray.origin.distanceTo(point);
    if (distance >= ray.near && distance <= ray.far)
      hits.push({ point: point.clone(), distance, object: this });
  };
}
export function liverZoom(pass: LiverPass, t: number) {
  // As the illustrated ring scales down to fit the carrier, bring
  // the camera closer. The cell, membrane and sugar stay together.
  if (!pass.direction || pass.kind !== "glucose") return 1;
  return 1 + 0.82 * smooth(0.55, 0.8, pass.direction < 0 ? 1 - t : t);
}
export function cargoScene(s: Section, blade: T.Plane) {
  const blue = new T.MeshStandardMaterial({
    color: 0xabeaff,
    roughness: 0.34,
    side: T.DoubleSide,
    vertexColors: true,
    clippingPlanes: [blade],
  });
  const carrier = s.add("carrier", new T.Mesh(transporter(), blue));
  carrier.position.copy(carrierAt);
  const shaft = projection(s, blade);
  const loads = [false, true].map((amino) => {
    const paint = spot(amino ? 0xff7253 : 0xffd545, 0.82);
    const g = solute(amino);
    paint.vertexColors = !amino;
    const hero = s.add("cargo", new T.Mesh(amino ? g : glucoseMolecule(), paint));
    if (!amino) includeRingCenter(hero);
    const dust = scatter(s, "pool", g, spot(amino ? 0xf68666 : 0xf5ac27, 0.45), 60);
    return { hero, dust, paint };
  });
  return (f: Frame, t: number, pass?: LiverPass, where?: T.Vector3) => {
    const glucose = pass?.kind === "glucose";
    carrier.visible = glucose;
    shaft(glucose);
    for (const [i, { hero, dust, paint }] of loads.entries()) {
      const visible = !!pass && +(pass.kind === "amino") === i;
      hero.visible = visible && !!pass?.direction;
      dust.mesh.visible = visible;
      if (!visible || !where || !pass) continue;
      const u = pass.direction < 0 ? 1 - t : t;
      const inPlane = i ? 0 : smooth(0.58, 0.775, u);
      hero.position.copy(where);
      hero.scale.setScalar(0.58 - 0.31 * inPlane);
      hero.rotation.set(0.39 * cos(u * 8) * (1 - inPlane), 0.57 * sin(u * 15) * (1 - inPlane), u * 12);
      paint.color.setHex(i ? 0xff714a : pass.direction < 0 ? 0x684b9b : 0xffffff);
      paint.emissive.setHex(i ? 0xff8765 : pass.direction < 0 ? 0x9566ff : 0xffaf19);
      paint.emissiveIntensity = i || pass.direction < 0 ? 0.82 : 0.28;
      const amount = i ? f.proteinHepatic : f.liverTracer;
      const n = Math.min(60, Math.round(42 * Math.sqrt(amount / (i ? 68 : 87))));
      for (let j = 0; j < n; j++) {
        const a = 0.29 + noise(21 * j + 44) * 2.57;
        const x = 88 * (((noise(12 * j + 47) + t * 0.55) % 1) - 0.5);
        const pos = point(x, a, -1.5 - 2.6 * noise(j * 37 + 0.5));
        const k = (0.29 + 0.14 * noise(j * 51 + 4)) * smooth(43, 37, Math.abs(x));
        dust.put(pos.x, pos.y, pos.z, k, k, k, 3 * t + j, j * 7 + t, 2 * j + 5 * t);
      }
      dust.end();
    }
  };
}
