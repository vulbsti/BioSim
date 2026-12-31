import { timeline, experiments, simulate, withPeripheral, type Trial, type TrialInput } from "./model";
import { sampleId } from "../simulation/prepared";
import { readExample, type ExampleFiles } from "./exampleSeries";
declare const __EXAMPLE_SERIES__: ExampleFiles;
const resting = new Map<string, ReturnType<typeof timeline>>();

self.onmessage = async ({ data }: MessageEvent<TrialInput & { peripheral?: Trial }>) => {
  const { peripheral, ...input } = data;
  const { id, dose } = input,
    base = sampleId(data.trial),
    key = experiments[id].minutes + "/" + (base ?? "");
  const example = await readExample(input, __EXAMPLE_SERIES__);
  if (example) {
    resting.set(key, example.resting);
    self.postMessage(withPeripheral(example, peripheral));
    return;
  }
  if (!resting.has(key)) resting.set(key, timeline(id, dose, true, base));
  self.postMessage(withPeripheral(simulate(input, resting.get(key)), peripheral));
};
