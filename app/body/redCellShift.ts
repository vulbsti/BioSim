import * as T from "three";
import fold from "./carbonFold.json" with { type: "json" };
import { bilayer, traceProtein } from "./ferroportin";
import { movingRibbon } from "./ribbonMotion";
import { globinGeometry, proteinSurface } from "./globinSurface";
import { assembly } from "./hemoglobin";
import { spot, type Section } from "./cells";
import { diorama, smooth, v3, sin, cos, pi, type InteriorScene } from "./tissue";

// Molecules share a nanometre scale. The cut passes just behind the
// binding regions. Enlarged atoms remain whole for a readable trace.
function nm([x, y, z]: number[]) {
  return v3(0.01 * x, 0.01 * y, 0.01 * z);
}
const centre = v3(0.74, 1.63, 0),
  enzyme = v3(-4.21, -3.45, 0);
const active = nm(fold.enzyme.carbon).add(enzyme);
const site = nm(fold.exchange[1].site).add(centre);

// The interior path is an illustration, anchored by the two measured
// carbon positions. No chemical rates are inferred from these structures.
export function shiftPose(time: number, lung = false) {
  const t = lung ? 1 - time : time;
  const entry = smooth(0.01, 0.15, t),
    meet = smooth(0.15, 0.24, t),
    form = smooth(0.255, 0.371, t);
  const leave = smooth(0.39, 0.552, t),
    flip = smooth(0.552, 0.661, t),
    outside = smooth(0.661, 0.756, t);
  const pick = smooth(0.76, 0.826, t),
    reset = smooth(0.826, 0.902, t),
    drop = smooth(0.902, 0.992, t);
  const carbon = v3(-6.66 + 0.21 * sin(2 * pi * entry), 6.31 - 8.86 * entry, 0.7);
  carbon.lerp(active, meet).lerp(site, leave);
  carbon.y -= 2.87 * sin(pi * leave);
  carbon.z += 1.22 * sin(pi * leave);
  carbon.y -= 0.83 * leave * (1 - flip);
  carbon.lerp(v3(1.94, 6.22, 0.92), outside);
  const chloride = v3(5.52, 5.95, 1.32).lerp(site, pick);
  chloride.y -= 0.83 * reset;
  chloride.lerp(v3(1.34, -2.96, 1.52), drop);
  // Show the net water balance, not individual catalytic intermediates.
  const water = v3(-2.13, -5.63, 1.82).lerp(active.clone().add(v3(0.78, -0.38, 0.1)), smooth(0.06, 0.255, t));
  const bind = smooth(0.335, 0.555, t);
  const proton = water
    .clone()
    .add(v3(0.29, -0.06, 0))
    .lerp(v3(3.92, -4.75, 1.28), bind);
  proton.y -= 1.79 * sin(pi * bind);
  proton.z += 1.06 * sin(pi * bind);
  return { carbon, water, chloride, proton, form, open: flip - reset, t };
}

// A soft wash of light behind the section separates plasma from the
// hemoglobin-rich interior without adding a second set of pickable objects.
function fluid(d: Section) {
  const g = new T.PlaneGeometry(40, 30, 100, 80);
  const pos = g.getAttribute("position");
  const c = new T.BufferAttribute(new Float32Array(4 * pos.count), 4);
  const plasma = new T.Color(0x286378),
    inside = new T.Color(0x792937);
  const hue = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i);
    const rim = y - 0.35 * sin(0.47 * x) - 1.53;
    const light =
      0.76 +
      0.14 * sin(x * 1.54 - y * 0.27) +
      0.11 * cos(y * 1.31 + x * 0.21) +
      0.055 * cos(3 * x - y) +
      0.08 * cos(3.2 * y + x * 1.45);
    const falloff = (1 - smooth(9, 19, Math.abs(x))) * (1 - smooth(6, 14, Math.abs(y)));
    hue
      .copy(inside)
      .lerp(plasma, smooth(-0.72, 0.72, rim))
      .multiplyScalar(light);
    c.setXYZW(i, hue.r, hue.g, hue.b, falloff * 0.7);
  }
  g.setAttribute("color", c);
  const mesh = d.add(
    "",
    new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })),
  );
  mesh.position.z = -6.6;
  mesh.renderOrder = -3;
}

