import { ChevronRight } from "lucide-react";
import { usePreviews } from "./gallery";
import { address } from "./depth";
import { inArm } from "./elbowStudy";
import { inRightLeg } from "./movement";

export function MovementLink({
  part,
  selected,
  walking,
  enter,
}: {
  part: string;
  selected: string;
  walking?: boolean;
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
      title={walking && !arm ? "Separate seated knee exercise" : undefined}
      onClick={() => enter(address(arm ? "elbow" : "knee", part + "~body", muscle))}
    >
      {image && <img src={image} alt="" />}
      {walking && !arm && <small aria-hidden>Seated</small>}
      <span>
        {arm ? "Bend elbow" : "Bend knee"} <ChevronRight size={13} />
      </span>
    </button>
  );
}
