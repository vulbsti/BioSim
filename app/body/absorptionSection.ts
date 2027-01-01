import { aminoSample } from "./aminoSample";
import { vesicleRadius, dockingPhase } from "./fatAssembly";
import { fatParcel } from "./fatParcel";
import { glucose as glucoseMolecule } from "./glucoseMolecule";
import { absorptiveCell } from "./absorptiveCell";
import * as T from "three";
import type { Section } from "./cells";
import { smooth, v3, sin, cos, pi } from "./tissue";
import { absorptionCell } from "./villusWall";
import { type Crossing, fatRelease, leaveCell, joinVessel } from "./absorptionStudy";

// Use the same cell and the same vessel centre lines as the cut surface.
// Travel time and sizes are chosen to make each step legible.
type Path = T.Curve<T.Vector3>;
export function trajectory(vein: Path, lacteal: Path) {
  const cell = absorptionCell();
  const dockX = cell.base + vesicleRadius;
  function nearestHeight(path: Path, y: number) {
    let best = 0,
      dy = Infinity;
    for (let j = 0; j <= 200; j++) {
      const offset = Math.abs(path.getPointAt(j / 200).y - y);
      if (offset < dy) {
        best = j / 200;
        dy = offset;
      }
    }
    return best;
  }
  // Stop at the villus base while the vessels continue through it.
  const lymphIn = nearestHeight(lacteal, cell.p.y),
    bloodIn = nearestHeight(vein, cell.p.y),
    lymphOut = nearestHeight(lacteal, -54),
    bloodOut = nearestHeight(vein, -50);
  return (kind: Crossing, t: number) => {
    const fat = kind === "fat";
    const path = fat ? lacteal : vein,
      entry = fat ? lymphIn : bloodIn;
    const u = T.MathUtils.lerp(entry, fat ? lymphOut : bloodOut, smooth(joinVessel, 1, t));
    const vessel = path.getPointAt(u);
    // Pause at the ER and at the Golgi. A second vesicle then reaches
    // the tissue face, before the package itself crosses the boundary.
    const distance = fat
      ? 3.2 * smooth(0.21, 0.302, t) +
        2.55 * smooth(0.295, 0.391, t) +
        (-0.55 - dockX) * smooth(0.39, dockingPhase, t) +
        (dockX + 4.85) * smooth(dockingPhase, fatRelease, t)
      : 10.05 * smooth(0.21, leaveCell, t);
    const centre = cell.p.clone().addScaledVector(cell.n, 5.2 - distance);
    const drift = 1 - smooth(0, 0.21, t);
    centre.addScaledVector(cell.n, 17 * drift);
    // Curve past the nucleus on the basal side of the open column.
    centre.y +=
      3.9 * drift +
      (fat
        ? 0.45 * smooth(0.245, 0.316, t) * smooth(0.52, 0.408, t)
        : 0.82 * smooth(0.265, 0.354, t) * smooth(0.448, 0.387, t));
    // Hold the sample in the space outside the vessel for the tissue
    // stop. Show the short passage across its wall at the end.
    const through = fat
      ? 0.31 * smooth(fatRelease, 0.583, t) + 0.69 * smooth(0.565, joinVessel, t)
      : 0.53 * smooth(leaveCell, 0.653, t) + 0.47 * smooth(0.614, joinVessel, t);
    const p = centre.lerp(vessel, through);
    // Clear the red vessel on its far side. Approach the lacteal
    // radially so the parcel passes through the opening, not the seam.
    if (fat) p.z -= 1.86 * sin(pi * through) * smooth(0.65, 0.27, through);
    return { p, u, vessel, cell };
  };
}

