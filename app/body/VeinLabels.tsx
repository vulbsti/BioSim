import { BranchLabels } from "./HeadLabels";
import type { rightLining } from "./rightAtrium";
import { lateralSites } from "./atrialMuscle";
import { cavae } from "./cavalView";
import { ports } from "./atrialView";
import type { Object3D } from "three";

export function inletMarks(room?: Object3D, right = false, wall = false) {
  if (wall)
    return lateralSites.map(({ id, label, point }, i) => {
      const lining = room?.getObjectByName("Atrial lining") as ReturnType<typeof rightLining> | undefined;
      const p = lining?.pins[i]() ?? point.clone();
      if (room) p.applyMatrix4(room.matrixWorld);
      return [id, label, p.x, p.y, p.z, i === 0 ? -0.09 : 0.08] as const;
    });
  return (right ? cavae : ports).map(({ id, origin, axis }) => {
    const top = id === "upper" || id.endsWith("Upper");
    const point = origin.clone().addScaledVector(axis, -1);
    if (room) point.applyMatrix4(room.matrixWorld);
    return [
      id,
      right
        ? top
          ? "From above"
          : "From below"
        : id.startsWith("left")
          ? top
            ? "Left upper"
            : "Left lower"
          : top
            ? "Right upper"
            : "Right lower",
      point.x,
      point.y,
      point.z,
      right ? (top ? 0.094 : -0.094) : top ? -0.035 : 0.055,
    ] as const;
  });
}
export function VeinLabels({
  selected,
  choose,
  right = false,
  wall = false,
}: {
  wall?: boolean;
  right?: boolean;
  selected: string;
  choose: (id: string) => void;
}) {
  return (
    <BranchLabels
      title={
        wall
          ? "Muscle in the right atrium"
          : right
            ? "Vein openings in the right atrium"
            : "Vein openings in the left atrium"
      }
      marks={inletMarks(undefined, right, wall)}
      selected={selected}
      choose={choose}
      active={(target, id) => !target || target === id}
    />
  );
}
