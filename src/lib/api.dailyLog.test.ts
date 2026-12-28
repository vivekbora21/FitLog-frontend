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

  /**
   * The backend applies a DailyLog save as a partial update (DRF
   * `partial=True`): a key that is present in the request body — even set
   * to `null` — clears that field, while a key that is absent is left
   * untouched. Sending every field on every call (as this used to) means
   * logging a check-in wipes a previously-saved note, and saving a note
   * wipes previously-logged steps/sleep/energy, because each caller only
   * has its own fields in hand and the other fields came through as
   * explicit `null`.
   */
  it('only sends the fields actually passed, so saving one field never clears another', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: '1', date: '2026-12-09', recovery_notes: 'slept well' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await api.logDaily({ date: '2026-12-09', recovery_notes: 'slept well' });

    const [, requestInit] = fetchMock.mock.calls[0];
    const body = JSON.parse((requestInit as RequestInit).body as string);
    expect(body).toEqual({ date: '2026-12-09', recovery_notes: 'slept well' });
    expect(body).not.toHaveProperty('steps');
    expect(body).not.toHaveProperty('sleep_hours');
    expect(body).not.toHaveProperty('sleep_quality');
    expect(body).not.toHaveProperty('energy_level');
  });

  it('still sends an explicit null for a field the caller passed as null, clearing it on purpose', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: '1', date: '2026-12-09', steps: null }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await api.logDaily({ date: '2026-12-09', steps: null });

    const [, requestInit] = fetchMock.mock.calls[0];
    const body = JSON.parse((requestInit as RequestInit).body as string);
    expect(body).toEqual({ date: '2026-12-09', steps: null });
  });
});
