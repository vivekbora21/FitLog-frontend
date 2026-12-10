import { describe, expect, it, vi } from 'vitest';
import { domainEvents } from './events';

describe('domainEvents bus', () => {
  it('delivers a payload to subscribers of the same event type', () => {
    const cb = vi.fn();
    const unsubscribe = domainEvents.subscribe('daily-log-updated', cb);

    domainEvents.emit('daily-log-updated', { date: '2026-12-09' });

    expect(cb).toHaveBeenCalledTimes(1);
    expect(cb).toHaveBeenCalledWith({ date: '2026-12-09' });

    unsubscribe();
  });

  it('stops notifying a subscriber after it unsubscribes', () => {
    const cb = vi.fn();
    const unsubscribe = domainEvents.subscribe('daily-log-updated', cb);
    unsubscribe();

    domainEvents.emit('daily-log-updated', { date: '2026-12-09' });

    expect(cb).not.toHaveBeenCalled();
  });

  it('does not cross-deliver daily-log-updated to a listener on a different event', () => {
    const dailyCb = vi.fn();
    const nutritionCb = vi.fn();
    const unsubDaily = domainEvents.subscribe('daily-log-updated', dailyCb);
    const unsubNutrition = domainEvents.subscribe('nutrition-updated', nutritionCb);

    domainEvents.emit('daily-log-updated', { date: '2026-12-09' });

    expect(dailyCb).toHaveBeenCalledTimes(1);
    expect(nutritionCb).not.toHaveBeenCalled();

    unsubDaily();
    unsubNutrition();
  });
});
