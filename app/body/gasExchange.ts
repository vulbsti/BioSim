import * as T from "three";
import { cellAperture, cellContents, inCellRadius } from "./inCell";
import { lungProtein } from "./bloodStudy";
import { cellCount as count, cellId, spaceId, cellTransit, arrival } from "./oxygenCarrier";
import { crossingAt } from "./gasPassage";
import { bloodLoad, oxygenSites } from "./micro";
import { flexibleCell, cupAt } from "./capillaryCell";
import { airSpaces, axis, confinement, span, septum, surfaceHeight } from "./septum";
import { diorama, tissue, sin, cos, pi, smooth, type InteriorScene } from "./tissue";
const wrap = (t: number) => t - Math.floor(t);
const tau = pi * 2;
const dark = new T.Color(0x500718),
  bright = new T.Color(0xb61a20);
type Scene = ReturnType<typeof diorama>;

function molecules(d: Scene, parent: T.Group, oxygen: boolean) {
  const g = new T.SphereGeometry(1, 10, 8);
  const m = new T.MeshStandardMaterial(
    oxygen
      ? { color: 0x8ce6f4, emissive: 0x0aadb4, emissiveIntensity: 0.64, roughness: 0.37 }
      : { color: 0xeabd6e, emissive: 0xaa610c, emissiveIntensity: 0.86, roughness: 0.25 },
  );
  const obj = d.add(oxygen ? "oxygen" : "carbon", new T.InstancedMesh(g, m, 214), parent);
  const o = new T.Object3D();
  // The exposed load belongs to its moving carrier. Gas crossing the
  // shared wall stays a direct route to the gas itself.
  const carrier = new Uint8Array(obj.count);
  let n = 0;
  function at(x: number, y: number, z: number, angle: number, size: number, id = 0) {
    if (size < 0.002) return;
    for (const a of oxygen ? [-0.61, 0.61] : [-1, 0, 1]) {
      o.position.set(
        x + 0.087 * size * a * cos(angle),
        y + 0.087 * size * a * sin(angle),
        z + 0.017 * a * sin(2 * angle),
      );
      o.scale.setScalar((oxygen ? 0.058 : a === 0 ? 0.045 : 0.052) * size);
      o.updateMatrix();
      carrier[n] = id;
      obj.setMatrixAt(n++, o.matrix);
    }
  }
  return {
    at,
    m,
    attached(hit: T.Intersection) {
      return hit.object === obj && hit.instanceId !== undefined ? carrier[hit.instanceId] : 0;
    },
    end() {
      obj.count = n;
      obj.instanceMatrix.needsUpdate = true;
      obj.boundingSphere = null;
      n = 0;
    },
  };
}

