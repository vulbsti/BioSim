import { useEffect, useRef, useState } from "react";
import { ChevronRight, Compass, Grid2x2, Search, X } from "lucide-react";
import { subjects, sampleFor, findScenes, type Destination, type Subject } from "./activities";
import type { Case } from "./model";
import { experiments } from "./model";
import { organs } from "./organs";
import { SystemMark } from "./Systems";

export function Explore({
  id,
  clock,
  pause,
  enter,
  pulse,
}: {
  id: Case;
  clock: string;
  pause: () => void;
  enter: (d: Destination) => void;
  pulse: string;
}) {
  const modal = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null),
    results = useRef<HTMLDivElement>(null);
  const [q, search] = useState("");
  const [category, filter] = useState<Subject | null>(null);
  const [local, stay] = useState(false);
  const body = experiments[id].name + " · " + clock;
  const opener = useRef(open);
  opener.current = open;
  function open(key = false) {
    if (document.querySelector("dialog[open]")) return;
    search("");
    filter(null);
    stay(false);
    pause();
    modal.current?.showModal();
    if (results.current) results.current.scrollTop = 0;
    if (key || matchMedia("(pointer:fine)").matches) input.current?.focus();
  }
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        e.key !== "/" ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.repeat ||
        e.defaultPrevented ||
        document.querySelector("dialog[open]") ||
        (e.target instanceof HTMLElement && e.target.closest("input,select,textarea,[contenteditable]"))
      )
        return;
      e.preventDefault();
      opener.current(true);
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    if (results.current) results.current.scrollTop = 0;
  }, [q, category, local]);
  const visible = findScenes(q, category, local ? id : undefined);
  return (
    <>
      <button
        className="discover"
        aria-label="Explore"
        aria-haspopup="dialog"
        title="Explore the body (/)"
        aria-keyshortcuts="/"
        onClick={() => open()}
      >
        <Compass size={18} />
        Explore
      </button>
      <dialog
        ref={modal}
        className="explorer"
        aria-labelledby="explore-title"
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <div className="exploreInner">
          <div className="exploreTop">
            <h2 id="explore-title">Explore the body</h2>
            <button aria-label="Close explorer" onClick={() => modal.current?.close()}>
              <X size={20} />
            </button>
          </div>
          <label className="exploreQuery">
            <Search size={18} />
            <input
              value={q}
              type="search"
              ref={input}
              aria-label="Search activities"
              placeholder="Search for an organ or process"
              onChange={(e) => {
                search(e.target.value);
                filter(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  modal.current?.close();
                }
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  // Closing restores focus to the opener. Do not let this same
                  // keystroke activate it while the selected tissue is loading.
                  e.preventDefault();
                  results.current?.querySelector<HTMLElement>(".destination")?.click();
                }
              }}
            />
          </label>
          <div className="exploreMode">
            <div>
              <button aria-pressed={!local} onClick={() => stay(false)}>
                Examples
              </button>
              <button aria-pressed={local} onClick={() => stay(true)}>
                This experiment
              </button>
            </div>
            <span>{local ? "Keep " + body : "Load a new scene with sample inputs"}</span>
          </div>
          <div className="browse">
            <div className="systems" role="group" aria-label="Filter activities">
              {([null, ...subjects] as const).map((s) => (
                <button
                  key={s ?? "all"}
                  aria-pressed={s === category}
                  onClick={() => {
                    filter(s);
                    search("");
                  }}
                >
                  {s ? <SystemMark subject={s} /> : <Grid2x2 width={34} height={26} />}
                  {s ?? "All scenes"}
                </button>
              ))}
            </div>
            <div className="discoveries" ref={results}>
              {visible.map((d) => {
                const { label, href } = sampleFor(d);
                const content = (
                  <>
                    <div>
                      <strong>{d.title}</strong>
                      <span>
                        {organs[d.region][0]}
                        {local ? "" : " · " + label}
                      </span>
                    </div>
                    <ChevronRight size={16} />
                  </>
                );
                if (!local || d.view.startsWith("#"))
                  return (
                    <a
                      className="destination"
                      key={d.title}
                      href={local ? pulse + d.view : href}
                      onClick={() => modal.current?.close()}
                    >
                      {content}
                    </a>
                  );
                return (
                  <button
                    key={d.title}
                    className="destination"
                    onClick={() => {
                      modal.current?.close();
                      enter(d);
                    }}
                  >
                    {content}
                  </button>
                );
              })}
              {!visible.length && (
                <div className="noActivity">
                  <b>No matching scenes</b>
                  <p>
                    {local
                      ? "Try the examples or change your search."
                      : "Try another word such as blood, knee or acid."}
                  </p>
                  <button
                    onClick={() => {
                      search("");
                      filter(null);
                      stay(false);
                    }}
                  >
                    Show all examples
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
