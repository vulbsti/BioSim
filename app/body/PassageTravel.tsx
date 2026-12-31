import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

type Direction = -1 | 0 | 1;
type Travel = {
  read: () => number;
  move: (t: number) => void;
  view: string;
  advanceFrom?: string;
  position?: number;
  launch?: { current: boolean };
};

// A deliberate ride along the current camera rail. No experiment seek,
// replay or automatic jump to the next view at the end of the passage.
export function PassageTravel({ read, move, view, advanceFrom, launch, position }: Travel) {
  const ref = useRef({ read, move }),
    animation = useRef(0),
    active = useRef<Direction>(0);
  const [direction, show] = useState<Direction>(0);
  useLayoutEffect(() => {
    ref.current = { read, move };
  });
  const stop = useCallback(() => {
    cancelAnimationFrame(animation.current);
    if (active.current) {
      active.current = 0;
      show(0);
    }
  }, []);
  const go = useCallback(
    (d: Direction, step = false) => {
      stop();
      let at = ref.current.read();
      if (!d || !Number.isFinite(at) || (d < 0 ? at <= 0 : at >= 100)) return;
      active.current = d;
      show(d);
      let last = performance.now();
      const run = (now: number) => {
        if (active.current !== d) return;
        const elapsed = Math.max(0, Math.min(100, now - last));
        last = now;
        at = Math.min(100, Math.max(0, at + d * (step ? 1 : elapsed * 0.011)));
        step = false;
        ref.current.move(Math.round(at * 100) / 100);
        // The frame timestamp may precede the click. In that frame
        // elapsed is zero and we are still at the departure end.
        if (d > 0 ? at === 100 : at === 0) stop();
        else animation.current = requestAnimationFrame(run);
      };
      if (step) run(last);
      else animation.current = requestAnimationFrame(run);
    },
    [stop],
  );
  // Only a deliberate entry starts motion. A restored position, including
  // the return from a closer view, should stay where the visitor left it.
  const previous = useRef(view);
  useLayoutEffect(() => {
    stop();
    if (launch?.current) {
      launch.current = false;
      go(1);
    } else if (advanceFrom && previous.current === advanceFrom && view !== advanceFrom) go(1);
    previous.current = view;
  }, [view, advanceFrom, launch, stop, go]);
  useEffect(() => {
    let held = "";
    const down = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        document.querySelector("dialog[open]")
      )
        return;
      if (e.target instanceof HTMLElement && e.target.closest("input,textarea,select,[contenteditable]"))
        return;
      const k = e.key.toLowerCase();
      if (k === "w" || k === "s") {
        e.preventDefault();
        held = k;
        go(k === "w" ? 1 : -1, true);
      } else if (
        k !== "h" &&
        !(
          e.target instanceof HTMLElement &&
          e.target.closest(".travelButton") &&
          (k === " " || k === "enter")
        )
      )
        stop();
    };
    const up = (e: KeyboardEvent) => {
      if (held === e.key.toLowerCase()) {
        held = "";
        stop();
      }
    };
    const interrupt = (e: Event) => {
      if (e.target instanceof Element && e.target.closest(".travelButton,.quietRoom")) return;
      held = "";
      stop();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", stop);
    window.addEventListener("pointerdown", interrupt, true);
    // A range can also move by keyboard or an assistive controller.
    // The next animation frame must not overwrite that change.
    window.addEventListener("input", interrupt, true);
    window.addEventListener("wheel", stop, true);
    document.addEventListener("visibilitychange", stop);
    return () => {
      cancelAnimationFrame(animation.current);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", stop);
      window.removeEventListener("pointerdown", interrupt, true);
      window.removeEventListener("input", interrupt, true);
      window.removeEventListener("wheel", stop, true);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [go, stop]);
  return (
    <>
      {([-1, 1] as const).map((d) => {
        const running = d === direction;
        const name = running ? "Stop travel" : d === 1 ? "Travel forward" : "Travel backward";
        const key = d === 1 ? "W" : "S";
        const Icon = running ? Pause : d === 1 ? (position === undefined ? ChevronRight : Play) : ChevronLeft;
        return (
          <button
            type="button"
            key={d}
            className={d === 1 ? "travelButton forward" : "travelButton backward"}
            aria-label={name}
            aria-keyshortcuts={key}
            disabled={!running && position !== undefined && (d === 1 ? position >= 100 : position <= 0)}
            data-travelling={running}
            title={running ? name : name + " · hold " + key}
            onClick={() => (running ? stop() : go(d))}
          >
            <Icon size={16} />
          </button>
        );
      })}
    </>
  );
}
