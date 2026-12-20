export const cellsPerPlate = 7;
export const liverCells = Array.from({ length: cellsPerPlate * 2 }, (_, i) => "hepatocyte-" + (i + 1));
export function liverCellNumber(id: string) {
  return liverCells.indexOf(id) + 1;
}
