import { BranchLabels } from "./HeadLabels";
import { cavae } from "./cavalView";
import { ports } from "./atrialView";
import type { Object3D } from "three";

export function inletMarks(room?: Object3D, right = false) {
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
}: {
  right?: boolean;
  selected: string;
  choose: (id: string) => void;
}) {
  return (
    <BranchLabels
      title={right ? "Vein openings in the right atrium" : "Vein openings in the left atrium"}
      marks={inletMarks(undefined, right)}
      selected={selected}
      choose={choose}
      active={(target, id) => !target || target === id}
    />
  );
}
