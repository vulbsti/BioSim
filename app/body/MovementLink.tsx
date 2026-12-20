import { ChevronRight } from "lucide-react";
import { usePreviews } from "./gallery";
import { address } from "./depth";
import { inArm } from "./elbowStudy";
import { inRightLeg } from "./movement";

export function MovementLink({ part, enter }: { part: string; enter: (view: string) => void }) {
  const arm = inArm(part),
    muscle = arm?.target ?? inRightLeg(part);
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
