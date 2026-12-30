import { decodeModelResponse } from "../model-download";
import { experiments, steps, type Case, type Series, type TrialInput } from "./model";

export type ExampleFiles = Partial<Record<Case, { url: string; bytes: number }>>;

export function exampleInput(id: Case): TrialInput {
  return { id, dose: experiments[id].start, trial: null, recipe: "carbs" };
}

// Only the four unmodified starting examples are built ahead of time.
// An unavailable file must never prevent a visit or change the calculation.
export async function readExample(
  input: TrialInput,
  files: ExampleFiles,
  request = fetch,
): Promise<Series | undefined> {
  const { id, dose, trial, recipe } = input;
  const file = files[id];
  if (!file || trial !== null || recipe !== "carbs" || dose !== experiments[id].start) return;
  try {
    const response = await request(file.url, { signal: AbortSignal.timeout(1200) });
    const bytes = await decodeModelResponse(response, file.bytes, true);
    const value = JSON.parse(new TextDecoder().decode(bytes)) as Series;
    if (
      value.id === id &&
      value.dose === dose &&
      value.trial === trial &&
      value.recipe === recipe &&
      value.frames.length === steps + 1 &&
      value.resting.length === steps + 1
    ) {
      return { ...value, reference: value.resting };
    }
  } catch {
    // A slow or outdated static host falls back to the worker's live solver.
  }
}
