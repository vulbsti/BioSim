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
// A shared close-up stores its own camera. Keep the inlet the visitor
// came from in the parent address so Back returns to the same edge.
export function sectionInlet(view: string): number | undefined {
  while (view) {
    const { name, parent, target, sample } = unpackStudy(view);
    if (name === "sinusoids") {
      const match = sectionCell(target) && /^(?:inflow-)?edge-([0-5])$/.exec(sample ?? "");
      return match ? Number(match[1]) : undefined;
    }
    view = parent;
  }
}
export function storedCell(view: string) {
  const { name, target } = unpackStudy(view);
  if (name === "sinusoids" && sectionCell(target)) return plateExample(sectionCell(target));
  return name === "lobule" && liverCellNumber(target) ? target : undefined;
}
