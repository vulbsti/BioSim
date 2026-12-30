import { createPortal } from "react-dom";
import { useRef, useState } from "react";
import { Link2, Copy, Check, X } from "lucide-react";

export function ViewLinkButton({ capture, slot }: { capture: () => string; slot?: HTMLElement | null }) {
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  const [address, setAddress] = useState(""),
    [status, note] = useState("");
  const manual = "Link selected. Use your device’s Copy command.";
  async function copy() {
    const field = input.current;
    if (!field) return;
    field.select();
    if (window.isSecureContext && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(address);
        note("Copied");
        return;
      } catch {
        /* Selectable input below. */
      }
    }
    field.focus();
    field.select();
    try {
      if (document.execCommand("copy")) {
        note("Copied");
        return;
      }
    } catch {
      /* Browser may only allow manual copy. */
    }
    note(manual);
  }
  const button = (
    <button
      aria-label="Link to this view"
      title="Link to this view"
      aria-haspopup="dialog"
      onClick={() => {
        setAddress(capture());
        note("");
        dialog.current?.showModal();
      }}
    >
      <Link2 />
    </button>
  );
  return (
    <>
      {slot ? createPortal(button, slot) : button}
      <dialog
        ref={dialog}
        className="viewUrl"
        aria-labelledby="shareTitle"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") e.stopPropagation();
        }}
      >
        <div className="urlDetails">
          <button className="closeUrl" aria-label="Close view link" onClick={() => dialog.current?.close()}>
            <X />
          </button>
          <h2 id="shareTitle">Link to this view</h2>
          <p>
            Reopen the same experiment, selection and camera angle. Wall openings and replay steps travel with
            the link. Continuous tissue motion can restart.
          </p>
          <input
            ref={input}
            aria-label="View link"
            value={address}
            readOnly
            onFocus={(e) => e.currentTarget.select()}
          />
          <div className="copyRow">
            <small role="status">
              {status === "Copied" ? "Copied to clipboard" : status || "Example inputs only"}
            </small>
            <button onClick={copy} className="copyUrl">
              {status === "Copied" ? <Check /> : <Copy />}Copy link
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
