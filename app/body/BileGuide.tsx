import { useId, useMemo, useSyncExternalStore } from "react";
import type { SceneClock } from "./SceneReplay";
import { sacLevel, sacSection, sacScale } from "./gallbladderProfile";

const origin = sacSection(0);
const rows = Array.from({ length: 87 }, (_, i) => sacSection((i * 59.59) / 86));
const upper = rows.map((q) => [q[1], -q[2] - q[4]]).join(" ");
const lower = rows
  .map((q) => [q[1], -q[2] + q[12]])
  .reverse()
  .join(" ");
// Project the bend onto the cut face so both ducts can be seen.
function guide(h: number, scale: number) {
  const q = sacSection(h);
  if (h > 0) return [30 - h * scale, -origin[2] + scale * (origin[2] - q[2])];
  return [q[1] - h * 0.33, -q[2] - 0.28 * h];
}
const levels = Array.from({ length: 121 }, (_, i) => sacLevel(i / 120));
const shaft = levels
  .filter((h) => h < 0)
  .map((h) => guide(h, 1))
  .join(" ");
const stops = [
  ["Pouch", 0.15],
  ["Neck", 0.54],
  ["Duct", 0.848],
] as const;
export function BileGuide({ clock, reserve }: { clock: SceneClock; reserve: number }) {
  const uid = useId();
  const t = useSyncExternalStore(clock.watch, () => Math.round(clock.current * 1000)) * 0.001;
  const h = sacLevel(t),
    part = h > 8 ? 0 : h > 0 ? 1 : 2;
  const size = sacScale(reserve);
  const path = useMemo(() => levels.map((level) => guide(level, size)).join(" "), [size]);
  const [x, y] = guide(h, size);
  const [a, b] = guide(sacLevel(t < 0.98 ? t + 0.02 : t - 0.02), size);
  const angle = (Math.atan2(b - y, a - x) * 180) / Math.PI + (t < 0.98 ? 0 : 180);
  return (
    <div role="group" aria-label="Position in gallbladder" data-place={part} className="bileGuide">
      <svg viewBox="-34 -18 80 39" aria-hidden="true">
        <defs>
          <linearGradient id={uid} x1="0" y1="0" x2=".18" y2="1">
            <stop offset="0%" stopColor="#bd8c47" />
            <stop offset="30%" stopColor="#837632" />
            <stop offset="83%" stopColor="#464620" />
            <stop offset="100%" stopColor="#a97e40" />
          </linearGradient>
        </defs>
        <g
          transform={"translate(" + 30 * (1 - size) + " " + -origin[2] * (1 - size) + ") scale(" + size + ")"}
        >
          <polygon
            points={upper + " " + lower}
            stroke="#d39567"
            strokeWidth={1.12}
            fill={"url(#" + uid + ")"}
          />
        </g>
        <path
          d="M36 -15 Q43 0 36 14 L36 19"
          fill="none"
          stroke="#938f52"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        <polyline points={"30,-.64 " + shaft} fill="none" stroke="#dc995f" strokeWidth={2.15} />
        <polyline points={path} stroke="#faf2b7" strokeWidth={0.55} fill="none" strokeDasharray="1 .92" />
        <g transform={"translate(" + x + " " + y + ") rotate(" + angle + ")"}>
          <path
            d="M-3 -3 L4.1 0 -3 3 -1.8 0Z"
            strokeLinejoin="round"
            strokeWidth={2.1}
            stroke="#12222a"
            fill="#69e3d4"
          />
          <path d="M-3 -3 L4.1 0 -3 3 -1.8 0Z" fill="#81ffeb" stroke="#cefff8" strokeWidth={0.5} />
        </g>
      </svg>
      <div>
        {stops.map(([name, at], i) => (
          <button
            key={name}
            aria-label={"Travel to " + name.toLowerCase()}
            aria-current={part === i ? "location" : undefined}
            onClick={() => clock.seek(at)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
