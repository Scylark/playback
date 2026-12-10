import { afterEach, describe, expect, it } from 'vitest';
import { Playback, summarize } from '../src/index';

afterEach(() => {
  Playback.destroy();
});

describe('window.Playback in the script-tag build', () => {
  it('is the API itself, with the module exports still on it', async () => {
    const { default: api } = await import('../src/browser');
    // What a page calls: Playback.init(), Playback.optIn(), Playback.status() …
    for (const name of Object.keys(Playback) as Array<keyof typeof Playback>) expect(api[name]).toBe(Playback[name]);
    expect(api.status()).toMatchObject({ running: true, reason: 'running' }); // importing it started Playback
    // … and what code written for the module namespace used.
    expect(api.Playback).toBe(Playback);
    expect(api.default).toBe(Playback);
    expect(api.summarize).toBe(summarize);
  });
});
