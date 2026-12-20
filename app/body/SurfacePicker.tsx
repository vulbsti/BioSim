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
  return (
    <select value={value} aria-label={label} onChange={(e) => choose(e.target.value)}>
      <option value="">{organ === "face" ? "Face & throat" : label}</option>
      {parts.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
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
  pulse,
}: {
  organ: Region;
  parts: Detail[];
  part: Detail | null;
  choose: (id: string) => void;
  near: boolean;
  zoom: () => void;
  ride?: boolean;
  sample?: readonly [string, string];
  reading?: import("react").ReactNode;
  pulse: string;
}) {
  const action = part?.site?.action ?? sample;
  return (
    <div className="partPick outerPick" role="group" aria-label="Inspect the surface">
      <SurfaceMenu organ={organ} value={part?.id ?? ""} parts={parts} choose={choose} />
      {!part && reading && <span className="tintKey outerTint">{reading}</span>}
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
