import { useRef, type MouseEvent } from "react";
import { ChevronRight } from "lucide-react";
import * as T from "three";
import { artery } from "../pulse/artery";
import { captions } from "../pulse/coronary";
import { bedParts } from "./arteriole";
import { muscleBed } from "./heartMuscleFlow";
import { branchPair, isBedPart, type ArteryExample, type PairPart } from "./arteryComparison";
import { coronaryMotion } from "./coronaryTiming";
import type { HeartCycle } from "../simulation/heart";
import type { Frame } from "./model";
import type { InteriorScene } from "./tissue";

// The example scan has no named branch. Keep both callouts on the
// heart as a whole and keep all atlas arteries unchanged.
const sections = [
  {
    key: "branch",
    kind: "branch",
    region: "heart",
    point: [18, 1337, 39],
    scale: 4.72,
    offset: [-0.27, 0.015, 0],
    direction: [-0.11, 0.1, 1],
  },
  {
    key: "supply",
    kind: "supply",
    region: "heart",
    point: [29, 1314, 38],
    scale: 15.64,
    offset: [0, 0.1, 0],
  },
] as const;
export function coronaryWindows() {
  const upstream = artery(),
    downstream = muscleBed();
  // Keep individual discs legible at phone scale against the dark lining.
  const cells = upstream.group.getObjectByName("blood") as T.InstancedMesh<
    T.BufferGeometry,
    T.MeshStandardMaterial
  >;
  cells.material.emissive.setHex(0xbb1521);
  cells.material.emissiveIntensity = 0.47;
  cells.material.color.setHex(0xef302b);
  const fill = new T.DirectionalLight(0xffdec8, 1.38);
  fill.position.set(0.18, -0.6, 1);
  upstream.group.add(fill);
  const cameras = sections.map(() => new T.PerspectiveCamera());
  const views = sections.map((s, i) => ({ ...s, saveLens: cameras[i] }));
  const first: InteriorScene = {
    group: upstream.group,
    update() {},
    pick: (ray) => upstream.pick(ray) ?? undefined,
    dispose: upstream.dispose,
  };
  const second: InteriorScene = { ...downstream, update() {} };
  let travel = 0;
  return {
    views,
    get: (kind: (typeof sections)[number]["kind"]) => (kind === "branch" ? first : second),
    pick(index: number, x: number, y: number) {
      const ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), cameras[index]);
      const hit = index ? downstream.pick(ray) : upstream.pick(ray);
      return hit && (index ? Object.hasOwn(bedParts, hit) : Object.hasOwn(captions, hit))
        ? (hit as PairPart)
        : null;
    },
    pose(
      f: Frame,
      trial: ArteryExample,
      part: PairPart | null,
      phase: number,
      dt: number,
      cycle: HeartCycle | null,
    ) {
      const pair = branchPair(f, trial);
      const sample = pair.finding ?? pair.open;
      const t = cycle ? coronaryMotion(cycle, 0, phase) : phase;
      const progress = pair.open.supply > 0 ? (t * sample.supply) / pair.open.supply : 0;
      travel += dt * 1.65 * (1 + 0.48 * Math.cos(2 * Math.PI * (phase - 0.61))) * sample.supply;
      upstream.update(sample, travel, "length", 100, isBedPart(part) ? null : part);
      downstream.pose(sample, 0, phase, isBedPart(part) ? part : "", progress, t);
    },
    dispose() {
      upstream.dispose();
      downstream.dispose();
    },
  };
}

const hints: Record<PairPart, string> = {
  cap: "A thin cover separates this deposit from blood.",
  plaque: "The deposit pushes into the passage.",
  muscle: "Muscle in the wall can change its width.",
  lining: "Blood touches this thin inner layer.",
  outer: "The outer tissue supports the artery.",
  blood: "Blood flows toward the muscle.",
  erythrocyte: "These cells carry oxygen to the muscle.",
  capillary: "Tiny vessels feed the beating fibres.",
  myocardium: "The fibres shorten on each beat.",
  venule: "This small vein collects returning blood.",
  arteriole: "This small artery feeds the capillaries.",
};

export function ArteryOverview({
  trial,
  part,
  frame,
  pending,
  change,
  hit,
  choose,
  open,
  seek,
}: {
  trial: ArteryExample;
  part: PairPart | null;
  frame: Frame;
  pending: boolean;
  change: (next: ArteryExample) => void;
  hit: (index: number, x: number, y: number) => PairPart | null;
  choose: (part: PairPart | null) => void;
  open: (muscle: boolean) => void;
  seek: (index: number) => void;
}) {
  const start = useRef([0, 0]);
  const scan = trial === "scan";
  const pair = branchPair(frame, trial),
    value = pair.finding ?? pair.open;
  const wide = Math.round(100 * value.met);
  function select(e: MouseEvent<HTMLButtonElement>, index: number) {
    const box = e.currentTarget.getBoundingClientRect();
    if (e.detail && Math.hypot(e.clientX - start.current[0], e.clientY - start.current[1]) > 9) return;
    const item = e.detail
      ? hit(index, (e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height)
      : index
        ? "capillary"
        : scan
          ? "plaque"
          : "lining";
    choose(item === part ? null : item);
  }
  return (
    <>
      {sections.map(({ key }, index) => {
        const selected = part && isBedPart(part) === !!index ? part : null;
        const label = index ? "Heart muscle" : "Heart artery";
        return (
          <div
            key={key}
            className={"liveTissue fieldGlass supplyGlass" + (selected ? " focused" : "")}
            data-loupe={key}
          >
            <i aria-hidden="true" />
            <button
              type="button"
              className="glass"
              aria-label={"Inspect in place · " + label}
              aria-pressed={!!selected}
              onPointerDown={(e) => {
                start.current = [e.clientX, e.clientY];
              }}
              onClick={(e) => select(e, index)}
            />
            <div className="fieldCaption">
              <button type="button" onClick={() => open(!!index)} aria-label={"Compare · " + label}>
                <strong>{label}</strong>
                <span>
                  Compare <ChevronRight size={15} />
                </span>
              </button>
              <div className="branchValue">
                {index ? (scan ? "Flow to muscle" : "Open reference") : scan ? "Scan example" : "LDL alone"}
                <b>{index ? wide + "% of need" : scan ? pair.loss + "% narrower" : "Reference only"}</b>
              </div>
              {!index && (
                <button
                  type="button"
                  className="changeFinding"
                  onClick={() => change(scan ? "ldl" : "scan")}
                  disabled={pending}
                >
                  {scan ? "Use LDL only" : "Add example scan"}
                </button>
              )}
              {selected ? (
                <button
                  type="button"
                  className="supplyHint"
                  onClick={() => choose(null)}
                  aria-label="Clear tissue selection"
                >
                  <strong>{isBedPart(selected) ? bedParts[selected][0] : captions[selected][0]} ×</strong>
                  {hints[selected]}
                </button>
              ) : (
                !!index && (
                  <div className="supplyKey">
                    {scan && wide < 100
                      ? "Dashed ring if fully open"
                      : scan
                        ? "Flow meets demand"
                        : "No artery image supplied"}
                  </div>
                )
              )}
              {!!index && scan && !selected && (
                <button type="button" className="effortJump" onClick={() => seek(frame.time ? 0 : 48)}>
                  {frame.time ? "Check at rest" : "Check effort"}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
