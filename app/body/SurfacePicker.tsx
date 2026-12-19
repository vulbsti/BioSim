import type { Detail } from "./explore";
import type { Region } from "./organs";
export function SurfacePicker({
  organ,
  parts,
  part,
  choose,
  near,
  zoom,
  reading,
}: {
  organ: Region;
  parts: Detail[];
  part: Detail | null;
  choose: (id: string) => void;
  near: boolean;
  zoom: () => void;
  reading?: string;
}) {
  const action = part?.site?.action;
  const label =
    organ === "gut"
      ? "Bowel sections"
      : organ === "lungs"
        ? "Lobes & windpipe"
        : organ === "kidneys"
          ? "Kidneys & vessels"
          : "Surface structures";
  return (
    <div className="partPick outerPick" role="group" aria-label="Inspect the surface">
      <select value={part?.id ?? ""} aria-label={label} onChange={(e) => choose(e.target.value)}>
        <option value="">{label}</option>
        {parts.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      {!part && reading && <span className="tintKey outerTint">{reading}</span>}
      {action && (
        <button className="near" onClick={() => choose(action[1])}>
          {action[0]}
        </button>
      )}
      {part && (
        <>
          <button onClick={zoom}>{near ? "Back to position" : "Close-up"}</button>
          <button onClick={() => choose("")}>Clear</button>
        </>
      )}
    </div>
  );
}
