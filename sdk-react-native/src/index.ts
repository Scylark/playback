export {
  playback,
  PlaybackProvider,
  usePlayback,
  usePlaybackScreen,
  usePlaybackScroll,
  playbackPress,
  PlaybackPrivate,
  PlaybackModal,
  usePlaybackPrivate,
  type PlaybackProviderProps,
  type NavigationRefLike,
  type CaptureRefLike,
} from './react';
export { PlaybackCore, SDK_VERSION } from './core';
export { supabaseTransport, endpointTransport } from './transports';
export type {
  DeviceInfo,
  FramesPayload,
  IngestBatch,
  PlaybackConfig,
  PlaybackEvent,
  PlaybackEventType,
  PlaybackPlatform,
  RecordingOptions,
  ScreenCapture,
  ScreenshotPayload,
  SessionInfo,
  StorageAdapter,
  TapInput,
  Transport,
} from './types';

// rename:keep-start
// The names from before the rename to Playback, so code written for Recap keeps working.
// Deprecated: use the new names. They can go in a later major release.
export { playback as recap, PlaybackProvider as RecapProvider, usePlayback as useRecap, usePlaybackScreen as useRecapScreen, usePlaybackScroll as useRecapScroll, playbackPress as recapPress, PlaybackPrivate as RecapPrivate, PlaybackModal as RecapModal, usePlaybackPrivate as useRecapPrivate } from './react';
export type { PlaybackProviderProps as RecapProviderProps } from './react';
export { PlaybackCore as RecapCore } from './core';
export type { PlaybackConfig as RecapConfig, PlaybackEvent as RecapEvent, PlaybackEventType as RecapEventType, PlaybackPlatform as RecapPlatform } from './types';
// rename:keep-end
