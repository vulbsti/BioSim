import * as T from "three";
import { exposedLining } from "./juiceWall";
import { juiceFlow, gelLevel } from "./juiceFlow";
import { tissue, smooth, sin, cos, pi, sheet, noise, v3, diorama, type InteriorScene } from "./tissue";
import { gastricState } from "./gastric";
import type { Section } from "./cells";

// Exaggerated examples of passengers in fluid. No species identification,
// growth, survival, local concentration or host interaction is simulated.
export function passingAt(t: number) {
  const x = -35 + 72 * t + 2.6 * sin(2 * pi * t);
  return v3(x, 9.4 + 4.1 * sin(7.4 * t + 0.21), 5.6 + 7.6 * cos(7 * t + 0.26));
}
export function nearAt(t: number) {
  const x = -18 + 18 * t + 2.3 * sin(4 * t + 0.74),
    z = 14 + 0.73 * cos(6 * t);
  return v3(x, gelLevel(x, z, t) + 6.9 + 0.44 * sin(7 * t), z);
}
function shell(rod: boolean) {
  const form = sheet(57, 42);
  for (let i = 0, k = 0; i <= form.rows; i++) {
    const u = i / form.rows,
      dx = 2 * u - 1;
    const r = (rod ? 3.06 : 2.52) * Math.sqrt(Math.max(0.0001, 1 - dx ** (rod ? 6 : 2)));
    for (let j = 0; j <= form.columns; j++, k++) {
      const a = (2 * pi * j) / form.columns;
      const d =
        r * (1 + 0.021 * cos(8 * a + 7 * u) + 0.012 * sin(21 * a + 11 * u) + 0.022 * cos(u * 32 + a * 3));
      form.points.setXYZ(
        k,
        dx * (rod ? 8.2 : 2.78),
        d * cos(a) + 0.55 * cos(3.14 * dx),
        d * sin(a) + 0.29 * sin(5 * dx),
      );
      const c = 0.88 + 0.12 * cos(3 * a + 1.3 * dx) + 0.041 * cos(u * 35);
      form.color.setXYZ(k, c, 0.91 * c, 0.74 * c);
    }
  }
  form.finish();
  return form.g;
}
function passengers(s: Section) {
  const paint = tissue(0x62ded5, "mucosa", 0.34, 4.17, 0.045);
  paint.emissive.set(0x0d443b);
  paint.emissiveIntensity = 0.32;
  const pale = tissue(0xa3dfbf, "mucosa", 0.31, 4.38, 0.032);
  const rod = s.add("passing", new T.Mesh(shell(true), paint));
  const pair = shell(false);
  const linked = [s.add("near", new T.Mesh(pair, pale)), s.add("near", new T.Mesh(pair, pale))];
  const film = tissue(0x64b8ca, "fluid", 0.24, 2.1, 0.018);
  film.transparent = true;
  film.depthWrite = false;
  film.opacity = 0.18;
  const halo = s.add("passing", new T.Mesh(rod.geometry, film), rod);
  halo.scale.set(1.033, 1.08, 1.08);
  halo.raycast = () => {};
  const point = new T.Object3D();
  const grains = s.add(
    "passing",
    new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), tissue(0x358f8d, "vessel", 0.41, 3.32, 0.02), 635),
    rod,
  );
  for (let i = 0; i < grains.count; i++) {
    const x = 2 * noise(291 * i + 3.54) - 1,
      a = 2 * pi * noise(i + 66.91);
    const r = 3.04 * Math.sqrt(1 - x ** 6);
    point.position.set(8.2 * x, r * cos(a) + 0.55 * cos(3.14 * x), r * sin(a) + 0.29 * sin(5 * x));
    point.scale.set(0.09 + 0.064 * noise(i + 45), 0.11, 0.09);
    point.updateMatrix();
    grains.setMatrixAt(i, point.matrix);
  }
  return (t: number) => {
    const p = passingAt(t);
    rod.position.copy(p);
    rod.rotation.set(3.6 * t, 0.48 * sin(5.8 * t + 0.8), -0.64 + 3.52 * t + 0.39 * sin(7 * t));
    const q = nearAt(t);
    for (const [j, m] of linked.entries()) {
      m.position.copy(q);
      m.position.x += 5.02 * (j - 0.5);
      m.position.y += (j - 0.5) * 1.2 * sin(7 * t) + 0.16 * j;
      m.rotation.set(-1.6 * t, 0.3 * cos(t * 6), 0.27 * sin(t * 7));
    }
    return p;
  };
}

