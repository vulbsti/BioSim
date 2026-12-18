import { timeline, experiments, simulate, type TrialInput } from "./model";
import { sampleId } from "../simulation/prepared";
const resting = new Map<string, ReturnType<typeof timeline>>();

self.onmessage = ({ data }: MessageEvent<TrialInput>) => {
  const { id, dose } = data,
    base = sampleId(data.trial),
    key = experiments[id].minutes + "/" + (base ?? "");
  if (!resting.has(key)) resting.set(key, timeline(id, dose, true, base));
  self.postMessage(simulate(data, resting.get(key)));
};
