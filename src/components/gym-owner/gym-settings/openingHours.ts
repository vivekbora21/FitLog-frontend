import { OpeningHoursDay } from '@/lib/types';

export interface OpeningHoursPayloadDay {
  day: OpeningHoursDay;
  is_open: boolean;
  open_time: string | null;
  close_time: string | null;
}

export const WEEKDAY_CODES: OpeningHoursDay[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export const WEEKDAY_LABELS: Record<OpeningHoursDay, string> = {
  MON: 'Monday', TUE: 'Tuesday', WED: 'Wednesday', THU: 'Thursday', FRI: 'Friday', SAT: 'Saturday', SUN: 'Sunday',
};

/** HTML <input type="time"> wants "HH:MM" — the API may return "HH:MM:SS". */
export function toTimeInputValue(value: string | null): string {
  if (!value) return '';
  return value.slice(0, 5);
}
