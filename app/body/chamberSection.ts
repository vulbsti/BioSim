import { inletRoom } from "../pulse/atrialInlets";
import { cavalVeins, pulmonaryVeins } from "./veinSites";
import * as T from "three";
import { isHead, heads, headKeys } from "../pulse/supports";
import { valveOutlets } from "./valveOutlets";
import { boundSites } from "./bloodStudy";
import { bloodRoom, type Ventricle } from "./ventricularBlood";
import type { MealBlood } from "./mealBlood";
import { traceSide, rideClock } from "./ventricularPassage";
import { valveBlood } from "./valveBlood";
import type { BodyMeshes } from "./anatomy";
import type { Study, Site } from "./depth";
import type { InteriorScene } from "./tissue";
import { atPhase, CHAMBERS, VALVES, type Chamber, type HeartCycle, type Valve } from "../simulation/heart";
import { cutAt, chamberParts, viewForValve, partId, arteryRoom } from "../pulse/section";
import { valveFor } from "../pulse/chambers";
import { leafletGroup, valveParts } from "../pulse/valveParts";
import { sectionFromBody } from "../pulse/anatomy";
import { across, midpoint } from "../pulse/valveTiming";
import { pumpSteps, pumpReading } from "./beat";

const flaps: Site[] = VALVES.flatMap((valve) => {
  const inlet = valve === "mitral" || valve === "tricuspid",
    side = valve === "mitral" || valve === "aortic" ? "left" : "right";
  return valveParts[valve].map(([id, label]) => ({
    id,
    name: label + " " + valve + (inlet ? " leaflet" : " cusp"),
    note: inlet
      ? "During filling this flap swings into the " +
        side +
        " ventricle. In ejection its edge meets " +
        (valve === "mitral" ? "the other flap" : "the other two flaps") +
        ". Tap an attached cord to find its supporting muscle."
      : "During ejection this pocket opens toward the wall of the " +
        (valve === "aortic" ? "aorta" : "pulmonary trunk") +
        ". During filling its free edge meets the other two to block the way back into the " +
        side +
        " ventricle.",
  }));
});
const sites: Site[] = [
  ...CHAMBERS.map((id) => ({
    id,
    name: pumpSteps[id].name,
    note:
      id === "lv"
        ? "Blood enters through the mitral valve. The aortic valve lets some of it out to the body. Even at the end of the squeeze, blood stays in this chamber."
        : id === "rv"
          ? "Blood enters through the tricuspid valve. The pulmonary valve lets some of it out to the lungs. The chamber still holds blood when the valve closes."
          : pumpSteps[id].text,
    color: id[0] === "r" ? "#8fcbff" : "#ff9889",
  })),
  {
    id: "aorta-lining",
    name: "Aortic wall",
    color: "#ff9889",
    note: "The aorta stretches as the left ventricle pushes blood into it. Its elastic wall recoils and keeps blood moving toward the body after the valve shuts.",
  },
  {
    id: "trunk-lining",
    name: "Pulmonary trunk wall",
    color: "#ff778e",
    note: "This artery receives blood from the right ventricle. Its wall expands as pressure rises. Blood continues toward both lungs between ejections.",
  },
  {
    id: "la-blood",
    name: "Blood in the left atrium",
    color: "#ff9889",
    note: "While the mitral valve is closed, blood arriving from the lungs collects here. When more leaves than arrives, the atrium empties.",
  },
  {
    id: "ra-blood",
    name: "Blood in the right atrium",
    color: "#ff778e",
    note: "Blood returning from the body can fill this chamber while the tricuspid valve is closed. Watch the volume fall as more goes out than comes in.",
  },
  {
    id: "lv-blood",
    name: "Blood in the left ventricle",
    color: "#ff9889",
    note: "The enlarged cells turn from the mitral valve toward the aorta. Watch how much blood remains when the outlet closes. Some stays for another beat.",
  },
  {
    id: "rv-blood",
    name: "Blood in the right ventricle",
    color: "#ff778e",
    note: "The enlarged cells turn from the tricuspid valve toward the lungs. The right ventricle keeps some blood even after the pulmonary valve closes.",
  },
  {
    id: "lv-cell",
    name: "Red cell to the body",
    color: "#ff9783",
    note: "This cell carries oxygen from the lungs. It leaves the left ventricle this beat. Some cells stay longer.",
  },
  {
    id: "rv-cell",
    name: "Red cell to the lungs",
    color: "#ff7d8e",
    note: "This cell has given up some oxygen to the body. It passes through the right heart to pick up more in the lungs.",
  },
  ...VALVES.map((id) => {
    const [, , source, end] = across[id];
    const inlet = id === "mitral" || id === "tricuspid";
    return {
      id,
      name: id[0].toUpperCase() + id.slice(1) + " valve",
      note:
        "The valve opens when pressure in the " +
        source.toLowerCase() +
        " rises above pressure in the " +
        end.toLowerCase() +
        ". " +
        (inlet
          ? "Pale cords prevent the leaflets from flipping back as the ventricle contracts."
          : "The pockets fill and meet as blood starts to push back."),
    };
  }),
  {
    id: "wall",
    name: "Muscle wall",
    note: "As the ventricles contract, their walls move inward and the spaces for blood get smaller. The thick partition separates the right and left sides.",
  },
  {
    id: "supports",
    name: "Papillary muscles and cords",
    note: "These muscles pull on the pale cords attached to the filling valves during contraction. The cords hold the leaflets in place as pressure rises.",
  },
  ...cavalVeins,
  ...pulmonaryVeins,
  ...flaps,
  ...headKeys.map((id) => ({ id, name: heads[id].name, note: heads[id].note })),
  {
    id: "ridges",
    name: "Muscle ridges",
    note: "Raised muscle bundles line both pumping chambers. Compare the finer ridges on the left with the thicker ones on the right. Watch the spaces narrow during ejection.",
  },
];
export function chamberStudy(parent: string, target: string): Study {
  const part = sites.find((s) => s.id === target);
  const valve = leafletGroup(target);
  const artery = arteryRoom(target);
  const inlet = inletRoom(target);
  const room = inlet ?? artery ?? bloodRoom(target) ?? CHAMBERS.find((k) => k === target),
    left = room?.startsWith("l");
  return {
    kind: "chambers",
    parent,
    target: part?.id ?? "",
    sites,
    title: part?.name ?? "Inside the heart",
    note:
      part?.note ??
      "Darker blood returns from the body on the right. Brighter blood arrives from the lungs on the left. This cutaway leaves the filling valves and their cords intact. Tap a cord and scrub the beat.",
    scope: valve
      ? valve + " valve · one beat"
      : inlet
        ? left
          ? "From the lungs · left atrium"
          : "From the body · right atrium"
        : isHead(target)
          ? heads[target].room === "rv"
            ? "Right ventricle · tricuspid"
            : "Left ventricle · mitral"
          : artery
            ? left
              ? "Aorta · blood to the body"
              : "Pulmonary trunk · blood to the lungs"
            : room
              ? left
                ? "Blood going to the body"
                : "Blood returning from the body"
              : "Whole heart",
    metrics: room
      ? [left ? "content" : "venousContent", left ? "saturation" : "venousSaturation", "hemoglobin"]
      : ["heartRate", "output", "strokeVolume"],
    back:
      parent === "exercise"
        ? "Back to exercise"
        : parent === "leg"
          ? "Back to blood route"
          : parent.startsWith("caval-return")
            ? "Back to veins"
            : parent.startsWith("activity")
              ? "Back to flow"
              : "Back to heart",
    opening: "Open the heart wall",
    reading: inlet
      ? () =>
          "The two rates cover the whole atrium. They compare all incoming veins with blood passing through the valve. The enlarged cells illustrate direction."
      : traceSide(target)
        ? () =>
            "The enlarged cell can be seen through the wall. Its route illustrates one passage. Drag the curve to hold it at a valve. Blood flow through that valve controls its progress."
        : valve
          ? () =>
              "Gold marks the moving edge. Teal marks where the flap attaches. Compare Filling and Ejection. The pressure and flow readings apply to the whole valve."
          : isHead(target)
            ? () =>
                "The bright ends show where this bundle attaches. The graph shows atrial minus ventricular pressure across the valve. Cord tension is not measured."
            : artery
              ? () =>
                  "The expanding lining is an illustration. Follow the pressure reading as the cell enters this artery."
              : room
                ? (f) =>
                    "The shade follows oxygen saturation. This blood carries " +
                    Math.round(left ? f.content : f.venousContent) +
                    " mL of oxygen per litre. The beat slider tracks blood volume in the chamber."
                : () =>
                    "The red cells are enlarged. Try Filling, then Ejection. Tap a flap to check the pressure across it. Blood inside the chambers is translucent.",
  };
}
export const valveIn = (key: string) => leafletGroup(key) ?? VALVES.find((v) => v === key);
export const chamberIn = (key: string): Chamber =>
  isHead(key)
    ? heads[key].room
    : (inletRoom(key) ??
      arteryRoom(key) ??
      bloodRoom(key) ??
      CHAMBERS.find((h) => h === key) ??
      (valveIn(key) === "tricuspid" || valveIn(key) === "pulmonary" ? "rv" : "lv"));
