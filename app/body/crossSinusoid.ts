import * as T from "three";
import { pi, noise, sin, cos, smooth, v3, diorama, tissue, type InteriorScene } from "./tissue";
import { scatter, spot, disc, type Section } from "./cells";
import { cargoScene, soluteAt } from "./hepaticCrossing";
import { protein, receptorChains, attachedInsulin } from "./muscleProteins";
import { point, axis, thickness, endpoint, sinusoidWall } from "./sinusoidalWall";

// One illustrated crossing, ending on insulin chain D of 6PXV. Use the
// same local frame for the ligand and receptor at contact.
const magnification = 0.21;
const origin = endpoint().add(v3(0, -0.08, 0));
const tracer = () => protein("D", true);
function midpoint() {
  const g = protein("D");
  g.computeBoundingBox();
  const o = g.boundingBox!.getCenter(v3());
  g.dispose();
  return o;
}
const site = midpoint();
const destination = site.clone().multiplyScalar(magnification).add(origin);
export function passageAt(t: number) {
  if (t < 0.365) {
    const u = 1 - smooth(0, 0.365, t);
    return point(
      -16 * u + 1.3 * u * sin(t * 44),
      0.147 * u * sin(t * 33),
      -0.8 - 4.1 * u + 0.35 * u * sin(t * 53),
    );
  }
  if (t < 0.61) {
    const d = -0.8 + (thickness + 1.48) * ((t - 0.365) / 0.245);
    return point(0, 0, d);
  }
  const q = smooth(0.61, 0.964, t);
  return point(0, 0, thickness + 0.68)
    .lerp(destination, q)
    .add(v3(0.44 * sin(pi * q), 0, -0.65 * sin(pi * q)));
}
function corpuscles(s: Section) {
  const pigment = tissue(0xaa0717, "vessel", 0.28, 2.3, 0.075);
  const cells = scatter(s, "red", disc(52), pigment, 10);
  return (t: number) => {
    for (let i = 0; i < 6; i++) {
      const x = (((i + t) % 6) - 3) * 16.2;
      const q = smooth(46, 35, Math.abs(x));
      if (!q) continue;
      const r = (7.28 + 0.28 * sin(i * 19)) * q;
      cells.put(
        x,
        axis(x) + 1.86 * sin(0.17 * x),
        -2 + 2 * sin(i * 2),
        r,
        r * 0.87,
        r,
        -0.42 + 0.69 * sin(0.093 * x + 1.3 * i),
        1.13 + 0.81 * cos(0.16 * x + i),
        0.62 * sin(x * 0.13),
      );
    }
    cells.end();
  };
}
function neighbours(s: Section, g: T.BufferGeometry) {
  const paint = spot(0x3ac7a6, 0.31);
  paint.side = T.DoubleSide;
  const signals = scatter(s, "pool", g, paint, 38);
  const tmp = v3();
  g.translate(-site.x, -site.y, -site.z);
  return (t: number, ratio: number) => {
    const n = Math.min(38, Math.round(4 + 3.6 * ratio));
    for (let i = 1; i <= n; i++) {
      const x = 88 * (((noise(12 * i) + t * 0.36) % 1) - 0.5);
      const a = pi * (0.02 + 0.94 * noise(i * 33)) + 0.055 * sin(12 * t + i);
      const q = 0.42 * smooth(43, 38, Math.abs(x));
      tmp.copy(point(x, a, -1.7 - 2.6 * noise(i * 6) + 0.52 * sin(0.2 * x + i)));
      signals.put(tmp.x, tmp.y, tmp.z, q, q, q, 3 * t + i, i * 7 + t, 2 * i + 5 * t);
    }
    signals.end();
  };
}
export function sinusoidScene(): InteriorScene {
  const s = diorama();
  const { blade, open, finger } = sinusoidWall(s);
  const cells = corpuscles(s);
  const blood = neighbours(s, tracer());
  const insulinPool = s.group.children.find((m) => m.name === "pool")!;
  const solute = cargoScene(s, blade);
  const paint = spot(0x24ffe8, 1.3);
  paint.side = T.DoubleSide;
  const hero = s.add("insulin", new T.Mesh(protein("D"), paint));
  const focus = v3(),
    shift = v3();
  // In this illustration the moving molecule fills the remaining
  // site of the same four-insulin pose shown inside the membrane.
  const pair = receptorChains.map(([id, hue]) => s.add("tip", new T.Mesh(protein(id), spot(hue, 0.24))));
  const neighboursAtSite = attachedInsulin
    .filter((id) => id !== "D")
    .map((id) => s.add("tip", new T.Mesh(protein(id), spot(0x28ffcf, 0.52))));
  const tips = [...pair, ...neighboursAtSite];
  for (const m of tips) {
    m.material.side = T.DoubleSide;
    m.scale.setScalar(magnification);
    m.position.copy(origin);
  }
  const lamp = new T.PointLight(0x34ffe1, 4, 6, 1.45);
  const glow = new T.PointLight(0xffc8ae, 190, 55, 1.82);
  glow.position.set(-11, 10, -2);
  for (const c of s.group.children) if (c instanceof T.Light) c.intensity *= 0.75;
  s.group.add(lamp, glow);
  const meshes = s.group.children.filter(
    (m): m is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> => m instanceof T.Mesh,
  );
  return {
    ...s,
    follow: focus,
    pick(ray) {
      return ray
        .intersectObjects(
          meshes.filter((m) => m.visible),
          false,
        )
        .find(
          (h) =>
            !(h.object as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material.clippingPlanes ||
            blade.distanceToPoint(h.point) >= 0,
        )?.object.name;
    },
    update(f, _dt, _b, target, opening, t = 0.5, _late, study) {
      open(opening);

      cells(t);
      const pass = study?.liverPass;
      hero.visible = insulinPool.visible = finger.visible = !pass;
      for (const m of tips) m.visible = !pass;
      if (!pass) blood(t, f.liverIn);
      focus.copy(pass ? soluteAt(t, pass, passageAt) : passageAt(t));
      solute(f, t, pass, focus);
      const angle = 1 - smooth(0.56, 0.953, t);
      hero.scale.setScalar(magnification + 0.17 * (1 - smooth(0.6, 0.857, t)));
      hero.rotation.set(8 * t * angle, -4 * t * angle, 5 * t * angle);
      hero.position
        .copy(focus)
        .sub(shift.copy(site).multiplyScalar(hero.scale.x).applyQuaternion(hero.quaternion));
      lamp.position.copy(focus);
      lamp.color.setHex(
        !pass ? 0x34ffe1 : pass.kind === "amino" ? 0xff7054 : pass.direction < 0 ? 0xbc8aff : 0xffcc46,
      );
      lamp.intensity = pass ? (!pass.direction ? 0 : 1.85) : 4 - 2 * smooth(0.68, 0.98, t);
      for (const chain of pair) chain.material.emissiveIntensity = 0.18 + 0.22 * smooth(0.886, 0.985, t);
      s.focus(target);
      if (target)
        for (const m of meshes)
          if (m.name !== target) m.material.opacity = Math.min(m.material.opacity, 0.051);
    },
  };
}
