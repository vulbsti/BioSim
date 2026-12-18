import { heartCycle } from "../simulation/heart";
import { activities } from "./model";
import { recipeFor } from "../body/recipe";
import { settings, parseTrial, timeline, experiments, timeLabel } from "../body/model";

self.onmessage = ({ data }: MessageEvent<string>) => {
  const query = new URLSearchParams(data);
  if (query.has("case")) {
    const { id, dose, index } = settings(query);
    const f = timeline(id, dose, false, parseTrial(id, query), recipeFor(id, query))[index];
    const point = {
      output: f.output,
      name: experiments[id].name + " · " + timeLabel(f.time),
      heartRate: Math.round(f.heartRate),
      strokeVolume: f.strokeVolume,
      map: f.map,
      sympathetic: f.sympathetic,
      breaths: Math.round(f.breaths),
    };
    self.postMessage({ i: 3, cycle: heartCycle(point), point });
  }
  for (const [i, point] of activities.entries()) self.postMessage({ i, cycle: heartCycle(point) });
};
