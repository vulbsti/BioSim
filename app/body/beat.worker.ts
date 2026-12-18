import { heartCycle, type HeartPoint } from "../simulation/heart";
self.onmessage = ({ data }: MessageEvent<HeartPoint>) => self.postMessage(heartCycle(data));
