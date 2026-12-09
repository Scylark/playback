import { describe, expect, it } from 'vitest';
import { SESSION_STARTED, suggestFunnel, type EventName } from '../src/lib/analytics';

const ev = (name: string, kind: EventName['kind'], users: number): EventName => ({ name, kind, users, events: users, last_seen: '2026-12-01T00:00:00Z' });

const shop = [
  ev(SESSION_STARTED, 'session', 70),
  ev('Viewed Home', 'screen', 70),
  ev('Viewed Product', 'screen', 67),
  ev('Viewed Basket', 'screen', 62),
  ev('Viewed Search', 'screen', 56),
  ev('added_to_basket', 'custom', 62),
  ev('order_completed', 'custom', 40),
  ev('Tapped Buy', 'tap', 50),
];
const site = [ev(SESSION_STARTED, 'session', 140), ev('Viewed /', 'screen', 140), ev('Viewed /signup', 'screen', 66), ev('signed_up', 'custom', 41)];
// What "All apps" lists: both apps' events together, sessions added up.
const both = [ev(SESSION_STARTED, 'session', 210), ...site.slice(1), ...shop.slice(1)];

describe('the suggested funnel', () => {
  it('starts at Session started and ends at the goal for one app', () => {
    expect(suggestFunnel(shop)).toEqual([SESSION_STARTED, 'Viewed Home', 'Viewed Product', 'Viewed Basket', 'order_completed']);
  });

  it('keeps to the busiest app on all apps, so it never mixes a website with a phone app', () => {
    expect(suggestFunnel(both)).toContain('Viewed /');
    expect(suggestFunnel(both)).toContain('Viewed Home'); // the mix nobody can complete
    expect(suggestFunnel(both, site)).toEqual(['Viewed /', 'Viewed /signup', 'signed_up']);
  });

  it('uses all apps when the busiest app has too little in this period', () => {
    expect(suggestFunnel(both, [])).toEqual(suggestFunnel(both));
    expect(suggestFunnel(both, [ev(SESSION_STARTED, 'session', 3), ev('Viewed /', 'screen', 3)])).toEqual(suggestFunnel(both));
  });

  it('always has two steps', () => {
    expect(suggestFunnel([ev(SESSION_STARTED, 'session', 1), ev('Tapped Go', 'tap', 1)])).toEqual([SESSION_STARTED, 'Tapped Go']);
  });
});
