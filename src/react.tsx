// React wrapper component for Playback.

import { useEffect } from 'react';
import type { PlaybackConfig } from './types.js';
import { Playback } from './index.js';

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
export function PlaybackComponent({ onExport: _onExport, ...config }: PlaybackProps): null {
  useEffect(() => {
    // Every PlaybackConfig setting passes through (panel, labels, screenName, requireConsent, supabase…).
    Playback.init(config);

    return () => {
      Playback.destroy();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

// Named export matching the design spec
export { PlaybackComponent as Playback };
export default PlaybackComponent;

// rename:keep-start
// The names from before the rename to Playback, so code written for Recap keeps working.
// Deprecated: use the new names. They can go in a later major release.
export type { PlaybackProps as RecapProps };
export { PlaybackComponent as RecapComponent, PlaybackComponent as Recap };
// rename:keep-end
