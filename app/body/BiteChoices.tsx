import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, ListFilter, X } from "lucide-react";
import { usePreviews } from "./gallery";
import type { Study } from "./depth";

type Options = {
  depth: Study;
  bite: number;
  hold: () => void;
  pick: (id: string) => void;
  juice: () => void;
  protein?: () => void;
  gland: () => void;
  outlet: () => void;
  sorting?: () => void;
};

// Name what changes the view and what simply selects a neighbour.
export function BiteChoices({ depth, bite, hold, pick, juice, protein, gland, outlet, sorting }: Options) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pics = usePreviews(open, false);
  const choices = [
    ["In the juice", "See a fragment and microbes in the current.", "stomach-gastric-fluid", juice],
    ["One protein cut", "Watch pepsin split a protein chain.", "stomach-pepsin", protein],
    ["One gland", "Where do acid and enzymes come from?", "stomach-gland", gland],
    ["Watch sorting", "Which pieces get through the outlet?", "gut-bend", sorting],
    ["Face outlet", "Look along the folds toward the exit.", "stomach-antrum", outlet],
  ] as const;
  const choose = (visit: () => void) => {
    ref.current?.close();
    visit();
  };
  return (
    <>
      <button
        type="button"
        className="biteNearby"
        aria-haspopup="dialog"
        title={"Explore around Bite " + bite}
        onClick={() => {
          hold();
          setOpen(true);
          ref.current?.showModal();
        }}
      >
        <ListFilter aria-hidden size={15} />
        Explore here
      </button>
      {typeof document !== "undefined" &&
        createPortal(
          <dialog
            aria-label="Around this bite"
            className="biteSheet"
            ref={ref}
            onClose={() => setOpen(false)}
            onClick={(e) => {
              if (e.target === ref.current) ref.current?.close();
            }}
          >
            <div>
              <header>
                <h2>Around Bite {bite}</h2>
                <button type="button" aria-label="Close bite choices" onClick={() => ref.current?.close()}>
                  <X size={18} />
                </button>
              </header>
              <section>
                <h3>Inspect in place</h3>
                <div className="biteParts">
                  {depth.sites
                    .filter((s) => s.id !== "flake")
                    .map((s) => (
                      <button
                        type="button"
                        key={s.id}
                        aria-pressed={s.id === depth.target || s.id === depth.targetGroup}
                        onClick={() => choose(() => pick(s.id))}
                      >
                        {s.name}
                      </button>
                    ))}
                </div>
                <h3>Go closer or look ahead</h3>
                {choices.map(
                  ([label, what, img, visit]) =>
                    visit && (
                      <button
                        type="button"
                        className="biteVisit"
                        key={label}
                        aria-label={label}
                        onClick={() => choose(visit)}
                      >
                        {pics[img] && <img src={pics[img]} alt="" />}
                        <span>
                          <strong>{label}</strong>
                          <small>{what}</small>
                        </span>
                        <ChevronRight size={16} aria-hidden />
                      </button>
                    ),
                )}
              </section>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
