import { illustrateCrossing, trajectory } from "./absorptionSection";
import { lactealWall } from "./lactealWall";
import { joinFeeders } from "./villusJunctions";
import { capillaryWall } from "./capillaryWall";
import { lactealEntry, capillaryEntry, visibleCrossing, inTransit } from "./absorptionStudy";
import type { Study } from "./depth";
import { epithelium, edgePoint } from "./villusWall";
import { capillaries, fluidExchange } from "./villusFlow";
import * as T from "three";
import {
  v3,
  sheet,
  tissue,
  diorama,
  noise,
  pi,
  sin,
  cos,
  sqrt,
  smooth,
  sat,
  min,
  max,
  type InteriorScene,
} from "./tissue";
import { instancedEnd } from "./intestine";
import type { Frame } from "./model";

export function lymphState(f: Frame) {
  // Optical density illustrates the intestinal pool. Enlarged packages
  // illustrate the rate at which fat enters it across the whole intestine.
  const loading = sat(f.lymphFat / 4.5),
    incoming = sat(f.fatUptake / 0.18);
  return { loading, incoming, parcels: Math.round(31 * incoming), transit: Math.round(40 * loading) };
}

// A greatly enlarged section of one representative villus. Its epithelium,
// capillary loops and lacteal are separate targets. Distances are illustrative.
export function villusScene(): InteriorScene {
  // Many layers of neighbouring microvilli overlap when a single
  // cell is selected. Keep their combined silhouette translucent.
  const section = diorama(0.046);
  const { group, add, focus, pick, dispose } = section;
  const wall = epithelium(section);
  const cell = new T.SphereGeometry(1, 12, 9);
  const obj = new T.Object3D();
  const vessel = tissue(0xd23834, "vessel", 0.37),
    blood = tissue(0x993346, "vessel", 0.32);
  const lymph = tissue(0x81cab1, "fluid", 0.28);
  const clearLymph = new T.Color(0x72c8b1),
    chyle = new T.Color(0xffefbb);
  lymph.transparent = true;
  lymph.opacity = 0.57;
  lymph.depthWrite = false;
  for (const tint of [vessel, blood]) {
    tint.transparent = true;
    tint.opacity = 0.52;
    tint.depthWrite = false;
  }
  // Rear rows of villi give the selected projection its spatial context.
  const surrounding = tissue(0xd06458, "mucosa", 0.52, 0.8);
  const rowCount = 3;
  for (let i = 0; i < 16; i++) {
    const row = i % rowCount,
      center = (Math.floor(i / rowCount) - 2.5) * 39 + 9 * sin(i);
    const h = 65 + 42 * noise(11 + i * 41) - 10 * row,
      z = -37 - row * 32;
    const width = 14 + 6 * noise(i + 4);
    const g = sheet(41, 31);
    for (let k = 0; k <= g.rows; k++)
      for (let j = 0; j <= g.columns; j++) {
        const t = k / g.rows,
          a = (2 * pi * j) / g.columns,
          u = smooth(0.8, 1, t);
        const x = center + 7 * sin(i * 32.2) * t + 4 * cos(i + t * 4);
        const y = -72 + h * t;
        const r =
          width *
          (0.94 + 0.08 * cos(t * 10 + i) + 0.035 * cos(6 * a + 17 * t) + 0.017 * sin(31 * a + 54 * t)) *
          sqrt(1 - u * u);
        const idx = k * (g.columns + 1) + j;
        g.points.setXYZ(idx, x + r * cos(a), y + 0.6 * sin(8 * a + 26 * t) * (1 - u), z + r * sin(a));
        const shadow = (0.28 + 0.36 * t) * (0.94 - 0.16 * row) * (0.82 + 0.18 * cos(15 * t + 9 * a));
        g.color.setXYZ(idx, shadow, 0.79 * shadow, 0.82 * shadow);
      }
    g.finish();
    add("epithelium", new T.Mesh(g.g, surrounding));
  }
  function tube(
    name: string,
    points: number[][],
    width: number,
    material: T.Material,
    rows = max(20, points.length * 12),
    sides = 11,
  ) {
    const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => v3(x, y, z)));
    return add(name, new T.Mesh(new T.TubeGeometry(path, rows, width, sides), material));
  }
  const lymphPath = new T.CatmullRomCurve3(
    [
      [-7, -96, -13],
      [-2, -77, -3],
      [1, -60, 2],
      [1, -39, 2],
      [0.4, -18, 1],
      [2, 7, 1],
      [0.5, 24, 2],
      [1.5, 28, 2],
    ].map(([x, y, z]) => v3(x, y, z)),
  );
  const inflow = tube(
    "blood",
    [
      [-81, -78, -12],
      [-58, -62, 1],
      [-38, -56, 5],
      [-12, -47, 6],
      [-10, -29, 5],
      [-12, -13, 4],
      [-10, 3, 4],
      [-12, 18, 4],
      [-8, 31, 5],
      [-3, 37, 6],
      [2, 37, 5],
    ],
    2.08,
    vessel,
    288,
    56,
  );
  const outflow = tube(
    "blood",
    [
      [2, 37, 5],
      [9, 33, 5],
      [9.8, 21, 6.6],
      [10.5, 5, 5],
      [14, -7, 5],
      [11, -27, 6],
      [15, -40, 5],
      [26, -47, 6],
      [46, -52, 4],
      [70, -61, -2],
      [94, -82, -16],
    ],
    2.8,
    blood,
  );
  const a = inflow.geometry.parameters.path,
    v = outflow.geometry.parameters.path;
  const capillaryActivity = capillaries(section, a, v);
  joinFeeders(capillaryActivity.feeders, [inflow.geometry], inflow.geometry.parameters.radialSegments, true);
  // Lymph has a blind tip. The stream runs back down to the base,
  // alongside the capillary return. It cannot start at the blood loop.
  const milk = tissue(0xffefab, "fluid", 0.2, 3);
  milk.emissive.set(0xffda78);
  milk.emissiveIntensity = 0.31;
  const lipid = add("lymph", new T.InstancedMesh(cell, milk, 82));
  const cream = tissue(0xffeda7, "fluid", 0.22);
  const column = add("lymph", new T.Mesh(new T.TubeGeometry(lymphPath, 56, 2.6, 13), cream));
  const surface = column.geometry.getAttribute("position") as T.BufferAttribute;
  const original = surface.clone();
  const knots = Array.from({ length: 57 }, (_, i) => lymphPath.getPointAt(i / 56));
  const core = v3();
  function fillLacteal(f: Frame, t: number, cut: number) {
    const { loading, incoming, parcels, transit } = lymphState(f);
    lymph.color.copy(clearLymph).lerp(chyle, loading);
    column.visible = loading > 0.002;
    if (column.visible) {
      for (let i = 0; i <= 56; i++) {
        const u = i / 56;
        const r =
          (0.19 + 0.79 * sqrt(loading)) *
          (0.88 + 0.17 * cos(18 * u + 3 * t)) *
          (0.68 + 0.32 * smooth(0, 0.08, 1 - u));
        for (let j = 0; j < 14; j++) {
          const k = i * 14 + j;
          core.fromBufferAttribute(original, k).lerp(knots[i], 1 - r);
          surface.setXYZ(k, core.x, core.y, core.z);
        }
      }
      surface.needsUpdate = true;
      column.geometry.computeVertexNormals();
      column.geometry.boundingSphere = null;
    }
    let n = 0;
    for (let i = 0; i < parcels; i++) {
      const u = (noise(i + 34) + t * 0.29) % 1;
      const k = (i % 2 ? 49 : 3) + (i % 2 ? -1 : 1) * Math.floor(15 * noise(i + 119));
      const { p, n: normal } = edgePoint(k, cut);
      // The packet forms within the lining cell. Raw oil is not shown
      // passing intact from the lumen straight into the vessel.
      const to = lymphPath.getPointAt(sat((p.y + 60) / 88));
      obj.position
        .copy(p)
        .addScaledVector(normal, 1.2)
        .lerp(to, smooth(0.12, 1, u));
      obj.position.z += sin(pi * u) * 2.9;
      obj.position.y += sin(6 * u + i) * 1.3;
      const size = smooth(0, 0.23, u) * smooth(1, 0.93, u) * (0.82 + noise(i + 8) * 0.68);
      obj.scale.set(size * 1.09, size, size);
      obj.updateMatrix();
      lipid.setMatrixAt(n++, obj.matrix);
    }
    for (let i = 0; i < transit; i++) {
      const u = 1 - ((noise(i + 37) + t * (0.093 + 0.084 * incoming)) % 1);
      obj.position.copy(lymphPath.getPointAt(u));
      obj.position.x += sin(i * 3.21 + 9 * u) * 2.29;
      obj.position.z += 1.94 + cos(i + u * 18) * 0.55;
      const size = (0.64 + noise(i + 8) * 0.86) * sat(min(u, 1 - u) * 10);
      obj.scale.set(size, size * 1.12, size);
      obj.updateMatrix();
      lipid.setMatrixAt(n++, obj.matrix);
    }
    instancedEnd(lipid, n);
  }
  const follow = v3(),
    rideAim = v3();
  const routeOf = trajectory(v, lymphPath);
  const crossing = illustrateCrossing(section, routeOf);
  const entry = lactealWall(section, lymphPath, lymph, routeOf("fat", lactealEntry));
  const capillary = capillaryWall(
    section,
    outflow,
    routeOf("glucose", capillaryEntry),
    capillaryActivity.feeders,
  );
  const exchange = fluidExchange(section, a, v, capillary.tributary, capillaryActivity.sideCell);
  const wallOpacity = capillary.wall.opacity;
  const poreCentre = routeOf("glucose", capillaryEntry).p;
  const bloodFocus = new Set<T.Material>(),
    lymphFocus = new Set<T.Material>();
  const subjects: T.Mesh[] = [];
  const openCell: T.Mesh[] = [];
  const rim = new Set<T.Material>();
  const parts = new Map<string, Set<T.Material>>();
  group.traverse((part) => {
    if (part instanceof T.Mesh) {
      if (part.name === "uptake") subjects.push(part);
      if (
        part.name === "brush" ||
        (part.name === "epithelium" && part instanceof T.InstancedMesh) ||
        part.userData.cellPart
      )
        rim.add(part.material);
      if (part.userData.cellPart) {
        openCell.push(part);
        for (const key of ["cell", part.name]) {
          if (!parts.has(key)) parts.set(key, new Set());
          parts.get(key)!.add(part.material);
        }
      }
      if (part.userData.lumen) {
        bloodFocus.add(part.material);
        lymphFocus.add(part.material);
      }
      if (part.name === "blood" || part.name === "pore" || part.name === "uptake" || part.userData.enterocyte)
        bloodFocus.add(part.material);
      if (
        part.name === "lymph" ||
        part.name === "uptake" ||
        part.name === "junction" ||
        part.userData.enterocyte
      )
        lymphFocus.add(part.material);
    }
  });
  // A replay follows one sample. Preserve it as the user isolates the
  // cell, one face or the receiving vessel. The other uptake streams
  // already have zero instances while following the sample.
  // The sample always has a visible origin and destination. Keep the
  // opposite drainage system and the neighbouring villi translucent.
  const toBlood = new Set([...bloodFocus, ...rim]),
    toLymph = new Set([...lymphFocus, ...rim]);
  const sample = new Set<T.Material>(subjects.map((m) => m.material as T.Material));
  const edges = group.children.filter((o) => o.name === "junction") as T.Mesh<T.BufferGeometry, T.Material>[];
  const heldCapillary = new Set([...sample, capillary.rim.material]);
  const heldVessel = new Set([...sample, ...edges.map((o) => o.material)]);
  // Keep the destination recognisable when the carrier opens. A visitor
  // can stay with the particle without clearing the cell selection.
  for (const edge of edges) parts.get("packing")?.add(edge.material);
  let showSample = false,
    ringRadius = 0;
  function hit(ray: T.Raycaster) {
    // Enlarged symbols are drawn in front of the translucent section.
    // Hit-test them first, including the pieces inside the lipid groups.
    // Allow the centre of a glucose ring or the narrow spaces
    // between fatty acid chains to register as part of that example.
    if (
      showSample &&
      (ray.ray.distanceSqToPoint(follow) <
        (ringRadius || (group.userData.zone === "at-enterocyte" ? 0.53 : 1.25)) ** 2 ||
        ray.intersectObjects(
          subjects.filter((m) => m.visible),
          false,
        ).length)
    )
      return "uptake";
    if (showSample) {
      // The collar is painted on a translucent cell wall. Let its
      // narrow free edges win over the wall, but never the package.
      if (edges[0]?.visible && ray.intersectObjects(edges, false).length) return "junction";
      // An empty window is still an inspection target. Give the
      // moving sample priority over the rim, just as on the lymph side.
      if (
        capillary.rim.visible &&
        (ray.ray.distanceSqToPoint(group.localToWorld(poreCentre.clone())) < 1.98 ** 2 ||
          capillary.screenHit(ray) ||
          ray.intersectObject(capillary.rim, false).length)
      )
        return "pore";
      // The membrane is transparent at the cut. Let a hit on the visible
      // nucleus, either face or the brush win over that outer skin.
      const hits = ray
        .intersectObjects(
          openCell.filter((m) => m.visible),
          false,
        )
        .filter(
          (h) =>
            !h.object.userData.sectionPlane ||
            h.object.worldToLocal(h.point).x <= h.object.userData.sectionPlane.value,
        );
      if (hits.length) return (hits.find((h) => h.object.name !== "cell") ?? hits[0]).object.name;
    }
    return pick(ray);
  }
  let time = 0;
  function update(
    f: Frame,
    dt: number,
    _breath: number,
    target: string,
    opening: number,
    elapsed = 0,
    _late?: boolean,
    study?: Study,
  ) {
    const preview = visibleCrossing(f, study, opening);
    const route = study?.transfer ?? preview;
    if (!route) time += dt;
    const local = route ? elapsed * 3.25 : time;
    const cut = route ? 1 : sat(opening);
    const neighbours = route === "glucose" && !target && group.userData.zone === "window";
    wall(cut, !!route, neighbours ? f.absorption : 0, elapsed);
    capillaryActivity.update(local * (2.05 + 1.25 * sqrt(f.gutFlow)));
    showSample = !!study?.transfer;
    if (preview || (route && (target === "uptake" || (!target && group.userData.zone === "surface")))) {
      focus("uptake", route === "fat" ? toLymph : toBlood);
    } else if (route && !target) {
      focus(route === "fat" ? "lymph-crossing" : "blood-crossing", route === "fat" ? lymphFocus : bloodFocus);
    } else if (route === "fat" && target === "lymph") focus("lymph", heldVessel);
    else if (route && route !== "fat" && target === "blood") focus("blood", heldCapillary);
    else if (route && parts.has(target)) focus("uptake", parts.get(target));
    else if (target === "uptake") focus("uptake", study?.mealSample === "fat" ? toLymph : toBlood);
    else focus(target, route ? sample : undefined);
    // Keep a faint continuous wall behind the selected flaps. They
    // are the edge of the vessel itself, not a separate floating ring.
    if (route === "fat" && target === "junction") lymph.opacity = 0.21;
    if (route === "fat" && target === "packing") lymph.opacity = 0.05 + 0.48 * smooth(0.495, 0.575, elapsed);
    capillary.show(!!route && route !== "fat");
    if (target === "pore" && capillary.rim.visible) capillary.wall.opacity = 0.18;
    if (route && route !== "fat" && (!target || target === "uptake")) {
      // Keep enough wall to see the sugar pass behind the near face.
      capillary.wall.opacity = group.userData.zone === "with-nutrient" ? 0.19 : wallOpacity;
    }
    fillLacteal(f, local, cut);
    entry(route === "fat" ? elapsed : undefined);
    if (route) {
      lipid.visible = false;
      column.visible = false;
    }
    const traced = crossing(route, elapsed, preview ? "" : target);
    ringRadius = traced?.ringRadius ?? 0;
    // With a specific material selected, an absent flux must not be
    // replaced by the uptake animation of a different nutrient.
    const absent = target === "uptake" && study?.mealSample && !inTransit(f, study.mealSample);
    exchange(f, local, cut, !!route || !!absent, traced?.plasma);
    group.userData.rideAim = undefined;
    if (traced) {
      group.localToWorld(follow.copy(traced.p));
      // Show the incoming red cell and the pore together. Let the
      // sample catch up with the view as it turns into the vessel.
      if (group.userData.zone === "with-nutrient" && route !== "fat" && elapsed > 0.45 && elapsed < 0.73) {
        rideAim.copy(traced.p);
        rideAim.y -= Math.max(0, traced.p.y - poreCentre.y + 2.85) * smooth(0.45, 0.601, elapsed);
        group.userData.rideAim = group.localToWorld(rideAim);
      }
      // Use the ordinary brush-to-base path as the common camera track.
      // The fat parcel takes a detour through the ER and Golgi. Follow
      // that parcel again as it leaves, retaining its real position for picks.
      if (group.userData.zone === "with-nutrient" && route === "fat" && elapsed > 0.21 && elapsed < 0.565) {
        const path = routeOf("glucose", elapsed).p;
        rideAim.copy(path).lerp(traced.p, smooth(0.45, 0.565, elapsed));
        group.userData.rideAim = group.localToWorld(rideAim);
      }
    }
  }
  group.rotation.set(0.005, -0.09, 0);
  return { group, update, pick: hit, dispose, follow };
}