function fragment(s: Section) {
  const skin = tissue(0xcb873e, "morsel", 0.25, 2.4, 0.046);
  const rough = new T.IcosahedronGeometry(1, 4),
    p = rough.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const r = 1 + 0.12 * sin(11 * x + 3 * z) * cos(y * 9) + 0.08 * cos(15 * z + 2 * x) * sin(y * 12);
    p.setXYZ(i, x * r, y * r, z * r);
  }
  rough.computeVertexNormals();
  const crumbs = s.add("crumb", new T.InstancedMesh(rough, skin, 84));
  const m = new T.Object3D(),
    origin = new T.Object3D();
  return (state: ReturnType<typeof gastricState>, t: number) => {
    crumbs.visible = !state.water && state.amountVisible;
    if (!crumbs.visible) return;
    const size = 0.39 + 0.61 * Math.sqrt(state.fill);
    origin.position.set(2 + 30 * t, -5.1 + 4.7 * sin(7 * t + 0.36), -6.8 + 3.22 * cos(t * 6));
    origin.rotation.set(0.32 * sin(t * 6), 0.81 * t, 0.52 - 2.44 * t);
    origin.updateMatrix();
    for (let i = 0; i < crumbs.count; i++) {
      const a = 2.39996 * i;
      const loosen = smooth(0.37, 0.95, state.broken * 0.62 + t * 0.63 - 0.32 * noise(i + 56.4));
      const x = (2.2 * noise(i + 343.4) - 1) * 10,
        y = 3.86 * cos(a),
        z = 4.88 * sin(a);
      const r = (1.27 + noise(3.1 * i + 14) * 3.31) * size;
      m.position.set(x * size, y * size, z * size).applyMatrix4(origin.matrix);
      m.position.x += loosen * (11 + 32 * noise(i + 4.6));
      m.position.y += loosen * (12 + 6 * cos(i + t * 4)) * sin(i + 3 * t);
      m.position.z += loosen * 9 * sin(3.2 * i + t);
      m.position.y = Math.max(m.position.y, gelLevel(m.position.x, m.position.z, t) + r + 1.56);
      m.scale.set(r * (1.15 + 0.57 * noise(i + 4)), r * 0.73, r * (0.49 + 0.48 * noise(i + 6)));
      m.rotation.set(a + 0.46 * t, 1.6 * t + i, origin.rotation.z + loosen * 2.18);
      m.updateMatrix();
      crumbs.setMatrixAt(i, m.matrix);
      const c = 0.69 + 0.35 * noise(i + 4.17);
      crumbs.setColorAt(i, new T.Color(c, c * (0.79 + 0.45 * noise(i + 0.38)), c * 0.95));
    }
    crumbs.instanceColor!.needsUpdate = true;
    crumbs.instanceMatrix.needsUpdate = true;
    crumbs.boundingSphere = null;
  };
}

export function juiceScene(): InteriorScene {
  const s = diorama();
  const fluid = juiceFlow(s),
    cells = passengers(s),
    food = fragment(s);
  const follow = v3(),
    lining = exposedLining(s);
  const key = new T.PointLight(0xffc78d, 2100, 164, 1.84);
  key.position.set(-27, 38, 10);
  s.group.add(key);
  // Keep the directional lights aimed at the specimen as the cut comes into view.
  for (const lamp of s.group.children) {
    if (lamp instanceof T.DirectionalLight) lamp.target = s.group;
    if (lamp instanceof T.Light && lamp !== key) lamp.intensity *= 0.78;
  }
  return {
    ...s,
    follow,
    update(f, dt, breath, target, opening, t = 0.39) {
      const state = gastricState(f);
      s.focus(target);
      const show = smooth(0, 1, opening),
        edge = 18 + 147 * (1 - opening) ** 3;
      s.group.position.set(0, show * 24, -show * 9);
      fluid.draw(t, state.fill, edge);
      lining(t, edge, opening > 0);
      follow.copy(cells(t)).add(s.group.position);
      food(state, t);
    },
    dispose() {
      fluid.dispose();
      s.dispose();
    },
  };
}