// With the arterial lining in place, keep the tips of the three
// moving cusps behind the cut at each outlet stop. The pulmonary
// bend first comes into view above 17 mm. Keep the inlet, arch and
// both ends of the slider at their original depths.
export const chamberCut = (wall: number) =>
  cutAt(wall) +
  2.77 * T.MathUtils.smoothstep(wall, 10, 23) +
  4.57 * T.MathUtils.smoothstep(wall, 23, 38) -
  7.34 * T.MathUtils.smoothstep(wall, 38, 55);
export function sectionAt(cycle: HeartCycle, side: Chamber, fill: boolean) {
  const valve: Valve = side[0] === "r" ? (fill ? "tricuspid" : "pulmonary") : fill ? "mitral" : "aortic";
  const phase = midpoint(cycle, valve);
  return phase === null ? null : { valve, phase, opening: 100 - viewForValve(valve) };
}
// Pressures and the open/closed state are sampled together. At a
// transition the surrounding interval can already contain some flow.
export function valvePressure(c: HeartCycle, phase: number, key: Valve) {
  const j = Math.min(c.samples - 1, Math.max(0, Math.floor(phase * c.samples)));
  const [up, down] = across[key];
  const before = c.pressure[up][j],
    after = c.pressure[down][j];
  return { before, after, open: !!c.open[key][j], difference: before - after };
}
export function localHeartReading(c: HeartCycle, phase: number, target: string) {
  // The whole-heart section shows both ventricular walls. With no specific
  // chamber in view, show the blood held by the pair, never a local muscle
  // measurement. A viewpoint inside one ventricle supplies that room instead.
  if (target === "wall" || target === "ridges" || target === "supports") {
    const left = pumpReading(c, phase, "lv"),
      right = pumpReading(c, phase, "rv");
    return {
      label: "Both ventricles",
      amount: Math.round(left.value + right.value) + " mL",
      stage: left.state === right.state ? left.state : "Beating",
      detail: "total blood",
    };
  }
  // The papillary muscles and their cords support the inlet valve. The
  // pressure difference belongs to that valve, just as in Chambers.
  const key = isHead(target) ? heads[target].valve : valveIn(target);
  if (!key) {
    const id = chamberIn(target);
    const info = pumpReading(c, phase, id);
    // The ventricle can be filling while the adjacent atrium empties.
    // The atrial action describes its own net volume change.
    const v = c.volume[id];
    const difference = atPhase(v, phase + 0.005) - atPhase(v, phase - 0.005);
    const stage = id.endsWith("a")
      ? difference > 0.08
        ? "Filling"
        : difference < -0.08
          ? "Emptying"
          : "Holding"
      : info.state;
    return {
      label: info.label,
      amount: Math.round(info.value) + " mL",
      stage,
      detail: info.detail,
    };
  }
  const { difference: pressure, open } = valvePressure(c, phase, key);
  const name = sites.find((s) => s.id === key)!.name;
  return {
    label: name,
    stage: open ? "Open" : "Closed",
    amount: (pressure > 0 ? "+" : "") + Math.round(pressure) + " mmHg",
    detail: "Upstream minus downstream pressure",
  };
}
// sectionFromBody recentres a private copy for close visits. Put it back
// in atlas millimetres when a visitor opens the wall in the surface view.
export const heartOrigin = new T.Vector3(20, 1332, 22);
// A marker names the material in the adjacent modelled pool. There
// are no concentration samples at individual flaps or inside a chamber.
export function valvePool(valve: Valve) {
  return valve === "tricuspid" ? "returning" : valve === "aortic" ? "arterial" : "lungs";
}

