'use client';

import React, { useState, useEffect, useMemo, useId } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Dumbbell,
  Calendar,
  Clock,
  ChevronDown,
  ChevronUp,
  Play,
  AlertTriangle,
  RefreshCw,
  Trophy,
  BarChart3,
  Search,
  Sparkles,
  Plus,
  Flame,
  CalendarDays,
  ListOrdered,
  Activity,
} from 'lucide-react';
import { api } from '@/lib/api';
import { WorkoutSession, PersonalRecord } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import styles from './workouts.module.css';

const MUSCLE_COLORS = [
  'var(--color-primary)',
  'var(--color-protein)',
  'var(--color-calories)',
  'var(--color-carbs)',
  'var(--color-fat)',
];

type SessionFilter = 'all' | 'assigned' | 'custom' | 'high_rpe';

export default function WorkoutHistoryPage() {
  const router = useRouter();
  const barGradId = useId();

  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [prs, setPrs] = useState<PersonalRecord[]>([]);
  const [todayData, setTodayData] = useState<any | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<SessionFilter>('all');
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
        if (sorted.length > 0) {
          setExpandedIds(new Set([sorted[0].id]));
        }
      })
      .catch((err) => {
        console.error(err);
        setError('We could not load your workouts command center.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    void Promise.resolve().then(() => loadAll());
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Telemetry KPI aggregates strictly from real API data
  const telemetry = useMemo(() => {
    const totalCount = sessions.length;
    const assignedCount = sessions.filter((s) => Boolean(s.assigned_workout)).length;
    const customCount = totalCount - assignedCount;
    const totalVolumeKg = sessions.reduce((sum, s) => sum + (Number(s.total_volume_kg) || 0), 0);

    const avgMinutes =
      totalCount > 0
        ? Math.round(sessions.reduce((sum, s) => sum + (s.duration_seconds || 0) / 60, 0) / totalCount)
        : 0;

    const rpeSessions = sessions.filter((s) => typeof s.overall_rpe === 'number' && s.overall_rpe > 0);
    const avgRpe =
      rpeSessions.length > 0
        ? Number((rpeSessions.reduce((sum, s) => sum + Number(s.overall_rpe || 0), 0) / rpeSessions.length).toFixed(1))
        : null;

    const topPr =
      prs.length > 0
        ? [...prs].sort((a, b) => (b.max_weight_kg || 0) - (a.max_weight_kg || 0))[0]
        : null;

    return {
      totalCount,
      assignedCount,
      customCount,
      totalVolumeKg,
      avgMinutes,
      avgRpe,
      topPr,
    };
  }, [sessions, prs]);

  // Last 10 sessions chronologically for SVG volume chart
  const chartSessions = useMemo(() => {
    return [...sessions].slice(0, 10).reverse();
  }, [sessions]);

  const avgChartVolume = useMemo(() => {
    if (chartSessions.length === 0) return 0;
    const sum = chartSessions.reduce((acc, s) => acc + (Number(s.total_volume_kg) || 0), 0);
    return Math.round(sum / chartSessions.length);
  }, [chartSessions]);

  // Muscle focus distribution strictly from real completed workout exercises
  const muscleDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    let totalSetsOrEntries = 0;
    sessions.forEach((s) => {
      s.exercises?.forEach((ex) => {
        const muscle = (ex.primary_muscle || 'Other').trim() || 'Other';
        const weight = Math.max(1, ex.sets?.length || 1);
        counts[muscle] = (counts[muscle] || 0) + weight;
        totalSetsOrEntries += weight;
      });
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, val], idx) => ({
        name,
        sets: val,
        pct: totalSetsOrEntries > 0 ? Math.round((val / totalSetsOrEntries) * 100) : 0,
        color: MUSCLE_COLORS[idx % MUSCLE_COLORS.length],
      }));
  }, [sessions]);

  // Filtered sessions for timeline
  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      if (filterMode === 'assigned' && !s.assigned_workout) return false;
      if (filterMode === 'custom' && Boolean(s.assigned_workout)) return false;
      if (filterMode === 'high_rpe' && (s.overall_rpe ?? 0) < 8) return false;

      if (!q) return true;
      const inTitle = (s.title || '').toLowerCase().includes(q);
      const inGym = (s.gym_name || '').toLowerCase().includes(q);
      const inExercises = s.exercises?.some(
        (ex) =>
          (ex.exercise_name || '').toLowerCase().includes(q) ||
          (ex.primary_muscle || '').toLowerCase().includes(q)
      );
      return inTitle || inGym || Boolean(inExercises);
    });
  }, [sessions, searchQuery, filterMode]);

  const todayStatus = todayData?.today;
  const todayRoutine = todayStatus?.routine_details;
  const todayCompleted = todayStatus?.status === 'COMPLETED' || Boolean(todayStatus?.completed_session);
  const todayTitle =
    todayStatus?.completed_session?.title ||
    todayRoutine?.name ||
    todayStatus?.label ||
    'Freestyle Training Session';
  const todayExCount = todayRoutine?.exercises?.length || todayStatus?.workout_payload?.length || 0;

  return (
    <div className={styles.container}>
      {/* ================= COMMAND HERO BANNER ================= */}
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
                <Activity size={12} />
                <span>Workouts Command Center</span>
              </span>
              {todayStatus?.day_number && (
                <span className={styles.heroDayPill}>Day {todayStatus.day_number}</span>
              )}
              {todayCompleted && (
                <span className={styles.heroDonePill}>✓ Today Completed</span>
              )}
            </div>

            <h1 className={styles.heroTitle}>{todayTitle}</h1>
            <p className={styles.heroSub}>
              {todayCompleted
                ? 'Great job completing today’s programmed session. Review your historical volume trend below or log an extra workout.'
                : todayExCount > 0
                ? `${todayExCount} prescribed exercises ready for live set, rep, RPE, and rest tracking.`
                : 'Track completed sessions, overload volume trends, muscle focus distribution, and personal records.'}
            </p>

            <div className={styles.heroNavLinks}>
              <Link href="/app/today" className={styles.quickNavChip}>
                <Clock size={13} />
                <span>Today View</span>
              </Link>
              <Link href="/app/workouts/plan" className={styles.quickNavChip}>
                <CalendarDays size={13} />
                <span>Training Plan</span>
              </Link>
              <Link href="/app/workouts/routines" className={styles.quickNavChip}>
                <ListOrdered size={13} />
                <span>Routines</span>
              </Link>
              <Link href="/app/exercises" className={styles.quickNavChip}>
                <Dumbbell size={13} />
                <span>Exercise Library</span>
              </Link>
            </div>
          </div>

          <div className={styles.heroRight}>
            <button
              type="button"
              className={styles.heroPrimaryBtn}
              onClick={() => router.push('/app/workouts/active')}
            >
              <Play size={16} fill="#022C22" />
              <span>{todayCompleted ? 'View Completed Session' : todayExCount > 0 ? "Start Today's Workout" : 'Log New Workout'}</span>
            </button>
            <button
              type="button"
              className={styles.heroSecondaryBtn}
              onClick={() => router.push('/app/workouts/active?new=1')}
            >
              <Plus size={15} />
              <span>Start Empty Workout</span>
            </button>
          </div>
        </div>
      </section>

      {/* ================= LOADING / ERROR STATES ================= */}
      {loading ? (
        <div className={styles.loadingState} role="status" aria-label="Loading workouts command center">
          <div className={styles.kpiGrid}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton" style={{ height: 118, borderRadius: 16 }} />
            ))}
          </div>
          <div className="skeleton" style={{ width: '100%', height: 240, borderRadius: 16 }} />
          <div className="skeleton" style={{ width: '100%', height: 140, borderRadius: 16 }} />
        </div>
      ) : error ? (
        <Card className={styles.errorCard} role="alert">
          <AlertTriangle size={32} className={styles.errorIcon} />
          <h3>Could not load workouts</h3>
          <p>{error}</p>
          <Button variant="primary" onClick={loadAll}>
            <RefreshCw size={16} /> Try again
          </Button>
        </Card>
      ) : (
        <>
          {/* ================= 4-CARD TELEMETRY KPI STRIP ================= */}
          <section className={styles.kpiGrid}>
            <div className={styles.kpiCard}>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>Total Sessions</span>
                <span className={`${styles.kpiIcon} ${styles.iconEmerald}`}>
                  <Dumbbell size={16} />
                </span>
              </div>
              <div className={`${styles.kpiVal} tabular-nums`}>{telemetry.totalCount}</div>
              <div className={styles.kpiMeta}>
                <span className={styles.kpiChipEmerald}>{telemetry.assignedCount} Assigned</span>
                <span>{telemetry.customCount} Custom</span>
              </div>
            </div>

            <div className={styles.kpiCard}>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>Cumulative Volume</span>
                <span className={`${styles.kpiIcon} ${styles.iconCyan}`}>
                  <BarChart3 size={16} />
                </span>
              </div>
              <div className={`${styles.kpiVal} tabular-nums`}>
                {telemetry.totalVolumeKg >= 10000
                  ? `${(telemetry.totalVolumeKg / 1000).toFixed(1)} t`
                  : `${Math.round(telemetry.totalVolumeKg).toLocaleString()} kg`}
              </div>
              <div className={styles.kpiMeta}>
                <span>
                  {sessions[0]
                    ? `Last: ${Math.round(sessions[0].total_volume_kg).toLocaleString()} kg`
                    : 'No sessions logged'}
                </span>
              </div>
            </div>

            <div className={styles.kpiCard}>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>Avg Duration &amp; RPE</span>
                <span className={`${styles.kpiIcon} ${styles.iconOrange}`}>
                  <Flame size={16} />
                </span>
              </div>
              <div className={`${styles.kpiVal} tabular-nums`}>
                {telemetry.avgMinutes > 0 ? `${telemetry.avgMinutes} min` : '—'}
              </div>
              <div className={styles.kpiMeta}>
                {telemetry.avgRpe ? (
                  <span className={styles.kpiChipOrange}>Avg RPE {telemetry.avgRpe}/10</span>
                ) : (
                  <span>Per completed session</span>
                )}
              </div>
            </div>

            <div className={styles.kpiCard}>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>Verified PRs</span>
                <span className={`${styles.kpiIcon} ${styles.iconViolet}`}>
                  <Trophy size={16} />
                </span>
              </div>
              <div className={`${styles.kpiVal} tabular-nums`}>{prs.length}</div>
              <div className={styles.kpiMeta}>
                {telemetry.topPr ? (
                  <span className={styles.kpiChipViolet} title={telemetry.topPr.exercise_name}>
                    {telemetry.topPr.exercise_name}: {telemetry.topPr.max_weight_kg} kg
                  </span>
                ) : (
                  <span>Complete sets to set PRs</span>
                )}
              </div>
            </div>
          </section>

          {/* ================= ANALYTICS BENTO (VOLUME CHART + MUSCLE FOCUS) ================= */}
          {sessions.length > 0 && (
            <section className={styles.analyticsGrid}>
              {/* Left: SVG Session Volume Chart */}
              <div className={styles.panelCard}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2 className={styles.panelTitle}>
                      <BarChart3 size={18} className={styles.panelIcon} />
                      <span>Session Volume Trend</span>
                    </h2>
                    <p className={styles.panelSub}>
                      Last {chartSessions.length} completed sessions · Average{' '}
                      <strong className="tabular-nums">{avgChartVolume.toLocaleString()} kg</strong>
                    </p>
                  </div>
                </div>

                {(() => {
                  const rawMax = Math.max(
                    100,
                    ...chartSessions.map((s) => Number(s.total_volume_kg) || 0)
                  );
                  const step = Math.max(250, Math.ceil(rawMax / 4 / 250) * 250);
                  const maxVol = step * 4;
                  const chartW = 640;
                  const padL = 50;
                  const padR = 16;
                  const padT = 20;
                  const usableH = 148;
                  const baseLine = padT + usableH;
                  const avgY = baseLine - Math.min(usableH, (avgChartVolume / maxVol) * usableH);
                  const colW = (chartW - padL - padR) / Math.max(1, chartSessions.length);
                  const barW = Math.min(34, Math.max(16, colW * 0.56));

                  return (
                    <div className={styles.volumeChartWrap}>
                      <svg viewBox="0 0 640 205" className={styles.volumeSvg}>
                        <defs>
                          <linearGradient id={barGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--color-primary-light)" />
                            <stop offset="100%" stopColor="var(--color-primary)" />
                          </linearGradient>
                        </defs>

                        {[1, 0.75, 0.5, 0.25, 0].map((frac) => {
                          const val = Math.round(maxVol * frac);
                          const y = padT + (1 - frac) * usableH;
                          return (
                            <g key={val}>
                              <line
                                x1={padL}
                                y1={y}
                                x2={chartW - padR}
                                y2={y}
                                stroke="var(--border-subtle)"
                                strokeWidth="1"
                                strokeDasharray={frac === 0 ? undefined : '3 3'}
                              />
                              <text
                                x={padL - 8}
                                y={y + 4}
                                textAnchor="end"
                                fontSize="10"
                                fill="var(--text-muted)"
                                fontFamily="inherit"
                              >
                                {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                              </text>
                            </g>
                          );
                        })}

                        {/* Average reference dashed line */}
                        {avgChartVolume > 0 && (
                          <line
                            x1={padL}
                            y1={avgY}
                            x2={chartW - padR}
                            y2={avgY}
                            stroke="var(--color-calories)"
                            strokeWidth="1.25"
                            strokeDasharray="4 4"
                            opacity="0.7"
                          />
                        )}

                        {chartSessions.map((s, idx) => {
                          const vol = Number(s.total_volume_kg) || 0;
                          const h = Math.max(4, Math.min(usableH, (vol / maxVol) * usableH));
                          const x = padL + idx * colW + (colW - barW) / 2;
                          const y = baseLine - h;
                          const isHovered = hoveredBarIdx === idx;
                          const shortDate = new Date(s.started_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          });

                          return (
                            <g
                              key={s.id}
                              style={{ cursor: 'pointer' }}
                              onMouseEnter={() => setHoveredBarIdx(idx)}
                              onMouseLeave={() => setHoveredBarIdx(null)}
                              onClick={() => toggleExpand(s.id)}
                            >
                              <rect
                                x={x}
                                y={y}
                                width={barW}
                                height={h}
                                rx="6"
                                fill={`url(#${barGradId})`}
                                opacity={hoveredBarIdx === null || isHovered ? 1 : 0.45}
                              />
                              <text
                                x={x + barW / 2}
                                y={baseLine + 16}
                                textAnchor="middle"
                                fontSize="10"
                                fill={isHovered ? 'var(--text-primary)' : 'var(--text-muted)'}
                                fontWeight={isHovered ? 700 : 500}
                                fontFamily="inherit"
                              >
                                {shortDate}
                              </text>
                            </g>
                          );
                        })}
                      </svg>

                      {hoveredBarIdx !== null && chartSessions[hoveredBarIdx] && (
                        <div className={styles.chartHoverReadout}>
                          <strong>{chartSessions[hoveredBarIdx].title}</strong>
                          <span>
                            {Math.round(chartSessions[hoveredBarIdx].total_volume_kg).toLocaleString()} kg
                            {' · '}
                            {Math.round((chartSessions[hoveredBarIdx].duration_seconds || 0) / 60)} min
                            {chartSessions[hoveredBarIdx].overall_rpe
                              ? ` · RPE ${chartSessions[hoveredBarIdx].overall_rpe}`
                              : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Right: Muscle Group Distribution + PR Spotlight */}
              <div className={styles.panelCard}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2 className={styles.panelTitle}>
                      <Sparkles size={18} className={styles.panelIcon} />
                      <span>Muscle Focus &amp; PRs</span>
                    </h2>
                    <p className={styles.panelSub}>Logged set distribution across muscle groups</p>
                  </div>
                </div>

                {muscleDistribution.length > 0 ? (
                  <div className={styles.muscleList}>
                    {muscleDistribution.map((m) => (
                      <div key={m.name} className={styles.muscleRow}>
                        <div className={styles.muscleRowTop}>
                          <span className={styles.muscleName}>{m.name}</span>
                          <span className={`${styles.muscleMeta} tabular-nums`}>
                            {m.sets} sets · {m.pct}%
                          </span>
                        </div>
                        <div className={styles.muscleTrack}>
                          <div
                            className={styles.muscleFill}
                            style={{ width: `${Math.max(8, m.pct)}%`, background: m.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.panelSub}>Log exercises with muscle tags to see breakdown.</p>
                )}

                {prs.length > 0 && (
                  <div className={styles.prHighlightBox}>
                    <div className={styles.prBoxTitle}>
                      <Trophy size={14} color="var(--color-carbs)" />
                      <span>Recent Top Records</span>
                    </div>
                    <div className={styles.prChipsGrid}>
                      {prs.slice(0, 2).map((pr) => (
                        <div key={pr.id} className={styles.prMiniTile}>
                          <span className={styles.prMiniName}>{pr.exercise_name}</span>
                          <span className={`${styles.prMiniVal} tabular-nums`}>
                            {pr.max_weight_kg} kg × {pr.reps}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ================= FILTER & SEARCH TOOLBAR ================= */}
          <section className={styles.toolbar}>
            <div className={styles.searchWrap}>
              <Search size={16} className={styles.searchIcon} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sessions, exercises, muscles, or gyms..."
                className={styles.searchInput}
                aria-label="Search workouts"
              />
            </div>

            <div className={styles.filterPills}>
              {([
                { key: 'all', label: `All (${sessions.length})` },
                { key: 'assigned', label: `Assigned (${telemetry.assignedCount})` },
                { key: 'custom', label: `Custom (${telemetry.customCount})` },
                { key: 'high_rpe', label: 'High RPE (8+)' },
              ] as Array<{ key: SessionFilter; label: string }>).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterMode(tab.key)}
                  className={`${styles.filterPill} ${
                    filterMode === tab.key ? styles.filterPillActive : ''
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </section>

          {/* ================= SESSIONS TIMELINE LIST ================= */}
          {sessions.length === 0 ? (
            <Card className={styles.emptyCard}>
              <Dumbbell size={40} className={styles.emptyIcon} />
              <h3 className={styles.emptyTitle}>No workouts recorded yet</h3>
              <p className={styles.emptyDesc}>
                Start logging your workouts to unlock volume charts, muscle distribution, and PR tracking.
              </p>
              <Button variant="primary" onClick={() => router.push('/app/workouts/active')}>
                Start Workout Now
              </Button>
            </Card>
          ) : filteredSessions.length === 0 ? (
            <Card className={styles.emptyCard}>
              <Search size={32} className={styles.emptyIcon} />
              <h3 className={styles.emptyTitle}>No matching workouts</h3>
              <p className={styles.emptyDesc}>
                Try clearing your search filter to see all {sessions.length} logged sessions.
              </p>
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchQuery('');
                  setFilterMode('all');
                }}
              >
                Reset Filters
              </Button>
            </Card>
          ) : (
            <div className={styles.sessionList}>
              {filteredSessions.map((session) => {
                const isExpanded = expandedIds.has(session.id);
                const muscles = Array.from(
                  new Set(
                    (session.exercises || [])
                      .map((e) => e.primary_muscle)
                      .filter(Boolean)
                  )
                ).slice(0, 3);

                return (
                  <Card key={session.id} hoverable className={styles.sessionCard}>
                    <div
                      onClick={() => toggleExpand(session.id)}
                      className={styles.sessionHeader}
                    >
                      <div className={styles.sessionHeaderLeft}>
                        <div className={styles.titleRow}>
                          <h3 className={styles.sessionTitle}>{session.title}</h3>
                          {session.assigned_workout && <Badge variant="amber">Assigned</Badge>}
                          {session.gym_name && <Badge variant="cyan">{session.gym_name}</Badge>}
                          {muscles.map((m) => (
                            <Badge key={m} variant="emerald" size="sm">
                              {m}
                            </Badge>
                          ))}
                        </div>

                        <div className={styles.metaRow}>
                          <span className={styles.metaItem}>
                            <Calendar size={14} />
                            {new Date(session.started_at).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                          <span className={styles.metaSeparator}>•</span>
                          <span className={styles.metaItem}>
                            <Clock size={14} />
                            {Math.round(session.duration_seconds / 60)} mins
                          </span>
                          {session.exercises && session.exercises.length > 0 && (
                            <>
                              <span className={styles.metaSeparator}>•</span>
                              <span>{session.exercises.length} exercises</span>
                            </>
                          )}
                          {session.overall_rpe && (
                            <>
                              <span className={styles.metaSeparator}>•</span>
                              <span className={styles.rpeBadge}>RPE {session.overall_rpe}/10</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className={styles.volumeSection}>
                        <div className={styles.volumeTextWrap}>
                          <div className={`${styles.volumeValue} tabular-nums`}>
                            {Math.round(session.total_volume_kg).toLocaleString()} kg
                          </div>
                          <div className={styles.volumeLabel}>Total Volume</div>
                        </div>

                        <button
                          type="button"
                          className={styles.expandBtn}
                          aria-label={isExpanded ? 'Collapse session' : 'Expand session'}
                        >
                          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                      </div>
                    </div>

                    {session.notes && (
                      <p className={styles.sessionNotes}>&ldquo;{session.notes}&rdquo;</p>
                    )}

                    {isExpanded && session.exercises && session.exercises.length > 0 && (
                      <div className={styles.expandedSection}>
                        {session.exercises.map((we, idx) => (
                          <div key={idx} className={styles.exerciseBlock}>
                            <div className={styles.exerciseBlockHeader}>
                              <span className={styles.exerciseName}>
                                #{we.order} {we.exercise_name}
                              </span>
                              <Badge variant="emerald">{we.primary_muscle}</Badge>
                            </div>

                            <div className={styles.setsRow}>
                              {we.sets.map((s, sIdx) => {
                                const isCardio =
                                  (we.primary_muscle || '').toLowerCase() === 'cardio' ||
                                  !!s.duration_seconds ||
                                  (s.incline_percent !== null && s.incline_percent !== undefined);
                                return (
                                  <div key={sIdx} className={styles.setChip}>
                                    <span className={styles.setNum}>#{s.set_number}</span>
                                    {isCardio ? (
                                      <strong className={styles.setWeight}>
                                        {s.duration_seconds
                                          ? `${Math.round(s.duration_seconds / 60)}m`
                                          : s.reps
                                          ? `${s.reps}m`
                                          : 'Cardio'}
                                        {s.incline_percent !== null && s.incline_percent !== undefined
                                          ? ` · ${s.incline_percent}% inc`
                                          : ''}
                                        {s.speed_kmh ? ` · ${s.speed_kmh}k/h` : ''}
                                      </strong>
                                    ) : (
                                      <span className="tabular-nums">
                                        <strong className={styles.setWeight}>{s.weight_kg}kg</strong> ×{' '}
                                        {s.reps}
                                      </span>
                                    )}
                                    {s.set_type !== 'NORMAL' && (
                                      <span className={styles.setTypeTag}>({s.set_type})</span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
