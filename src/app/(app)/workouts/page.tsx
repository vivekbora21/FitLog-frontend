'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Dumbbell,
  Flame,
  ListOrdered,
  Play,
  Plus,
  RefreshCw,
  Search,
  Trophy,
} from 'lucide-react';
import { api } from '@/lib/api';
import { PersonalRecord, WorkoutSession } from '@/lib/types';
import { DayWorkoutDetail } from '@/components/workouts/DayWorkoutDetail';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { KpiTile } from '@/components/ui/KpiTile';
import { ChartDataTable } from '@/components/ui/ChartDataTable';
import styles from './workouts-calendar.module.css';

type CalendarFilter = 'all' | 'active' | 'pr';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function toLocalDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function WorkoutHistoryPage() {
  const router = useRouter();
  const todayStr = useMemo(() => toLocalDateStr(new Date()), []);

  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [prs, setPrs] = useState<PersonalRecord[]>([]);
  const [todayData, setTodayData] = useState<Awaited<ReturnType<typeof api.getTodaysWorkout>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Calendar state
  const [viewMonth, setViewMonth] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [monthDir, setMonthDir] = useState<number>(1);
  const [calFilter, setCalFilter] = useState<CalendarFilter>('all');

  // Archive & chart state
  const [showArchive, setShowArchive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredWeekIdx, setHoveredWeekIdx] = useState<number | null>(null);

  const loadAll = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      api.getWorkouts().then((d) => (Array.isArray(d) ? d : d?.results || [])),
      api.getPersonalRecords().then((d) => (Array.isArray(d) ? d : d?.results || [])).catch(() => []),
      api.getTodaysWorkout().catch(() => null),
    ])
      .then(([sessList, prList, todays]) => {
        const sorted = [...sessList].sort(
          (a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime()
        );
        setSessions(sorted);
        setPrs(prList);
        setTodayData(todays);
        // Default selection: today if active, otherwise most recent workout day
        const hasToday = sorted.some((s) => toLocalDateStr(new Date(s.started_at)) === todayStr);
        if (!hasToday && sorted.length > 0) {
          const latestDate = toLocalDateStr(new Date(sorted[0].started_at));
          setSelectedDate(latestDate);
          const ld = new Date(sorted[0].started_at);
          setViewMonth(new Date(ld.getFullYear(), ld.getMonth(), 1));
        }
      })
      .catch((err) => {
        console.error(err);
        setError('We could not load your workouts calendar.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    void Promise.resolve().then(() => loadAll());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Group sessions & PRs by local YYYY-MM-DD
  const { sessionsByDate, volumeByDate, prsByDate, maxDailyVolume } = useMemo(() => {
    const sMap = new Map<string, WorkoutSession[]>();
    const vMap = new Map<string, number>();
    const pMap = new Map<string, PersonalRecord[]>();
    let maxV = 1000;

    sessions.forEach((s) => {
      const ds = toLocalDateStr(new Date(s.started_at));
      const arr = sMap.get(ds) || [];
      arr.push(s);
      sMap.set(ds, arr);
      const nextV = (vMap.get(ds) || 0) + (Number(s.total_volume_kg) || 0);
      vMap.set(ds, nextV);
      if (nextV > maxV) maxV = nextV;
    });

    prs.forEach((pr) => {
      const dateRaw = pr.achieved_at;
      if (!dateRaw) return;
      const ds = dateRaw.length >= 10 ? dateRaw.slice(0, 10) : toLocalDateStr(new Date(dateRaw));
      const arr = pMap.get(ds) || [];
      arr.push(pr);
      pMap.set(ds, arr);
    });

    return { sessionsByDate: sMap, volumeByDate: vMap, prsByDate: pMap, maxDailyVolume: maxV };
  }, [sessions, prs]);

  // All-time current streak
  const currentStreak = useMemo(() => {
    let streak = 0;
    const cursor = new Date();
    // Allow streak to survive if today hasn't been logged yet
    if (!sessionsByDate.has(toLocalDateStr(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (sessionsByDate.has(toLocalDateStr(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }, [sessionsByDate]);

  // Calendar month cells (Mon-start 6x7 grid or tight 5x7)
  const monthMeta = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0
    const daysInMonth = lastDay.getDate();

    const totalSlots = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    const cells: Array<{
      dateStr: string;
      dayNum: number;
      inMonth: boolean;
      isToday: boolean;
      isFuture: boolean;
      sessionCount: number;
      volume: number;
      prCount: number;
      tier: 0 | 1 | 2 | 3;
    }> = [];

    let activeDaysCount = 0;
    let monthVolume = 0;
    let monthSessions = 0;
    let monthDurationSec = 0;
    let monthRpeSum = 0;
    let monthRpeCount = 0;
    let monthPrs = 0;

    for (let i = 0; i < totalSlots; i++) {
      const d = new Date(year, month, 1 - startOffset + i);
      const dateStr = toLocalDateStr(d);
      const inMonth = d.getMonth() === month;
      const daySessions = sessionsByDate.get(dateStr) || [];
      const vol = volumeByDate.get(dateStr) || 0;
      const prCount = (prsByDate.get(dateStr) || []).length;

      let tier: 0 | 1 | 2 | 3 = 0;
      if (daySessions.length > 0) {
        const ratio = vol / Math.max(1, maxDailyVolume);
        tier = ratio >= 0.7 ? 3 : ratio >= 0.35 ? 2 : 1;
      }

      if (inMonth && daySessions.length > 0) {
        activeDaysCount += 1;
        monthVolume += vol;
        monthSessions += daySessions.length;
        monthPrs += prCount;
        daySessions.forEach((s) => {
          monthDurationSec += s.duration_seconds || 0;
          if (s.overall_rpe && s.overall_rpe > 0) {
            monthRpeSum += Number(s.overall_rpe);
            monthRpeCount += 1;
          }
        });
      }

      cells.push({
        dateStr,
        dayNum: d.getDate(),
        inMonth,
        isToday: dateStr === todayStr,
        isFuture: dateStr > todayStr,
        sessionCount: daySessions.length,
        volume: vol,
        prCount,
        tier,
      });
    }

    const inactiveDays = Math.max(0, daysInMonth - activeDaysCount);
    const activePct = Math.round((activeDaysCount / Math.max(1, daysInMonth)) * 100);
    const avgDuration = monthSessions > 0 ? Math.round(monthDurationSec / 60 / monthSessions) : 0;
    const avgRpe = monthRpeCount > 0 ? (monthRpeSum / monthRpeCount).toFixed(1) : null;

    return {
      key: `${year}-${month}`,
      label: viewMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      cells,
      daysInMonth,
      activeDaysCount,
      inactiveDays,
      activePct,
      monthVolume,
      monthSessions,
      avgDuration,
      avgRpe,
      monthPrs,
    };
  }, [viewMonth, sessionsByDate, volumeByDate, prsByDate, maxDailyVolume, todayStr]);

  // Last 8 weeks volume & sessions breakdown for bar chart
  const weeklyTrend = useMemo(() => {
    const today = new Date();
    const dow = (today.getDay() + 6) % 7;
    const currentMon = new Date(today);
    currentMon.setDate(today.getDate() - dow);
    currentMon.setHours(0, 0, 0, 0);

    const weeks: Array<{ label: string; volume: number; count: number; latestDate: string | null }> = [];
    for (let i = 7; i >= 0; i--) {
      const start = new Date(currentMon);
      start.setDate(currentMon.getDate() - i * 7);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);

      let volume = 0;
      let count = 0;
      let latestDate: string | null = null;
      sessions.forEach((s) => {
        const dt = new Date(s.started_at);
        if (dt >= start && dt <= end) {
          volume += Number(s.total_volume_kg) || 0;
          count += 1;
          const ds = toLocalDateStr(dt);
          if (!latestDate || ds > latestDate) latestDate = ds;
        }
      });

      const label = i === 0
        ? 'This Wk'
        : start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      weeks.push({ label, volume: Math.round(volume), count, latestDate });
    }

    const activeWeeks = weeks.filter((w) => w.volume > 0);
    const avgVol = activeWeeks.length
      ? Math.round(activeWeeks.reduce((acc, w) => acc + w.volume, 0) / activeWeeks.length)
      : 0;
    const maxVol = Math.max(1000, ...weeks.map((w) => w.volume));
    return { weeks, avgVol, maxVol };
  }, [sessions]);

  // Muscle focus distribution across logged sessions
  const muscleFocus = useMemo(() => {
    const counts = new Map<string, number>();
    let total = 0;
    sessions.forEach((s) => {
      s.exercises?.forEach((ex) => {
        const name = (ex.primary_muscle || 'Other').trim() || 'Other';
        const sets = Math.max(1, ex.sets?.length || 1);
        counts.set(name, (counts.get(name) || 0) + sets);
        total += sets;
      });
    });
    const palette = ['#10B981', '#0EA5E9', '#F97316', '#8B5CF6', '#F59E0B'];
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, sets], idx) => ({
        name,
        sets,
        pct: total > 0 ? Math.round((sets / total) * 100) : 0,
        color: palette[idx % palette.length],
      }));
  }, [sessions]);

  const nearestActiveDate = useMemo(() => {
    const allDates = Array.from(sessionsByDate.keys()).sort();
    if (allDates.length === 0) return null;
    const targetMs = new Date(selectedDate + 'T00:00:00').getTime();
    let best = allDates[allDates.length - 1];
    let bestDiff = Infinity;
    allDates.forEach((ds) => {
      const diff = Math.abs(new Date(ds + 'T00:00:00').getTime() - targetMs);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = ds;
      }
    });
    return best;
  }, [sessionsByDate, selectedDate]);

  const goMonth = (delta: number) => {
    setMonthDir(delta);
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const jumpToDate = (ds: string) => {
    const parts = ds.split('-');
    if (parts.length === 3) {
      const target = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
      setMonthDir(target >= viewMonth ? 1 : -1);
      setViewMonth(target);
    }
    setSelectedDate(ds);
  };

  const filteredArchive = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        (s.title || '').toLowerCase().includes(q) ||
        (s.gym_name || '').toLowerCase().includes(q) ||
        s.exercises?.some((e) => (e.exercise_name || '').toLowerCase().includes(q))
    );
  }, [sessions, searchQuery]);

  const todayCompleted = todayData?.today?.status === 'COMPLETED' || Boolean(todayData?.today?.completed_session);
  const todayTitle =
    todayData?.today?.completed_session?.title ||
    todayData?.today?.routine_details?.name ||
    todayData?.today?.label ||
    'Workout Calendar';

  return (
    <div className={styles.page}>
      {/* ================= HERO BANNER ================= */}
      <section className={styles.heroBanner}>
        <Image
          src="/images/workout-command-banner.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.heroBg}
        />
        <div className={styles.heroScrim} aria-hidden="true" />
        <div className={styles.heroInner}>
          <div className={styles.heroLeft}>
            <div className={styles.heroPills}>
              <span className={styles.heroTag}>
                <Activity size={12} aria-hidden="true" />
                <span>Training Calendar Atlas</span>
              </span>
              {currentStreak > 0 && (
                <span className={styles.heroStreakPill}>
                  <Flame size={12} aria-hidden="true" />
                  <span className="tabular-nums">{currentStreak}-day streak</span>
                </span>
              )}
              {todayCompleted && (
                <span className={styles.heroTag}>✓ Today Complete</span>
              )}
            </div>
            <h1 className={styles.heroTitle}>{todayTitle}</h1>
            <p className={styles.heroSub}>
              Every active training day, rest day, and PR milestone mapped by month. Tap any date to smoothly unfold its full workout log.
            </p>
            <div className={styles.heroNavLinks}>
              <Link href="/today" className={styles.quickNavChip}><Clock size={13} /> Today View</Link>
              <Link href="/workouts/plan" className={styles.quickNavChip}><CalendarDays size={13} /> Training Plan</Link>
              <Link href="/workouts/routines" className={styles.quickNavChip}><ListOrdered size={13} /> Routines</Link>
              <Link href="/exercises" className={styles.quickNavChip}><Dumbbell size={13} /> Library</Link>
            </div>
          </div>

          <div className={styles.heroRight}>
            <button type="button" className={styles.heroPrimaryBtn} onClick={() => router.push('/workouts/active')}>
              <Play size={16} fill="#03221A" aria-hidden="true" />
              <span>{todayCompleted ? 'View Today’s Session' : 'Start Workout'}</span>
            </button>
            <button type="button" className={styles.heroSecondaryBtn} onClick={() => router.push('/workouts/active?new=1')}>
              <Plus size={14} aria-hidden="true" />
              <span>Log Empty Session</span>
            </button>
          </div>
        </div>
      </section>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }} role="status" aria-label="Loading workout calendar">
          <div className={styles.kpiStrip}>
            {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" style={{ height: 108, borderRadius: 20 }} />)}
          </div>
          <div className="skeleton" style={{ height: 480, borderRadius: 24 }} />
        </div>
      ) : error ? (
        <Card style={{ maxWidth: 460, margin: '2rem auto', textAlign: 'center', padding: '2rem' }} role="alert">
          <AlertTriangle size={32} style={{ color: 'var(--color-rose)', marginBottom: 10 }} />
          <h3>Could not load workouts</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>{error}</p>
          <Button variant="primary" onClick={loadAll}><RefreshCw size={15} /> Try again</Button>
        </Card>
      ) : (
        <>
          {/* ================= MONTHLY SOFT-TINTED KPI STRIP =================
              Shares its tile markup/styling with the Dashboard's KPI strip via
              the KpiTile component, so the two pages can't visually drift. */}
          <section className={styles.kpiStrip} aria-label="Monthly training summary">
            <KpiTile
              label="Active Days"
              icon={<CalendarDays size={15} />}
              accent="emerald"
              value={
                <>
                  {monthMeta.activeDaysCount}{' '}
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                    / {monthMeta.daysInMonth}d
                  </span>
                </>
              }
              footer={`${monthMeta.inactiveDays} rest / inactive days`}
            />

            <KpiTile
              label="Monthly Volume"
              icon={<BarChart3 size={15} />}
              accent="coral"
              value={
                monthMeta.monthVolume >= 10000
                  ? `${(monthMeta.monthVolume / 1000).toFixed(1)}t`
                  : `${Math.round(monthMeta.monthVolume).toLocaleString()} kg`
              }
              footer={`${monthMeta.monthSessions} logged session${monthMeta.monthSessions === 1 ? '' : 's'}`}
            />

            <KpiTile
              label="Avg Session"
              icon={<Clock size={15} />}
              accent="sky"
              value={monthMeta.avgDuration > 0 ? `${monthMeta.avgDuration}m` : '—'}
              footer={monthMeta.avgRpe ? `Avg RPE ${monthMeta.avgRpe}/10` : 'Duration this month'}
            />

            <KpiTile
              label="PRs This Month"
              icon={<Trophy size={15} />}
              accent="violet"
              value={monthMeta.monthPrs}
              footer={`${prs.length} all-time verified PRs`}
            />
          </section>

          {/* ================= MAIN SPLIT: CALENDAR + ANIMATED DETAIL PANEL ================= */}
          <section className={styles.mainGrid}>
            {/* Left: Interactive Monthly Calendar */}
            <div className={styles.surfaceCard}>
              <div className={styles.calHeader}>
                <div className={styles.calMonthTitleWrap}>
                  <h2 className={styles.calMonthTitle}>{monthMeta.label}</h2>
                  <span className={styles.calMonthSub}>
                    Click any day to inspect its complete workout log
                  </span>
                </div>

                <div className={styles.calNavGroup}>
                  <button type="button" className={styles.calNavBtn} onClick={() => goMonth(-1)} aria-label="Previous month">
                    <ChevronLeft size={16} />
                  </button>
                  <button type="button" className={styles.calNavBtn} onClick={() => jumpToDate(todayStr)}>
                    Today
                  </button>
                  <button type="button" className={styles.calNavBtn} onClick={() => goMonth(1)} aria-label="Next month">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              <div className={styles.calFilterRow}>
                <div className={styles.segGroup} role="tablist" aria-label="Highlight calendar days">
                  {([
                    { key: 'all', label: 'All Days' },
                    { key: 'active', label: 'Active Only' },
                    { key: 'pr', label: 'PR Days' },
                  ] as Array<{ key: CalendarFilter; label: string }>).map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      role="tab"
                      aria-selected={calFilter === f.key}
                      onClick={() => setCalFilter(f.key)}
                      className={`${styles.segBtn} ${calFilter === f.key ? styles.segBtnActive : ''}`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className={styles.legendRow} aria-label="Calendar legend">
                  <span className={styles.legendItem}>
                    <span className={styles.legendSwatch} style={{ background: '#10B981' }} /> Active
                  </span>
                  <span className={styles.legendItem}>
                    <span className={styles.legendSwatch} style={{ background: 'var(--bg-surface-elevated)', border: '1px dashed var(--border-bright)' }} /> Rest / Inactive
                  </span>
                  <span className={styles.legendItem}>
                    <Trophy size={11} style={{ color: '#F59E0B' }} aria-hidden="true" /> PR
                  </span>
                </div>
              </div>

              <div className={styles.weekdayRow} aria-hidden="true">
                {WEEKDAYS.map((w) => (
                  <span key={w} className={styles.weekdayLbl}>{w}</span>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={monthMeta.key}
                  className={styles.daysGrid}
                  initial={{ opacity: 0, x: monthDir * 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: monthDir * -18 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  role="grid"
                  aria-label={`${monthMeta.label} workout calendar`}
                >
                  {monthMeta.cells.map((cell) => {
                    const isSelected = cell.dateStr === selectedDate;
                    const dimmed =
                      (calFilter === 'active' && cell.sessionCount === 0) ||
                      (calFilter === 'pr' && cell.prCount === 0);

                    const tierClass =
                      cell.tier === 3
                        ? styles.dayActive3
                        : cell.tier === 2
                          ? styles.dayActive2
                          : cell.tier === 1
                            ? styles.dayActive1
                            : cell.isFuture
                              ? styles.dayFuture
                              : styles.dayInactive;

                    return (
                      <motion.button
                        key={cell.dateStr}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => setSelectedDate(cell.dateStr)}
                        className={[
                          styles.dayTile,
                          tierClass,
                          !cell.inMonth ? styles.dayOutside : '',
                          cell.isToday ? styles.dayToday : '',
                          isSelected ? styles.daySelected : '',
                          dimmed ? styles.dayDimmed : '',
                        ].join(' ')}
                        aria-label={`${cell.dateStr}: ${cell.sessionCount > 0 ? `${cell.sessionCount} workout` : 'rest day'}`}
                        aria-pressed={isSelected}
                      >
                        <span className={styles.dayTopRow}>
                          <span className={`${styles.dayNum} tabular-nums`}>{cell.dayNum}</span>
                          {cell.prCount > 0 && (
                            <Trophy size={11} className={styles.prStar} aria-hidden="true" />
                          )}
                        </span>

                        {cell.sessionCount > 0 ? (
                          <span className={`${styles.dayVolBadge} tabular-nums`}>
                            {cell.volume >= 1000
                              ? `${(cell.volume / 1000).toFixed(1)}k`
                              : `${Math.round(cell.volume)}`}
                          </span>
                        ) : (
                          <span aria-hidden="true" />
                        )}

                        <span className={styles.dayDots} aria-hidden="true">
                          {cell.sessionCount > 0 ? (
                            Array.from({ length: Math.min(3, cell.sessionCount) }).map((_, i) => (
                              <span key={i} className={styles.dayDotActive} />
                            ))
                          ) : (
                            <span className={styles.dayDotInactive} />
                          )}
                        </span>
                      </motion.button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>

              {/* Active vs Inactive Ratio Bar */}
              <div className={styles.ratioBarWrap}>
                <div className={styles.ratioLabels}>
                  <span>Active vs. Inactive Ratio</span>
                  <span className="tabular-nums">
                    {monthMeta.activeDaysCount} active ({monthMeta.activePct}%) · {monthMeta.inactiveDays} inactive
                  </span>
                </div>
                <div className={styles.ratioTrack}>
                  <div className={styles.ratioFill} style={{ width: `${monthMeta.activePct}%` }} />
                </div>
              </div>
            </div>

            {/* Right: Animated Selected-Day Detail Panel */}
            <DayWorkoutDetail
              selectedDate={selectedDate}
              sessions={sessionsByDate.get(selectedDate) || []}
              dayPrs={prsByDate.get(selectedDate) || []}
              nearestActiveDate={nearestActiveDate}
              onJumpToDate={jumpToDate}
              onStartNewWorkout={() => router.push('/workouts/active?new=1')}
            />
          </section>

          {/* ================= ANALYTICS SPLIT: WEEKLY VOLUME + MUSCLE FOCUS ================= */}
          <section className={styles.analyticsSplit} aria-label="Training volume and muscle analytics">
            {/* Left: Weekly Volume Trend Bar Chart */}
            <div className={styles.analyticsCard}>
              <div className={styles.analyticsHead}>
                <div>
                  <h2 className={styles.analyticsTitle}>Weekly Volume Trend</h2>
                  <p className={styles.analyticsSub}>
                    Last 8 weeks · Avg active week{' '}
                    <strong className="tabular-nums">{weeklyTrend.avgVol.toLocaleString()} kg</strong>
                  </p>
                </div>
                <span className={styles.calMonthSub}>Click any bar to jump to that week</span>
              </div>

              <div className={styles.chartWrap} onMouseLeave={() => setHoveredWeekIdx(null)}>
                <svg viewBox="0 0 600 190" width="100%" style={{ display: 'block', overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="wkVolGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FDBA74" />
                      <stop offset="55%" stopColor="#F97316" />
                      <stop offset="100%" stopColor="#C2410C" />
                    </linearGradient>
                    <linearGradient id="wkVolGradHov" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FED7AA" />
                      <stop offset="55%" stopColor="#FB923C" />
                      <stop offset="100%" stopColor="#EA580C" />
                    </linearGradient>
                  </defs>

                  {[0, 0.5, 1].map((t) => {
                    const y = 18 + (1 - t) * 136;
                    const val = Math.round(t * weeklyTrend.maxVol);
                    return (
                      <g key={t}>
                        <line x1="44" x2="586" y1={y} y2={y} stroke="var(--border-subtle)" />
                        <text x="36" y={y + 4} textAnchor="end" fontSize="10" fill="var(--text-muted)" fontWeight="600">
                          {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                        </text>
                      </g>
                    );
                  })}

                  {weeklyTrend.weeks.map((wk, idx) => {
                    const slotW = (586 - 44) / weeklyTrend.weeks.length;
                    const barW = Math.min(30, slotW * 0.6);
                    const slotX = 44 + idx * slotW;
                    const x = slotX + (slotW - barW) / 2;
                    const h = wk.volume > 0 ? Math.max(8, (wk.volume / weeklyTrend.maxVol) * 136) : 3;
                    const y = 154 - h;
                    const isHov = hoveredWeekIdx === idx;
                    const r = Math.min(10, barW / 2);

                    return (
                      <g
                        key={wk.label}
                        style={{ cursor: wk.latestDate ? 'pointer' : 'default' }}
                        onMouseEnter={() => setHoveredWeekIdx(idx)}
                        onFocus={() => setHoveredWeekIdx(idx)}
                        onClick={() => wk.latestDate && jumpToDate(wk.latestDate)}
                        tabIndex={wk.latestDate ? 0 : -1}
                        role={wk.latestDate ? 'button' : undefined}
                        aria-label={`${wk.label}: ${wk.volume.toLocaleString()} kg across ${wk.count} session${wk.count === 1 ? '' : 's'}`}
                      >
                        {/* Hit target is the full slot, not just the visual bar */}
                        <rect x={slotX} y="18" width={slotW} height="136" fill="transparent" />
                        {/* Soft glow echo behind the bar for a premium, lit-from-within feel */}
                        {wk.volume > 0 && (
                          <motion.rect
                            x={x - 2}
                            width={barW + 4}
                            rx={r + 2}
                            fill="#F97316"
                            style={{ filter: 'blur(7px)' }}
                            initial={{ y: 154, height: 0, opacity: 0 }}
                            animate={{ y: y - 2, height: h + 4, opacity: isHov ? 0.55 : 0.3 }}
                            transition={{ delay: idx * 0.05, type: 'spring', stiffness: 130, damping: 18 }}
                          />
                        )}
                        <motion.rect
                          x={x}
                          width={barW}
                          rx={r}
                          fill={wk.volume === 0 ? 'var(--track-subtle)' : isHov ? 'url(#wkVolGradHov)' : 'url(#wkVolGrad)'}
                          initial={{ y: 154, height: 0 }}
                          animate={{ y, height: h, opacity: wk.volume === 0 ? 0.3 : 1 }}
                          transition={{ delay: idx * 0.05, type: 'spring', stiffness: 130, damping: 18 }}
                        />
                        <text
                          x={slotX + slotW / 2}
                          y="174"
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight={idx === 7 || isHov ? 800 : 600}
                          fill={idx === 7 || isHov ? 'var(--text-primary)' : 'var(--text-muted)'}
                        >
                          {wk.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Avg reference line, drawn over the bars, with a soft glow of its own */}
                  {weeklyTrend.avgVol > 0 && (
                    <g>
                      <motion.line
                        x1="44"
                        x2="586"
                        y1={18 + (1 - Math.min(1, weeklyTrend.avgVol / weeklyTrend.maxVol)) * 136}
                        y2={18 + (1 - Math.min(1, weeklyTrend.avgVol / weeklyTrend.maxVol)) * 136}
                        stroke="#A3E635"
                        strokeWidth="4"
                        strokeDasharray="1 7"
                        strokeLinecap="round"
                        style={{ filter: 'blur(2px)' }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.55 }}
                        transition={{ delay: 0.5, duration: 0.4 }}
                      />
                      <line
                        x1="44"
                        x2="586"
                        y1={18 + (1 - Math.min(1, weeklyTrend.avgVol / weeklyTrend.maxVol)) * 136}
                        y2={18 + (1 - Math.min(1, weeklyTrend.avgVol / weeklyTrend.maxVol)) * 136}
                        stroke="#65A30D"
                        strokeWidth="1.5"
                        strokeDasharray="6 4"
                      />
                      <text
                        x="586"
                        y={18 + (1 - Math.min(1, weeklyTrend.avgVol / weeklyTrend.maxVol)) * 136 - 5}
                        textAnchor="end"
                        fontSize="9.5"
                        fontWeight="800"
                        fill="#65A30D"
                      >
                        Avg {weeklyTrend.avgVol.toLocaleString()} kg
                      </text>
                    </g>
                  )}
                </svg>

                {hoveredWeekIdx !== null && weeklyTrend.weeks[hoveredWeekIdx] && (
                  <div
                    className={styles.chartTooltip}
                    style={{
                      left: `${((44 + (hoveredWeekIdx + 0.5) * ((586 - 44) / weeklyTrend.weeks.length)) / 600) * 100}%`,
                      top: `${((154 - (weeklyTrend.weeks[hoveredWeekIdx].volume / weeklyTrend.maxVol) * 136) / 190) * 100}%`,
                    }}
                  >
                    <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                      {weeklyTrend.weeks[hoveredWeekIdx].label}
                    </div>
                    <div style={{ fontWeight: 800 }}>
                      {weeklyTrend.weeks[hoveredWeekIdx].volume.toLocaleString()} kg
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                      {weeklyTrend.weeks[hoveredWeekIdx].count} session{weeklyTrend.weeks[hoveredWeekIdx].count === 1 ? '' : 's'}
                    </div>
                  </div>
                )}
              </div>

              <ChartDataTable
                caption="Weekly training volume, last 8 weeks"
                columns={['Week', 'Volume (kg)', 'Sessions']}
                rows={weeklyTrend.weeks.map((wk) => [wk.label, wk.volume.toLocaleString(), wk.count])}
              />
            </div>

            {/* Right: Muscle Group Balance & Top PRs */}
            <div className={styles.analyticsCard}>
              <div className={styles.analyticsHead}>
                <div>
                  <h2 className={styles.analyticsTitle}>Muscle Focus &amp; PRs</h2>
                  <p className={styles.analyticsSub}>Where your logged sets are going</p>
                </div>
              </div>

              {muscleFocus.length > 0 ? (
                <div className={styles.muscleList}>
                  {muscleFocus.map((m) => (
                    <div key={m.name} className={styles.muscleRow}>
                      <div className={styles.muscleTop}>
                        <span className={styles.muscleName}>{m.name}</span>
                        <span className={`${styles.muscleMeta} tabular-nums`}>
                          {m.sets} sets · {m.pct}%
                        </span>
                      </div>
                      <div className={styles.muscleTrack}>
                        <div className={styles.muscleFill} style={{ width: `${Math.max(6, m.pct)}%`, background: m.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.analyticsSub}>Log workouts with muscle tags to see your split balance.</p>
              )}

              {prs.length > 0 && (
                <div className={styles.prMiniBox}>
                  {prs.slice(0, 3).map((pr) => (
                    <div key={pr.id} className={styles.prMiniRow}>
                      <span className={styles.prMiniName}>
                        <Trophy size={12} style={{ color: '#F59E0B', marginRight: 5, verticalAlign: '-1px' }} aria-hidden="true" />
                        {pr.exercise_name}
                      </span>
                      <span className={`${styles.prMiniVal} tabular-nums`}>
                        {pr.max_weight_kg} kg × {pr.reps}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* ================= COLLAPSIBLE SEARCHABLE ARCHIVE ================= */}
          <section aria-label="All workouts archive">
            <button
              type="button"
              className={styles.archiveToggle}
              onClick={() => setShowArchive((v) => !v)}
              aria-expanded={showArchive}
            >
              <span>All Logged Sessions ({sessions.length})</span>
              {showArchive ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            <AnimatePresence>
              {showArchive && (
                <motion.div
                  className={styles.archiveBody}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  style={{ marginTop: '0.8rem' }}
                >
                  <div className={styles.searchBar}>
                    <Search size={15} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by workout title, exercise, or gym..."
                      className={styles.searchInput}
                    />
                  </div>
                  {filteredArchive.slice(0, 20).map((s) => {
                    const ds = toLocalDateStr(new Date(s.started_at));
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={styles.archiveRow}
                        onClick={() => {
                          jumpToDate(ds);
                          window.scrollTo({ top: 180, behavior: 'smooth' });
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                            {s.title}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            {new Date(s.started_at).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                            {' · '}
                            {Math.round((s.duration_seconds || 0) / 60)} min
                          </div>
                        </div>
                        <strong className="tabular-nums" style={{ fontSize: '0.84rem', color: 'var(--color-primary)' }}>
                          {Math.round(s.total_volume_kg).toLocaleString()} kg
                        </strong>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </>
      )}
    </div>
  );
}