// The liquid already inside the turn can keep moving with both valves
// shut. Use the inlet pool for its identity throughout a held beat.
export function carriesMeal(levels: MealBlood, place: Ventricle | Valve) {
  const inlet = place === "rv" ? "tricuspid" : place === "lv" ? "mitral" : place;
  return levels[valvePool(inlet)] > 0;
}

// Only an open valve can carry the marker. Blood already turning
// inside a ventricle has its own marker, even after the inlet shuts.
export function markedValve(c: HeartCycle, side: Chamber, phase: number, levels?: MealBlood) {
  const sample = Math.floor(phase * c.samples) % c.samples;
  const valve = valveFor(side).find((k) => c.open[k][sample]);
  return valve && (!levels || carriesMeal(levels, valve)) ? valve : undefined;
}

export function mealPassage(study: Study, nutrient: NonNullable<Study["bloodNutrient"]>): Study["reading"] {
  const key = study.target;
  const side =
    key === "lv-blood" || key === "lv" ? "lv" : key === "rv-blood" || key === "rv" ? "rv" : undefined;
  const valve = VALVES.find((k) => k === key);
  // Keep each flap, cord, named vessel and travelling cell's own explanation.
  if (key && !side && !valve) return study.reading;
  const label = nutrient === "glucose" ? "Gold follows glucose" : "Pink follows amino acids";
  return (f) => {
    const levels = f.mealBlood[nutrient];
    if (side) {
      if (!carriesMeal(levels, side))
        return "The incoming blood has no tracer from this meal. Compare how much blood is here before and after pumping.";
      return (
        label +
        " in the plasma between enlarged red cells. The inlet can close while blood inside keeps turning. Compare the full chamber with what remains after pumping."
      );
    }
    if (valve && !carriesMeal(levels, valve))
      return "There is no tracer from this meal in the adjacent blood sample. Watch the valve open and close as the pressures change.";
    return (
      label +
      " in the plasma. Follow the liquid through an open valve. The map samples mixed blood pools at one meal minute."
    );
  };
}

