import { Vector3, type PerspectiveCamera } from "three";
import { onSupplyPath } from "./headSupplyStudy";
const marks = [
  ["rightArm", "Right arm", -151, 1334, -18],
  ["leftArm", "Left arm", 151, 1334, -18],
  ["brain", "Brain supply", -39, 1628, 29],
  ["heart", "Left heart", 40, 1292, 33],
] as const;
type Label = [string, string, number, number, number, number?, { side: number; row: number }?];
type Pointers = ReadonlyArray<Readonly<Label>>;
type Props = { selected: string; choose: (id: string) => void };
export function HeadLabels(props: Props) {
  return <BranchLabels {...props} title="Trace a destination" marks={marks} active={onSupplyPath} />;
}
export function BranchLabels({
  selected,
  choose,
  title,
  marks,
  active,
}: Props & { title: string; marks: Pointers; active: (target: string, id: string) => boolean }) {
  return (
    <div className="headMarks" data-branch={selected} role="group" aria-label={title}>
      {marks.map(([id, text]) => (
        <div key={id} data-destination={id} data-dim={!active(selected, id)} hidden>
          <svg aria-hidden="true">
            <path />
            <circle r="2.6" />
          </svg>
          <button type="button" aria-pressed={selected === id} onClick={() => choose(id)}>
            {text}
          </button>
        </div>
      ))}
    </div>
  );
}
export function alignHead(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera,
  keys: Pointers = marks,
) {
  const panel = board.querySelector<HTMLElement>(".headMarks");
  if (!panel) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  panel.style.left = canvas.offsetLeft + "px";
  panel.style.top = canvas.offsetTop + "px";
  panel.style.width = w + "px";
  panel.style.height = h + "px";
  const rows: [number, number][] = [];
  for (const [id, , a, b, c, offset, dock] of keys) {
    const node = panel.querySelector<HTMLElement>('[data-destination="' + id + '"]');
    if (!node) continue;
    const focus = panel.dataset.branch ?? "";
    const anchor =
      id === "brain"
        ? ["leftHead", "carotid"].includes(focus)
          ? new Vector3(39, 1628, 29)
          : ["arm", "rightSub", "leftBack", "rightBack", "rear"].includes(focus)
            ? new Vector3(0, 1590, -14)
            : new Vector3(a, b, c)
        : new Vector3(a, b, c);
    const mark = anchor.project(camera);
    const x = ((1 + mark.x) * w) / 2,
      y = ((1 - mark.y) * h) / 2;
    node.hidden = mark.z > 1 || mark.z < 0 || x < 4 || x > w - 4 || y < 1 || y > h - 1;
    if (node.hidden) continue;
    const label = node.querySelector("button")!,
      side = dock?.side ?? (x < w / 2 ? -1 : 1);
    const i = w < 510 ? 3 : w * 0.067;
    const left = side < 0 ? i : w - i - label.offsetWidth;
    const base = Math.max(
      17,
      Math.min(
        h - 17,
        dock
          ? h * dock.row
          : y +
              (offset !== undefined
                ? offset * h
                : id === "heart"
                  ? h * 0.09
                  : id === "brain"
                    ? 0
                    : -h * 0.135),
      ),
    );
    const tx = left + (side < 0 ? label.offsetWidth : 0);
    if (
      !dock &&
      (rows.some(([q, r]) => Math.abs(q - tx) < 80 && Math.abs(r - base) < 34) ||
        (Math.abs(x - tx) < 12 && Math.abs(base - y) < 18))
    ) {
      node.hidden = true;
      continue;
    }
    rows.push([tx, base]);
    label.style.left = left + "px";
    label.style.top = base - label.offsetHeight / 2 + "px";
    node.querySelector("path")!.setAttribute("d", `M${tx} ${base} L${x} ${y}`);
    const dot = node.querySelector("circle")!;
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
  }
}
