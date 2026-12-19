import { BranchLabels } from "./HeadLabels";
import { lungPath } from "./pulmonaryStudy";
export const arteryMarks = [
  ["rightA", "Right artery", -40, 1350, -18, -0.17],
  ["leftA", "Left artery", 54, 1348, -32, -0.17],
  ["rv", "Ventricle", -4, 1286, 54, -0.043],
  ["trunk", "Trunk", 29, 1355, 30, 0.14],
] as const;
export const venousMarks = [
  ["leftUpper", "Left upper", 42, 1334, -12, -0.21],
  ["rightUpper", "Right upper", -26, 1325, -6, -0.21],
  ["leftLower", "Left lower", 51, 1304, -28, 0.075],
  ["rightLower", "Right lower", -23, 1292, -20, 0.075],
] as const;
export function PulmonaryLabels({
  selected,
  choose,
  back,
}: {
  selected: string;
  choose: (id: string) => void;
  back: boolean;
}) {
  return (
    <BranchLabels
      selected={selected}
      choose={choose}
      title={back ? "Veins entering the left atrium" : "Follow pulmonary arteries"}
      marks={back ? venousMarks : arteryMarks}
      active={lungPath}
    />
  );
}
