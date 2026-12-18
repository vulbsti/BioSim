import * as T from "three";
import type { Case, Frame } from "./model";
import type { BodyMeshes } from "./anatomy";
import type { Region } from "./organs";

// Schematic paths in atlas coordinates. A visible overlay keeps the route
// readable through tissue. Water has no tracer after absorption.
export function transfers(meshes: BodyMeshes) {
  const root = new T.Group();
  const stomach = [
    [62, 1195, 53],
    [71, 1150, 75],
    [37, 1136, 84],
    [-22, 1141, 53],
    [-19, 1112, 21],
    [-11, 1075, 35],
    [15, 1067, 56],
    [13, 1025, 75],
  ];
  function path(points: number[][], color: number) {
    const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
    const style = { transparent: true, depthWrite: false, depthTest: false };
    const track = new T.Mesh(
      new T.TubeGeometry(curve, 72, 2, 8),
      new T.MeshBasicMaterial({ ...style, color: 0x172533, opacity: 0.7 }),
    );
    track.renderOrder = 5;
    const thread = new T.Mesh(
      new T.TubeGeometry(curve, 72, 1, 8),
      new T.MeshBasicMaterial({ ...style, color, opacity: 0.86 }),
    );
    thread.renderOrder = 6;
    const dots = new T.InstancedMesh(
      new T.SphereGeometry(4.1, 12, 10),
      new T.MeshBasicMaterial({ ...style, color }),
      8,
    );
    dots.frustumCulled = false;
    dots.renderOrder = 7;
    root.add(track, thread, dots);
    const m = new T.Object3D();
    let phase = 0;
    return (rate: number, dt: number) => {
      track.visible = thread.visible = dots.visible = rate > 0.001;
      if (!track.visible) return;
      const strength = Math.min(1, Math.sqrt(rate));
      phase = (phase + dt * (0.1 + strength * 0.32)) % 1;
      dots.count = Math.ceil(8 * strength);
      for (let j = 0; j < dots.count; j++) {
        const t = (phase + j / dots.count) % 1;
        curve.getPointAt(t, m.position);
        m.scale.setScalar(Math.min(1, t * 12, (1 - t) * 12));
        m.updateMatrix();
        dots.setMatrixAt(j, m.matrix);
      }
      dots.instanceMatrix.needsUpdate = true;
    };
  }
  const digest = path(stomach, 0xffed91),
    absorb = path(
      [
        [4, 1010, 71],
        [-44, 1025, 73],
        [-52, 1061, 53],
        [-46, 1098, 15],
        [-43, 1145, 18],
        [-54, 1174, 18],
        [-75, 1193, 34],
      ],
      0xffed91,
    );
  const sip = path(stomach, 0x69edff);
  // Estimate both ureter centrelines from transverse slices of the mesh.
  const pos = meshes.get("ureters")!.geometry.attributes.position;
  const drain = [-1, 1].map((side) => {
    const slices = new Map<number, T.Vector4>();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      if (side * x <= 0) continue;
      const k = Math.floor(y / 13);
      const s = slices.get(k) ?? new T.Vector4(0, 0, 0, 0);
      s.x += x;
      s.y += y;
      s.z += z;
      s.w++;
      slices.set(k, s);
    }
    const points = Array.from(slices.values(), (s) => [s.x / s.w, s.y / s.w, s.z / s.w]).sort(
      (a, b) => b[1] - a[1],
    );
    points.push([side * 8, 888, -16]);
    return path(points, 0xffd275);
  });
  const skin = meshes.get("skin")!.geometry;
  const n = 360;
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(4.8, 8, 6),
    new T.MeshBasicMaterial({ color: 0x81edff, transparent: true, opacity: 0.88, depthWrite: false }),
    n,
  );
  drops.frustumCulled = false;
  drops.renderOrder = 6;
  root.add(drops);
  const sites = Array.from({ length: n }, (_, i) => {
    const ix = Math.floor(((i * 0.618033989) % 1) * skin.attributes.position.count);
    return [
      new T.Vector3().fromBufferAttribute(skin.attributes.position, ix),
      new T.Vector3().fromBufferAttribute(skin.attributes.normal, ix).normalize(),
    ];
  });
  const m = new T.Object3D();
  let elapsed = 0;
  return {
    root,
    update(id: Case, focus: Region | null, f: Frame, dt: number, active: boolean) {
      const meal = id === "meal" && !focus,
        water = id === "drink" && !focus;
      digest(meal ? f.emptying / 1.7 : 0, dt);
      absorb(meal ? f.absorption / 0.8 : 0, dt);
      sip(water ? f.drinkOutflow / 48 : 0, dt);
      for (const draw of drain) draw(water || (active && focus === "kidneys") ? f.urine / 8 : 0, dt);
      drops.visible = id === "heat" && (!focus || (active && focus === "skin"));
      if (!drops.visible) return;
      elapsed = (elapsed + dt * 0.6) % 1;
      drops.count = Math.min(n, Math.round(f.sweat * 52));
      for (let i = 0; i < drops.count; i++) {
        const t = (elapsed + i * 0.3917) % 1,
          [point, normal] = sites[i];
        m.position.copy(point).addScaledVector(normal, 4 + 58 * t * t);
        m.position.y += 26 * t * t;
        m.scale.setScalar(Math.sin(t * Math.PI) ** 0.65);
        m.updateMatrix();
        drops.setMatrixAt(i, m.matrix);
      }
      drops.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      root.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
    },
  };
}
