import { address } from "./studyAddress";
import { fromBrainInlet } from "./headSupplyStudy";
import type { Detail } from "./explore";
import type { Region } from "./organs";
function title(organ: Region) {
  if (organ === "face") return "Face & throat structures";
  return organ === "brain"
    ? "Brain regions"
    : organ === "pancreas"
      ? "Pancreas regions"
      : organ === "liver"
        ? "Liver regions"
        : organ === "heart"
          ? "Heart structures"
          : organ === "gut"
            ? "Bowel sections"
            : organ === "lungs"
              ? "Lobes & windpipe"
              : organ === "kidneys"
                ? "Kidneys & vessels"
                : organ === "thyroid"
                  ? "Lobes & isthmus"
                  : organ === "adrenals"
                    ? "Adrenal glands"
                    : organ === "thymus"
                      ? "Thymus lobes"
                      : organ === "parathyroids"
                        ? "Four parathyroids"
                        : "Surface structures";
}
export function SurfaceMenu({
  organ,
  parts,
  value,
  choose,
}: {
  organ: Region;
  parts: Detail[];
  value: string;
  choose: (id: string) => void;
}) {
  const label = title(organ);
  const groups = new Map<string, Detail[]>();
  if (organ === "face")
    for (const part of parts) {
      const id = part.id.split("~")[1] ?? "";
      const key = id.replace(/^face-(?:(?:left|right)-)?/, "");
      const group = /^(eye|eye-ring|lid|gland|drain|muscles|optic|chiasm)$/.test(key)
        ? "Eyes & tears"
        : /^(nose|conchae|ear|nasalis|nasolabial|nose-tip|procerus)$/.test(key)
          ? "Nose & ears"
          : /^(lips|tongue|gums|incisors|canines|premolars|molars|lip-ring|buccinator)$/.test(key)
            ? "Mouth & teeth"
            : /^(parotid|parotid-duct|sublingual|submandibular)$/.test(key)
              ? "Saliva"
              : /^(palate|pharynx|flap|larynx|voice)$/.test(key)
                ? "Throat & voice"
                : /masseter|pterygoid|temporalis/.test(key)
                  ? "Moving the jaw"
                  : "Expression";
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group)!.push(part);
    }
  const options = (items: Detail[]) =>
    items.map((p) => (
      <option key={p.id} value={p.id}>
        {p.name}
      </option>
    ));
  return (
    <select value={value} aria-label={label} onChange={(e) => choose(e.target.value)}>
      <option value="">{organ === "face" ? "Face & throat" : label}</option>
      {organ === "face"
        ? Array.from(groups, ([name, items]) => (
            <optgroup label={name} key={name}>
              {options(items)}
            </optgroup>
          ))
        : options(parts)}
    </select>
  );
}
export function SurfacePicker({
  organ,
  parts,
  part,
  choose,
  near,
  zoom,
  reading,
  sample,
  ride,
  menu,
  pulse,
}: {
  organ: Region;
  parts: Detail[];
  part: Detail | null;
  choose: (id: string) => void;
  near: boolean;
  zoom: () => void;
  ride?: boolean;
  menu?: import("react").ReactNode;
  sample?: readonly [string, string];
  reading?: import("react").ReactNode;
  pulse: string;
}) {
  const action = part?.site?.action ?? sample;
  const origin = organ === "brain" && part?.key === "cerebral" ? fromBrainInlet(part.id) : undefined;
  return (
    <div className="partPick outerPick" role="group" aria-label="Inspect the surface">
      {menu ?? <SurfaceMenu organ={organ} value={part?.id ?? ""} parts={parts} choose={choose} />}
      {!part && reading && <span className="tintKey outerTint">{reading}</span>}
      {origin && part && (
        <button
          className="near archOrigin"
          aria-label="From arch"
          onClick={() => choose(address("head-supply", part.id, origin))}
        >
          <span>{part.name}</span>From arch
        </button>
      )}
      {action?.[1].startsWith("#") ? (
        <a className="near surfaceLink" href={pulse + action[1]}>
          {action[0]}
        </a>
      ) : (
        action && (
          <button className="near" onClick={() => choose(action[1])}>
            {action[0]}
          </button>
        )
      )}
      {part && (
        <>
          <button onClick={zoom}>
            {part.key === "ureters"
              ? ride
                ? "Full tract"
                : "Ride wave"
              : near
                ? "Back to position"
                : "Close-up"}
          </button>
          <button onClick={() => choose("")}>Clear</button>
        </>
      )}
    </div>
  );
}
