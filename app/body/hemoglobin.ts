import * as T from "three";
import chains from "./hemoglobin.json" with { type: "json" };
import { diorama, sheet, smooth, v3, type InteriorScene } from "./tissue";
import { boundSites, occupiedChain, pocketIndex } from "./bloodStudy";
import { globinGeometry, chainColors } from "./globinSurface";

// Park et al. 2DN1. Coordinates in 0.1 Å. The second AB pair follows the
// assembly transform recorded in the entry. See scripts/molecules/hemoglobin.py.
export function assembly() {
  const structure = [false, true].flatMap((copy) =>
    chains.map((c, i) => {
      const xyz = ([x, y, z]: number[]) => (copy ? v3(y, x, -z) : v3(x, y, z)).multiplyScalar(0.1);
      return {
        ...c,
        name: i ? "beta" : "alpha",
        trace: c.trace.map(xyz),
        heme: c.heme.map(xyz),
        oxygen: c.oxygen.map(xyz),
      };
    }),
  );
  const center = new T.Box3().setFromPoints(structure.flatMap((c) => c.trace)).getCenter(v3());
  for (const c of structure) for (const p of [...c.trace, ...c.heme, ...c.oxygen]) p.sub(center);
  return structure.map((chain) => ({ ...chain, center }));
}

// Follow the observed CA trace. The radial curvature direction orients the
// thin edge of each helical ribbon. Unstructured turns use a round cord.
export function ribbon(points: T.Vector3[], helices: number[][], samples = 6, columns = 12, weight = 1) {
  const curve = new T.CatmullRomCurve3(points);
  const mesh = sheet(samples * (points.length - 1), columns);
  const previous = v3(0, 0, 1);
  for (let i = 0; i <= mesh.rows; i++) {
    const u = i / mesh.rows,
      r = u * (points.length - 1);
    const p = curve.getPoint(u),
      t = curve.getTangent(u);
    const n = curve
      .getPoint(Math.min(1, u + 0.78 / points.length))
      .add(curve.getPoint(Math.max(0, u - 0.78 / points.length)))
      .addScaledVector(p, -2);
    n.addScaledVector(t, -n.dot(t));
    if (n.lengthSq() < 0.0001) n.copy(previous).addScaledVector(t, -previous.dot(t));
    if (n.dot(previous) < 0) n.negate();
    n.normalize().lerp(previous, 0.22);
    n.addScaledVector(t, -n.dot(t)).normalize();
    previous.copy(n);
    const perp = t.clone().cross(n);
    const h = Math.max(
      0,
      ...helices.map(([a, b]) => smooth(a - 0.4, a + 0.65, r) * (1 - smooth(b - 0.65, b + 0.35, r))),
    );
    for (let j = 0; j <= mesh.columns; j++) {
      const angle = (2 * Math.PI * j) / mesh.columns;
      const pos = p
        .clone()
        .addScaledVector(n, weight * (0.61 - 0.28 * h) * Math.cos(angle))
        .addScaledVector(perp, weight * (0.61 + 1.08 * h) * Math.sin(angle));
      mesh.points.setXYZ(i * (mesh.columns + 1) + j, pos.x, pos.y, pos.z);
    }
  }
  mesh.finish();
  return mesh.g;
}
const coat = (color: number, roughness = 0.38, emissive = 0) =>
  new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness, emissive });
export { occupiedChain } from "./bloodStudy";

