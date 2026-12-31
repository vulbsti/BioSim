import { organs, type Region } from "./organs";
import type { Detail } from "./explore";
import { SurfaceMenu } from "./SurfacePicker";
import { SectionPicker } from "./BodySection";
import type { Study } from "./depth";

// Atlas millimetres. A single frame covers a neighborhood. Selecting a
// different part within it must never move the camera.
export const regionFrames = {
  landing: { center: [38, 1180, 43], height: 197, width: 199 },
  passage: { center: [12, 1289, 4], height: 407, width: 224 },
  head: { center: [0, 1615, -12], height: 325, width: 260 },
  neck: { center: [0, 1475, 0], height: 155, width: 178 },
  thymus: { center: [0, 1372, 24], height: 244, width: 291 },
  abdomen: { center: [0, 1053, 10], height: 555, width: 490 },
} as const;
export type Area = keyof typeof regionFrames;
const locations: Partial<Record<Region, Area>> = {
  face: "head",
  brain: "head",
  pituitary: "head",
  pineal: "head",
  thyroid: "neck",
  parathyroids: "neck",
  thymus: "thymus",
  kidneys: "abdomen",
  adrenals: "abdomen",
  bladder: "abdomen",
  liver: "abdomen",
  pancreas: "abdomen",
  gallbladder: "abdomen",
  stomach: "abdomen",
  spleen: "abdomen",
  gut: "abdomen",
};
export const areaOf = (organ?: Region | null) => (organ ? locations[organ] : undefined);
export function RegionalSurface({
  organ,
  area,
  framed,
  parts,
  section,
  value,
  choose,
  esophagus,
  outlet,
  changeFrame,
  landing,
  bites,
  inspection,
  clear,
}: {
  organ: Region;
  area: Area;
  framed: boolean;
  parts: Detail[];
  section?: Study;
  value: string;
  choose: (id: string) => void;
  esophagus?: boolean;
  outlet?: { name: string; open: () => void };
  changeFrame: () => void;
  landing?: { active: boolean; change: () => void };
  bites?: { selected: number; present: number; trackBite: (name: string) => void };
  inspection?: {
    sites: { name: string; id: string }[];
    part?: { id: string };
    inspect: (id: string) => void;
  };
  clear: () => void;
}) {
  return (
    <div
      className="mealSwitch muscleChoice regionChoice"
      role="group"
      aria-label={organs[organ][0] + " in the body"}
    >
      {inspection ? (
        <select
          className="inPool inspectSwallow"
          aria-label="Inspect this swallow"
          value={inspection.part?.id ?? ""}
          onChange={(e) => inspection.inspect(e.target.value)}
        >
          <option value="">{inspection.part ? "All parts" : "Pick a part"}</option>
          {inspection.sites.map((s) => (
            <option value={s.id} key={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      ) : bites ? (
        <select
          className="inPool"
          aria-label="Inspect a bite on the body"
          value={bites.selected ? "bite-" + bites.selected : ""}
          onChange={(e) => bites.trackBite(e.target.value)}
        >
          <option value="">{bites.selected ? "All bites" : "Pick a bite"}</option>
          {Array.from({ length: bites.present }, (_, i) => (
            <option key={i} value={"bite-" + (i + 1)}>
              Bite {i + 1}
            </option>
          ))}
        </select>
      ) : (
        esophagus !== undefined && (
          <button aria-pressed={esophagus} onClick={() => choose(esophagus ? "" : "surface~esophagus")}>
            Esophagus
          </button>
        )
      )}
      {outlet && (
        <button type="button" className="pastOutlet" onClick={outlet.open}>
          {outlet.name}
        </button>
      )}
      {section ? (
        <SectionPicker section={section} choose={choose} />
      ) : (
        parts.length > 0 && <SurfaceMenu organ={organ} value={value} parts={parts} choose={choose} />
      )}
      {landing && <button onClick={landing.change}>{landing.active ? "Full passage" : "At stomach"}</button>}
      <button onClick={changeFrame}>
        {framed ? "Step back" : area === "thymus" ? "Frame chest" : "Frame " + area}
      </button>
      <button
        onClick={
          inspection?.part
            ? () => inspection.inspect("")
            : bites?.selected
              ? () => bites.trackBite("")
              : clear
        }
      >
        Clear
      </button>
    </div>
  );
}
