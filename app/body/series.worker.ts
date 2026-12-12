import { timeline, type Case } from "./model";
const references = new Map<Case, ReturnType<typeof timeline>>();
self.onmessage = ({ data: { id, dose } }: MessageEvent<{ id: Case; dose: number }>) => {
  if (!references.has(id)) references.set(id, timeline(id, dose, true));
  self.postMessage({ id, dose, frames: timeline(id, dose), reference: references.get(id) });
};
