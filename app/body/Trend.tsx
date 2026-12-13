import { useMemo } from "react";
import type { Metric, Series } from "./model";
export function Trend({ data, k, i }: { data: Series; k: Metric; i: number }) {
  const [a, b] = useMemo(() => {
    const series = [data.frames, data.reference].map((frames) => frames.map((f) => f[k]));
    const lo = Math.min(...series.flat()),
      hi = Math.max(...series.flat());
    return series.map((row) => row.map((v) => 20 - (17 * (v - lo)) / Math.max(hi - lo, 0.001)));
  }, [data, k]);
  const path = (row: number[]) => row.map((y, j) => (j ? "L" : "M") + j / 3 + " " + y.toFixed(1)).join("");
  return (
    <svg viewBox="0 0 80 23" aria-hidden="true">
      <path d={path(b)} stroke="#92abbd" strokeDasharray="3 3" />
      <path d={path(a)} stroke="currentColor" />
      <circle cx={i / 3} cy={a[i]} r={2.9} fill="currentColor" />
    </svg>
  );
}
