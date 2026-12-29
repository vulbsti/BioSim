import * as T from "three";
import { carrierTrace } from "./cotransport";
import { traceProtein } from "./ferroportin";
import { strut, sphereAt, combined } from "./starch";
import { scatter, spot, type Section } from "./cells";
import { diorama, v3, sin, cos, noise, smooth, type InteriorScene } from "./tissue";
import shapes from "./principal.json" with { type: "json" };

const apical = -5.8,
  basal = 8.2;
export { basal as pumpOriginX };
const nano = (p: number[]) => v3().fromArray(p).multiplyScalar(0.01);
const site = (p: number[]) => nano(p).add(v3(basal, 0, 0));
const sodium = shapes.sodium.map(site),
  potassium = shapes.potassium.map(site);
const purple = 0xbf79fc,
  gold = 0xffb338;

// Selected ions pass through a very thin slice of a principal cell.
// The cytosol between the two membrane patches is greatly compressed.
const entering = sodium.map(
  (held, i) =>
    new T.CatmullRomCurve3([
      v3(-14 + 1.6 * i, -3.93 - i * 0.16, 0.32 + i * 0.45),
      v3(apical - 4, -2.4, 0.32),
      v3(apical - 2, -0.031, 0.12),
      v3(apical + 0.5, -0.1, 0.22),
      v3(-2.72, 0.02, 0.46),
      v3(0.34, -1.72 + i * 0.53, 1.14),
      v3(3.7, -1.23 + i * 0.54, 1.3),
      v3(5.61, -0.71, 0.76),
      held,
    ]),
);
const leaving = sodium.map(
  (held, i) =>
    new T.CatmullRomCurve3([
      held,
      v3(9.98, -0.16, 0.22),
      v3(11.32, 0.31 + i * 0.58, 0.58),
      v3(14 + 0.43 * i, 2.63 - i * 1.71, 0.6 + 0.4 * i),
    ]),
);
const taking = potassium.map(
  (held, i) =>
    new T.CatmullRomCurve3([
      v3(14.16 + i, -4.11 + i * 1.69, 0.31),
      v3(11.8, -1.55, 0.48),
      v3(10, -0.22, 0.37),
      held,
    ]),
);
const returnToCell = potassium.map(
  (held, i) =>
    new T.CatmullRomCurve3([
      held,
      v3(5.8, -0.71, 0.51),
      v3(3.94, -1.48, 0.92),
      v3(1.16 - i * 1.91, -2.32 + i * 1.43, 1.2),
    ]),
);
export function pumpAt(t: number, without = false) {
  const clock = without ? Math.min(t, 0.382) : t;
  const bind = without ? 0 : smooth(0.304, 0.405, t),
    power = smooth(0.442, 0.53, clock);
  const exit = smooth(0.828, 0.973, clock);
  const e2 = power - smooth(0.772, 0.9, clock);
  const discard = smooth(0.446, 0.559, clock);
  const reset = smooth(0.75, 0.82, clock);
  const na = entering.map((p, i) => {
    const arrive = smooth(i * 0.063, 0.263 + i * 0.059, t);
    const spill = smooth(0.486 + i * 0.012, 0.644 + i * 0.015, clock);
    return spill ? leaving[i].getPoint(spill) : p.getPoint(arrive);
  });
  const k = taking.map((p, i) => {
    const caught = smooth(0.592 + 0.062 * i, 0.716 + 0.054 * i, clock);
    return exit ? returnToCell[i].getPoint(exit) : p.getPoint(caught);
  });
  return { na, k, bind, discard, reset, e2, unbound: 1 - bind + smooth(0.888, 0.993, clock) };
}

