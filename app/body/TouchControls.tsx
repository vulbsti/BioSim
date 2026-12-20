import { Vector3, type Camera } from "three";
import { axonCentre } from "./nerveWall";
import { soleSignal } from "./plantarSignal";
import { toeArea, footRelay, firstRelay } from "./ascendingTouch";
import { touchSignal } from "./touchSignal";
import { type Study, variant } from "./depth";
import { touchZones, type Hand } from "./touchSignal";
export function TouchControls({
  d,
  zone,
  move,
  visit,
}: {
  d: Study;
  zone: string;
  move: (s: string) => void;
  visit: (path: string) => void;
}) {
  const set = (hand: Hand, blocked: boolean) => visit(variant(d, hand + (blocked ? "-held" : ""), d.target));
  return (
    <>
      <select
        className="microscope"
        aria-label="Touch viewpoint"
        value={zone}
        onChange={(e) => move(e.target.value)}
      >
        {["Whole path", "Hand", "Wrist", "Shoulder", "Crossing", "Brain"].map((name, i) => (
          <option key={name} value={touchZones[i]}>
            {name}
          </option>
        ))}
      </select>
      {(["left", "right"] as const).map((h) => (
        <button className="depthBack" key={h} aria-pressed={d.hand === h} onClick={() => set(h, !!d.blocked)}>
          {h === "left" ? "Left hand" : "Right hand"}
        </button>
      ))}
      <button className="depthBack" onClick={() => set(d.hand!, !d.blocked)}>
        {d.blocked ? "Let through" : "Stop at wrist"}
      </button>
    </>
  );
}
function labels(d: Study, view: string) {
  const s = (d.foot ?? d.hand) === "left" ? 1 : -1;
  const side = s === 1 ? "Left" : "Right",
    other = s === 1 ? "Right" : "Left";
  const tag = (id: string, name: string, x: number, y: number, z: number, top: number, flip = false) => ({
    id,
    name,
    point: new Vector3(x, y, z),
    top,
    flip,
  });
  if (d.kind === "axon") {
    const point = (
      id: string,
      label: string,
      x: number,
      y: number,
      z: number,
      top: number,
      right = false,
    ) => {
      const p = axonCentre(x);
      return tag(id, label, p.x, p.y + y, p.z + z, top, right);
    };
    if (view === "axon-node")
      return [
        point("myelin", "Myelin", -0.171, 0.077, 0, 0.17),
        point("gates", d.blocked ? "Blocked" : "Channels", 0.023, 0.049, 0.026, 0.2, true),
        point("node", "Node", -0.01, -0.046, 0.013, 0.849),
      ];
    if (view === "axon-fibre" || view === "axon-bundle")
      return [
        point("axon", "Axon", -0.79, 0, 0.048, 0.76),
        point("node", "Middle node", 0, 0.048, 0, 0.21, true),
      ];
    return [];
  }
  if (d.foot) {
    const foot = (k: string) => d.foot + "-" + k;
    const tp = (id: string, label: string, p: Vector3, top: number, flip = false) =>
      tag(id, label, p.x, p.y, p.z, top, flip);
    if (view === "nerve-body")
      return [
        tag(
          foot("proper-plantar-digital-branches-of-medial-plantar-nerve"),
          side + " toe",
          110 * s,
          8,
          123.6,
          0.89,
        ),
        ...(d.blocked ? [tag(foot("tibial-nerve"), "Calf", 83 * s, 301, -32, 0.735)] : []),
        tag("cauda-equina", "Roots", 1 * s, 1055, -28, 0.46, true),
        tp("crossing", "Crossing", firstRelay(s), 0.236),
        tp("cortex", other + " cortex", toeArea(s), 0.12, true),
      ];
    if (view === "nerve-roots")
      return [
        tag("cord", "Cord", 0, 1155, -43, 0.17, true),
        tag("cauda-equina", "Roots", 1 * s, 1055, -28, 0.43),
        tag(foot("sciatic-nerve"), "Sciatic", 38 * s, 969, -34, 0.84, true),
      ];
    if (view === "nerve-cross" || view === "nerve-on-crossing")
      return [
        tag("cord", side + " side", -0.7 + 1.47 * s, 1544, -41, 0.82),
        tp("crossing", "Relay", firstRelay(s), 0.46),
        tag("crossing", other + " side", -0.7 - 6 * s, 1590, -22, 0.2, true),
      ];
    if (view === "nerve-cortex" || view === "nerve-on-cortex")
      return [tp("relay", "Thalamus", footRelay(s), 0.61), tp("cortex", other + " cortex", toeArea(s), 0.14)];
    return [];
  }
  if (view === "touch-body")
    return [
      tag("finger", side + " index", 310 * s, 742, 83, 0.807),
      ...(d.blocked ? [tag("median", "Wrist", 262 * s, 863, 35, 0.642)] : []),
      tag("crossing", "Crossing", 0, 1568, -30, 0.302),
      tag("cortex", other + " cortex", -0.7 - 47 * s, 1686, -38, 0.137, true),
    ];
  if (view === "touch-cross")
    return [
      tag("cord", side + " side", -0.7 + 3.3 * s, 1549, -40, 0.73),
      tag("crossing", "Relay", -0.7 + 4.1 * s, 1563, -39, 0.44),
      tag("crossing", other + " side", -0.7 - 5.7 * s, 1596, -21, 0.236, true),
    ];
  if (view === "touch-brain")
    return [
      tag("relay", "Thalamus", -0.7 - 13.8 * s, 1628, -27, 0.52),
      tag("cortex", other + " cortex", -0.7 - 47 * s, 1686, -38, 0.141, true),
    ];
  return [];
}
export function TouchLabels({ d, zone, choose }: { d: Study; zone: string; choose: (id: string) => void }) {
  return (
    <>
      {labels(d, zone).map((a, i) => (
        <button
          key={a.name}
          className="axisSource touchTag"
          data-tap={i}
          data-point={a.id}
          aria-pressed={a.id === d.target}
          aria-label={"Inspect " + a.name.toLowerCase()}
          onClick={() => choose(a.id)}
        >
          <i />
          <b>{a.name}</b>
        </button>
      ))}
    </>
  );
}
export function alignTouch(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: Camera,
  d: Study,
  zone: string,
  t: number,
) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    rows = labels(d, zone);
  const cue = touchSignal(t, d.hand ?? "left", !!d.blocked);
  const target =
    d.kind === "axon"
      ? t >= 0.444 && (d.blocked || t < 0.587)
        ? zone === "axon-node"
          ? "gates"
          : "node"
        : "axon"
      : d.foot
        ? soleSignal(t, d.foot, !!d.blocked).branch
        : cue.stopped
          ? "median"
          : cue.cortex
            ? "cortex"
            : cue.thalamus
              ? "relay"
              : cue.medulla
                ? "crossing"
                : t > 0.47
                  ? "cord"
                  : t < 0.18
                    ? "finger"
                    : "";
  for (const tag of board.querySelectorAll<HTMLButtonElement>(".touchTag")) {
    const a = rows[Number(tag.dataset.tap)];
    if (!a) continue;
    const pos = a.point.project(camera);
    tag.hidden = h < 138 || Math.abs(pos.x) > 0.965 || Math.abs(pos.y) > 0.965 || Math.abs(pos.z) > 1;
    if (tag.hidden) continue;
    const x = w * (1 + pos.x) * 0.5,
      y = h * (1 - pos.y) * 0.5;
    const left = ((d.foot ?? d.hand) === "left") === a.flip;
    const r = Math.min(w * 0.38, Math.max(112, h * 0.382)),
      tw = tag.offsetWidth;
    const tx = left ? Math.max(3, w / 2 - r - tw) : Math.min(w - tw - 3, w / 2 + r);
    const ty = a.top * h;
    tag.dataset.lit = String(target === a.id);
    tag.style.left = canvas.offsetLeft + tx + "px";
    tag.style.top = canvas.offsetTop + ty + "px";
    const line = tag.firstElementChild as HTMLElement,
      from = tx + (left ? tw : 0);
    line.style.left = left ? "100%" : "0";
    line.style.width = Math.hypot(x - from, y - ty) + "px";
    line.style.transform = "rotate(" + Math.atan2(y - ty, x - from) + "rad)";
  }
}