export function hemoglobinScene(): InteriorScene {
  const { group, add, focus, pick, dispose } = diorama();
  const body = new T.Group();
  group.add(body);
  const nitro = new T.Color(0xffdc89).multiplyScalar(1.35);
  const atom = new T.SphereGeometry(1, 18, 13);
  const bond = new T.CylinderGeometry(1, 1, 1, 10);
  const y = v3(0, 1, 0);
  const temp = new T.Object3D();
  const shells: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  const gas = assembly().map((c, i) => {
    const paint = coat(chainColors[i], 0.34);
    const enamel = coat(0xffffff, 0.48);
    enamel.vertexColors = true;
    enamel.transparent = true;
    enamel.depthWrite = false;
    enamel.side = T.FrontSide;
    const shell = add(c.name, new T.Mesh(globinGeometry(i, c.center), enamel), body);
    shells.push(shell);
    add(c.name, new T.Mesh(ribbon(c.trace, c.helices), paint), body);
    // Keep each heme independently selectable without moving the other chains.
    const gold = coat(0xf5a742, 0.34, 0x432002),
      iron = coat(0xd75514, 0.24, 0x7a1e02),
      oxy = coat(0x69f9ff, 0.15, 0x10bbc6);
    oxy.transparent = true;
    oxy.depthTest = oxy.depthWrite = false;
    oxy.side = T.FrontSide;
    const atoms = add("heme", new T.InstancedMesh(atom, gold, 42), body);
    const bonds = add("heme", new T.InstancedMesh(bond, gold, 50), body);
    let idx = 0;
    const fe = c.heme[c.elements.indexOf("FE")];
    for (let j = 0; j < c.heme.length; j++) {
      if (c.elements[j] === "FE") {
        const m = add("iron", new T.Mesh(atom, iron), body);
        m.position.copy(fe);
        m.scale.setScalar(1.13);
        continue;
      }
      temp.position.copy(c.heme[j]);
      temp.scale.setScalar(0.49);
      temp.updateMatrix();
      atoms.setMatrixAt(idx, temp.matrix);
      atoms.setColorAt(idx++, c.elements[j] === "N" ? nitro : new T.Color(0xffffff));
    }
    c.bonds.forEach(([a, b], j) => {
      const d = c.heme[a].clone().sub(c.heme[b]);
      temp.position.copy(c.heme[a]).lerp(c.heme[b], 0.5);
      temp.scale.set(0.245, d.length(), 0.245);
      temp.quaternion.setFromUnitVectors(y, d.normalize());
      temp.updateMatrix();
      bonds.setMatrixAt(j, temp.matrix);
    });
    const pair = c.oxygen.map((pos) => {
      const m = add("oxygen", new T.Mesh(atom, oxy), body);
      m.renderOrder = 5;
      m.position.copy(pos);
      return m;
    });
    const direction = c.oxygen[0].clone().sub(fe).normalize();
    return {
      pair,
      direction,
      points: c.oxygen,
      occupancy: -1,
      oxy,
      iron,
      fe,
      highlight: new Set<T.Material>([gold, iron, oxy]),
    };
  });
  const oxygenSites = gas.map((g) => g.fe.clone());
  const shine = new T.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader:
      "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=42.;}",
    fragmentShader:
      "void main(){float x=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4(.025,.84,1.,.78*x*x);}",
  });
  const centers = new T.BufferAttribute(new Float32Array(12), 3);
  const halo = new T.Points(new T.BufferGeometry().setAttribute("position", centers), shine);
  halo.renderOrder = 6;
  halo.frustumCulled = false;
  body.add(halo);
  return {
    group,
    oxygenSites,
    pick(ray) {
      if (
        gas.some(
          (g) =>
            g.oxy.opacity > 0.4 &&
            ray.intersectObjects(
              g.pair.filter((m) => m.visible),
              false,
            ).length,
        )
      )
        return "oxygen";
      return pick(ray);
    },
    dispose() {
      halo.geometry.dispose();
      shine.dispose();
      dispose();
    },
    update(f, dt, _breath, target, opening, _elapsed, _late, study) {
      const chosen = gas[pocketIndex(target)];
      focus(target, chosen?.highlight);
      shells.forEach((shell) => {
        const solid = !target || target === shell.name;
        shell.material.opacity = (1 - smooth(0.02, 0.99, opening)) * (solid ? 1 : 0.068);
        shell.visible = shell.material.opacity > 0.008;
        const opaque = shell.material.opacity > 0.991;
        if (shell.material.transparent === opaque) {
          shell.material.transparent = !opaque;
          shell.material.depthWrite = opaque;
          shell.material.needsUpdate = true;
        }
      });
      let n = 0;
      const count = study?.loadedSites ?? boundSites(f, study?.sample);
      gas.forEach((g, i) => {
        if (target === "heme") {
          g.iron.opacity = 1;
          g.oxy.opacity = 0.92;
        }
        const wanted = occupiedChain(i, count) ? 1 : 0;
        if (g.occupancy < 0 || !dt) g.occupancy = wanted;
        else
          g.occupancy +=
            Math.sign(wanted - g.occupancy) * Math.min(1.45 * dt, Math.abs(wanted - g.occupancy));
        const phase = smooth(0, 1, g.occupancy);
        for (let j = 0; j < 2; j++) {
          const m = g.pair[j];
          m.position.copy(g.points[j]).addScaledVector(g.direction, 11 * (1 - phase));
          m.visible = g.occupancy > 0.001;
          m.scale.setScalar((study?.parent.startsWith("chambers~") ? 0.76 : 1.13) * smooth(0, 0.32, phase));
        }
        const site = oxygenSites[i].copy(g.fe);
        if (wanted) site.copy(g.points[0]).lerp(g.points[1], 0.5);
        if (g.occupancy > 0.32 && g.oxy.opacity > 0.4) {
          const p = g.pair[0].position;
          centers.setXYZ(n++, p.x, p.y, p.z);
        }
      });
      centers.needsUpdate = true;
      halo.geometry.setDrawRange(0, n);
      halo.visible = n > 0;
    },
  };
}
