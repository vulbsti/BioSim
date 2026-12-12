import { heartCycle } from "../simulation/heart";
import { activities } from "./model";
for (const [i, point] of activities.entries()) self.postMessage({ i, cycle: heartCycle(point) });
