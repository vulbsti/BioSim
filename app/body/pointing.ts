// One hit test serves a tap, a paused mouse and a stationary finger.
// Deferring the action keeps naming a part separate from selecting it.
export function choice(name: string, select: () => void, label?: HTMLElement) {
  return { name, select, label };
}
export type PointChoice = ReturnType<typeof choice>;

export function pointAtBody(
  canvas: HTMLCanvasElement,
  marker: HTMLDivElement,
  lookup: (event: PointerEvent) => PointChoice | undefined,
  pressing: (down: boolean) => void,
  whenDrawn: (select: () => void) => void,
  signal: AbortSignal,
) {
  const caption = marker.querySelector("span")!;
  const events = { signal };
  let pointer = -1,
    x = 0,
    y = 0,
    drag = false,
    held = false;
  let timer: number | undefined;
  let label: HTMLElement | undefined;
  const hide = () => {
    window.clearTimeout(timer);
    label?.removeAttribute("data-pointed");
    label = undefined;
    marker.hidden = true;
    delete canvas.dataset.pointing;
  };
  const cancel = () => {
    hide();
    pointer = -1;
    drag = held = false;
    pressing(false);
  };
  const moved = (e: PointerEvent) => Math.hypot(e.clientX - x, e.clientY - y) > 5;
  const waitForName = (e: PointerEvent, touch: boolean) => {
    hide();
    timer = window.setTimeout(
      () => {
        if (
          signal.aborted ||
          drag ||
          (touch && pointer !== e.pointerId) ||
          canvas.parentElement?.dataset.state !== "ready"
        )
          return;
        const hit = lookup(e);
        if (!hit?.name) return;
        const parent = marker.parentElement!;
        const panel = parent.getBoundingClientRect();
        const box = canvas.getBoundingClientRect();
        const left = Math.max(box.left, 4),
          right = Math.min(box.right, window.innerWidth - 4);
        caption.textContent = hit.name;
        label = hit.label;
        label?.setAttribute("data-pointed", "");
        marker.style.left = e.clientX - panel.left + "px";
        marker.style.top = e.clientY - panel.top + "px";
        marker.hidden = false;
        const width = caption.offsetWidth,
          height = caption.offsetHeight;
        const center = Math.max(left + width / 2 + 4, Math.min(right - width / 2 - 4, e.clientX));
        const above = e.clientY - height - (touch ? 54 : 19);
        caption.style.left = center - e.clientX - width / 2 + "px";
        caption.style.top = (above < Math.max(4, box.top + 2) ? (touch ? 46 : 24) : above - e.clientY) + "px";
        canvas.dataset.pointing = touch ? "hold" : "hover";
        if (touch) held = true;
        else timer = window.setTimeout(hide, 2300);
      },
      touch ? 480 : 185,
    );
  };
  // A tap is already handled on pointerup. The subsequent compatibility
  // click can land on a button that selection just placed under the finger.
  // Keep buttons outside the 3D canvas and all pointer gestures independent.
  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (e.cancelable) e.preventDefault();
    },
    { signal, passive: false },
  );
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      hide();
      if (!e.isPrimary) {
        drag = true;
        return;
      }
      x = e.clientX;
      y = e.clientY;
      pointer = e.pointerId;
      drag = held = false;
      pressing(true);
      if (e.button === 0 && e.pointerType === "touch") waitForName(e, true);
    },
    events,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (pointer < 0) {
        if (!e.buttons && e.pointerType !== "touch") waitForName(e, false);
      } else if (e.pointerId === pointer && moved(e)) {
        drag = true;
        hide();
      }
    },
    events,
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (!e.isPrimary || pointer !== e.pointerId) return;
      pressing(false);
      pointer = -1;
      const skip = drag || held || e.button !== 0 || moved(e);
      drag = false;
      window.clearTimeout(timer);
      if (held && !marker.hidden) timer = window.setTimeout(hide, 1250);
      else hide();
      held = false;
      // A slider move and a tap can arrive between two rendered frames.
      // Resolve the hit against the requested cut and replay position.
      if (!skip) whenDrawn(() => lookup(e)?.select());
    },
    events,
  );
  canvas.addEventListener("pointercancel", cancel, events);
  canvas.addEventListener(
    "pointerleave",
    (e) => {
      if (e.pointerType !== "touch") hide();
    },
    events,
  );
  canvas.addEventListener(
    "contextmenu",
    (e) => {
      if (pointer >= 0 || held) e.preventDefault();
    },
    events,
  );
  canvas.addEventListener("wheel", hide, events);
  window.addEventListener("blur", cancel, events);
  window.addEventListener("resize", cancel, events);
  window.addEventListener("scroll", hide, { signal, capture: true });
  window.addEventListener("keydown", hide, events);
  signal.addEventListener("abort", cancel, { once: true });
}
