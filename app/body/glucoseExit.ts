import * as T from "three";
import { brushMembrane } from "./cotransport";
import { transporter } from "./hepaticCrossing";
import { includeRingCenter } from "./plasmaSolute";
import { glucose } from "./glucoseMolecule";
import { diorama, v3, smooth, noise, sin, cos, type InteriorScene } from "./tissue";

// Cell above the membrane. Reverse the same illustrative turnover when
// the tissue fluid is the richer side. This is a local comparison and
// deliberately does not supply a new flux to the organ model.
export function glucoseExitAt(t: number, inward = false) {
  const u = inward ? 1 - t : t;
  const fill = smooth(0.024, 0.335, u),
    leave = smooth(0.662, 0.973, u);
  const top = 1 - smooth(0.338, 0.464, u);
  const lower = smooth(0.536, 0.662, u);
  const y = 5.03 * (1 - fill) - 5.14 * leave;
  const at = v3(
    -1.51 * (1 - fill) + 1.84 * leave + 0.35 * sin((3 * y) / 4),
    y,
    0.03 + 0.94 * (1 - fill + leave),
  );
  return { at, top, lower, u, scale: 0.61 + 0.41 * (1 - fill + leave) };
}

// Use the predicted envelope for the two outward surfaces. Fold the
// hidden side of each half back towards the central pocket. The shape
// of that interface and its opening are illustrative. Move vertices on
// the pickable surfaces so the same passage is clear when orbiting.
function protein(side: number) {
  const g = transporter().rotateX(Math.PI).scale(2.33, 2.18, 2.33);
  const p = g.getAttribute("position");
  const rgb = g.getAttribute("color");
  const rest = Float32Array.from(p.array);
  const pose = new Float32Array(rest.length);
  for (let i = 0; i < p.count; i++) {
    const x = side * rest[3 * i],
      y = rest[3 * i + 1],
      z = rest[3 * i + 2];
    const seam = 1 - smooth(-1.96, 1.88, x);
    const hollow = 1 - smooth(0.33, 1.79, Math.hypot(y, z));
    const blue = (0.56 + 0.44 * smooth(-2.1, 0.3, z)) * (0.68 + 0.32 * noise(i * 79));
    rgb.setXYZ(i, (0.036 + 0.043 * seam) * blue, (0.44 + 0.17 * seam) * blue, blue);
    pose[3 * i] =
      Math.max(-0.13, x * 0.5 + Math.sqrt(0.22 + x * x * 0.25) - 0.13) +
      seam * (0.93 * hollow + 0.081 * sin(y * 4.2 + z * 3 + side) - 0.06);
    pose[3 * i + 1] = y * (1 - 0.1 * seam);
    pose[3 * i + 2] = z * (1 - 0.19 * seam);
  }
  function shape(top: number, lower: number) {
    for (let i = 0; i < p.count; i++) {
      const x = pose[3 * i],
        y = pose[3 * i + 1],
        z = pose[3 * i + 2];
      const gate = y >= 0 ? top : lower;
      const opening = gate * smooth(0.12, 1.51, Math.abs(y));
      const near = 1 - smooth(0.14, 2.72, x);
      p.setXYZ(
        i,
        side * (x + (0.846 + 0.077 * Math.abs(y)) * opening * (0.28 + 0.72 * near)),
        y - 0.078 * y * near * gate,
        z,
      );
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
    g.boundingSphere = null;
  }
  return { g, shape };
}

export function glucoseExit(): InteriorScene {
  const s = diorama(0.18);
  const plane = new T.Plane(v3(0, 0, -1), 0.14);
  const section = new T.Plane(v3(0, 0, -1), 0.4);
  brushMembrane(s, section, 0, 7.88);
  // Dozens of translucent tails along one ray can obscure a held
  // molecule. Fade the layers together when the membrane recedes.
  const lipids = s.group.children.filter((m): m is T.InstancedMesh => m instanceof T.InstancedMesh);
  const lobes = [protein(-1), protein(1)];
  const paint = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    clippingPlanes: [plane],
    roughness: 0.54,
    emissive: 0x174169,
    emissiveIntensity: 0.27,
  });
  for (const lobe of lobes) s.add("carrier", new T.Mesh(lobe.g, paint));
  const gold = new T.MeshStandardMaterial({
    vertexColors: true,
    emissive: 0xff9f1c,
    emissiveIntensity: 0.31,
    roughness: 0.34,
  });
  const one = glucose();
  const ring = s.add("sugar", new T.Mesh(one, gold));
  includeRingCenter(ring);
  const keep = new Set<T.Material>([gold]);
  // The same pool positions drift on both sides, reflecting a
  // concentration difference only. Rear molecules never cross the
  // section or disappear when the trajectory is rewound.
  const clouds = ([1, -1] as const).map((side) => {
    const dim = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.5,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    });
    const keys = side > 0 ? "cell" : "fluid";
    return Array.from({ length: 16 }, () => {
      const other = s.add(keys, new T.Mesh(one, dim));
      includeRingCenter(other);
      return other;
    });
  });
  return {
    group: s.group,
    dispose: s.dispose,
    pick(ray) {
      return s.hits(ray).find((hit) => {
        const m = (hit.object as T.Mesh).material as T.Material;
        return !m.clippingPlanes?.some((p) => p.distanceToPoint(hit.point) < 0);
      })?.object.name;
    },
    update(_frame, _dt, _breath, target, opening, t = 0.16, _delay, d) {
      const inward = d?.richerSide === "fluid",
        q = glucoseExitAt(t, inward);
      const cut = 1 - opening;
      plane.constant = 0.09 + 3.02 * cut;
      section.constant = 0.37 + 3.37 * cut;
      for (const lobe of lobes) lobe.shape(q.top, q.lower);
      ring.position.copy(q.at);
      ring.rotation.set(0.27 * sin(8 * q.u), 0.11 + 0.31 * cos(9 * q.u), 2.7 * q.u - 0.74);
      ring.scale.setScalar(q.scale);
      for (const [i, pool] of clouds.entries()) {
        const side = i === 0 ? 1 : -1;
        const more = side < 0 === inward;
        for (let j = 0; j < pool.length; j++) {
          const other = pool[j],
            k = 419 * j + 1329 * i;
          other.visible = more || j < 4;
          if (!other.visible) continue;
          const a = noise(k + 82) * 6.28 + t * 2;
          // Keep both sides visible even on portrait displays. Leave
          // a lane for the large sugar approaching the open pocket.
          const column = Math.floor(j / 2) % 4;
          const x = (j % 2 ? 1 : -1) * (3.02 + 1.72 * column + 0.71 * noise(k + 9.3));
          const y = 3.0 + (j < 8 !== (j % 2 === 0) ? 1.71 : 0) + 1.19 * noise(k + 81);
          other.position.set(
            x + 0.24 * cos(a) + 0.27 * sin(a * 1.63),
            side * (y + 0.32 * sin(a)),
            -1.92 - 2.9 * noise(k + 23) + 0.27 * cos(a),
          );
          other.rotation.set(0.59 * cos(a), 0.56 * sin(a), a * 0.82);
          other.scale.setScalar(0.55 + 0.15 * noise(k + 92));
        }
      }
      s.focus(target, target === "carrier" ? keep : undefined);
      if (target && target !== "membrane")
        for (const layer of lipids) (layer.material as T.Material).opacity = 0.028;
    },
  };
}
