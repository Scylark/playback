import type { PlaybackConfig } from './types.js';
export interface PlaybackProps extends PlaybackConfig {
    onExport?: (data: object) => void;
}
/**
 * Drop-in React component. Add to your app layout to enable tracking.
 *
 * @example
 * ```tsx
 * import { Playback } from 'playback-ux/react';
 * <Playback showPanel sessionName="participant-01" />
 * ```
 */
export declare function PlaybackComponent({ onExport: _onExport, ...config }: PlaybackProps): null;
export { PlaybackComponent as Playback };
export default PlaybackComponent;
export type { PlaybackProps as RecapProps };
export { PlaybackComponent as RecapComponent, PlaybackComponent as Recap };
