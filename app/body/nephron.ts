import * as T from "three";
import { renalPapilla } from "./renalPapilla";
import { rideLoop } from "./loopRide";
import { insideLoop, filtratePosition, filtrateSeconds } from "./filtrate";
import { diorama, type InteriorScene } from "./tissue";
import { type Point, conduit, current } from "./ducts";
import type { Section } from "./cells";
import { edgeSite, waterState } from "./water";
import { transport } from "./renalTubule";
import { nephronRecovery } from "./nephronReturn";
import { medullaryBed } from "./medullaryBed";
import { mountFilter } from "./glomerulus";

// Use the very same cup and paired lumens in the unfolded view. Their
// mouths meet the three paths in these display coordinates. At this scale
// identify the filter as a whole, or the blood vessels on either side.
function install(scene: Section, tubule: ReturnType<typeof transport>) {
  const root = new T.Group();
  root.scale.setScalar(0.73);
  root.rotation.z = 1.39;
  root.position.set(-59, 23, 0);
  scene.group.add(root);
  root.updateMatrix();
  const toCoil = new Set<T.Material>(),
    vessels = new Set<T.Material>();
  const render = mountFilter(
    {
      ...scene,
      group: root,
      add(name, mesh, parent = root) {
        mesh.userData.filterPart = name;
        if (name === "fluid") toCoil.add(mesh.material as T.Material);
        if (name.startsWith("loop-")) vessels.add(mesh.material as T.Material);
        return scene.add(name === "inlet" || name === "exit" ? "blood" : "filter", mesh, parent);
      },
    },
    tubule.mouth(root.matrix.clone().invert()),
  );
  const supply: Point[] = [
    [-99, 37, 3],
    [-90, 34.5, 10],
    [-82.07, 30.76, 11.28],
    [-78.87, 29.86, 8.98],
  ];
  const blood = current(0x9e1926, 0xd33c36, 2.7);
  scene.add(
    "blood",
    new T.Mesh(
      conduit(supply, (t) => 3.35 - 0.81 * t, 44, 16),
      blood.paint,
    ),
  );
  return { render, toCoil, blood, vessels };
}

export function nephronScene(): InteriorScene {
  const scene = diorama();
  const all = new Set<T.Material>();
  const tubule = transport(scene, false, all),
    tuft = install(scene, tubule),
    duct = transport(scene, true, all);
  const returnToBlood = nephronRecovery(scene, tubule.path, duct.path);
  const bed = medullaryBed(scene);
  const cup = renalPapilla(scene, duct.path);
  const region = new Set<T.Material>(returnToBlood.loopReturn);
  for (const m of scene.group.children)
    if (
      m instanceof T.Mesh &&
      ["descending", "ascending", "proximal", "distal", "interstitium"].includes(m.name)
    )
      region.add(m.material as T.Material);
  const follow = new T.Vector3(),
    outlet = new T.Vector3(-49.5, 24, 1.5),
    recovery = new T.Vector3(-14.7, -31, -0.5);
  const observer = rideLoop(scene.group, tubule.path);
  const exchange = scene.group.children.filter((o) => o.userData.exchange);
  return {
    ...scene,
    follow,
    pick(ray) {
      const hit = scene.firstHit(ray);
      if (hit) return returnToBlood.selected(hit) ?? hit.object.name;
    },
    update(f, dt, _breath, target, opening, phase) {
      const state = waterState(f);
      const zone = scene.group.userData.zone;
      const around = zone === "henle",
        inside = insideLoop(zone);
      if (inside) opening = 0;
      for (const field of exchange) field.visible = !inside;
      returnToBlood.joined.value = around && (!target || target === "descending");
      const selected = edgeSite(target);
      if (selected) duct.site.set(selected.cell + 7.5, selected.across < 2 ? 9.48 : 2.52);
      else duct.site.set(-10, -10);
      bed(around || zone === "tracking" || zone === "with-filtrate" || zone === "renal-cup");
      scene.focus(
        around && !target ? "henle" : target,
        selected
          ? returnToBlood.isolate
          : around && !target
            ? region
            : target === "tubule"
              ? all
              : target === "descending"
                ? returnToBlood.loopReturn
                : target === "recovery"
                  ? returnToBlood.receiver
                  : target === "proximal"
                    ? tuft.toCoil
                    : target === "blood"
                      ? tuft.vessels
                      : undefined,
      );
      const held = phase === undefined ? undefined : phase * filtrateSeconds;
      tuft.render(f, dt, target, opening, held);
      (held === undefined ? tuft.blood.update : tuft.blood.seek)(held ?? dt, 0.54, (1.1 * f.heartRate) / 60);
      tubule.update(opening, state, dt, phase, inside);
      observer(zone, phase ?? 0.31);
      duct.update(opening, state, dt, phase);
      cup(state, opening, phase, dt);
      returnToBlood.update(dt, state, f.heartRate, opening, phase, target);
      if (phase !== undefined) {
        const pos = filtratePosition(phase);
        (pos.duct ? duct : tubule).path.getPoint(pos.t, follow);
        // Leave space for the capillary knot when the marked water
        // first reaches the tubule. The amount and route are unchanged.
        if ((zone === "tracking" || zone === "with-filtrate") && phase < 0.05)
          follow.lerp(outlet, 1 - T.MathUtils.smoothstep(phase, 0.005, 0.05));
        // Keep the exchange and receiving vessels in view while the
        // front of the marked fluid rounds the bottom of the loop.
        if (zone === "tracking" || zone === "with-filtrate") {
          const near =
            T.MathUtils.smoothstep(phase, 0.276, 0.337) * (1 - T.MathUtils.smoothstep(phase, 0.41, 0.468));
          follow.lerp(recovery, near);
          follow.y += 16 * T.MathUtils.smoothstep(phase, 0.96, 1);
        }
        scene.group.localToWorld(follow);
      }
    },
  };
}