// This thin wash marks cytosol in the cutaway. Its edges taper off
// where the slice ends, rather than implying two more cell membranes.
function cytosol(scene: Section) {
  const ink = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec2 vUv;
    void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `varying vec2 vUv;
    void main(){
     vec2 q=2.*vUv-1.;
     float rim=1.-smoothstep(.66,1.,abs(q.y));
     float film=.44+.24*cos(5.*q.x-3.*q.y);
     vec3 c=mix(vec3(.025,.114,.143),vec3(.142,.35,.28),film);
     gl_FragColor=vec4(c,rim*.6);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,
  });
  const m = scene.add("", new T.Mesh(new T.PlaneGeometry(basal - apical - 2.42, 16), ink));
  m.position.set((basal + apical) / 2, 0, -1.95);
  m.raycast = () => {};
  m.renderOrder = -1;
  const macromolecules = scatter(
    scene,
    "",
    new T.IcosahedronGeometry(1, 1),
    new T.MeshStandardMaterial({
      color: 0x609d93,
      transparent: true,
      opacity: 0.34,
      roughness: 0.44,
      depthWrite: false,
    }),
    620,
  );
  macromolecules.mesh.raycast = () => {};
  for (let i = 0; i < 135; i++) {
    const x = -3.37 + 9.31 * noise(i + 153),
      y = -6.93 + 13.92 * noise(i),
      z = -4.54 - 1.78 * noise(i + 177);
    const w = 0.035 + 0.105 * noise(i + 228);
    for (let k = 0; k < 4; k++) {
      const n = k + 179 * i;
      macromolecules.put(x + 2 * w * noise(n + 103), y + 1.8 * w * sin(n), z + w * cos(n), w, w * 0.87, w);
    }
  }
  macromolecules.end();
}
function doubleLayer(scene: Section, plane: T.Plane, x0: number) {
  const surf = spot(x0 < 0 ? 0xd78674 : 0xcd766d, 0.076),
    inner = spot(0x9c5252, 0.085);
  surf.clippingPlanes = inner.clippingPlanes = [plane];
  const heads = scatter(scene, "membrane", new T.IcosahedronGeometry(1, 1), surf, 1900);
  const tails = scatter(scene, "membrane", new T.CylinderGeometry(1, 0.65, 1, 6), inner, 3800);
  for (const side of [-1, 1])
    for (let i = -15; i <= 15; i++)
      for (let j = -13; j <= 12; j++) {
        const n = i * 81 + j * 39 + side;
        const y = i * 0.51 + 0.08 * noise(n) + side * 0.027;
        const z = 0.5 * j + 0.14 * (i % 2) + 0.094 * noise(n + 23);
        if (x0 < 0 ? y * y + z * z < 6.8 : (y - 1) ** 2 + (z + 0.39) ** 2 < 12.4) continue;
        const r = 0.202 + 0.058 * noise(n - 35);
        const x =
          x0 +
          side * (1.81 + 0.041 * cos(n)) +
          0.25 * sin(0.68 * y + 0.15 * x0) +
          0.16 * cos(0.9 * z) +
          0.087 * sin(0.54 * y + 0.65 * z);
        heads.put(x, y, z, r * 1.06, r, r);
        for (const d of [-1, 1])
          tails.put(
            x - side * 0.944,
            y + d * 0.107,
            z,
            0.088,
            1.56,
            0.098,
            1.57 + d * 0.111,
            0.072 * sin(n),
            0.089 * cos(n),
          );
      }
  heads.end();
  tails.end();
}
function nucleotide(scene: Section) {
  const [pa, pb, pg] = shapes.phosphate.map(site),
    o = pa.clone();
  const [s1, s2, n1, n2, n3, n4] = shapes.binding.map(site);
  const sticks = [
    [pa, pb],
    [pa, s1],
    [s1, s2],
    [s2, n1],
    [n1, n2],
    [n2, n3],
    [n3, n4],
    [n4, n1],
  ];
  const stem = combined([
    ...sticks.map(([a, b]) => strut(a, b, 0.073)),
    ...[s1, s2, n1, n2, n3, n4].map((p) => sphereAt(p, 0.125)),
  ]);
  const base = scene.add("atp", new T.Mesh(stem, spot(0xd8ff97, 0.29)));
  const spheres = [pa, pb, pg].map((p) =>
    scene.add("atp", new T.Mesh(sphereAt(p, 0.162), spot(0x9bfc75, 0.5))),
  );
  const link = scene.add("atp", new T.Mesh(strut(pb, pg, 0.067), spot(0xf6fba0, 0.41)));
  for (const obj of [...spheres, link, base]) {
    obj.geometry.translate(-o.x, -o.y, -o.z);
    obj.scale.setScalar(1.68);
  }
  return ({ bind, discard, reset }: ReturnType<typeof pumpAt>) => {
    const dock = o
      .clone()
      .add(v3(0, 0.1, 0.81))
      .addScaledVector(v3(-3.1, -3.84, 1.07), 1 - bind);
    for (const m of [base, spheres[0], spheres[1]])
      m.position.copy(dock).addScaledVector(v3(-2.61, -4.41, 1.2), discard);
    link.position.copy(dock);
    link.visible = discard < 0.095;
    spheres[2].position.copy(dock).addScaledVector(v3(-2.6, -2.21, 1.3), reset);
  };
}
function ion(scene: Section, name: string, color: number, r: number) {
  const body = scene.add(name, new T.Mesh(new T.SphereGeometry(1, 26, 18), spot(color, 0.43)));
  const paint = spot(0xfffeed, 0.51);
  const plus = scene.add(
    name,
    new T.Mesh(combined([new T.BoxGeometry(0.95, 0.19, 0.09), new T.BoxGeometry(0.19, 0.95, 0.09)]), paint),
  );
  return (p: T.Vector3, scale: number) => {
    body.scale.setScalar(r * scale);
    body.position.copy(p);
    plus.scale.copy(body.scale);
    plus.position.copy(p);
    plus.position.z += 0.97 * body.scale.z;
  };
}
export function principalScene(): InteriorScene {
  const s = diorama(),
    plane = new T.Plane(v3(0, 0, -1), 0.11);
  cytosol(s);
  doubleLayer(s, plane, apical);
  doubleLayer(s, plane, basal);
  function ribbon(id: string, g: T.BufferGeometry, color: number, x: number) {
    const paint = spot(color, 0.079);
    paint.side = T.DoubleSide;
    paint.clippingPlanes = [plane];
    const m = s.add(id, new T.Mesh(g, paint));
    m.position.x = x;
    return m;
  }
  const ghost = new T.Plane(v3(0, 0, 1), -0.11);
  shapes.channel.forEach((c, i) => {
    const m = ribbon("channel", traceProtein(c, 1.48), [0x3cb3b4, 0x247ba5, 0x70cfa9][i], apical);
    const paint = m.material.clone();
    paint.clippingPlanes = [ghost];
    paint.transparent = true;
    paint.opacity = 0.185;
    paint.depthWrite = false;
    const outer = s.add("channel", new T.Mesh(m.geometry, paint));
    outer.position.copy(m.position);
    outer.raycast = () => {};
  });
  const pump = ["A", "B", "C"].map((c, i) =>
    ribbon(
      "pump",
      carrierTrace(shapes.pump.filter((p) => p.chain === c)),
      [0x4481bd, 0x39ada9, 0x922f6c][i],
      basal,
    ),
  );
  const na = sodium.map(() => ion(s, "sodium", gold, 0.47));
  const k = potassium.map(() => ion(s, "potassium", purple, 0.554));
  const atp = nucleotide(s);
  return {
    group: s.group,
    dispose: s.dispose,
    pick(ray) {
      const hits = ray
        .intersectObjects(s.group.children, true)
        .filter(
          (h) =>
            h.object instanceof T.Mesh &&
            h.object.visible &&
            !h.object.material.clippingPlanes?.some((p: T.Plane) => p.distanceToPoint(h.point) < 0),
        );
      return hits[0]?.object.name;
    },
    update(_f, _dt, _breath, target, opening, t = 0.306, _late, study) {
      const q = pumpAt(t, !!study?.blocked);
      s.focus(target);
      plane.constant = 5.1 - 5.06 * opening;
      ghost.constant = -plane.constant;
      for (const m of pump) {
        m.morphTargetInfluences![0] = q.unbound;
        m.morphTargetInfluences![1] = q.e2;
      }
      q.na.forEach((p, i) => na[i](p, 0.54 + 0.46 * smooth(0.6, 2.7, Math.abs(p.x - basal))));
      q.k.forEach((p, i) => k[i](p, 0.34 + 0.66 * smooth(0.46, 2.62, Math.abs(p.x - basal))));
      atp(q);
    },
  };
}
