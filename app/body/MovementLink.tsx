import { ChevronRight } from "lucide-react";
import { usePreviews } from "./gallery";
import { address } from "./depth";
import { inRightLeg } from "./movement";

export function MovementLink({ part, enter }: { part: string; enter: (view: string) => void }) {
  const muscle = inRightLeg(part);
  const pics = usePreviews(!!muscle, false);
  if (!muscle) return null;
  const image = pics["muscle-knee"];
  return (
    <button className="partMove" onClick={() => enter(address("knee", part + "~body", muscle))}>
      {image && <img src={image} alt="" />}
      <span>
        Bend knee <ChevronRight size={13} />
      </span>
    </button>
  );
}
