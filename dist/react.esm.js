import { useEffect as a } from "react";
import { Playback as o } from "playback-ux";
function p({ onExport: n, ...t }) {
  return a(() => (o.init(t), () => {
    o.destroy();
  }), []), null;
}
export {
  p as Playback,
  p as PlaybackComponent,
  p as Recap,
  p as RecapComponent,
  p as default
};