export function cardiacSection(body?: BodyMeshes): InteriorScene {
  const group = new T.Group();
  const surface = body!.get("heart")!.geometry;
  const model = sectionFromBody(surface, body!.structures);
  const blood = valveBlood(model.bloodMotion);
  const linings = valveOutlets(model.bloodMotion);
  group.add(blood.group, linings.group);
  // Beyond the local roots, absorb light in the blood instead
  // of showing the page background through an open vessel.
  const deep = new T.Mesh(
    new T.SphereGeometry(150, 24, 16),
    new T.MeshBasicMaterial({ color: 0x21050b, side: T.BackSide, depthWrite: false }),
  );
  deep.renderOrder = -25;
  group.add(model.heart, model.valves.group, model.cavities, deep);
  group.visible = false;
  let inside = false;
  return {
    group,
    pick: () => undefined,
    pickPixel(renderer, scene, camera, x, y) {
      const protein = blood.pickProtein(camera, x, y);
      if (protein) return protein;
      deep.visible = false;
      blood.picking(true);
      try {
        return chamberParts[model.pick(renderer, scene, camera, x, y)] ?? undefined;
      } finally {
        blood.picking(false);
        deep.visible = inside;
      }
    },
    update(f, _dt, _breath, target, opening, phase = 0.7, _late, info) {
      if (!info?.pulse) {
        group.visible = false;
        return;
      }
      group.visible = true;
      deep.visible = inside = !!info.inRoom;
      if (info.surfaceWall && !inside) group.position.copy(heartOrigin);
      else group.position.set(0, 0, 0);
      group.quaternion.identity();
      const nutrient = info.bloodNutrient;
      const marked = !!(info.insulinBlood || nutrient);
      const side = info.inRoom ?? chamberIn(marked ? info.target : target);
      const signal = marked && (!inside || !!nutrient);
      const valve = signal
        ? markedValve(info.pulse, side, phase, nutrient ? f.mealBlood[nutrient] : undefined)
        : undefined;
      const turning =
        inside && nutrient && (side === "rv" || side === "lv")
          ? carriesMeal(f.mealBlood[nutrient], side)
          : signal && (!nutrient || !!valve);
      const tint = model.bloodMotion.tracerTint.value;
      if (nutrient === "glucose") tint.set(1, 0.72, 0.15);
      else if (nutrient === "aminoAcids") tint.set(1, 0.35, 0.55);
      else tint.set(0.095, 0.92, 0.81);
      model.bloodMotion.tracerKeys.value.set(valve ? partId(valve) : 0, turning ? partId(side) : 0);
      const trace = !inside && info.kind === "chambers" && !signal ? traceSide(target) : undefined;
      const journey = trace ? rideClock(info.pulse, trace).at(phase) : undefined;
      // Show the receiving space and its moving valve while the cell
      // crosses them. The arteries have their own lining beyond this cut.
      const active =
        journey && journey.site !== "aorta" && journey.site !== "pulmonaryArtery" ? journey.site : target;
      const focus =
        target === info.inRoom && !info.ventricularTip
          ? null
          : (chamberParts.find((part) => part === active) ?? null);
      // The reverse view uses the same wall and sinus geometry.
      // Coronary inspection supplies its own wall around these cusps.
      const room =
        info.kind === "chambers" || (info.kind === "aorta" && !info.aboveCusps) ? info.inRoom : undefined;
      const wall = info.inRoom ? 100 : 100 * (1 - opening);
      const sectionRoots = info.kind === "chambers" && !inside && !trace && opening > 0;
      const height = sectionRoots ? chamberCut(wall) : cutAt(wall);
      const rootCut = sectionRoots && height <= 50 ? height : undefined;
      blood.update(
        info.pulse,
        phase,
        info.aboveCusps ? undefined : info.inRoom,
        leafletGroup(target) ?? target,
        info.ventricularTip,
        info.withHeartCell ? group : undefined,
        info.kind === "chambers" && !signal && !info.inRoom && (opening > 0 || !!trace),
        height,
        info.withHeartCell && info.cellWindow
          ? { ...info.cellWindow, sites: boundSites(f, room === "rv" ? "venous" : "arterial") }
          : undefined,
      );
      linings.update(info.pulse, phase, room ?? trace, target, info.kind === "chambers", journey?.x, rootCut);
      model.update(
        {
          met: 1,
          gases: f,
          rootCut,
          inRoom: info.inRoom,
          outlet: info.kind === "aorta" ? "aortic" : undefined,
          externalRoot: !!info.aboveCusps,
          linedOutlet:
            room === "rv" ? "pulmonary" : room === "lv" && info.withHeartCell ? "aortic" : undefined,
        },
        info.pulse,
        phase,
        0,
        false,
        true,
        info.inRoom ?? side,
        wall,
        false,
        focus,
      );
    },
    dispose() {
      linings.dispose();
      blood.dispose();
      deep.geometry.dispose();
      deep.material.dispose();
      model.dispose();
    },
  };
}
// Enter the chamber at the other end of an inflow vessel, or expose
// the selected outlet valve. The beat itself stays exactly where it was.
export function insideHeart(view: string) {
  const [, part] = view.split("~");
  const id = part === "toLeft" ? "la" : part === "toRight" || part === "svc" || part === "ivc" ? "ra" : part;
  const valve = valveIn(id);
  const target = valve ?? CHAMBERS.find((room) => room === id) ?? "";
  return { target, opening: 100 - viewForValve(valve ?? "mitral") };
}
