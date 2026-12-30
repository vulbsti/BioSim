import { unpackStudy } from "./studyAddress";
export const cellsPerPlate = 7;
export const liverCells = Array.from({ length: cellsPerPlate * 2 }, (_, i) => "hepatocyte-" + (i + 1));
export function liverCellNumber(id: string) {
  return liverCells.indexOf(id) + 1;
}

// A numbered cut in the lobule can open a representative interior from
// the existing two plates. Reuse its nucleus count at both scales. The
// number belongs to the section, not to the model of whole-liver uptake.
export const sectionCells = 476;
export function sectionCell(target: string) {
  const n = /^plate-([1-9]\d{0,2})$/.exec(target);
  return n && Number(n[1]) <= sectionCells ? Number(n[1]) : 0;
}
export function plateExample(n: number) {
  return liverCells[(n - 1) % liverCells.length];
}
export function twoNuclei(id: string) {
  return id === liverCells[1] || id === liverCells[10];
}
// The close-up stores its own camera. Remember the approach in the
// parent address so the first Back on a shared link can restore it.
export function besideChannel(sample?: string) {
  const m = /^beside-(0|[1-9]\d?)-(0|[1-9]\d{0,5}|1000000)$/.exec(sample ?? "");
  if (m) return { index: Number(m[1]), at: Number(m[2]) / 1e6 };
}
export function sectionOrigin(view: string) {
  while (view) {
    const { name, parent, target, sample } = unpackStudy(view);
    if (name === "sinusoids") {
      if (!sectionCell(target)) return;
      const edge = /^(?:inflow-)?edge-([0-5])$/.exec(sample ?? "");
      return { inlet: edge ? Number(edge[1]) : undefined, beside: besideChannel(sample) };
    }
    view = parent;
  }
}
export function storedCell(view: string) {
  const { name, target } = unpackStudy(view);
  if (name === "sinusoids" && sectionCell(target)) return plateExample(sectionCell(target));
  return name === "lobule" && liverCellNumber(target) ? target : undefined;
}
