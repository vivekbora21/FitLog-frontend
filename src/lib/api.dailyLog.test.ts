import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';
import { domainEvents } from './events';

/**
 * Covers #1 end-to-end: api.logDaily() (used by both the Daily Log page and
 * the Today page to save steps/sleep/energy) must emit `daily-log-updated`
 * so the *other* open tab/page refetches instead of showing stale data.
 */
describe('api.logDaily cross-tab sync', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('emits daily-log-updated with the saved date after a successful save', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: '1', date: '2026-12-09', steps: 8000 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const listener = vi.fn();
    const unsubscribe = domainEvents.subscribe('daily-log-updated', listener);

    await api.logDaily({ date: '2026-12-09', steps: 8000 });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith({ date: '2026-12-09' });

    unsubscribe();
  });

  it('does not emit daily-log-updated when the save fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
      json: async () => ({ detail: 'Invalid payload' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const listener = vi.fn();
    const unsubscribe = domainEvents.subscribe('daily-log-updated', listener);

    await expect(api.logDaily({ date: '2026-12-09', steps: 8000 })).rejects.toThrow();
    expect(listener).not.toHaveBeenCalled();

    unsubscribe();
  });
});
