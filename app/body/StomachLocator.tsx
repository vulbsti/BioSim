import { useId, useMemo, type PointerEvent } from "react";
import { stomachProfile, type gastricState } from "./gastric";
import { poolLevel, stomachEye } from "./stomachCavity";

const profile = stomachProfile();
const bowl = profile.filter((s) => s.inBowl);
function edge(points: typeof profile) {
  return points
    .map((s) => s.a)
    .concat(points.map((s) => s.b).reverse())
    .map((p) => p.x.toFixed(1) + "," + (-p.y).toFixed(1))
    .join(" ");
}
const outline = edge(profile),
  chamber = edge(bowl);

// These are frontal positions of the same camera used by the inlet
// slider. The separate straightened outlet has no equivalent coordinate.
function routeAt(fill: number) {
  return Array.from({ length: 101 }, (_, i) => {
    const { eye } = stomachEye(i / 100, fill);
    return { x: eye.x, y: -eye.y };
  });
}

export function StomachLocator({
  load,
  position,
  move,
}: {
  load: ReturnType<typeof gastricState>;
  position: number;
  move: (n: number) => void;
}) {
  const id = useId(),
    route = useMemo(() => routeAt(load.fill), [load.fill]);
  const at = route[Math.max(0, Math.min(100, Math.round(position)))];
  const level = -poolLevel(load.fill);
  const step =
    position < 25
      ? "At inlet"
      : position < 71
        ? "By folds"
        : load.amountVisible
          ? "Over pool"
          : "Below folds";
  function point(event: PointerEvent<SVGSVGElement>) {
    const svg = event.currentTarget,
      frame = svg.getScreenCTM();
    if (!frame) return;
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(frame.inverse());
    let best = Infinity,
      closest = 0;
    for (const [i, p] of route.entries()) {
      const d = (p.x - local.x) ** 2 + (p.y - local.y) ** 2;
      if (d < best) {
        best = d;
        closest = i;
      }
    }
    move(closest);
  }
  return (
    <svg
      className="stomachLocator"
      viewBox="-123 -92 200 172"
      role="slider"
      aria-label="Position on stomach map"
      tabIndex={0}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      aria-valuetext={step + " · " + Math.round(position) + "%"}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        point(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e);
      }}
      onKeyDown={(e) => {
        const jump = (
          {
            Home: 0,
            End: 100,
            ArrowUp: position + 2,
            ArrowRight: position + 2,
            ArrowLeft: position - 2,
            ArrowDown: position - 2,
          } as Record<string, number>
        )[e.key];
        if (jump === undefined) return;
        e.preventDefault();
        e.stopPropagation();
        move(Math.max(0, Math.min(100, jump)));
      }}
    >
      <title>{step} · Drag along the path to move inside</title>
      <defs>
        <clipPath id={id + "-pool"}>
          <polygon points={chamber} />
        </clipPath>
        <radialGradient id={id + "-wall"} cx=".7" cy=".43">
          <stop stopColor="#572627" />
          <stop offset="1" stopColor="#a54941" />
        </radialGradient>
      </defs>
      <polygon
        points={outline}
        stroke="#ef9182"
        strokeLinejoin="round"
        strokeWidth="7"
        fill={"url(#" + id + "-wall)"}
      />
      <g clipPath={"url(#" + id + "-pool)"}>
        {[0.17, 0.32, 0.48, 0.67, 0.82].map((u, i) => (
          <polyline
            key={i}
            fill="none"
            stroke="#ffb498"
            strokeWidth="2.4"
            opacity=".36"
            points={bowl
              .map(
                ({ a, b }) =>
                  (a.x + (b.x - a.x) * u).toFixed(1) + "," + (-(a.y + (b.y - a.y) * u)).toFixed(1),
              )
              .join(" ")}
          />
        ))}
        {load.amountVisible && (
          <rect
            x="-64"
            y={level}
            width="136"
            height="106"
            fill={load.water ? "#55bcd4" : "#ffad48"}
            opacity=".86"
            stroke={load.water ? "#cbfaff" : "#ffe3aa"}
            strokeWidth="3"
          />
        )}
      </g>
      <polyline
        points={route.map((p) => p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" ")}
        stroke="#f7f9f9"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeDasharray="3 8"
        fill="none"
      />
      <circle cx={at.x} cy={at.y} r="15" stroke="#12262a" strokeWidth="5" fill="#72ecde" />
      <circle cx={at.x} cy={at.y} r="6.4" fill="#193339" />
    </svg>
  );
}
