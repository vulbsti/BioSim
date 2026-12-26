import { ChevronRight } from "lucide-react";
import { usePreviews } from "./gallery";
import { address } from "./depth";
import { inArm } from "./elbowStudy";
import { inRightLeg } from "./movement";

export function MovementLink({
  part,
  selected,
  enter,
}: {
  part: string;
  selected: string;
  enter: (view: string) => void;
}) {
  const arm = inArm(selected),
    muscle = arm?.target ?? inRightLeg(selected);
  const pics = usePreviews(!!muscle, false);
  if (!muscle) return null;
  const image = pics[arm ? "muscle-elbow" : "muscle-knee"];
  return (
    <button
      className="partMove"
      onClick={() => enter(address(arm ? "elbow" : "knee", part + "~body", muscle))}
    >
      {image && <img src={image} alt="" />}
      <span>
        {arm ? "Bend elbow" : "Bend knee"} <ChevronRight size={13} />
      </span>
    </button>
  );
}
