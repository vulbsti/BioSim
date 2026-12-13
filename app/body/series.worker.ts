import { timeline, experiments, simulate, type TrialInput } from "./model";
const resting = new Map<number, ReturnType<typeof timeline>>();

self.onmessage = ({ data }: MessageEvent<TrialInput>) => {
  const { id, dose } = data,
    duration = experiments[id].minutes;
  if (!resting.has(duration)) resting.set(duration, timeline(id, dose, true));
  self.postMessage(simulate(data, resting.get(duration)));
};
