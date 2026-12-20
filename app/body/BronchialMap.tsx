import { branches, lobes } from "./bronchialRoutes";
import { bearings, onBranch, splitStops } from "./bronchialCast";

export function BronchialRoutes({ route, choose }: { route: string; choose: (id: string) => void }) {
  return (
    <select
      className="bronchialRoutes"
      aria-label="Travel to a lung branch"
      value={route}
      onChange={(e) => choose(e.currentTarget.value)}
    >
      {lobes.map(([code, lobe]) => (
        <optgroup key={code} label={lobe + " lobe"}>
          {branches
            .filter((p) => p.lobe === lobe)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.lobe} · {p.name}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}

// The same front-facing projection for both sides, even while the
// viewer looks around. Depth contributes a little vertical separation.
function project(x: number, y: number, z: number) {
  return [x, 1384 - y + 0.3 * z] as const;
}
export function BronchialMap({ id, progress }: { id: string; progress: number }) {
  const paths = bearings();
  if (!paths) return null;
  const { eye } = onBranch(id, progress);
  const [x, y] = project(eye.x, eye.y, eye.z);
  const line = (key: string) => paths[key].map(([x, y, z]) => project(x, y, z).join(",")).join(" ");
  return (
    <svg className="bronchialMap" viewBox="-108 -33 228 181" aria-hidden="true" data-bronchus={id}>
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path stroke="#658b98" strokeWidth="8" d="M0 -17V0" />
        <g stroke="#547080" strokeWidth="4">
          {Object.keys(paths).map((k) => (
            <polyline key={k} points={line(k)} />
          ))}
        </g>
        <polyline stroke="#72ebd1" strokeWidth="5.5" points={line(id.slice(2))} />
        <circle fill="#ffd28c" stroke="#292024" strokeWidth="3.4" r="10" cx={x} cy={y} />
      </g>
    </svg>
  );
}
export function BranchStops({ id, at, move }: { id: string; at: number; move: (n: number) => void }) {
  const stops = splitStops(id);
  if (!stops) return null;
  return (
    <>
      {[0, ...stops, 100].map((u, i) => (
        <button key={u} aria-pressed={u === at} onClick={() => move(u)}>
          {["Fork", "Main", "Split", "Branch"][i]}
        </button>
      ))}
    </>
  );
}
