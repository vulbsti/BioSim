import { BranchLabels } from "./HeadLabels";
import { ports } from "./atrialView";
import type { Object3D } from "three";

export function inletMarks(room?: Object3D) {
  return ports.map(({ id, origin, axis }) => {
    const top = id.endsWith("Upper");
    const point = origin.clone().addScaledVector(axis, -1);
    if (room) point.applyMatrix4(room.matrixWorld);
    return [
      id,
      id.startsWith("left") ? (top ? "Left upper" : "Left lower") : top ? "Right upper" : "Right lower",
      point.x,
      point.y,
      point.z,
      top ? -0.035 : 0.055,
    ] as const;
  });
}
export function VeinLabels({ selected, choose }: { selected: string; choose: (id: string) => void }) {
  return (
    <BranchLabels
      title="Vein openings in the left atrium"
      marks={inletMarks()}
      selected={selected}
      choose={choose}
      active={(target, id) => !target || target === id}
    />
  );
}
