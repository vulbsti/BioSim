import { address, studyFor, type Study } from "./depth";
import type { Region } from "./organs";
import type { Case } from "./model";
import { samples, isletAt } from "./pancreasSites";
import { depthAt } from "./pancreaticSlice";

// Only atlas-space sections can replace the organ in the whole body.
// Use the close view's address and pick IDs. Scope determines the camera.
export const sectionFor = (organ?: Region | null) => (organ === "pancreas" ? "pancreas-cut" : undefined);
export function bodySection(organ: Region | null, view: string, id: Case) {
  const kind = sectionFor(organ);
  if (!kind || view.split("~")[0] !== kind) return;
  const scene = studyFor(organ, view, id);
  return scene?.kind === kind ? scene : undefined;
}
export function fromSection(scene: Study, view: string) {
  if (scene.kind === "pancreas-cut") {
    if (["hormone", "vein", "artery"].includes(scene.targetGroup ?? scene.target))
      return { label: "See insulin release", short: "Open islet", view: address("islet", view) };
    if (["bile", "outlet", "juice", "accessory"].includes(scene.target))
      return {
        label: "See the ducts meet",
        short: "Follow ducts",
        view: address("biliary", view, scene.target === "accessory" ? "juice" : scene.target),
      };
    return { label: "See enzyme release", short: "Open acinus", view: address("acinus", view) };
  }
}

export function sectionLens(section: Study) {
  const example = isletAt(section.target);
  const mark = example ? [example.x, example.y, depthAt(example.x) - 0.93] : undefined;
  const offset = [9, 1120, 19];
  return {
    key: "section",
    kind: section.kind,
    posed: true,
    scale: 152,
    point: mark ?? offset,
    mark,
    offset,
    direction: [0.11, 0.13, 1],
  };
}
export function SectionPicker({ section, choose }: { section: Study; choose: (id: string) => void }) {
  return (
    <select
      aria-label="Inspect open pancreas"
      value={section.target}
      onChange={(e) => choose(address(section.kind, section.parent, e.target.value))}
    >
      <option value="">Open pancreas</option>
      {section.sites.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
      <optgroup label="Illustrative islets">
        {samples.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </optgroup>
    </select>
  );
}