// One orientation around the disc is enough to show the two wells in
// the wide stretches. As the rim folds back, the cup faces downstream.
function membrane() {
  const g = flexibleCell();
  const p = g.getAttribute("position");
  const shade = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    const light = 0.26 + 0.74 * smooth(0.03, 0.345, Math.hypot(x, z));
    shade.setXYZ(i, light, light ** 1.4, light ** 1.22);
  }
  return g.setAttribute("color", shade);
}
export function exchangeScene(): InteriorScene {
  const d = diorama();
  const parent = new T.Group();
  d.group.add(parent);
  const open = airSpaces(d, parent),
    { section, wall } = septum(d, parent);
  const profile = membrane();
  const cells = Array.from({ length: count }, () => {
    const membrane = tissue(0xffffff, "vessel", 0.443, 31, 0.00123);
    membrane.vertexColors = true;
    membrane.side = T.FrontSide;
    return d.add("cells", new T.Mesh(profile, membrane), parent);
  });
  // Spread the keys across the near shoulder and face. They travel
  // with their vertices even at the narrowest, nearly edge-on pose.
  const onFace = oxygenSites(profile, [
      [0.292, 0.775],
      [0.729, 0.75],
      [1, 0.675],
      [0.854, 0.625],
      [0.167, 0.675],
    ]),
    site = new T.Vector3();
  const o2 = molecules(d, parent, true),
    co2 = molecules(d, parent, false);
  const localO2 = molecules(d, parent, true),
    localCO2 = molecules(d, parent, false);
  const individual = molecules(d, parent, true);
  const support = new Set<T.Material>([o2.m]);
  for (const { materials } of open.pockets) {
    materials.add(localO2.m);
    materials.add(localCO2.m);
  }
  const windows = cells.map((c) => cellAperture(c.material));
  let inside: ReturnType<typeof cellContents> | undefined;
  const seats = cells.map((c, index) => {
    c.userData.ride = "red-" + (index + 1);
    return new Set<T.Material>([c.material, individual.m]);
  });
  const follow = new T.Vector3(),
    along = new T.Quaternion(),
    axisZ = new T.Vector3(0, 0, 1);
  let following = false;
  let before = -1,
    position = 0.16;
  return {
    group: d.group,
    dispose: d.dispose,
    follow,
    pick(ray) {
      const target = inside?.hit(ray);
      if (target) return target;
      const hit = d.firstHit(ray);
      if (!hit) return;
      const owner = o2.attached(hit) || individual.attached(hit);
      if (owner) return "red-" + owner;
      const item = hit.object;
      if (item.name.startsWith("globin-") || item.name === "bound") return;
      return item.userData.ride ?? item.userData.space ?? item.name;
    },
    update(f, dt, breath, target, opening, _t, _delayed, study, cycle) {
      const compare = study?.pairedFilling;
      const amount = compare ? 1 : (opening ?? 1);
      const riding = study?.carrier ?? 0;
      if (amount !== before) open.cut(amount);
      if (amount !== before || following !== !!riding) {
        following = !!riding;
        section(amount, following);
        before = amount;
      }
      position = cycle?.phase ?? wrap(position + (dt * f.breaths) / 60);
      const chosen = cellId(target);
      const cut = chosen && riding === chosen && study?.cellWindow ? study.cellWindow.cut / 100 : 0;
      const aperture = inCellRadius(cut);
      if (aperture && !inside) inside = cellContents(d, parent, profile);
      if (!aperture) inside?.hide();
      const trace = study?.gasPassage && (target === "oxygen" || target === "carbon");
      d.group.userData.receiving = undefined;
      d.focus(
        trace ? "" : target,
        chosen
          ? seats[chosen - 1]
          : target === "cells"
            ? support
            : open.pockets[spaceId(target) - 1]?.materials,
      );
      if (chosen) for (const layer of wall) layer.opacity = 0.58;
      // Keep the contact surface registered throughout the breath.
      // The paired section uses one axis to display the same illustrative
      // volume law as the duct. Do not rescale the blood cells with it.
      const scale = (fill: number) => (0.83 + 0.72 * fill * Math.min(1.19, f.tidal / 930)) / 1.55;
      const height = compare ? scale(breath) : 1;
      const selected = spaceId(target);
      open.reference(
        compare &&
          cycle &&
          Math.abs(cycle.full - breath) > 0.00001 &&
          (!target || selected || target === "tissue")
          ? scale(cycle.full)
          : 0,
        selected,
      );
      for (const pocket of open.pockets) pocket.fill(height);
      const full = compare ? 0 : breath * Math.min(1.47, f.tidal / 760);
      parent.scale.set(1 + 0.027 * full, 1 + 0.068 * full, 1 + 0.055 * full);
      const time = position * tau;
      cells.forEach((cell, i) => {
        const t = cellTransit(i + 1, position);
        const x = (2 * t - 1) * span,
          y = axis(x),
          squeeze = confinement(x);
        const size = 0.862 * Math.min(1, 19 * t, 19 * (1 - t));
        cupAt(cell, squeeze);
        cell.position.set(x, y, 0);
        const loose = 1 - squeeze;
        cell.rotation.set(
          0.055 * cos(2 * x + i),
          -0.345 - 0.679 * loose + 0.133 * sin(x * 2.3 + i * 1.5),
          -pi / 2 + (0.084 + 0.315 * loose) * sin(2.37 * x + i * 5.1),
          "YXZ",
        );
        const slope = (axis(x + 0.01) - axis(x - 0.01)) / 0.02;
        cell.quaternion.premultiply(along.setFromAxisAngle(axisZ, Math.atan(slope)));
        cell.scale.setScalar(size);
        const load = bloodLoad(f, false, t);
        cell.material.color.copy(dark).lerp(bright, smooth(0.28, 0.99, load.tint));
        if (i + 1 === riding) follow.copy(cell.position).multiply(parent.scale);
        const selected = chosen === i + 1;
        windows[i](selected ? aperture : 0);
        if (trace) return;
        if (selected && aperture && inside) {
          inside.show(
            cell,
            cut,
            study?.cellWindow?.protein ?? 0,
            lungProtein(f, chosen, position).sites,
            position,
          );
          return;
        }
        const marker = selected ? individual : o2;
        // Keep the existing symbols attached to the cell as it turns.
        // Show an approaching pair just before it joins a selected load.
        for (let j = 0; j < 5; j++) {
          const crossing = selected ? arrival(f, j) : undefined;
          const inbound = f.content >= f.venousContent;
          const until = crossing === undefined ? Infinity : inbound ? crossing - t : t - crossing;
          const join = until >= 0 && until < 0.19;
          if (j >= load.pairs && !join) continue;
          onFace(cell, j, site).multiply(cell.scale).applyQuaternion(cell.quaternion).add(cell.position);
          const x1 = site.x,
            y1 = site.y;
          const t1 = join ? smooth(0, 0.19, until) : 0;
          const side = j % 3 === 1 ? -1 : 1;
          const ox = x1 + 0.34 * t1 + 0.036 * sin(32 * t1) * sin(pi * t1);
          const oy = y1 + (surfaceHeight(ox, side) + side * 0.65 - y1) * t1;
          const oz = site.z * (1 - t1) + 0.18 * t1;
          marker.at(
            ox,
            oy,
            oz,
            time + 0.7 * j,
            (selected ? 0.63 : 0.52) * size * (1 - smooth(0.85, 1, t1)),
            t1 ? 0 : i + 1,
          );
        }
      });
      // A transfer is registered to a passing cell. Displayed molecule and
      // cell counts magnify the net exchange. This is a view of both-lung
      // rates, not an estimate of gas flux for an individual capillary.
      function transfer(oxygen: boolean) {
        function atHeight(x: number, y: number) {
          if (height === 1) return y;
          const side = y > axis(x) ? 1 : -1;
          const base = surfaceHeight(x, side);
          return side * (y - base) > 0 ? base + (y - base) * height : y;
        }
        const value = oxygen ? f.uptake : f.clearance;
        if (!value) return;
        const toBlood = oxygen ? value > 0 : value < 0;
        if (trace && oxygen !== (target === "oxygen")) return;
        const active = spaceId(target);
        // Directly adjacent spaces supply the sectioned channel. On
        // the rim, show exchange only as far as the actual lining.
        const n = trace ? 1 : Math.min(36, Math.max(10, Math.ceil(0.9 * Math.sqrt(Math.abs(value)))));
        for (let i = 0; i < n; i++) {
          const { id, t, jitter, point, sample } = crossingAt(oxygen, toBlood, position, i);
          const local = active === id;
          const highlight = local || (oxygen ? target === "oxygen" : target === "carbon");
          const radius = trace ? 1.37 : Math.min(1, t * 8, (1 - t) * 8) * (highlight ? 1.21 : 0.76);
          const gas = local ? (oxygen ? localO2 : localCO2) : oxygen ? o2 : co2;
          if (!point) {
            const point = open.pockets[id - 1].contacts[(2 * i + Number(oxygen)) % 17];
            const x = sample.x + (point.x - sample.x) * t + 0.047 * jitter * sin(i + 14 * t);
            const y = sample.y + (point.y - sample.y) * t + 0.032 * jitter * cos(i + 17 * t);
            gas.at(x, atHeight(x, y), point.z * t, 3 * time + i * 5.2, radius * 0.89);
            continue;
          }
          if (trace && point.receiving && t >= 0.92 && point.place === "blood")
            d.group.userData.receiving = cells[point.receiving - 1];
          gas.at(point.x, atHeight(point.x, point.y), point.z, 3 * time + i * 5.2, radius);
        }
      }
      transfer(true);
      transfer(false);
      o2.end();
      localO2.end();
      localCO2.end();
      individual.end();
      co2.end();
    },
  };
}
