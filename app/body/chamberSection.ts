import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import type { Study, Site } from "./depth";
import type { InteriorScene } from "./tissue";
import { CHAMBERS, VALVES, type Chamber, type HeartCycle, type Valve } from "../simulation/heart";
import { parts, viewForValve } from "../pulse/section";
import { sectionFromBody } from "../pulse/anatomy";
import { across, midpoint } from "../pulse/valveTiming";
import { pumpSteps, pumpReading } from "./beat";

const sites: Site[] = [
  ...CHAMBERS.map((id) => ({
    id,
    name: pumpSteps[id].name,
    note: pumpSteps[id].text,
    color: id[0] === "r" ? "#8fcbff" : "#ff9889",
  })),
  ...VALVES.map((id) => {
    const [, , source, end] = across[id];
    const inlet = id === "mitral" || id === "tricuspid";
    return {
      id,
      name: id[0].toUpperCase() + id.slice(1) + " valve",
      note:
        "The pressure difference runs from the " +
        source.toLowerCase() +
        " to the " +
        end.toLowerCase() +
        ". Positive pressure across the valve favors opening. " +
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
    name: "Papillary muscles",
    note: "These muscles pull on the pale cords attached to the filling valves during contraction. The cords hold the leaflets in place as pressure rises.",
  },
  {
    id: "ridges",
    name: "Muscle ridges",
    note: "These raised bundles line the ventricles. Follow them as the space narrows during ejection and widens during filling.",
  },
];
export function chamberStudy(parent: string, target: string): Study {
  const part = sites.find((s) => s.id === target);
  return {
    kind: "chambers",
    parent,
    target: part?.id ?? "",
    sites,
    title: part?.name ?? "Inside the heart",
    note:
      part?.note ??
      "Drag through one beat. As each lower chamber fills, follow the valve that lets blood in. Switch to ejection to see blood leave through a different valve.",
    scope: "Whole heart",
    metrics: ["heartRate", "output", "strokeVolume"],
    back: parent.startsWith("caval-return")
      ? "Back to veins"
      : parent.startsWith("activity")
        ? "Back to flow"
        : "Back to heart",
    opening: "Open the heart wall",
    reading: () =>
      "The smaller clock shows one slowed heartbeat. Filling and Ejection change the cut to expose the valves. The body clock below stays at the same instant.",
  };
}
export const valveIn = (key: string) => VALVES.find((v) => v === key);
export const chamberIn = (key: string): Chamber =>
  CHAMBERS.find((h) => h === key) ?? (key === "tricuspid" || key === "pulmonary" ? "rv" : "lv");
export function sectionAt(cycle: HeartCycle, side: Chamber, fill: boolean) {
  const valve: Valve = side[0] === "r" ? (fill ? "tricuspid" : "pulmonary") : fill ? "mitral" : "aortic";
  const phase = midpoint(cycle, valve);
  return phase === null ? null : { valve, phase, opening: 100 - viewForValve(valve) };
}
export function localHeartReading(c: HeartCycle, phase: number, target: string) {
  const key = valveIn(target);
  if (!key) {
    const info = pumpReading(c, phase, chamberIn(target));
    return {
      label: info.label,
      amount: Math.round(info.value) + " mL",
      stage: info.state,
      detail: info.detail,
    };
  }
  const j = Math.min(c.samples - 1, Math.floor(phase * c.samples)),
    [up, down] = across[key];
  const pressure = c.pressure[up][j] - c.pressure[down][j];
  const name = sites.find((s) => s.id === key)!.name;
  return {
    label: name,
    stage: c.open[key][j] ? "Open" : "Closed",
    amount: (pressure > 0 ? "+" : "") + Math.round(pressure) + " mmHg",
    detail: "Upstream minus downstream pressure",
  };
}
export function cardiacSection(body?: BodyMeshes): InteriorScene {
  const group = new T.Group();
  const surface = body!.get("heart")!.geometry;
  const model = sectionFromBody(surface, body!.structures);
  group.add(model.heart, model.valves.group, model.cavities);
  group.visible = false;
  return {
    group,
    pick: () => undefined,
    pickPixel(renderer, scene, camera, x, y) {
      const id = model.pick(renderer, scene, camera, x, y);
      return parts[id] ?? undefined;
    },
    update(_f, _dt, _breath, target, opening, phase = 0.7, _late, info) {
      if (!info?.pulse) {
        group.visible = false;
        return;
      }
      group.visible = true;
      const focus = parts.find((part) => part === target) ?? null;
      model.update(
        { met: 1 },
        info.pulse,
        phase,
        0,
        false,
        true,
        chamberIn(target),
        100 * (1 - opening),
        false,
        focus,
      );
    },
    dispose() {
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
