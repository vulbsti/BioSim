import * as T from "three";
import fold from "./bsepFold.json" with { type: "json" };
import { bilayer, traceProtein } from "./ferroportin";
import { spot, type Section } from "./cells";
import { diorama, v3, smooth, sin, type InteriorScene } from "./tissue";

// Coordinates in the shared frame are nanometres. The two measured shapes
// share 1,125 C-alpha positions. There is no observed exit trajectory here.
export function pumpAt(t: number, held = false) {
  const dock = smooth(0.025, 0.23, t),
    release = held ? 0 : smooth(0.343, 0.587, t);
  return {
    close: held ? 0 : smooth(0.295, 0.591, t),
    offset: v3(-4.53 * (1 - dock) + release * 5.18, 0.37 * sin(Math.PI * release), 0),
    dock,
    release,
  };
}

// The circular ribbon sections in the two reference poses can have opposite
// normals at a bend. Match the half-turn before blending corresponding rows.
function movingRibbon(run: (typeof fold.runs)[number], from: number, to: number, small: boolean) {
  const make = (trace: number[][]) =>
    traceProtein(
      [
        {
          trace: trace.slice(from, to + 1),
          helices: run.helices.map(([a, b]) => [a - from, b - from]),
        },
      ],
      small ? 1.73 : 1.21,
      small,
    );
  const shape = make(run.inward),
    other = make(run.collapsed);
  const columns = small ? 5 : 8;
  for (const attr of ["position", "normal"] as const) {
    const original = shape.getAttribute(attr),
      next = other.getAttribute(attr);
    const out = next.clone();
    const n = v3(),
      m = v3();
    for (let i = 0; i < next.count; i += columns + 1) {
      n.fromBufferAttribute(shape.getAttribute("normal"), i);
      m.fromBufferAttribute(other.getAttribute("normal"), i);
      if (n.dot(m) >= 0) continue;
      for (let j = 0; j <= columns; j++) {
        const k = i + ((j + Math.round(columns / 2)) % columns);
        out.setXYZ(i + j, next.getX(k), next.getY(k), next.getZ(k));
      }
    }
    if (original.count !== out.count) throw Error("Unpaired BSEP traces");
    shape.morphAttributes[attr] = [out];
  }
  other.dispose();
  return shape;
}

// At cell scale a ribbon can be less than a pixel wide. Give each
// backbone position a small shared hit area. The larger molecular view
// keeps exact triangle picking, including the moving cut plane.
function overviewPick(mesh: T.Mesh, run: (typeof fold.runs)[number], from: number, to: number) {
  const sphere = new T.Sphere(v3(), 0.52),
    inv = new T.Matrix4(),
    ray = new T.Ray();
  const point = v3(),
    end = v3();
  mesh.raycast = function (caster, hits) {
    ray.copy(caster.ray).applyMatrix4(inv.copy(mesh.matrixWorld).invert());
    const weight = mesh.morphTargetInfluences![0];
    let nearest = Infinity;
    for (let i = from; i <= to; i++) {
      sphere.center
        .fromArray(run.inward[i])
        .lerp(end.fromArray(run.collapsed[i]), weight)
        .multiplyScalar(0.01);
      if (!ray.intersectSphere(sphere, point)) continue;
      point.applyMatrix4(mesh.matrixWorld);
      const distance = point.distanceTo(caster.ray.origin);
      if (distance < nearest && distance >= caster.near && distance <= caster.far) nearest = distance;
    }
    if (nearest < Infinity)
      hits.push({ point: caster.ray.at(nearest, v3()), object: mesh, distance: nearest });
  };
}
export function bsepFold(d: Section, plane?: T.Plane) {
  const meshes: T.Mesh[] = [];
  const small = !plane;
  for (const run of fold.runs) {
    // Both nucleotide-binding regions face the cytoplasm on the left.
    const end = run.inward.length - 1;
    const split = Math.min(end, (run.start < 700 ? 398 : 1059) - run.start);
    for (const [from, to, stem] of [
      [0, split, 1],
      [split, end, 0],
    ]) {
      if (to <= from) continue;
      const front = run.start > 700;
      const mat = spot(stem ? (front ? 0x65dccc : 0x26a6b5) : front ? 0x8a93ff : 0x5488d7, 0.19);
      if (plane) mat.clippingPlanes = [plane];
      mat.side = T.DoubleSide;
      const mesh = d.add(
        small ? "pump" : stem ? "tunnel" : "lobes",
        new T.Mesh(movingRibbon(run, from, to, small), mat),
      );
      if (small) {
        mesh.scale.setScalar(0.042);
        mesh.position.set(-1.222, 0, 0.041);
        overviewPick(mesh, run, from, to);
      }
      meshes.push(mesh);
    }
  }
  return (close: number) => {
    for (const mesh of meshes) mesh.morphTargetInfluences![0] = close;
  };
}

