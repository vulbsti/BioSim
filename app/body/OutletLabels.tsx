import { Mesh, type Object3D } from "three";
import { v3 } from "./tissue";
import { BranchLabels } from "./HeadLabels";
import { cuspNames } from "./pulmonaryOutletStudy";

export function trunkMarks(root: boolean, room?: Object3D) {
  const points = root ? [v3(-3, 4, 21), v3(11, 0, 29), v3(10, 0, 14)] : [v3(-10, 25, -21), v3(16, 27, -25)];
  return points.map((point, i) => {
    if (root && room) {
      const cusp = room.getObjectByName(cuspNames[i][0]);
      if (cusp instanceof Mesh) cusp.getVertexPosition(cusp.geometry.userData.label, point);
    }
    if (room) point.applyMatrix4(room.matrixWorld);
    const [id, text] = root ? cuspNames[i] : i === 0 ? ["rightA", "Right artery"] : ["leftA", "Left artery"];
    return [
      id,
      text,
      point.x,
      point.y,
      point.z,
      root ? undefined : -0.107,
      root ? { side: i === 0 ? -1 : 1, row: [0.59, 0.63, 0.22][i] } : undefined,
    ] as const;
  });
}
export function OutletLabels({
  root,
  selected,
  choose,
}: {
  root: boolean;
  selected: string;
  choose: (id: string) => void;
}) {
  return (
    <BranchLabels
      selected={selected}
      choose={choose}
      marks={trunkMarks(root)}
      title={root ? "Three pulmonary cusps" : "Branches of the pulmonary trunk"}
      active={(focus, id) => !focus || focus === id}
    />
  );
}
