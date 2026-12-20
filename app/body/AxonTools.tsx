import type { Study } from "./depth";
import { address, variant, studyFor } from "./depth";
import { nerveZoom } from "./axon";
export function AxonTools({
  d,
  zone,
  move,
  visit,
}: {
  d: Study;
  zone: string;
  move: (s: string) => void;
  visit: (s: string) => void;
}) {
  const parent = studyFor("brain", d.parent, "run")!;
  return (
    <>
      <select
        className="microscope"
        aria-label="Nerve magnification"
        value={zone}
        onChange={(e) => move(e.target.value)}
      >
        {["Nerve", "Bundle", "One fibre", "At node"].map((s, i) => (
          <option key={s} value={nerveZoom[i]}>
            {s}
          </option>
        ))}
      </select>
      <button className="depthBack" onClick={() => move(zone === "axon-node" ? "axon-fibre" : "axon-node")}>
        {zone === "axon-node" ? "One fibre" : "See node"}
      </button>
      <button
        className="depthBack pinchNose"
        aria-pressed={!!d.blocked}
        onClick={() =>
          visit(
            address(
              "axon",
              variant(parent, parent.foot! + (d.blocked ? "" : "-held"), parent.target),
              d.target,
            ),
          )
        }
      >
        {d.blocked ? "Restore node" : "Block node"}
      </button>
    </>
  );
}
