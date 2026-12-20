import { fatParcel } from "./fatParcel";
import { glucoseShapes } from "./starch";
import { absorptiveCell } from "./absorptiveCell";
import * as T from "three";
import type { Section } from "./cells";
import { smooth, v3, sin, cos, pi } from "./tissue";
import { absorptionCell } from "./villusWall";
import type { Crossing } from "./absorptionStudy";

// Use the same cell and the same vessel centre lines as the cut surface.
// Travel time and sizes are chosen to make each step legible.
type Path = T.Curve<T.Vector3>;
export function trajectory(vein: Path, lacteal: Path) {
  const cell = absorptionCell();
  function entrance(path: Path) {
    let best = 0,
      dy = Infinity;
    for (let j = 0; j <= 200; j++) {
      const offset = Math.abs(path.getPointAt(j / 200).y - cell.p.y);
      if (offset < dy) {
        best = j / 200;
        dy = offset;
      }
    }
    return best;
  }
  const lymphIn = entrance(lacteal),
    bloodIn = entrance(vein);
  return (kind: Crossing, t: number) => {
    const fat = kind === "fat";
    const path = fat ? lacteal : vein,
      entry = fat ? lymphIn : bloodIn;
    const u = T.MathUtils.lerp(entry, fat ? 0.04 : 0.955, smooth(0.685, 1, t));
    const vessel = path.getPointAt(u);
    const centre = cell.p.clone().addScaledVector(cell.n, 5.2 - 10.05 * smooth(0.21, 0.45, t));
    const drift = 1 - smooth(0, 0.21, t);
    centre.addScaledVector(cell.n, 17 * drift);
    centre.y += 3.9 * drift;
    const through = smooth(0.45, 0.685, t);
    const p = centre.lerp(vessel, through);
    p.z += (fat ? 5.8 : 1.6) * sin(pi * through);
    return { p, u, vessel, cell };
  };
}

export function illustrateCrossing(s: Section, vein: Path, lacteal: Path) {
  const position = trajectory(vein, lacteal),
    lining = absorptiveCell(s);
  const pieces: T.Mesh[] = [];
  function particle(g: T.BufferGeometry, color: number, intensity = 0.51) {
    const material = new T.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: intensity,
      roughness: 0.28,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    const mesh = s.add("uptake", new T.Mesh(g, material));
    mesh.visible = false;
    mesh.renderOrder = 5;
    pieces.push(mesh);
    return mesh;
  }
  const shape = glucoseShapes(9.86);
  const glucose = particle(shape.skeleton, 0xffc347, 0.47),
    oxygen = particle(shape.oxygen, 0xfa6746, 0.35);
  oxygen.renderOrder = 6;
  const drop = new T.SphereGeometry(1, 16, 10);
  const packet = fatParcel(s, s.group, "uptake"),
    release = position("fat", 0.165).p;
  const amino = [particle(drop, 0xff7048), particle(drop, 0xffad8f)];
  const water = Array.from({ length: 4 }, () => particle(drop, 0x68daff));
  const flash = particle(new T.SphereGeometry(1, 24, 12), 0xffbc55, 0.2);
  flash.material.opacity = 0.26;
  flash.renderOrder = 4;
  flash.raycast = () => {};
  return (k: Crossing | undefined, t: number) => {
    for (const object of pieces) object.visible = false;
    lining(k ? t : undefined);
    if (k !== "fat") packet(undefined, release, release, 0, 0);
    if (!k) return;
    const { p, vessel } = position(k, t);
    const put = (m: T.Mesh, r: number, at = p) => {
      if (r < 0.001) return;
      m.visible = true;
      m.position.copy(at);
      m.scale.setScalar(r);
    };
    const w = 0.94 - 0.36 * smooth(0.16, 0.28, t) + 0.14 * smooth(0.5, 0.7, t);
    const entering = smooth(0.51, 0.675, t) * (1 - smooth(0.7, 0.8, t));
    put(flash, entering * 4.5, vessel);
    flash.material.color.setHex(k === "water" ? 0x3bdcff : k === "fat" ? 0xffedb2 : 0xff7952);
    if (k === "glucose") {
      put(glucose, w);
      glucose.rotation.set(0.28 * sin(17 * t), 0.25 * sin(9 * t) - 0.11, t * 4);
      put(oxygen, w);
      oxygen.rotation.copy(glucose.rotation);
    } else if (k === "amino") {
      amino.forEach((m, j) => {
        put(m, (1.55 - 0.21 * j) * w);
        m.position.x += (j - 0.5) * 1.85;
        m.position.y += (j - 0.5) * 1.42;
      });
    } else if (k === "water") {
      water.forEach((m, j) => {
        const a = t * 2 + j * pi * 0.5;
        put(m, (1.24 - 0.07 * j) * w);
        m.position.add(v3(1.31 * cos(a), 1.22 * sin(a), 0.86 * sin(2 * a)));
      });
    } else {
      packet(t, p, release, 2.79 * w, 2.62);
    }
    return p;
  };
}
