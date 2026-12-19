import * as T from "three";
import { diorama, type InteriorScene } from "./tissue";
import { fingerWall } from "./fingerWall";
import { fingerEndings } from "./fingerEndings";
import { radius, probeHeight } from "./press";
export function fingertipScene(): InteriorScene {
  const d = diorama();
  const wall = fingerWall(d),
    endings = fingerEndings(d);
  const probe = new T.Group();
  d.group.add(probe);
  const glass = new T.MeshPhysicalMaterial({
    color: 0xa0dbe8,
    roughness: 0.22,
    metalness: 0.17,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    clearcoat: 0.6,
  });
  const cap = new T.SphereGeometry(radius, 96, 42, 0, Math.PI * 2, Math.PI - 0.741, 0.741);
  const rim = new T.MeshStandardMaterial({ color: 0x859aae, roughness: 0.38, metalness: 0.31 });
  const ring = radius * Math.sin(0.741),
    height = radius - radius * Math.cos(0.741);
  d.add("probe", new T.Mesh(cap.translate(0, radius, 0), glass), probe);
  d.add(
    "probe",
    new T.Mesh(new T.CylinderGeometry(ring * 0.98, ring, 0.26, 96).translate(0, height + 0.127, 0), rim),
    probe,
  );
  d.add(
    "probe",
    new T.Mesh(new T.CylinderGeometry(1.62, 2.36, 1.28, 96).translate(0, height + 0.868, 0), rim),
    probe,
  );
  d.add(
    "probe",
    new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 4, 64).translate(0, height + 3.46, 0), rim),
    probe,
  );
  return {
    ...d,
    update(_f, _dt, _breath, target, opening, t = 0) {
      const h = probeHeight(t);
      probe.position.y = h;
      wall(h, opening);
      endings(h, t);
      d.focus(target);
    },
  };
}
