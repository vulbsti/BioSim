// The drawing surface extends behind the side panels on a laptop.
// Measure in canvas pixels so the line, pick target and rendered inset
// all move together. The expanded and stacked layouts use the whole view.
export function panelInset(canvas: HTMLCanvasElement, edge: "left" | "right") {
  const board = canvas.parentElement;
  if (window.innerWidth <= 960 || !board || board.classList.contains("maximized")) return 0;
  const panel = board.parentElement?.querySelector(
    edge === "left" ? ":scope > .intro" : ":scope > .experiment",
  );
  if (!panel) return 0;
  const r = panel.getBoundingClientRect(),
    view = canvas.getBoundingClientRect();
  if (!r.width || r.bottom <= view.top || r.top >= view.bottom) return 0;
  const overlap = edge === "left" ? r.right - view.left : view.right - r.left;
  return Math.max(0, Math.ceil(overlap) + 9);
}