export function illustrateCrossing(s: Section, position: ReturnType<typeof trajectory>) {
  const lining = absorptiveCell(s);
  const pieces: T.Mesh[] = [];
  function particle(g: T.BufferGeometry, color: number, intensity = 0.51) {
    const material = new T.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: intensity,
      roughness: 0.28,
      transparent: true,
      depthWrite: true,
      depthTest: false,
    });
    const mesh = s.add("uptake", new T.Mesh(g, material));
    mesh.visible = false;
    mesh.renderOrder = 5;
    pieces.push(mesh);
    return mesh;
  }
  const glucose = particle(glucoseMolecule(2.79), 0xffffff, 0.28);
  glucose.material.vertexColors = true;
  glucose.material.emissive.setHex(0xffaf19);
  const drop = new T.SphereGeometry(1, 16, 10);
  const packet = fatParcel(s, s.group, "uptake", true),
    release = position("fat", 0.165).p;
  const amino = aminoSample(particle);
  const water = Array.from({ length: 4 }, () => particle(drop, 0x68daff));
  return (k: Crossing | undefined, t: number, target = "") => {
    for (const object of pieces) object.visible = false;
    if (k !== "fat") packet(undefined, release, release, 0, 0);
    if (!k) {
      lining();
      return;
    }
    const { p, u } = position(k, t);
    lining(t, k, target, p);
    const put = (m: T.Mesh, r: number, at = p) => {
      if (r < 0.001) return;
      m.visible = true;
      m.position.copy(at);
      m.scale.setScalar(r);
    };
    // Enlarge the crossing for the whole-villus view. At the cell
    // keep the ports readable even while the marker is in a carrier.
    const zone = s.group.userData.zone;
    const close = zone === "at-enterocyte";
    // At villus scale the vessel wall can cover the entire enlarged
    // symbol. Keep it readable on that overview. The close lenses
    // still show the wall passing in front as it enters the pore.
    const overview = zone === "surface";
    for (const piece of pieces) piece.renderOrder = overview ? 8 : 5;
    const travelling = zone === "with-nutrient",
      windowed = zone === "window";
    const contact = 1 - smooth(0.013, 0.105, Math.min(Math.abs(t - 0.21), Math.abs(t - leaveCell)));
    // Only the sample is enlarged at cell scale. Ease it back down
    // at the open capillary so the rim and red cells stay legible.
    const spread = 1 - 0.48 * smooth(0.552, 0.623, t) * smooth(0.729, 0.677, t);
    const w = close
      ? k === "glucose"
        ? 0.293 - 0.128 * contact
        : 0.34
      : (0.94 - 0.36 * smooth(0.16, 0.28, t) + 0.14 * smooth(0.5, 0.7, t)) * (k === "fat" ? 1 : spread);
    if (k === "glucose") {
      // The circular view comes closer during entry. Leave the carrier
      // visible around the enlarged sample and keep the ring recognizable as it turns.
      // On the ride the lens follows a single enlarged molecule at
      // a fixed scale. It must fit between the coils on both faces.
      const inPlasma = travelling || overview ? smooth(0.59, 0.71, t) : 0;
      glucose.material.emissiveIntensity = 0.28 + 0.85 * inPlasma + (overview ? 0.39 : 0);
      put(glucose, travelling ? 0.255 : windowed ? w * (1 - 0.47 * contact) : overview ? 1.18 * w : w);
      // Hold the ring oblique to the section rather than turning it
      // edge-on at the exit. Orbit still reveals the three-dimensional shape.
      const angle = windowed || travelling ? 0.71 : close ? 0.266 : 0;
      glucose.rotation.set(0.165 * sin(17 * t) - 0.11, angle + 0.18 * sin(9 * t), t * 4);
    } else if (k === "amino") {
      const radius = travelling
        ? 1.1 - 0.44 * smooth(0.46, 0.64, t)
        : close
          ? 1.04 - 0.16 * contact
          : 3.21 * w;
      amino.draw(t, p, radius);
    } else if (k === "water") {
      water.forEach((m, j) => {
        const a = t * 2 + j * pi * 0.5;
        put(m, (1.24 - 0.07 * j) * w);
        m.position.add(v3(1.31 * cos(a), 1.22 * sin(a), 0.86 * sin(2 * a)).multiplyScalar(spread));
      });
    } else {
      // Leave room for the green vesicle around its cargo, including
      // in the small body window. Enlarge it again in tissue fluid.
      const radius = 2.79 * w;
      const within =
        close || travelling || windowed ? smooth(0.176, 0.266, t) * smooth(0.584, fatRelease, t) : 0;
      packet(t, p, release, T.MathUtils.lerp(radius, 0.535, within), close ? 2.79 * 0.34 : 2.62);
    }
    // Before entry, bring a gap in the red-cell stream to the crossing.
    // Afterwards the enlarged solute rides in that same parcel of plasma.
    return {
      p,
      ringRadius: k === "glucose" ? 1.5 * glucose.scale.x : 0,
      plasma: k === "fat" ? undefined : u + Math.min(0, t - joinVessel) * 0.162,
    };
  };
}
