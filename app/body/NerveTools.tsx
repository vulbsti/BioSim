import { type Study, nerveVisit, variant, targetAddress } from "./depth";
import { nerveZones } from "./nerveGeometry";
import { nerveGroups, wires } from "./nerveStudy";
interface Props {
  d: Study;
  zone: string;
  move: (s: string) => void;
  visit: (s: string) => void;
}
export function NerveTools({ d, zone, move, visit }: Props) {
  const set = (side: string, held: boolean) => visit(variant(d, side + (held ? "-held" : ""), d.target));
  return (
    <>
      <select
        className="microscope"
        aria-label="Nerve viewpoint"
        value={zone}
        onChange={(e) => move(e.target.value)}
      >
        {[
          "Whole body",
          "Sole",
          "Calf",
          "Pelvis",
          "Chest",
          "Hand",
          "Spinal roots",
          "Crossing",
          "Cortex",
          "Head",
        ].map((name, i) => (
          <option key={name} value={nerveZones[i]}>
            {name}
          </option>
        ))}
        {zone.startsWith("nerve-on-") && <option value={zone}>Close-up</option>}
      </select>
      {["left", "right"].map((foot) => (
        <button
          className="depthBack"
          key={foot}
          aria-pressed={d.foot === foot}
          onClick={() => set(foot, !!d.blocked)}
        >
          {foot === "left" ? "Left foot" : "Right foot"}
        </button>
      ))}
      <button className="depthBack" onClick={() => set(d.foot!, !d.blocked)}>
        {d.blocked ? "Let through" : "Stop in calf"}
      </button>
      <button className="depthBack" onClick={() => visit(nerveVisit(d, "axon~nerves!body"))}>
        {d.target && d.target !== d.foot + "-tibial-nerve"
          ? "Inside " + d.foot + " tibial nerve"
          : "Inside nerve"}
      </button>
    </>
  );
}
export function NerveSelect({ d, zone, move, visit }: Props) {
  const here = zone === "nerve-on-" + d.target;
  return (
    <>
      <select
        className="kneeParts nerveSelect"
        aria-label="Inspect a nerve"
        value={d.target}
        onChange={(e) => visit(targetAddress(d, e.target.value))}
      >
        <option value="">All nerves</option>
        {Object.entries(nerveGroups).map(([g, label]) => (
          <optgroup key={g} label={label}>
            {d.sites
              .filter((site) => (wires[site.id]?.group ?? "central") === g)
              .map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      {d.target ? (
        <>
          <button onClick={() => move(here ? "nerve-body" : "nerve-on-" + d.target)}>
            {here ? "Full body" : "Close-up"}
          </button>
          <button onClick={() => visit(targetAddress(d, d.target))}>Clear</button>
        </>
      ) : (
        ["tibial-nerve", "sciatic-nerve", "median-nerve"].map((k, i) => (
          <button className="nerveExample" key={k} onClick={() => visit(targetAddress(d, d.foot + "-" + k))}>
            {["Tibial", "Sciatic", "Median"][i]}
          </button>
        ))
      )}
    </>
  );
}
