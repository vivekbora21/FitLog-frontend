'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { CalendarOff, Clock, Info, Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { GymHolidayEntry, GymOpeningHoursEntry } from '@/lib/types';
import { useGymOwner } from '../gymOwnerContext';
import { useGymOwnerToast } from '../Toast';
import { Button } from '@/components/ui/Button';
import { WEEKDAY_LABELS, toTimeInputValue } from './openingHours';
import styles from './gymSettingsTabs.module.css';

// Chromium/Firefox support programmatically opening the native time picker;
// older/other browsers just fall back to normal click-to-focus behavior.
function openTimePicker(e: React.MouseEvent<HTMLInputElement>) {
  const input = e.currentTarget as HTMLInputElement & { showPicker?: () => void };
  try {
    input.showPicker?.();
  } catch {
    // Ignore — e.g. Safari, or the picker is already open.
  }
}

export const OpeningHoursTab: React.FC = () => {
  const { gymProfile } = useGymOwner();
  const { showToast } = useGymOwnerToast();

  const [loading, setLoading] = useState(true);
  const [hours, setHours] = useState<GymOpeningHoursEntry[]>([]);
  const [holidays, setHolidays] = useState<GymHolidayEntry[]>([]);
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayLabel, setNewHolidayLabel] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [addingHoliday, setAddingHoliday] = useState(false);

  useEffect(() => {
    if (!gymProfile?.id) return;
    let isMounted = true;
    Promise.all([api.getGymOpeningHours(gymProfile.id), api.getGymHolidays(gymProfile.id)])
      .then(([hoursData, holidaysData]) => {
        if (!isMounted) return;
        setHours(hoursData);
        setHolidays(holidaysData?.results || holidaysData || []);
      })
      .catch(() => {
        if (isMounted) setError('Could not load opening hours. Please refresh and try again.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [gymProfile?.id]);

  const timezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return 'Local time';
    }
  }, []);

  const updateDay = (day: GymOpeningHoursEntry['day'], updates: Partial<GymOpeningHoursEntry>) => {
    setHours((prev) => prev.map((d) => (d.day === day ? { ...d, ...updates } : d)));
  };

  const handleAddHoliday = async () => {
    if (!gymProfile?.id || !newHolidayDate || !newHolidayLabel.trim()) return;
    setAddingHoliday(true);
    try {
      const created = await api.createGymHoliday({ gym: gymProfile.id, date: newHolidayDate, label: newHolidayLabel.trim() });
      setHolidays((prev) => [...prev, created].sort((a, b) => a.date.localeCompare(b.date)));
      setNewHolidayDate('');
      setNewHolidayLabel('');
    } catch (err: any) {
      setError(err?.message || 'Could not add this holiday.');
    } finally {
      setAddingHoliday(false);
    }
  };

  const handleRemoveHoliday = async (id: string) => {
    try {
      await api.deleteGymHoliday(id);
      setHolidays((prev) => prev.filter((h) => h.id !== id));
    } catch (err: any) {
      setError(err?.message || 'Could not remove this holiday.');
    }
  };

  const handleSave = async () => {
    for (const day of hours) {
      if (day.is_open && day.open_time && day.close_time && day.open_time >= day.close_time) {
        setError(`${WEEKDAY_LABELS[day.day]}: opening time must be earlier than closing time.`);
        return;
      }
    }
    if (!gymProfile?.id) return;
    setError(null);
    setSaving(true);
    try {
      const saved = await api.setGymOpeningHours(
        gymProfile.id,
        hours.map((d) => ({ day: d.day, is_open: d.is_open, open_time: d.open_time, close_time: d.close_time })),
      );
      setHours(saved);
      showToast('Opening hours saved');
    } catch (err: any) {
      setError(err?.message || 'Could not save opening hours. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className={styles.card}><div className={styles.cardPad}>Loading opening hours...</div></div>;
  }

  return (
    <div>
      {error && <div className={styles.generalError}>{error}</div>}

      <div className={styles.hoursColumns}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardHeaderText}>
              <h2 className={styles.cardTitle}>Weekly schedule</h2>
              <p className={styles.cardSubtitle}>Set the hours members can expect your gym to be open.</p>
            </div>
          </div>
          <div className={styles.cardPad}>
            <div className={styles.localNote}>
              <Info size={15} style={{ marginTop: 1, flexShrink: 0 }} />
              <span>These hours apply gym-wide across all branches.</span>
            </div>

            <div className={styles.timezoneRow}>
              <Clock size={14} />
              Timezone: <strong>{timezone}</strong> (detected from your browser)
            </div>

            <div className={styles.hoursTable}>
              {hours.map((day) => (
                <div key={day.day} className={`${styles.hoursRow} ${!day.is_open ? styles.hoursRowClosed : ''}`}>
                  <span className={styles.dayLabel}>{WEEKDAY_LABELS[day.day]}</span>
                  <label className={styles.toggle}>
                    <input
                      type="checkbox"
                      checked={day.is_open}
                      onChange={(e) => updateDay(day.day, { is_open: e.target.checked })}
                      aria-label={`${WEEKDAY_LABELS[day.day]} open`}
                    />
                    <span className={styles.toggleTrack} />
                  </label>
                  {day.is_open ? (
                    <div className={styles.timeRange}>
                      <input
                        type="time"
                        value={toTimeInputValue(day.open_time)}
                        onChange={(e) => updateDay(day.day, { open_time: e.target.value })}
                        onClick={openTimePicker}
                        aria-label={`${WEEKDAY_LABELS[day.day]} opening time`}
                      />
                      <span>to</span>
                      <input
                        type="time"
                        value={toTimeInputValue(day.close_time)}
                        onChange={(e) => updateDay(day.day, { close_time: e.target.value })}
                        onClick={openTimePicker}
                        aria-label={`${WEEKDAY_LABELS[day.day]} closing time`}
                      />
                    </div>
                  ) : (
                    <span className={styles.closedLabel}>Closed</span>
                  )}
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1.25rem' }}>
              <Button type="button" variant="primary" disabled={saving} onClick={handleSave}>
                {saving ? 'Saving...' : 'Save Hours'}
              </Button>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardHeaderText}>
              <h2 className={styles.cardTitle}>Holiday exceptions</h2>
              <p className={styles.cardSubtitle}>Dates your gym is closed outside the regular schedule.</p>
            </div>
          </div>
          <div className={styles.cardPad}>
            <div className={styles.holidayAddRow}>
              <input type="date" value={newHolidayDate} onChange={(e) => setNewHolidayDate(e.target.value)} />
              <input type="text" placeholder="e.g. New Year's Day" value={newHolidayLabel} onChange={(e) => setNewHolidayLabel(e.target.value)} />
              <Button type="button" variant="outline" size="sm" onClick={handleAddHoliday} disabled={!newHolidayDate || !newHolidayLabel.trim() || addingHoliday}>
                <Plus size={14} /> Add
              </Button>
            </div>

            {holidays.length === 0 ? (
              <div className={styles.emptyState}>
                <CalendarOff size={22} />
                <span>No holiday exceptions added.</span>
              </div>
            ) : (
              <div className={styles.hoursTable} style={{ marginTop: '1rem' }}>
                {holidays.map((h) => (
                  <div key={h.id} className={styles.holidayRow}>
                    <span className={styles.holidayDate}>
                      {new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}
                    </span>
                    <span className={styles.holidayLabel}>{h.label}</span>
                    <button type="button" className={styles.iconBtnDanger} onClick={() => handleRemoveHoliday(h.id)} aria-label="Remove holiday">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
