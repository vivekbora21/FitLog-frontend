import { describe, expect, it } from 'vitest';
import { isPlanGatedRoute, isPlanGateExempt, PLAN_GATE_EXEMPT_ROUTES } from './planGating';

describe('planGating', () => {
  it('exempts the dashboard root and its documented exempt routes', () => {
    expect(isPlanGateExempt('/app')).toBe(true);
    expect(isPlanGateExempt('/app/today')).toBe(true);
    expect(isPlanGateExempt('/app/settings')).toBe(true);
    expect(isPlanGateExempt('/app/settings/notifications')).toBe(true);
    expect(isPlanGateExempt('/app/guidelines')).toBe(true);
    expect(isPlanGateExempt('/app/gyms')).toBe(true);
    expect(isPlanGateExempt('/app/trainer')).toBe(true);
  });

  it('exempts /app/workouts (and its sub-routes) so "Recent Activity" never dead-ends', () => {
    // This is the exact route `onNavigateToWorkouts` in src/app/app/page.tsx
    // pushes to; a plan-less user clicking "Recent Activity" must not be
    // bounced back to /app.
    expect(isPlanGateExempt('/app/workouts')).toBe(true);
    expect(isPlanGatedRoute('/app/workouts')).toBe(false);
    expect(isPlanGateExempt('/app/workouts/active')).toBe(true);
  });

  it('does not let the "/app" exemption swallow every other route (prefix-match footgun)', () => {
    // A previous version of this check used
    // `pathname.startsWith(p + '/')` with '/app' in the allowlist, which
    // matched *every* route under this layout (they all start with
    // "/app/"), making the whole gate a permanent no-op. Routes genuinely
    // requiring a plan must still be gated.
    expect(isPlanGatedRoute('/app/nutrition')).toBe(true);
    expect(isPlanGatedRoute('/app/measurements')).toBe(true);
    expect(isPlanGatedRoute('/app/daily')).toBe(true);
    expect(isPlanGatedRoute('/app/exercises')).toBe(true);
  });

  it('treats "/app" as an exact match, not a prefix, outside the explicit prefix list', () => {
    expect(isPlanGateExempt('/app/')).toBe(true);
    expect(isPlanGateExempt('/app/nutrition')).toBe(false);
  });

  it('exposes a flat route list for display/debug purposes', () => {
    expect(PLAN_GATE_EXEMPT_ROUTES).toContain('/app');
    expect(PLAN_GATE_EXEMPT_ROUTES).toContain('/app/workouts');
  });
});
