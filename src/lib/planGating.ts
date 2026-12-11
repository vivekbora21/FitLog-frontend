/**
 * Single source of truth for which /app routes are reachable by a member
 * who has no active plan (skipped onboarding / plan-less state).
 *
 * Previously `src/app/app/layout.tsx` (redirect guard) and
 * `src/components/Sidebar.tsx` (nav link gating) each hardcoded their own
 * copy of this list, and the two drifted — notably `/app/workouts` (where
 * the dashboard's "Recent Activity" card navigates via `onNavigateToWorkouts`)
 * was missing from the layout guard's list, silently bouncing plan-less
 * users back to `/app` even though onboarding tells them they can "build a
 * routine later in the Workouts tab."
 *
 * Both call sites must import from here instead of maintaining their own
 * list so they can't drift again.
 *
 * NOTE: `/app` (the dashboard root) is matched by *exact equality only*,
 * never as a `startsWith` prefix. Every route in this layout begins with
 * `/app`, so prefix-matching `/app` would exempt every route under it and
 * make this gate a permanent no-op — which is exactly what the previous,
 * separately-hardcoded version of this list did.
 */

/** Route reachable without an active plan, matched by exact equality only. */
const PLAN_GATE_EXEMPT_EXACT = '/app';

/** Route prefixes (and their sub-routes) reachable without an active plan. */
export const PLAN_GATE_EXEMPT_PREFIXES = [
  '/app/today',
  '/app/settings',
  '/app/guidelines',
  '/app/gyms',
  '/app/trainer',
  '/app/workouts',
] as const;

/** All exempt routes, for callers that just want the flat list (e.g. display/debug). */
export const PLAN_GATE_EXEMPT_ROUTES = [PLAN_GATE_EXEMPT_EXACT, ...PLAN_GATE_EXEMPT_PREFIXES] as const;

/**
 * Returns true if `pathname` requires an active plan to view (i.e. a
 * plan-less user should be redirected away from it).
 */
export function isPlanGatedRoute(pathname: string): boolean {
  return !isPlanGateExempt(pathname);
}

/** Returns true if `pathname` is reachable without an active plan. */
export function isPlanGateExempt(pathname: string): boolean {
  if (pathname === PLAN_GATE_EXEMPT_EXACT || pathname === `${PLAN_GATE_EXEMPT_EXACT}/`) {
    return true;
  }
  return PLAN_GATE_EXEMPT_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}
