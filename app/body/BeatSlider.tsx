export function BeatSlider({
  ride = false,
  initialPhase = 0,
  seek,
}: {
  ride?: boolean;
  initialPhase?: number;
  seek: (phase: number) => void;
}) {
  return (
    <span className="beatTrace">
      <svg viewBox="0 0 240 30" preserveAspectRatio="none" aria-hidden="true">
        <path className="beatWash" fill="currentColor" opacity=".11" />
        <path
          className="beatZero"
          fill="none"
          stroke="#cddecf"
          strokeWidth="1"
          strokeDasharray="5 4"
          opacity=".52"
        />
        <path
          className="beatLine"
          fill="none"
          vectorEffect="non-scaling-stroke"
          strokeWidth="1.5"
          stroke="currentColor"
        />
      </svg>
      <i aria-hidden="true" />
      <input
        type="range"
        aria-label={ride ? "Scrub one red cell passage" : "Scrub one heartbeat"}
        defaultValue={Math.round(initialPhase * 1000)}
        min={0}
        max={1000}
        onInput={(e) => seek(Math.min(ride ? 1 : 0.999, +e.currentTarget.value / 1000))}
      />
    </span>
  );
}
