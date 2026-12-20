import { address, type StudyKind } from "./depth";
import type { Case } from "./model";

// A face selection can be made on the whole body, in context or with
// the skull hidden. Record which one the visitor is leaving in the link.
export const fromFace = (view: string) => view.startsWith("surface~face-");

export function faceActivity(view: string, id: Case, preview = false) {
  if (!fromFace(view)) return;
  const key = view.split("~")[1].slice(5);
  const site = key.replace(/^(left|right)-/, "");
  function visit(label: string, organ: "brain" | "stomach" | "face" | "lungs", kind: StudyKind, target = "") {
    return {
      label,
      organ,
      kind,
      view: address(kind, view + (preview ? "~body" : ""), target),
      left: key.startsWith("left-"),
    };
  }
  switch (site) {
    case "eye-ring":
    case "lid":
    case "gland":
    case "drain":
      return visit("Follow tears", "face", "tears");
    case "eye":
      return visit("Shine a light", "brain", "eyes");
    case "muscles":
      return visit("Pupil control", "brain", "eyes", "motion");
    case "optic":
      return visit("Light signal", "brain", "optic", "optic");
    case "chiasm":
      return visit("Crossing", "brain", "optic", "cross");
    case "ear":
      return visit("Sound path", "brain", "ear");
  }
  if (id !== "meal" && ["nose", "conchae"].includes(site)) return visit("Follow air", "lungs", "air-entry");
  if (id !== "drink" && id !== "meal" && ["larynx", "voice", "pharynx", "flap"].includes(site)) {
    const action = visit(
      "Follow air",
      "lungs",
      "air-entry",
      site === "voice" ? "cords" : site === "flap" ? "flap" : site === "pharynx" ? "throat" : "airway",
    );
    return { ...action, view: action.view + "~throat" };
  }
  if (id !== "meal" && id !== "drink") return;
  const water = id === "drink";
  switch (site) {
    case "larynx":
      return visit("Protect airway", "stomach", "swallow", "airway");
    case "voice":
      return visit("Close the folds", "stomach", "swallow", "cords");
    case "flap":
      return visit("Watch it fold", "stomach", "swallow", "flap");
    case "pharynx":
      return visit(water ? "Follow a sip" : "Follow a bite", "stomach", "swallow", "upper");
    case "tongue":
      return water
        ? visit("Move a sip", "stomach", "swallow", "tongue")
        : visit("Taste a bite", "stomach", "flavor", "tongue");
    case "lips":
      return water ? visit("Follow a sip", "stomach", "swallow") : visit("Watch a bite", "stomach", "chew");
  }
  if (water) return;
  switch (site) {
    case "nose":
    case "conchae":
      return visit("Smell a bite", "stomach", "flavor", "smell");
    case "palate":
      return visit("Open passage", "stomach", "flavor", "palate");
    case "parotid":
    case "parotid-duct":
    case "sublingual":
    case "submandibular":
      return visit("Add saliva", "stomach", "chew", "saliva");
    case "molars":
    case "premolars":
      return visit("Grind food", "stomach", "chew", "back");
    case "incisors":
    case "canines":
      return visit("Watch chewing", "stomach", "chew", "front");
    case "masseter":
    case "deep-masseter":
    case "temporalis":
    case "buccinator": {
      const target = site === "temporalis" ? "fan" : site === "buccinator" ? "cheek" : "masseter";
      const action = visit("Watch chewing", "stomach", "chew", target);
      return { ...action, view: action.view + "~cheek" };
    }
    case "lip-ring":
    case "medial-pterygoid":
    case "lower-pterygoid":
    case "upper-pterygoid":
    case "gums":
      return visit("Watch chewing", "stomach", "chew", "jaw");
  }
}
