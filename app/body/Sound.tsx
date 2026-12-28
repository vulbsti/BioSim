import { useState, useMemo, useEffect, useRef } from "react";
import { Pause, Play, Volume2 } from "lucide-react";
import { hearAt, pitches, readSite, placeHz } from "../simulation/hearing";

export function useEar(
  active: boolean,
  q: URLSearchParams,
  moving: boolean,
  micro: boolean,
  coil = false,
  duct = false,
) {
  const [pitch, set] = useState(() => {
    const i = pitches.findIndex((p) => p === Number(q.get("hz")));
    return i < 0 ? pitches.indexOf(500) : i;
  });
  const [site, pin] = useState<number | undefined>(
    () => readSite(q.get("siteHz")) ?? (micro || duct ? pitches[pitch] : undefined),
  );
  const [release, transmit] = useState(q.get("release") !== "off");
  const [detail, magnify] = useState(
    () => ["inner", "tips", "contact"].find((k) => k === q.get("detail")) ?? "patch",
  );
  const [linked, connect] = useState(q.get("chain") !== "off");
  const value = Number(q.get("deg"));
  const [angle, turn] = useState(
    q.has("deg") && Number.isInteger(value) && value >= 0 && value <= 360 ? value : 90,
  );
  const [playing, run] = useState(active && moving && !q.has("deg"));
  const f = useMemo(
    () => hearAt(pitches[pitch], angle / 360, linked, site, release),
    [pitch, linked, angle, site, release],
  );
  useEffect(() => {
    if ((micro || duct) && site === undefined) pin(pitches[pitch]);
  }, [micro, duct, site, pitch]);
  useEffect(() => {
    if (!active) run(false);
    if (!active || !playing) return;
    const start = performance.now() - angle * 6;
    let frame = requestAnimationFrame(step);
    function step(now: number) {
      turn(Math.floor(Math.max(0, now - start) / 6) % 360);
      frame = requestAnimationFrame(step);
    }
    return () => cancelAnimationFrame(frame);
  }, [active, playing]);
  return {
    f,
    micro,
    coil,
    duct,
    pin,
    detail,
    magnify,
    site,
    move() {
      pin(f.hz);
    },
    transmit,
    angle,
    playing,
    pitch,
    set,
    run,
    seek(value: number) {
      run(false);
      turn(value);
    },
    compare(on: boolean) {
      connect(on);
      run(false);
    },
    query: active
      ? "&hz=" +
        f.hz +
        (playing ? "" : "&deg=" + angle) +
        (linked ? "" : "&chain=off") +
        (site ? "&siteHz=" + site : "") +
        (release ? "" : "&release=off") +
        (detail !== "patch" && micro ? "&detail=" + detail : "")
      : "",
  };
}
export type Ear = ReturnType<typeof useEar>;
export function Pitch({ s }: { s: Ear }) {
  const context = useRef<AudioContext | null>(null);
  const [error, fail] = useState(false),
    [playing, play] = useState(false);
  useEffect(
    () => () => {
      void context.current?.close();
      context.current = null;
    },
    [],
  );
  async function listen() {
    if (playing) return;
    play(true);
    try {
      const ac = context.current ?? (context.current = new AudioContext());
      await ac.resume();
      if (ac.state !== "running") throw Error("Audio unavailable");
      const tone = ac.createOscillator(),
        gain = ac.createGain(),
        t = ac.currentTime;
      tone.frequency.value = s.f.hz;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.023, t + 0.04);
      gain.gain.setValueAtTime(0.023, t + 0.5);
      gain.gain.linearRampToValueAtTime(0, t + 0.59);
      tone.connect(gain).connect(ac.destination);
      tone.onended = () => {
        tone.disconnect();
        gain.disconnect();
        play(false);
      };
      tone.start(t);
      tone.stop(t + 0.61);
    } catch {
      fail(true);
      play(false);
    }
  }
  if (s.duct)
    return (
      <div className="opening pitch">
        <span>Base</span>
        <input
          type="range"
          aria-label="Place on the spiral"
          min={0}
          max={1000}
          value={Math.round(1000 * s.f.site)}
          aria-valuetext={Math.round(100 * s.f.site) + "% from base · about " + s.f.siteHz + " Hz"}
          onChange={(e) => {
            const place = +e.currentTarget.value / 1000;
            s.pin(Math.abs(place - s.f.peak) < 0.003 ? s.f.hz : placeHz(place));
          }}
        />
        <span>Tip</span>
        <select
          className="microscope"
          aria-label="Input tone"
          value={s.pitch}
          onChange={(e) => s.set(+e.target.value)}
        >
          {pitches.map((hz, i) => (
            <option key={hz} value={i}>
              {hz} Hz
            </option>
          ))}
        </select>
      </div>
    );
  return (
    <div className="opening pitch">
      <span>Low</span>
      <input
        type="range"
        aria-label="Pitch"
        min="0"
        max={pitches.length - 1}
        step="1"
        value={s.pitch}
        aria-valuetext={s.f.hz + " Hz"}
        onChange={(e) => s.set(+e.target.value)}
      />
      <span>High</span>
      <button
        type="button"
        aria-label="Play sample tone"
        title="Play the input tone once"
        disabled={error || playing}
        onClick={listen}
      >
        <Volume2 size={14} />
        {error ? "Muted" : playing ? "Playing" : s.f.hz + " Hz"}
      </button>
    </div>
  );
}
export function EarStatus({ s }: { s: Ear }) {
  const f = s.f;
  const h = f.hair;
  const level = (v: number) => (v < 0.015 ? "Rest" : v < 0.15 ? "Low" : v < 0.45 ? "Moderate" : "Strong");
  if ((s.duct || s.coil) && s.site !== undefined)
    return (
      <div className="swallowStatus">
        <div>
          <span>Input tone</span>
          <b>{f.hz} Hz</b>
        </div>
        <div>
          <span>Selected place</span>
          <b>≈ {s.site} Hz</b>
        </div>
        <div>
          <span>Vibration here</span>
          <b>{!f.linked ? "No wave" : Math.round(100 * f.response(f.site)) + "% of peak"}</b>
        </div>
        <div>
          <span>Peak from base</span>
          <b>{f.linked ? Math.round(100 * f.peak) + "%" : "None"}</b>
        </div>
      </div>
    );
  if (s.micro)
    return (
      <div className="swallowStatus">
        {[
          ["Patch tuned to", f.siteHz + " Hz"],
          [
            "Bundle bend",
            Math.abs(h.bend) < 0.06 ? "Upright" : h.bend > 0 ? "To tall edge" : "To short edge",
          ],
          ["Tip channels", h.gates < 0.02 ? "Fewer open" : h.gates > 0.13 ? "More open" : "Near rest"],
          ["Nerve drive", h.release ? level(h.output) : "Release off"],
        ].map(([k, v]) => (
          <div key={k}>
            <span>{k}</span>
            <b>{v}</b>
          </div>
        ))}
      </div>
    );
  return (
    <div className="swallowStatus">
      {[
        ["Input tone", f.hz + " Hz"],
        ["Last joint", f.linked ? "Connected" : "Separated"],
        [
          "Stirrup",
          !f.linked ? "Still" : Math.abs(f.piston) < 0.025 ? "Centred" : f.piston > 0 ? "Inward" : "Outward",
        ],
        ["Peak from base", f.linked ? Math.round(f.peak * 100) + "%" : "None"],
      ].map(([k, v]) => (
        <div key={k}>
          <span>{k}</span>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
}
export function EarPlayer({ s }: { s: Ear }) {
  const Icon = s.playing ? Pause : Play;
  return (
    <footer className="swallowPlayer kneeTime soundTime">
      <div className="transport">
        <button
          className="pause"
          title={s.playing ? "Pause vibration" : "Play vibration"}
          onClick={() => s.run(!s.playing)}
        >
          <Icon fill="currentColor" />
        </button>
        <div>
          <b>{s.angle}°</b>
          <small>Slow cycle</small>
        </div>
      </div>
      <div className="swallowRail">
        <input
          aria-label="Sound cycle"
          type="range"
          min="0"
          max="360"
          value={s.angle}
          aria-valuetext={s.angle + " degrees"}
          onChange={(e) => s.seek(+e.target.value)}
        />
        <div>
          {(
            [
              ["Start", 0],
              ["In", 90],
              ["Centre", 180],
              ["Out", 270],
              ["End", 360],
            ] as const
          ).map(([name, a]) => (
            <button key={a} aria-label={"Vibration at " + a + " degrees"} onClick={() => s.seek(a)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="readout">
        <b>{s.f.hz} Hz</b>
        {(s.micro || s.coil || s.duct) && s.f.linked && s.f.hz !== s.f.siteHz ? (
          <button className="matchPitch" onClick={s.move}>
            Move to peak
          </button>
        ) : (
          <strong>
            {s.micro || s.duct || (s.coil && s.site !== undefined)
              ? s.f.linked
                ? s.f.siteHz + " Hz patch"
                : "No wave"
              : s.f.linked
                ? Math.round(100 * s.f.peak) + "% from base"
                : "No transmitted wave"}
          </strong>
        )}
      </div>
    </footer>
  );
}
export function EarCompare({ s, coil, view }: { s: Ear; coil: boolean; view: () => void }) {
  return (
    <div className="part comparison eyeCompare">
      <div className="heading">
        <h3>Last joint</h3>
      </div>
      <div className="try">
        <button aria-pressed={s.f.linked} onClick={() => s.compare(true)}>
          Together
        </button>
        <button aria-pressed={!s.f.linked} onClick={() => s.compare(false)}>
          Apart
        </button>
      </div>
      <p>
        {!s.f.linked
          ? "The eardrum and first two bones still move. The separated stirrup no longer drives fluid in this route."
          : s.duct
            ? "Keep the tone fixed and slide along the spiral. Switch the tone to test that same place. The last joint controls whether the wave reaches it."
            : coil
              ? s.site && s.site !== s.f.hz
                ? "The blue band stays on your selected place. Gold follows the tone. Move to peak to follow the strongest vibration."
                : s.site !== undefined
                  ? "The selected place is at the peak. Change pitch to move the peak away."
                  : "Tap the ribbon to hold a place, or pin the peak. Then change pitch and watch the gold move."
              : "Switch between In and Out. Follow the rocking bones to the stirrup. Try separating the last joint."}
      </p>
      {s.duct ? (
        <div className="try">
          <button onClick={() => s.seek((s.f.openAngle + 90) % 360)}>Lift phase</button>
          <button onClick={() => s.seek((s.f.openAngle + 270) % 360)}>Drop phase</button>
        </div>
      ) : (
        <button className="entryMoment" onClick={() => s.seek(90)}>
          Inspect inward motion
        </button>
      )}
      <p>
        {s.duct
          ? "The section enlarges the cells and motion. Only the movement and signal change with the input. Fluid colours identify the spaces."
          : "Motion enlarged. One cycle slowed equally for each pitch. The speaker plays the input. Bone conduction is outside this example."}
      </p>
      <button className="follow" onClick={view}>
        {coil || s.duct ? "Inspect hair cells" : "Enter the cochlea"} →
      </button>
    </div>
  );
}
export function HairPanel({ s }: { s: Ear }) {
  const f = s.f;
  return (
    <div className="part comparison eyeCompare">
      <div className="heading">
        <h3>Inner hair cell</h3>
      </div>
      <div className="try">
        <button aria-pressed={f.hair.release} onClick={() => s.transmit(true)}>
          Release on
        </button>
        <button aria-pressed={!f.hair.release} onClick={() => s.transmit(false)}>
          Release off
        </button>
      </div>
      <p>
        {!f.linked
          ? "No wave reaches this patch. Reconnect the joint in the cochlea to restore vibration."
          : f.hz !== f.siteHz
            ? "This patch stays at " +
              f.siteHz +
              " Hz. To inspect the strongest response now, move to the new peak."
            : !f.hair.release
              ? "The bundle still bends. Calcium still enters at the base, but the nerve loses its sound-driven input."
              : "Follow the tips as they lean toward the tall edge. Watch the lower pole light up, then interrupt release."}
      </p>
      {f.linked && f.hz !== f.siteHz && (
        <button className="entryMoment" onClick={s.move}>
          Inspect the {f.hz} Hz peak
        </button>
      )}
      <div className="try">
        <button onClick={() => s.seek(f.openAngle)}>Tall edge</button>
        <button onClick={() => s.seek((f.openAngle + 180) % 360)}>Short edge</button>
      </div>
      <p>
        One enlarged section. Light shows relative activity above rest. Faster tones smooth the electrical
        response. The speaker plays only the input.
      </p>
    </div>
  );
}
