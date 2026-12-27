import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CircuitAtlas, CircuitBranch } from "./circuitNetwork";

export function CircuitBranches({
  atlas,
  target,
  hold,
  choose,
}: {
  atlas: CircuitAtlas;
  target: string;
  hold: () => void;
  choose: (id: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const [total, setTotal] = useState(40);
  const current = atlas.get(target);
  function search(query: string) {
    setFilter(query);
    setTotal(40);
  }
  function inspect(id: string) {
    ref.current?.close();
    choose(id);
  }
  const words = filter.trim().toLowerCase().split(/\s+/);
  const options = open
    ? [...atlas.values()]
        .filter((p) => words.every((term) => p.name.toLowerCase().includes(term)) && p.id !== target)
        .sort((a, b) => a.name.localeCompare(b.name))
    : [];
  function option(part: CircuitBranch) {
    const link = part.vein ? part.to[0] : part.from[0];
    return (
      <button key={part.id} onClick={() => inspect(part.id)}>
        <i data-rich={part.rich} />
        <span>
          {part.name}
          {link && link.name !== part.name && (
            <small>
              {part.vein ? "Into " : "From "}
              {link.name}
            </small>
          )}
        </span>
        <small>{part.id}</small>
      </button>
    );
  }
  const opener = (
    <button
      type="button"
      className="branchOpen"
      onClick={() => {
        hold();
        search("");
        setOpen(true);
        ref.current?.showModal();
      }}
    >
      Branches
    </button>
  );
  const parent = current && (current.vein ? current.to : current.from)[0];
  return (
    <>
      {current ? (
        <div className="branchBrief" data-wall={current.id}>
          <div aria-live="polite">
            <b>{current.name}</b>
            <span>{current.description}</span>
          </div>
          <div>
            {opener}
            {parent && (
              <button onClick={() => choose(parent.id)}>
                {current.vein ? "Into " : "From "}
                {parent.name}
              </button>
            )}
          </div>
        </div>
      ) : (
        opener
      )}
      {createPortal(
        <dialog
          ref={ref}
          className="circuitList"
          aria-label="Vessels around the circuit"
          onClose={() => setOpen(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close();
          }}
        >
          <div>
            <header>
              <strong>Vessels around the circuit</strong>
              <button type="button" aria-label="Close vessel list" onClick={() => ref.current?.close()}>
                ×
              </button>
            </header>
            <input
              type="search"
              aria-label="Find a vessel"
              placeholder="Try renal, femoral or pulmonary"
              value={filter}
              onChange={(e) => search(e.target.value)}
            />
            {open && (
              <div className="branchResults" key={filter}>
                {current && !filter && current.touches.length > 0 && (
                  <section>
                    <h3>Touching this vessel in the atlas</h3>
                    {current.touches.map(({ id }) => option(atlas.get(id)!))}
                  </section>
                )}
                <section>
                  <h3>{filter ? options.length + " matches" : "Side branches · " + options.length}</h3>
                  {!options.length && <p>Try a shorter name or clear the search.</p>}
                  {options.slice(0, total).map(option)}
                  {options.length > total && <button onClick={() => setTotal(total + 40)}>Show more</button>}
                </section>
              </div>
            )}
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
