import { address, studyFor, type Study, type StudyKind } from "./depth";
import type { Region } from "./organs";
import type { Case } from "./model";
import { samples, isletAt } from "./pancreasSites";
import { ductInlet } from "./pancreaticDuct";
import { depthAt } from "./pancreaticSlice";
import { hepaticBranches, namedBranch, portalGroup } from "./hepaticBranches";
import type { InteriorScene } from "./tissue";
import { liverReadings } from "./liverConnections";
import { pancreasReadings } from "./pancreasConnections";
import { renalIllustration } from "./kidneyAtlas";
import { Vector3 } from "three";
import type { Detail } from "./explore";

// Only atlas-space sections can replace the organ in the whole body.
// Use the close view's address and pick IDs. Scope determines the camera.
export const sectionFor = (organ?: Region | null) =>
  organ === "pancreas"
    ? "pancreas-cut"
    : organ === "liver"
      ? "liver-cut"
      : organ === "bladder"
        ? "reservoir"
        : organ === "kidneys"
          ? "kidney"
          : undefined;
export const inAtlas = (kind?: StudyKind) =>
  kind === "liver-cut" ? "liver" : kind === "pancreas-cut" ? "pancreas" : undefined;
export function bodySection(organ: Region | null, view: string, id: Case) {
  const kind = sectionFor(organ);
  if (!kind || view.split("~")[0] !== kind) return;
  const scene = studyFor(organ, view, id);
  if (scene?.kind !== kind) return;
  const role = scene.targetGroup ?? scene.target;
  if (kind === "reservoir") {
    if (!scene.target)
      scene.note =
        "Open the wall to see urine collect between the folds. Pick either inlet to follow its ureter. Try the outlet replay or empty here. You can undo the event.";
    return scene;
  }
  if (kind === "kidney") {
    if (scene.target.startsWith("pyramid-")) scene.metrics = ["urine", "gfr", "reclaimed", "adh"];
    return scene;
  }
  if (id === "meal") {
    if (kind === "liver-cut") {
      scene.metrics = liverReadings(role) ?? scene.metrics;
      if (role === "ducts") scene.scope = "Gallbladder and intestine";
    } else {
      const area: Record<string, string> = {
        juice: "pancreaticDuct",
        ductule: "pancreaticDuct",
        accessory: "pancreaticDuct",
        tissue: "body",
        hormone: "tail",
        bile: "pancreaticBile",
        outlet: "pancreaticBend",
        vein: "pancreaticV",
        artery: "pancreaticA",
      };
      scene.metrics = pancreasReadings(area[role] ?? "head") ?? scene.metrics;
      if (role === "bile") scene.scope = "Gallbladder and intestine";
    }
  }
  return scene;
}
// Match the role at the next scale. This is a representative lobule,
// not a sampled fragment of the selected atlas segment.
export function lobuleFromSection(scene: Study, view: string) {
  const role = scene.targetGroup ?? scene.target;
  const at: Record<string, string> = {
    portal: "portal",
    supply: "artery",
    ducts: "bile",
    hepatic: "central",
    tissue: "tissue",
  };
  return address("sinusoids", view, at[role] ?? "");
}
export function fromSection(scene: Study, view: string) {
  if (scene.kind === "reservoir") {
    if (scene.target.endsWith("-inlet"))
      return { label: "See ureter", short: "See ureter", view: address("ureter", view) };
    return { label: "Outlet replay", short: "Outlet replay", view: address("voiding", view) };
  }
  if (scene.kind === "kidney") {
    if (scene.target.startsWith("pyramid-") || scene.target === "ureter" || scene.target === "cups")
      return { label: "Follow urine", short: "Follow urine", view: address("ureter", view) };
    return {
      label: "One nephron",
      short: "One nephron",
      view: address("nephron", view, scene.target === "medulla" ? "duct" : "filter"),
    };
  }
  if (scene.kind === "liver-cut") {
    const tree = scene.targetGroup ?? scene.target;
    if (tree === "ducts")
      return { label: "Follow the bile", short: "Follow bile", view: address("biliary", view, "bile") };
    return { label: "Explore a lobule", short: "One lobule", view: lobuleFromSection(scene, view) };
  }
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

export function sectionLens(section: Study, drawing?: InteriorScene, selected?: Detail | null) {
  if (section.kind === "reservoir") {
    return {
      key: "section",
      kind: section.kind,
      posed: true,
      scale: 136,
      point: [0, 895, -7],
      offset: [0, 0, 0],
      direction: [0.084, 0.01, 1],
    };
  }
  if (section.kind === "kidney") {
    // HRA and the body are separate people. The line points to the
    // selected atlas kidney and the separate view uses its own frame.
    const right = section.kidneySide === "right";
    const side = drawing?.group.children.find((part) => part.visible);
    const mark = section.target.startsWith("pyramid-")
      ? side?.getObjectByName(section.target)?.userData.tip?.toArray()
      : undefined;
    const point = selected?.bounds.getCenter(new Vector3()).toArray() ?? [
      right ? -62 : 62,
      right ? 1104 : 1121,
      -24,
    ];
    return {
      key: "section",
      kind: section.kind,
      posed: true,
      scale: right ? 157 : 167,
      point,
      mark,
      offset: [0, -1, 0],
      direction: [0, 0, 1],
    };
  }
  if (section.kind === "liver-cut") {
    const offset = [-12, 1187, 32];
    const mark = drawing?.follow?.toArray();
    return {
      key: "section",
      kind: section.kind,
      posed: true,
      scale: 259,
      point: mark ?? offset,
      mark,
      offset,
      direction: [-0.17, 0.15, 1],
    };
  }
  const example = isletAt(section.target);
  const mark = example
    ? [example.x, example.y, depthAt(example.x) - 0.93]
    : section.target === "ductule"
      ? ductInlet
      : undefined;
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
export function sectionHint(section: Study) {
  if (section.kind === "reservoir") return section.target ? section.title : "Illustration";
  if (section.kind === "kidney") return (section.kidneySide === "right" ? "Right" : "Left") + " · reference";
  if (section.target.startsWith("cluster-")) return section.title.split(" · ")[0];
  const name = namedBranch(section.target);
  return section.sites.find((s) => s.id === (name?.[1] ?? section.target))?.name ?? "Tap inside";
}

export function BranchChoices({ section, compact }: { section: Study; compact?: boolean }) {
  const group = portalGroup(section.target);
  return (
    <>
      {group && (
        <optgroup label={"Same area · " + group.name}>
          {group.entries.map(([id, tree]) => (
            <option value={id} key={id}>
              {section.sites.find((x) => x.id === tree)?.name} · {id.slice(2)}
            </option>
          ))}
        </optgroup>
      )}
      {section.sites.slice(2).map((s) => (
        <optgroup key={s.id} label={s.name}>
          {hepaticBranches
            .filter((x) => x[1] === s.id && !group?.entries.includes(x))
            .map(([key, , name]) => (
              <option key={key} value={key}>
                {compact ? key.slice(2) + " · " + name : name + " · " + key.slice(2)}
              </option>
            ))}
        </optgroup>
      ))}
    </>
  );
}
export function SectionPicker({ section, choose }: { section: Study; choose: (id: string) => void }) {
  const liver = section.kind === "liver-cut";
  const renal = section.kind === "kidney";
  const right = section.kidneySide === "right";
  const title =
    section.kind === "reservoir"
      ? "Open bladder"
      : renal
        ? right
          ? "Right kidney"
          : "Left kidney"
        : liver
          ? "Open liver"
          : "Open pancreas";
  return (
    <select
      aria-label={"Inspect " + title.toLowerCase()}
      value={section.target}
      onChange={(e) =>
        choose(
          renal && e.target.value === "swap"
            ? address("kidney", "surface~kidney-" + (right ? "left" : "right"))
            : address(section.kind, section.parent, e.target.value),
        )
      }
    >
      <option value="">{title}</option>
      {renal && <option value="swap">{right ? "See left kidney" : "See right kidney"}</option>}
      {section.sites.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
      {renal ? (
        !renalIllustration() && (
          <optgroup label="Renal pyramids">
            {Array.from({ length: right ? 10 : 11 }, (_, i) => (
              <option key={i} value={"pyramid-" + (i + 1)}>
                Pyramid {i + 1}
              </option>
            ))}
          </optgroup>
        )
      ) : section.kind === "reservoir" ? null : liver ? (
        <BranchChoices section={section} compact />
      ) : (
        <optgroup label="Illustrative islets">
          {samples.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </optgroup>
      )}
    </select>
  );
}

// The body stays in its current pose. This is a second view of a
// representative internal scene, separate from an in-place wall cut.
export function activitySample(organ: Region, id: Case, carbs: boolean, pin: string) {
  const site =
    organ === "heart" && (id === "run" || id === "heat")
      ? {
          kind: "chambers" as const,
          name: "Chambers",
          point: [22, 1293, 20],
          scale: 155,
          offset: [-3, -21, -1],
          direction: [0.37, 0.88, 0.39],
        }
      : organ === "pancreas" && id === "meal"
        ? { kind: "islet" as const, name: "Islet", point: [17, 1118, 20], scale: 220 }
        : organ === "liver" && id === "meal" && carbs
          ? { kind: "lobule" as const, name: "Glycogen", point: [-78.4, 1195.1, 79.8], scale: 103 }
          : null;
  if (!site) return;
  const prefix = site.kind + ".";
  const target = pin.startsWith(prefix) ? pin.slice(prefix.length) : "";
  // Use the branching islet for orientation before opening a single
  // channel. Keep its peripheral cells selectable on entry, too.
  const view = site.kind === "islet" ? "islet~~" + target + "~network" : address(site.kind, "", target);
  const study = studyFor(organ, view, id);
  if (!study) return;
  return {
    lens: { ...site, kind: study.kind, key: "section", companion: true, posed: true },
    study,
    view,
    pin: study.target ? prefix + study.target : "",
  };
}
