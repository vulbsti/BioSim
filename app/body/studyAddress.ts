import type { StudyKind } from "./depth";

export function address(kind: StudyKind, parent: string, target = "") {
  return (
    kind +
    (target || parent
      ? "~" + parent.replaceAll("%", "%25").replaceAll("!", "%21").replaceAll("~", "!")
      : "") +
    (target ? "~" + target : "")
  );
}

export function unpackStudy(view: string) {
  const [name, encoded = "", target = "", sample] = view.split("~");
  const parent = encoded.replaceAll("!", "~").replaceAll("%21", "!").replaceAll("%25", "%");
  return { name, parent, target, sample, encoded };
}
