import { useEffect, useRef, useState } from "react";
import type { Destination } from "./activities";
import { destinations, sampleFor, referenceView, localTitle } from "./activities";
import { sceneKey } from "./activityAreas";
import type { Stop } from "./paths";
import type { Case } from "./model";
import { Activity, ArrowUpRight, AudioLines, Droplet, Dna, Waves } from "lucide-react";
import { SystemMark } from "./Systems";

// Start with one working example per subject. Match on stable scene keys
// to keep the choices independent of catalog order and displayed titles.
export const featured = [
  "cutaway",
  "air-sac",
  "slit",
  "ear",
  "islet",
  "sweat",
  "sarcomere",
  "villus",
  "island",
] as const;
// A few of the atlas views require the running viewer. Their stable
// preview ids also work in the list even without offscreen rendering.
export const firstLook = [
  "cutaway",
  "heart-section",
  "stomach-swallow",
  "air-sac",
  "gut-bend",
  "airway-tree",
  "heart-chambers",
  "villus-glucose",
  "artery-current",
  "juice-ride",
  "muscle-sugar",
  "mucus-pulse",
  "muscle-elbow",
  "brain-fundus",
  "cheek-opening",
  "lungs-pleural-film",
  "vessels-oxygen-loop",
  "cell-lv",
  "heart-coronary-slice",
  "gallbladder-bile-pouch",
  "islet",
  "insulin-arrival",
  "red-cell-window",
  "stomach-filling",
  "stomach-cavity",
  "stomach-flavor",
  "sweat",
  "sarcomere",
  "slit",
  "villus",
  "island",
  "ear",
  "pancreas-lipase-cut",
  "gut-crossing",
  "stomach-pepsin",
  "brain-cones",
  "stomach-taste-bud",
  "fibre-fuel",
  "renal-glucose",
  "kidneys-glomerulus",
  "gut-ride",
  "kidneys-proximal",
  "stomach-reflux-wall",
  "heart-coronary-bed",
];
// Views from within the lumen. A cut face or a section alone doesn't belong here.
export const insideViews = [
  "chamber-tip",
  "heart-chambers",
  "stomach-cavity",
  "artery-current",
  "lungs-air-entry",
  "gut-tunnel",
  "juice-ride",
  "villus-glucose",
  "kidney-loop",
  "kidneys-water-crossing",
  "pituitary-adh-release",
  "renal-glucose",
  "vessels-iliac",
  "vein-current",
  "red-cell-window",
  "brain-fundus",
  "cheek-opening",
  "lungs-pleural-film",
  "cell-lv",
  "bladder-floor",
  "heart-coronary-slice",
  "riding-dust",
  "muscle-passage",
  "inside-bile",
  "sinusoid-current",
  "cell-rv",
  "airway-fork",
  "air-duct",
  "pocket-rim",
  "stomach-filling",
  "stomach-submerged",
  "acid-release",
  "stomach-gastric-fluid",
  "stomach-reflux-wall",
  "stomach-antrum",
  "gut-bend",
  "gut-ride",
];
export type Picture = (typeof featured)[number];
// The active experiment needs only its two visible shortcuts. Other
// catalog entries can still use their system symbol without a gallery.
export const entryPictures = [
  ...featured,
  "muscle-fibres",
  "muscle-reserve",
  "muscle-mitochondrion",
  "stomach-cavity",
  "path-gut-contact-glucose",
  "path-gut-contact-amino",
  "path-gut-contact-fat",
  "kidneys-nephron",
  "bladder-reservoir",
  "skin-sweat-duct",
  "kidneys-collecting",
  "pituitary-pituitary",
] as const;
export type PreviewKey = (typeof entryPictures)[number];
type Pics = Partial<Record<string, string>>;
export function pictureOf(d: Destination) {
  return featured.find((k) => k === sceneKey(d));
}

