import { describe, expect, it } from 'vitest';
import { isPlanGatedRoute, isPlanGateExempt, PLAN_GATE_EXEMPT_ROUTES } from './planGating';

describe('planGating', () => {
  it('exempts the dashboard root and its documented exempt routes', () => {
    expect(isPlanGateExempt('/dashboard')).toBe(true);
    expect(isPlanGateExempt('/dashboard/')).toBe(true);
    expect(isPlanGateExempt('/today')).toBe(true);
    expect(isPlanGateExempt('/settings')).toBe(true);
    expect(isPlanGateExempt('/settings/notifications')).toBe(true);
    expect(isPlanGateExempt('/guidelines')).toBe(true);
    expect(isPlanGateExempt('/gyms')).toBe(true);
    expect(isPlanGateExempt('/trainer')).toBe(true);
  });

  it('exempts /workouts (and its sub-routes) so "Recent Activity" never dead-ends', () => {
    expect(isPlanGateExempt('/workouts')).toBe(true);
    expect(isPlanGatedRoute('/workouts')).toBe(false);
    expect(isPlanGateExempt('/workouts/active')).toBe(true);
  });

  it('keeps plan-requiring routes gated', () => {
    expect(isPlanGatedRoute('/nutrition')).toBe(true);
    expect(isPlanGatedRoute('/measurements')).toBe(true);
    expect(isPlanGatedRoute('/daily')).toBe(true);
    expect(isPlanGatedRoute('/exercises')).toBe(true);
  });

  it('exposes a flat route list for display/debug purposes', () => {
    expect(PLAN_GATE_EXEMPT_ROUTES).toContain('/dashboard');
    expect(PLAN_GATE_EXEMPT_ROUTES).toContain('/workouts');
  });
});
