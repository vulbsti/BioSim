// One fictional noon-to-noon replay. A prepared schedule of retinal
// illumination and a separate phase of the body clock are held apart.
// All signals use a relative scale. Display intensity is not illuminance.
export type Evening = "dim" | "room";
const minutes = 1440;
// Bookmarks round a day fraction to six places. Use the closest minute.
const minuteOf = (t: number) => Math.round(minutes * Math.max(0, Math.min(1, t)));
export function readTime(t: number) {
  const m = (720 + minuteOf(t)) % minutes;
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
}
function rise(a: number, b: number, h: number) {
  const f = Math.min(1, Math.max(0, (h - a) / (b - a)));
  return f * f * (3 - 2 * f);
}
function schedule(k: Evening) {
  let release = 0,
    blood = 0;
  const data = [];
  for (let n = 0; n <= minutes; n++) {
    const h = 12 + n / 60;
    // Change only the room-light interval. Keep the night phase the
    // same. This replay does not predict phase shifts, sleep or health.
    const extra = k === "room" && h >= 21 && h < 23;
    const light = h < 19 || h >= 31 ? 1 : extra ? 0.77 : 0.02;
    const clock = rise(19, 22.5, h) * (1 - rise(28, 31.5, h));
    const relay = clock * (1 - light);
    // First-order response and clearance. The 12 min time constant
    // and 35 min half-time are assumptions for this illustration.
    release += (relay - release) * (1 - Math.exp(-1 / 12));
    blood += (release - blood) * (1 - Math.exp(-Math.LN2 / 35));
    data.push({ light, clock, relay, release, blood, extra });
  }
  return data;
}
const curves = { dim: schedule("dim"), room: schedule("room") };
export function eveningAt(t: number, k: Evening = "dim") {
  return curves[k][minuteOf(t)];
}