export function usePreviews(active: boolean, renderMissing: boolean | string = true) {
  const urls = useRef<Pics>({});
  const [pics, show] = useState<Pics>({});
  useEffect(
    () => () => {
      for (const url of Object.values(urls.current)) if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
      urls.current = {};
    },
    [],
  );
  useEffect(() => {
    if (!active) return;
    const requested = typeof renderMissing === "string" ? renderMissing.split(" ") : undefined;
    const keys = requested ? entryPictures.filter((k) => requested.includes(k)) : featured;
    if (Object.keys(urls.current).length && keys.every((k) => urls.current[k])) return;
    let closed = false;
    let start: number | undefined;
    let worker: Worker | undefined;
    import("./presetPictures")
      .catch(() => ({ previews: {} }))
      .then(({ previews }) => {
        if (closed) return;
        Object.assign(urls.current, previews);
        show({ ...urls.current });
        const pending = keys.filter((k) => !urls.current[k]);
        if (!renderMissing || !pending.length || typeof OffscreenCanvas === "undefined") return;
        start = window.setTimeout(() => {
          if (!document.querySelector(".bodyScene canvas") || !window.Worker) return;
          try {
            worker = new Worker(new URL("./scenePreviews.worker.ts", import.meta.url), { type: "module" });
            worker.onmessage = ({ data }: { data: { key: PreviewKey; blob?: Blob; done?: boolean } }) => {
              if (data.done) {
                worker?.terminate();
                return;
              }
              if (data.blob) {
                urls.current[data.key] = URL.createObjectURL(data.blob);
                show({ ...urls.current });
              }
            };
            worker.onerror = (e) => {
              e.preventDefault();
              worker?.terminate();
            };
            worker.postMessage(pending);
          } catch {
            /* Keep the illustrated links if a worker is blocked. */
          }
        }, 160);
      });
    return () => {
      closed = true;
      clearTimeout(start);
      worker?.terminate();
    };
  }, [active, renderMissing]);
  return pics;
}
export function PictureLink({
  entry,
  picture,
  close,
  visit,
}: {
  entry: Destination;
  picture?: string;
  close: () => void;
  visit?: { id: Case; area: string; enter: () => void };
}) {
  const { href, label } = sampleFor(entry);
  const content = (
    <>
      <div className="sceneStill" data-scene={previewId(entry)} aria-hidden="true">
        {picture ? <img alt="" src={picture} /> : <Placeholder entry={entry} />}
        <ArrowUpRight size={15} className="launch" />
      </div>
      <div className="stillCaption">
        <strong>{visit ? localTitle(entry, visit.id) : entry.title}</strong>
        <span>{visit ? visit.area : entry.subject + " · " + label}</span>
      </div>
    </>
  );
  return visit ? (
    <button
      className="destination sceneImage"
      onClick={() => {
        close();
        visit.enter();
      }}
    >
      {content}
    </button>
  ) : (
    <a href={href} onClick={close} className="destination sceneImage">
      {content}
    </a>
  );
}
export function Placeholder({ entry }: { entry: Destination }) {
  const key = entry.view.startsWith("tunnel~") ? "villus" : pictureOf(entry);
  const Mark =
    key &&
    {
      ear: AudioLines,
      sweat: Droplet,
      sarcomere: Activity,
      slit: Droplet,
      island: Dna,
      villus: Waves,
      islet: Dna,
      "air-sac": null,
      cutaway: null,
    }[key];
  return Mark ? <Mark strokeWidth={1.18} /> : <SystemMark subject={entry.subject} />;
}
export function localPicture(d: Destination, id: Case) {
  if (referenceView(d)) return "reference-" + previewId(d);
  if (id === "drink" && (d.preset === "cavity" || d.preset === "filling")) return "drink-stomach-" + d.preset;
  return previewId(d);
}
export function previewId(d: Destination) {
  if (d.viewpoint) return d.preset;
  if (d.preset === "coating") return "stomach-reflux-wall";
  if (d.preset === "ride") return "gut-ride";
  if (d.preset === "drops" || d.preset === "palm" || d.preset === "packet" || d.preset === "crossing")
    return d.region + "-" + sceneKey(d);
  if (d.preset === "submerged" || d.preset === "filling" || d.preset === "cavity")
    return "stomach-" + d.preset;
  return pictureOf(d) ?? d.region + "-" + d.view.split("~")[0].replace(/[^a-z0-9-]/g, "-");
}
// Stops are addresses in the current experiment. A saved preview can
// illustrate the location but must never supply the live reading or time.
export function stopPicture(id: Case, stop: Stop) {
  const [kind, , site, material] = stop.view.split("~");
  if (id === "heat" && stop.key === "pore") return "path-heat-skin-sweat-pore";
  if (id === "heat" && stop.key === "balance") return "path-heat-vessels-body-water";
  if (stop.key === "delivery") return "path-meal-blood-" + stop.metric!.toLowerCase();
  if (kind === "absorption-route") return "path-flow-" + stop.metric!.toLowerCase();
  if (kind === "tunnel" && site === "uptake" && material) return "path-gut-contact-" + material;
  const drink = id === "drink" && (stop.region === "stomach" || stop.region === "gut");
  if (!site && !drink) {
    const scene = destinations.find((d) => d.region === stop.region && d.view.split("~")[0] === kind);
    if (scene) return previewId(scene);
  }
  return ["path", id, stop.region ?? "overview", kind || "body", site].filter(Boolean).join("-");
}
