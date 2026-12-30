import { useMemo } from "react";
import { ArrowUpLeft } from "lucide-react";
import { studyFor, type Study, type StudyKind } from "./depth";
import { pitNumber } from "./gastricPits";
import { usePreviews } from "./gallery";
import type { Case } from "./model";
import type { Region } from "./organs";

// The thumbnail is an example. Only use addresses on the open study's
// actual return path. In particular, never follow the catalog sample URL.
const landmarks: Partial<Record<StudyKind, [string, string]>> = {
  cutaway: ["Stomach", "cutaway"],
  antrum: ["Lining", "stomach-antrum"],
  gland: ["Gland", "stomach-gland"],
  "chief-cell": ["Chief cell", "stomach-chief-cell"],
  parietal: ["Acid cell", "stomach-parietal"],
  chew: ["Chewing", "stomach-chew"],
  flavor: ["Taste & smell", "stomach-flavor"],
  "taste-bud": ["Taste bud", "stomach-taste-bud"],
  "smell-cells": ["Nose", "stomach-smell-cells"],
  "smell-bulb": ["Olfactory bulb", "stomach-smell-bulb"],
  "smell-relay": ["Relay", "stomach-smell-relay"],
  biliary: ["Ducts", "pancreas-biliary"],
  mixing: ["Fat droplet", "pancreas-mixing"],
  bend: ["Duodenum", "gut-bend"],
  passage: ["Intestine", "gut-passage"],
  tunnel: ["Folds", "gut-tunnel"],
  villus: ["Villus", "villus"],
  lymph: ["Lymph duct", "gut-lymph"],
  "colon-path": ["Colon", "gut-colon-path"],
  colon: ["Sample", "gut-colon"],
  flora: ["Microbes", "gut-flora"],
  "pancreas-cut": ["Pancreas", "pancreas-pancreas-cut"],
  acinus: ["Acinus", "pancreas-acinus"],
  islet: ["Islet", "islet"],
  "liver-cut": ["Liver", "liver-liver-cut"],
  sinusoids: ["Sinusoids", "liver-sinusoids"],
  "sinusoid-wall": ["Vessel wall", "liver-sinusoid-wall"],
  lobule: ["Lobule", "liver-lobule"],
  "air-entry": ["Airway", "lungs-air-entry"],
  bronchiole: ["Bronchiole", "lungs-bronchiole"],
  alveoli: ["Air sac duct", "lungs-alveoli"],
  "air-sac": ["Air sac", "air-sac"],
  chambers: ["Heart", "heart-chambers"],
  aorta: ["Aorta", "heart-aorta"],
  "coronary-slice": ["Artery", "heart-coronary-slice"],
  "lung-loop": ["Lung vessels", "heart-lung-loop"],
  "lung-outlet": ["Lung outlet", "heart-lung-outlet"],
  splenic: ["Spleen", "spleen-splenic"],
  slit: ["Slit", "slit"],
  island: ["Marrow", "island"],
  knee: ["Knee", "muscle-knee"],
  fibres: ["Fibres", "muscle-fibres"],
  mitochondrion: ["Mitochondrion", "muscle-mitochondrion"],
  crista: ["Crista", "muscle-crista"],
  reserve: ["Storage", "muscle-reserve"],
  kidney: ["Kidney", "kidneys-kidney"],
  nephron: ["Nephron", "kidneys-nephron"],
  glomerulus: ["Filter", "kidneys-glomerulus"],
  collecting: ["Duct", "kidneys-collecting"],
  v2: ["Duct cell", "kidneys-v2"],
  reservoir: ["Bladder", "bladder-reservoir"],
  pelvis: ["Pelvis", "bladder-pelvis"],
  sweat: ["Gland", "sweat"],
  "sweat-coil": ["Coil", "skin-sweat-coil"],
  adrenal: ["Adrenal", "adrenals-adrenal"],
  thyroid: ["Thyroid", "thyroid-thyroid"],
  follicle: ["Follicle", "thyroid-follicle"],
  nerves: ["Nerves", "brain-nerves"],
  touch: ["Hand", "brain-touch"],
  ear: ["Ear", "ear"],
  cochlea: ["Cochlea", "brain-cochlea"],
  balance: ["Inner ear", "brain-balance"],
  eyes: ["Eyes", "brain-eyes"],
};
type Context = { focus: Region; depth: Study; id: Case; mixed: boolean };
type Level = { address: string; name: string; picture: string };
export function outerLevels({ focus, depth, id, mixed }: Context) {
  const levels: Level[] = [];
  const seen = new Set<string>();
  let address = depth.parent;
  while (address && levels.length < 3 && !seen.has(address)) {
    seen.add(address);
    const d = studyFor(focus, address, id, mixed);
    if (!d) break;
    const mark = landmarks[d.kind];
    if (!mark) break;
    let [name, picture] = mark;
    if (d.kind === "cutaway" && d.lumen) {
      name = "Cavity";
      picture = id === "drink" ? "drink-stomach-cavity" : "stomach-cavity";
    }
    if (d.kind === "antrum" && pitNumber(d.target)) name = "Pit " + pitNumber(d.target);
    if (d.kind === "islet" && d.title.startsWith("Beta cell")) name = d.title;
    if (!levels.some((l) => l.picture === picture)) levels.push({ name, address, picture });
    address = d.parent;
  }
  return levels;
}
export function Surroundings({ focus, depth, id, mixed, step }: { step: (view: string) => void } & Context) {
  const levels = useMemo(() => outerLevels({ focus, depth, id, mixed }), [focus, depth, id, mixed]);
  const pics = usePreviews(levels.length > 0, false);
  if (!levels.length) return null;
  return (
    <div role="navigation" className="outerLevels" aria-label="Surrounding views">
      <span>Step out {levels.some((l) => pics[l.picture]) && <small>Example images</small>}</span>
      <div>
        {levels.map(({ address, name, picture }) => (
          <button
            type="button"
            key={picture}
            onClick={() => step(address)}
            aria-label={"Step out to " + name}
          >
            {pics[picture] && <img alt="" src={pics[picture]} />}
            <b>
              <ArrowUpLeft size={13} />
              {name}
            </b>
          </button>
        ))}
      </div>
    </div>
  );
}
