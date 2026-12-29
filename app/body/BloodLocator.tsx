import { useMemo, useSyncExternalStore } from "react";
import type { VesselGraph } from "../physical/vessel-flow";
import { oxygenPath } from "./circuitPath";
import { returnTime } from "./carbonStudy";
import { circuitAt } from "./circuitStudy";
import type { SceneClock } from "./SceneReplay";
import outlines from "./locations.json" with { type: "json" };

// Front view in the same coordinates as the location guide. Render
// each traced centreline separately. There is no atlas capillary
// joining the vessel ends at either side of the exchange.
const project = ({ x, y }: { x: number; y: number }) => [450 + x, 1735 - y] as const;
function trace(graph: VesselGraph) {
  const { tracks, point } = oxygenPath(graph);
  const line = (track: typeof tracks.artery) => {
    const samples = Math.max(6, Math.ceil(track.length / 7));
    return (
      "M" +
      Array.from({ length: samples + 1 }, (_, i) =>
        project(track.at(i / samples))
          .map(Math.round)
          .join(","),
      ).join(" ")
    );
  };
  return {
    point,
    artery: line(tracks.artery),
    vein: line(tracks.vein),
    fromLung: line(tracks.veinFromLung),
    toLung: line(tracks.trunk),
  };
}

export function BloodLocator({
  clock,
  graph,
  back,
  carbon,
}: {
  clock: SceneClock;
  graph: VesselGraph;
  back: () => void;
  carbon?: boolean;
}) {
  const route = useMemo(() => trace(graph), [graph]);
  useSyncExternalStore(clock.watch, clock.tick);
  const t = carbon ? returnTime(clock.current) : clock.current;
  const { id, stage } = circuitAt(t);
  const [x, y] = project(route.point(t));
  return (
    <button
      type="button"
      className="bloodLocator"
      data-stop={id}
      aria-label="Show on blood route"
      title={stage.name + " · Show on blood route"}
      onClick={back}
    >
      <svg aria-hidden="true" viewBox="76 0 748 1190">
        <path d={outlines.skin} stroke="#9fc1c0" fill="#334b5a" strokeWidth={9} />
        <path d={outlines.thighs} fill={id === "muscle" ? "#d18466" : "#6a6675"} />
        <path
          d={outlines.lungs}
          stroke="#8bbfc2"
          strokeWidth={7}
          fill={id === "lung" ? "#58adbf" : "#466a78"}
        />
        <path d={outlines.heart} fill={id === "left" || id === "right" ? "#eb735d" : "#be5a50"} />
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={19}>
          <path d={route.vein + route.toLung} stroke="#69bdff" />
          <path d={route.artery + route.fromLung} stroke="#ff9076" />
        </g>
        <g transform={"translate(" + x + "," + y + ")"} data-current="">
          <circle r={82} stroke="#1a2530" strokeWidth={29} fill="#ff9c6930" />
          <circle r={82} stroke="#ffefae" strokeWidth={15} fill="none" />
          <circle r={34} fill="#fff5c7" stroke="#682914" strokeWidth={12} />
        </g>
      </svg>
      <span>Route ↗</span>
    </button>
  );
}