// The ligand shapes and their connectivity come from the corresponding
// reference. Nitrogen, oxygen and phosphorus are tinted for contrast.
function molecule(d: Section, ref: typeof fold.salt, side: "salt" | "atp" | "adp") {
  const group = new T.Group();
  d.group.add(group);
  const salt = side === "salt",
    id = salt ? "salt" : "lobes";
  const color = salt ? 0xffae13 : side === "atp" ? 0xff788e : 0xdb71e7;
  const atoms = ref.xyz.map(([x, y, z]) => v3(x * 0.01, y * 0.01, z * 0.01));
  const atom = new T.SphereGeometry(1, 16, 12),
    stick = new T.CylinderGeometry(0.064, 0.064, 1, 9);
  const body = spot(color, salt ? 0.82 : 0.33),
    polar = spot(salt ? 0xffdb62 : 0xffc2bc, 0.42);
  const tail = spot(salt ? 0xfff4b0 : 0xff8c52, 0.6);
  for (let i = 0; i < atoms.length; i++) {
    const a = ref.elements[i];
    const mesh = d.add(id, new T.Mesh(atom, a === "C" ? body : a === "S" || a === "P" ? tail : polar), group);
    mesh.position.copy(atoms[i]);
    mesh.scale.setScalar(a === "S" || a === "P" ? 0.147 : salt ? 0.11 : 0.105);
  }
  for (const [a, b] of ref.bonds) {
    const link = d.add(id, new T.Mesh(stick, body), group);
    link.position.copy(atoms[a]).lerp(atoms[b], 0.5);
    link.scale.y = atoms[a].distanceTo(atoms[b]);
    link.quaternion.setFromUnitVectors(v3(0, 1, 0), atoms[b].clone().sub(atoms[a]).normalize());
  }
  return group;
}
export function bsepScene(): InteriorScene {
  const d = diorama();
  const plane = new T.Plane(v3(-0.183, 0, -1).normalize(), 0);
  const surface = new T.Plane(v3(0, 0, -1), 0);
  const lipids = bilayer(d, surface);
  for (const sheet of lipids) {
    sheet.rotation.z = -Math.PI * 0.5;
    // Recess the cut edges of the lipids behind the exposed helices.
    const m = sheet.material as T.MeshStandardMaterial;
    m.color.multiplyScalar(0.58);
    m.roughness = 0.495;
  }
  const setFold = bsepFold(d, plane);
  const salt = molecule(d, fold.salt, "salt"),
    atp = molecule(d, fold.atp, "atp"),
    adp = molecule(d, fold.adp, "adp");
  const glint = new T.PointLight(0xffbd37, 2.54, 2.37, 1.4);
  salt.add(glint);
  glint.position.set(-0.14, 0.21, 0.62);
  const flap = new T.PointLight(0x7bccff, 6.13, 6.25, 1.24);
  d.group.add(flap);
  flap.position.set(-4.5, 0, 1.216);
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const hits = ray.intersectObjects(d.group.children, true);
      return hits.find((hit) => {
        const o = hit.object as T.Mesh<T.BufferGeometry, T.Material>;
        return (
          o.visible &&
          o.name &&
          o.parent?.visible &&
          !o.material.clippingPlanes?.some((p) => p.distanceToPoint(hit.point) < 0)
        );
      })?.object.name;
    },
    update(_frame, _dt, _breath, target, cut, t = 0.246, _late, study) {
      const moment = pumpAt(t, study?.blocked);
      // An oblique section exposes the pocket while preserving the two
      // nucleotide-binding domains on the cell side.
      plane.constant = 4.4 - 4.31 * cut;
      surface.constant = 5.48 - 6.41 * cut;
      setFold(moment.close);
      salt.position.copy(moment.offset);
      salt.rotation.set(0, 0, 0.61 * (1 - moment.dock) + 0.52 * moment.release);
      // The nucleotide positions belong only to the second, trapped pose.
      // Avoid suggesting an ATP binding or dissociation trajectory.
      atp.visible = adp.visible = moment.close > 0.986;
      d.focus(target);
    },
  };
}
