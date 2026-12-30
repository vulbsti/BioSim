import { timeline, experiments, simulate, type TrialInput } from "./model";
import { sampleId } from "../simulation/prepared";
import { readExample, type ExampleFiles } from "./exampleSeries";
declare const __EXAMPLE_SERIES__: ExampleFiles;
const resting = new Map<string, ReturnType<typeof timeline>>();

self.onmessage = async ({ data }: MessageEvent<TrialInput>) => {
  const { id, dose } = data,
    base = sampleId(data.trial),
    key = experiments[id].minutes + "/" + (base ?? "");
  const example = await readExample(data, __EXAMPLE_SERIES__);
  if (example) {
    resting.set(key, example.resting);
    self.postMessage(example);
    return;
  }
  if (!resting.has(key)) resting.set(key, timeline(id, dose, true, base));
  self.postMessage(simulate(data, resting.get(key)));
};