function proteins(d: Section, plane: T.Plane) {
  const shells: T.Mesh[] = [];
  // Open a small tapered window onto the zinc. Keep the enzyme's
  // surrounding lobes for orientation at maximum depth.
  const window = [plane];
  for (let i = 0; i < 6; i++) {
    const axis = v3(1.84 * cos((i * pi) / 3), 1.84 * sin((i * pi) / 3), -1).normalize();
    window.push(new T.Plane(axis, 0));
  }
  const sheets = bilayer(d, plane, { radiusX: 5.59, radiusZ: 3.03, x: centre.x, columns: 29 });
  for (const mesh of sheets) mesh.position.y = centre.y;
  for (const [index, half] of fold.exchange.entries()) {
    // Two human dimer references. Only the nearer subunit carries
    // the visible tracer. Keep the partner as context for its motion.
    for (const run of half.runs) {
      const material = spot(index ? 0x9e94fd : 0x55659f, 0.14);
      material.clippingPlanes = [plane];
      material.side = T.DoubleSide;
      const shape = movingRibbon({ ...run, collapsed: run.outward }, 0, run.inward.length - 1, false);
      const mesh = d.add("exchanger", new T.Mesh(shape, material));
      mesh.position.copy(centre);
      shells.push(mesh);
    }
  }
  const catalyst = spot(0x46d3c6, 0.14);
  catalyst.side = T.DoubleSide;
  catalyst.clippingPlanes = window;
  catalyst.clipIntersection = true;
  const ca = d.add("enzyme", new T.Mesh(traceProtein(fold.enzyme.runs, 1.38), catalyst));
  ca.position.copy(enzyme);
  const skin = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.38,
    clippingPlanes: window,
    clipIntersection: true,
    side: T.DoubleSide,
  });
  const foldSkin = d.add("enzyme", new T.Mesh(proteinSurface(fold.enzyme.surface, 0x37c7b4), skin));
  foldSkin.scale.setScalar(0.1);
  foldSkin.position.copy(enzyme);
  const metal = d.add("enzyme", new T.Mesh(new T.SphereGeometry(0.218, 28, 18), spot(0xbce7ff, 0.4)));
  metal.position.copy(enzyme).add(nm(fold.enzyme.zinc));
  const cover = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.44 });
  for (const [i, chain] of assembly().entries()) {
    const protein = d.add("buffer", new T.Mesh(globinGeometry(i, chain.center), cover));
    protein.scale.setScalar(0.1);
    protein.position.set(4.75, -4.31, -1.65);
    protein.rotation.set(-0.34, 0.56, 0.1);
  }
  return (amount: number) => {
    const apex = enzyme.clone();
    apex.z = plane.constant - 1.24;
    for (const face of window.slice(1)) face.constant = -face.normal.dot(apex);
    for (const m of shells) m.morphTargetInfluences![0] = amount;
  };
}

export function shiftScene(): InteriorScene {
  const d = diorama();
  fluid(d);
  const plane = new T.Plane(v3(0, 0, -1), 0);
  const pose = proteins(d, plane);
  const sphere = new T.SphereGeometry(1, 24, 16);
  const atom = (tag: string, color: number, r: number, root = d.group) => {
    const mesh = d.add(tag, new T.Mesh(sphere, spot(color, 0.69)), root);
    mesh.scale.setScalar(r);
    return mesh;
  };
  const follow = v3(0, 0, 0);
  const core = new T.Group();
  d.group.add(core);
  const amber = atom("carbon", 0xff9c14, 0.309, core);
  const ends = [atom("carbon", 0xffea91, 0.222, core), atom("carbon", 0xffea91, 0.222, core)];
  const oxygen = atom("carbon", 0xffea91, 0.222);
  const hydrogen = atom("carbon", 0xfffdee, 0.134);
  const proton = atom("buffer", 0xff5697, 0.171);
  const chloride = atom("chloride", 0x81ef60, 0.34);
  const agents = [amber, ...ends, oxygen, hydrogen].map((m) => m.material);
  const chemistry = new Set([...agents, proton.material]);
  const exchange = new Set([...agents, chloride.material]);
  return {
    ...d,
    follow,
    pick(ray) {
      const hits = ray.intersectObjects(d.group.children, true);
      return hits.find((hit) => {
        const mesh = hit.object as T.Mesh<T.BufferGeometry, T.Material>;
        if (!mesh.visible || !mesh.name) return false;
        const { clippingPlanes, clipIntersection } = mesh.material;
        if (!clippingPlanes) return true;
        const retained = (p: T.Plane) => p.distanceToPoint(hit.point) >= 0;
        return clipIntersection ? clippingPlanes.some(retained) : clippingPlanes.every(retained);
      })?.object.name;
    },
    update(_f, _dt, _breath, target, cut, time = 0, _late, study) {
      const {
        carbon,
        water,
        form,
        t,
        open,
        proton: buffer,
        chloride: green,
      } = shiftPose(time, study?.gasToAir);
      plane.constant = 5.48 - 5.24 * cut;
      pose(open);
      // The carbon pauses in plasma while the other ion approaches.
      // Shift the eye between them during the exchange of carriers.
      follow.copy(carbon).lerp(green, smooth(0.717, 0.804, t));
      core.position.copy(carbon);
      core.rotation.set(0.25 * sin(9 * t), 0.33 * cos(12 * t), 0.38 + 2.38 * sin(7.1 * t));
      const a = (form * pi) / 6;
      for (let j = 0; j < 2; j++) ends[j].position.set((j === 0 ? -1 : 1) * 0.49 * cos(a), 0.49 * sin(a), 0);
      const move = (x: number, y: number) => v3(x, y, 0).applyQuaternion(core.quaternion).add(carbon);
      oxygen.position.copy(water).lerp(move(0, -0.49), form);
      hydrogen.position
        .copy(water)
        .add(v3(-0.12, -0.29, 0))
        .lerp(move(0.22, -0.72), form);
      proton.position.copy(buffer);
      chloride.position.copy(green);
      d.focus(
        target,
        target === "enzyme" || target === "buffer"
          ? chemistry
          : target === "exchanger" || target === "lipids"
            ? exchange
            : undefined,
      );
    },
  };
}
