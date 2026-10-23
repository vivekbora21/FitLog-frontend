'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft, Mail, Phone, CalendarDays, Clock, UserCog,
  Flame, TrendingDown, Target, Dumbbell, ChevronDown, Ban, CheckCircle2, UserX,
  BarChart3, Building2, Scale, Percent, ShieldCheck, Settings, MapPin,
} from 'lucide-react';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { Button } from '@/components/ui/Button';
import { InitialsAvatar, MembershipStatusBadge } from '@/components/gym-owner/statusBadge';
import { Badge } from '@/components/ui/Badge';
import { EditMemberModal } from '@/components/gym-owner/EditMemberModal';
import { AssignTrainerModal } from '@/components/gym-owner/AssignTrainerModal';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { useGymOwnerToast } from '@/components/gym-owner/Toast';
import { WorkoutCompletionChart } from '@/components/gym-owner/charts/WorkoutCompletionChart';
import { DonutChart } from '@/components/gym-owner/charts/DonutChart';
import { WeightTrendChart } from '@/components/gym-owner/charts/WeightTrendChart';
import { deriveMemberProfile, deriveOnTrackPct } from '@/components/gym-owner/gymOwnerData';
import { api } from '@/lib/api';
import { AuditLog } from '@/lib/types';
import pageStyles from '../../gym-owner.module.css';
import styles from './profile.module.css';

function formatLogTime(value: string): string {
  return new Date(value).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

const ACTION_LABELS: Record<string, string> = {
  MEMBER_INVITED: 'Member invited',
  MEMBER_ACCEPTED: 'Accepted invitation',
  MEMBER_SELF_JOINED: 'Joined the gym',
  MEMBER_SUSPENDED: 'Membership suspended',
  MEMBER_REACTIVATED: 'Membership reactivated',
  MEMBER_REMOVED: 'Removed from gym',
  JOIN_REQUEST_SUBMITTED: 'Join request submitted',
  JOIN_REQUEST_APPROVED: 'Join request approved',
  JOIN_REQUEST_REJECTED: 'Join request rejected',
  JOIN_REQUEST_CANCELLED: 'Join request cancelled',
  TRAINER_ASSIGNED: 'Trainer assigned',
  TRAINER_REMOVED: 'Trainer removed',
};

const TABS = [
  'Overview', 'Personal Details', 'Workouts', 'Nutrition',
  'Progress & Measurements', 'Attendance', 'Membership', 'Trainer & Plans', 'Activity Log',
] as const;
type TabName = typeof TABS[number];

export default function MemberProfilePage() {
  const params = useParams<{ memberId: string }>();
  const { gymProfile, members, suspendMember, reactivateMember, removeMember } = useGymOwner();
  const { showToast } = useGymOwnerToast();
  const member = members.find((m) => m.id === params.memberId);

  const [activeTab, setActiveTab] = useState<TabName>('Overview');
  const [editOpen, setEditOpen] = useState(false);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'suspend' | 'reactivate' | 'remove' | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditLoading, setAuditLoading] = useState(true);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (!gymProfile || !member) return;
    let cancelled = false;
    setAuditLoading(true);
    api.getAuditLogs(gymProfile.id, member.id)
      .then((data) => { if (!cancelled) setAuditLogs(data.results || data); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setAuditLoading(false); });
    return () => { cancelled = true; };
  }, [gymProfile, member?.id]);

  if (!member) {
    return (
      <div>
        <GymOwnerPageHeader title="Member not found" subtitle="We couldn't find this member." />
        <div className={pageStyles.card}>
          <div className={styles.notFoundWrap}>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              This member doesn&apos;t exist
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              The member you&apos;re looking for may have been removed, or the link is incorrect.
            </p>
            <Link href="/gym-owner/members">
              <Button variant="primary">Back to Members</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const profile = deriveMemberProfile(member.id, member.name);
  const nutritionOnTrackPct = deriveOnTrackPct(profile.nutritionAdherence);
  const trainerName = member.trainer?.name ?? 'Unassigned';

  return (
    <div>
      <Link href="/gym-owner/members" className={styles.backLink}>
        <ArrowLeft size={14} /> Back to Members
      </Link>

      <GymOwnerPageHeader title="Member Profile" subtitle="View member details, progress, and activity." />

      <div className={styles.profileHeader}>
        <div className={styles.profileIdentity}>
          <InitialsAvatar name={member.name} color={member.avatarColor} size={56} />
          <div>
            <div className={styles.profileNameRow}>
              <h1 className={styles.profileName}>{member.name}</h1>
              <span className={styles.idBadge}>ID: {member.id.slice(0, 8).toUpperCase()}</span>
              <MembershipStatusBadge status={member.status} />
            </div>
            <div className={styles.profileMeta}>
              <span className={styles.profileMetaItem}><Mail size={13} /> {member.email}</span>
              <span className={styles.profileMetaItem}><Phone size={13} /> {member.phone}</span>
            </div>
          </div>
        </div>
        <div className={styles.headerActions}>
          <Button variant="secondary" onClick={() => setEditOpen(true)}>Edit Member</Button>
          <div ref={moreRef} style={{ position: 'relative' }}>
            <Button variant="outline" onClick={() => setMoreOpen((p) => !p)}>
              More Actions <ChevronDown size={14} style={{ marginLeft: 4 }} />
            </Button>
            {moreOpen && (
              <div className={styles.dropdownMenu}>
                <button
                  className={pageStyles.actionMenuItem}
                  onClick={() => { setMoreOpen(false); setReassignOpen(true); }}
                >
                  <UserCog size={15} /> Change Trainer
                </button>
                {(member.status === 'Suspended' || member.status === 'Removed' || member.status === 'Inactive') && (
                  <button
                    className={pageStyles.actionMenuItem}
                    onClick={() => { setMoreOpen(false); setConfirmAction('reactivate'); }}
                  >
                    <CheckCircle2 size={15} /> Reactivate
                  </button>
                )}
                {member.status === 'Active' && (
                  <button
                    className={pageStyles.actionMenuItem}
                    onClick={() => { setMoreOpen(false); setConfirmAction('suspend'); }}
                  >
                    <Ban size={15} /> Suspend
                  </button>
                )}
                {member.status !== 'Removed' && (
                  <button
                    className={`${pageStyles.actionMenuItem} ${pageStyles.actionMenuItemDanger}`}
                    onClick={() => { setMoreOpen(false); setConfirmAction('remove'); }}
                  >
                    <UserX size={15} /> Remove from Gym
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.summaryStrip}>
        <div className={styles.summaryBlock}>
          <div className={`${styles.summaryIcon} ${styles.summaryIconTeal}`}><Dumbbell size={16} /></div>
          <div>
            <div className={styles.summaryLabel}>Membership</div>
            <div className={styles.summaryValue}>{member.branchName || 'No branch'}</div>
            <div className={styles.summarySub}>Member since {member.joinDate}</div>
          </div>
        </div>
        <div className={styles.summaryBlock}>
          <div className={`${styles.summaryIcon} ${styles.summaryIconGreen}`}><Flame size={16} /></div>
          <div>
            <div className={styles.summaryLabel}>Workouts Completed</div>
            <div className={styles.summaryValue}>{profile.progress.workoutsCompleted}</div>
            <div className={styles.summarySub}>Last 30 days</div>
          </div>
        </div>
        <div className={styles.summaryBlock}>
          <div className={`${styles.summaryIcon} ${styles.summaryIconBlue}`}><BarChart3 size={16} /></div>
          <div>
            <div className={styles.summaryLabel}>Plan Adherence</div>
            <div className={styles.summaryValue}>{profile.progress.planAdherencePct}%</div>
            <div className={styles.summarySub}>On track</div>
          </div>
        </div>
        <div className={styles.summaryBlock}>
          <div className={`${styles.summaryIcon} ${styles.summaryIconOrange}`}><Flame size={16} /></div>
          <div>
            <div className={styles.summaryLabel}>Current Streak</div>
            <div className={styles.summaryValue}>{profile.progress.currentStreakDays} days</div>
            <div className={styles.summarySub}>Best: {profile.progress.bestStreakDays} days</div>
          </div>
        </div>
      </div>

      <div className={pageStyles.pageTabs}>
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`${pageStyles.pageTab} ${activeTab === tab ? pageStyles.pageTabActive : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Overview' && (
        <>
          <div className={styles.overviewGrid3}>
            <div className={pageStyles.card}>
              <div className={pageStyles.cardHeader}>
                <h3 className={pageStyles.cardTitle}>Member Overview</h3>
                <button className={styles.editLinkBtn} onClick={() => setEditOpen(true)}>Edit</button>
              </div>
              <div className={styles.infoList}>
                <div className={styles.infoRow}>
                  <span className={styles.infoRowLabel}><CalendarDays size={14} /> Joined Date</span>
                  <span className={styles.infoRowValue}>{member.joinDate}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoRowLabel}><UserCog size={14} /> Assigned Trainer</span>
                  <span className={styles.infoRowValueWithAvatar}>
                    <InitialsAvatar name={trainerName} color="#64748B" size={20} /> {trainerName}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoRowLabel}><Building2 size={14} /> Branch</span>
                  <span className={styles.infoRowValue}>{member.branchName || 'No branch'}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoRowLabel}><Clock size={14} /> Joined Via</span>
                  <span className={styles.infoRowValue}>
                    {member.joinMethod ? member.joinMethod.replace('_', ' ').toLowerCase() : '—'}
                    {member.status === 'Suspended' && member.suspendedAt && (
                      <span className={styles.infoRowSub}>Suspended {new Date(member.suspendedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    )}
                    {member.status === 'Removed' && member.removalReason && (
                      <span className={styles.infoRowSub}>Reason: {member.removalReason}</span>
                    )}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoRowLabel}><ShieldCheck size={14} /> App Access</span>
                  <Badge variant={member.status === 'Active' ? 'emerald' : 'slate'} size="sm">
                    {member.status === 'Active' ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className={pageStyles.card}>
              <div className={pageStyles.cardHeader}>
                <h3 className={pageStyles.cardTitle}>Progress & Health Metrics</h3>
                <select className={styles.cardHeaderSelect} defaultValue="3m">
                  <option value="3m">Last 3 months</option>
                </select>
              </div>
              <div className={styles.miniStatRow}>
                <div className={styles.miniStat}>
                  <span className={styles.miniStatLabel}><TrendingDown size={12} /> Weight Change</span>
                  <span className={`${styles.miniStatValue} ${profile.progress.weightChangeKg < 0 ? styles.miniStatValueNegative : styles.miniStatValuePositive}`}>
                    {profile.progress.weightChangeKg > 0 ? '+' : ''}{profile.progress.weightChangeKg} kg
                  </span>
                  <span className={styles.miniStatSub}>Since {profile.weightTrend[0]?.label}, 2026</span>
                </div>
                <div className={styles.miniStat}>
                  <span className={styles.miniStatLabel}><Scale size={12} /> Latest Weight</span>
                  <span className={styles.miniStatValue}>{profile.progress.latestWeightKg} kg</span>
                  <span className={styles.miniStatSub}>{profile.progress.latestWeightDate}</span>
                </div>
                <div className={styles.miniStat}>
                  <span className={styles.miniStatLabel}><Percent size={12} /> Body Fat</span>
                  <span className={styles.miniStatValue}>
                    {profile.progress.bodyFatPct !== null ? `${profile.progress.bodyFatPct}%` : 'Not recorded'}
                  </span>
                  <span className={styles.miniStatSub}>{profile.progress.bodyFatPct !== null ? 'Last measured' : 'No data yet'}</span>
                </div>
              </div>
              <div className={pageStyles.cardPad}>
                <WeightTrendChart data={profile.weightTrend} />
              </div>
            </div>

            <div className={pageStyles.card}>
              <div className={pageStyles.cardHeader}>
                <h3 className={pageStyles.cardTitle}>Account & Access</h3>
              </div>
              <div className={styles.infoList}>
                <div className={styles.infoRow}>
                  <span className={styles.infoRowLabel}>Member Status</span>
                  <MembershipStatusBadge status={member.status} />
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoRowLabel}>App Access</span>
                  <Badge variant={member.status === 'Active' ? 'emerald' : 'slate'} size="sm">
                    {member.status === 'Active' ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoRowLabel}>Assigned Trainer</span>
                  <span className={styles.infoRowValueWithAvatar}>
                    <InitialsAvatar name={trainerName} color="#64748B" size={20} /> {trainerName}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoRowLabel}><MapPin size={14} /> Home Branch</span>
                  <span className={styles.infoRowValue}>{member.branchName || 'No branch'}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoRowLabel}><CalendarDays size={14} /> Member Since</span>
                  <span className={styles.infoRowValue}>{member.joinDate}</span>
                </div>
              </div>
              <div className={styles.accessCardFooter}>
                <Button variant="outline" fullWidth onClick={() => setReassignOpen(true)}>
                  <Settings size={14} style={{ marginRight: 6 }} /> Manage Access
                </Button>
              </div>
            </div>
          </div>

          <div className={styles.overviewGrid}>
            <div className={pageStyles.card}>
              <div className={pageStyles.cardHeader}>
                <h3 className={pageStyles.cardTitle}>Workout Activity</h3>
                <select className={styles.cardHeaderSelect} defaultValue="30">
                  <option value="30">Last 30 days</option>
                </select>
              </div>
              <div className={pageStyles.cardPad}>
                <WorkoutCompletionChart data={profile.workoutCompletion} />
              </div>
            </div>

            <div className={pageStyles.card}>
              <div className={pageStyles.cardHeader}>
                <h3 className={pageStyles.cardTitle}>Nutrition Adherence</h3>
                <select className={styles.cardHeaderSelect} defaultValue="30">
                  <option value="30">Last 30 days</option>
                </select>
              </div>
              <div className={pageStyles.cardPad}>
                <DonutChart
                  slices={profile.nutritionAdherence.map((s) => ({ label: s.label, value: s.value, color: s.color }))}
                  centerValue={`${nutritionOnTrackPct}%`}
                  centerLabel="On Track"
                  size={150}
                />
              </div>
            </div>
          </div>

          <div className={pageStyles.card}>
            <div className={pageStyles.cardHeader}>
              <h3 className={pageStyles.cardTitle}>Recent Activity & Audit Trail</h3>
              <button className={pageStyles.viewAllLink} style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setActiveTab('Activity Log')}>
                View all
              </button>
            </div>
            <div className={pageStyles.tableWrap}>
              <table className={pageStyles.table}>
                <thead>
                  <tr>
                    <th>Date &amp; Time</th>
                    <th>Event</th>
                    <th>Details</th>
                    <th>Actor</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLoading && (
                    <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</td></tr>
                  )}
                  {!auditLoading && auditLogs.length === 0 && (
                    <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No activity recorded yet.</td></tr>
                  )}
                  {auditLogs.slice(0, 5).map((item) => (
                    <tr key={item.id}>
                      <td>{formatLogTime(item.created_at)}</td>
                      <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{ACTION_LABELS[item.action] || item.action}</td>
                      <td>{item.details?.reason ? String(item.details.reason) : '—'}</td>
                      <td>{item.actor_name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'Personal Details' && (
        <div className={styles.overviewGrid}>
          <div className={pageStyles.card}>
            <div className={pageStyles.cardHeader}>
              <h3 className={pageStyles.cardTitle}>Contact Information</h3>
              <button className={styles.editLinkBtn} onClick={() => setEditOpen(true)}>Edit</button>
            </div>
            <div className={styles.infoList}>
              <div className={styles.infoRow}>
                <span className={styles.infoRowLabel}><Mail size={14} /> Email</span>
                <span className={styles.infoRowValue}>{member.email}</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoRowLabel}><Phone size={14} /> Phone</span>
                <span className={styles.infoRowValue}>{member.phone}</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoRowLabel}><Building2 size={14} /> Branch</span>
                <span className={styles.infoRowValue}>{member.branchName || 'No branch'}</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoRowLabel}><ShieldCheck size={14} /> Status</span>
                <MembershipStatusBadge status={member.status} />
              </div>
            </div>
          </div>

          <div className={pageStyles.card}>
            <div className={pageStyles.cardHeader}><h3 className={pageStyles.cardTitle}>Trainer Notes</h3></div>
            <div className={pageStyles.cardPad}>
              {member.trainer?.notes ? (
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{member.trainer.notes}</p>
              ) : (
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  {member.trainer ? 'No notes yet from the assigned trainer.' : 'No trainer assigned yet.'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Workouts' && (
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}><h3 className={pageStyles.cardTitle}>Assigned Workouts</h3></div>
          <div className={pageStyles.cardPad} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {['Upper Body Strength — Push Day', 'Lower Body Power', 'Full Body Conditioning'].map((w) => (
              <div key={w} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                <Flame size={15} color="#0F766E" /> {w}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'Nutrition' && (
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}><h3 className={pageStyles.cardTitle}>Nutrition Summary</h3></div>
          <div className={pageStyles.cardPad}>
            <DonutChart
              slices={profile.nutritionAdherence.map((s) => ({ label: s.label, value: s.value, color: s.color }))}
              centerValue={`${nutritionOnTrackPct}%`}
              centerLabel="On Track"
            />
          </div>
        </div>
      )}

      {activeTab === 'Progress & Measurements' && (
        <div className={styles.overviewGrid}>
          <div className={pageStyles.card}>
            <div className={pageStyles.cardHeader}><h3 className={pageStyles.cardTitle}>Progress Metrics</h3></div>
            <div className={styles.metricGrid}>
              <div className={styles.metricTile}>
                <span className={styles.metricLabel}><TrendingDown size={12} style={{ marginRight: 4 }} />Weight Change</span>
                <span className={styles.metricValue}>{profile.progress.weightChangeKg} kg</span>
              </div>
              <div className={styles.metricTile}>
                <span className={styles.metricLabel}><Target size={12} style={{ marginRight: 4 }} />Plan Adherence</span>
                <span className={styles.metricValue}>{profile.progress.planAdherencePct}%</span>
              </div>
              <div className={styles.metricTile}>
                <span className={styles.metricLabel}><Scale size={12} style={{ marginRight: 4 }} />Latest Weight</span>
                <span className={styles.metricValue}>{profile.progress.latestWeightKg} kg</span>
              </div>
              <div className={styles.metricTile}>
                <span className={styles.metricLabel}><Percent size={12} style={{ marginRight: 4 }} />Body Fat</span>
                <span className={styles.metricValue}>{profile.progress.bodyFatPct !== null ? `${profile.progress.bodyFatPct}%` : '—'}</span>
              </div>
            </div>
          </div>
          <div className={pageStyles.card}>
            <div className={pageStyles.cardHeader}><h3 className={pageStyles.cardTitle}>Weight Trend</h3></div>
            <div className={pageStyles.cardPad}>
              <WeightTrendChart data={profile.weightTrend} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Attendance' && (
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}><h3 className={pageStyles.cardTitle}>Check-in History</h3></div>
          <div className={pageStyles.cardPad}>
            <WorkoutCompletionChart data={profile.workoutCompletion} />
          </div>
        </div>
      )}

      {activeTab === 'Membership' && (
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}><h3 className={pageStyles.cardTitle}>Membership Details</h3></div>
          <div className={styles.metricGrid}>
            <div className={styles.metricTile}>
              <span className={styles.metricLabel}>Branch</span>
              <span className={styles.metricValue}>{member.branchName || 'No branch'}</span>
            </div>
            <div className={styles.metricTile}>
              <span className={styles.metricLabel}>Joined Via</span>
              <span className={styles.metricValue}>{member.joinMethod ? member.joinMethod.replace('_', ' ').toLowerCase() : '—'}</span>
            </div>
            <div className={styles.metricTile}>
              <span className={styles.metricLabel}>Join Date</span>
              <span className={styles.metricValue}>{member.joinDate}</span>
            </div>
            <div className={styles.metricTile}>
              <span className={styles.metricLabel}>Status</span>
              <span className={styles.metricValue}>{member.status}</span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Trainer & Plans' && (
        <div className={styles.overviewGrid}>
          <div className={pageStyles.card}>
            <div className={pageStyles.cardHeader}>
              <h3 className={pageStyles.cardTitle}>Assigned Trainer</h3>
              <button className={styles.editLinkBtn} onClick={() => setReassignOpen(true)}>Change Trainer</button>
            </div>
            <div className={pageStyles.cardPad} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <InitialsAvatar name={trainerName} color="#64748B" size={40} />
              <div>
                <div className={styles.summaryValue}>{trainerName}</div>
                <div className={styles.summarySub}>{member.trainer ? 'Active assignment' : 'No trainer assigned yet'}</div>
              </div>
            </div>
          </div>
          <div className={pageStyles.card}>
            <div className={pageStyles.cardHeader}><h3 className={pageStyles.cardTitle}>FitLog Access</h3></div>
            <div className={styles.metricGrid}>
              <div className={styles.metricTile}>
                <span className={styles.metricLabel}>Status</span>
                <span className={styles.metricValue}>{member.status}</span>
              </div>
              <div className={styles.metricTile}>
                <span className={styles.metricLabel}>Joined Via</span>
                <span className={styles.metricValue}>{member.joinMethod ? member.joinMethod.replace('_', ' ').toLowerCase() : '—'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Activity Log' && (
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}><h3 className={pageStyles.cardTitle}>Activity Log</h3></div>
          <div className={pageStyles.tableWrap}>
            <table className={pageStyles.table}>
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Event</th>
                  <th>Details</th>
                  <th>Actor</th>
                </tr>
              </thead>
              <tbody>
                {auditLoading && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</td></tr>
                )}
                {!auditLoading && auditLogs.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No activity recorded yet.</td></tr>
                )}
                {auditLogs.map((item) => (
                  <tr key={item.id}>
                    <td>{formatLogTime(item.created_at)}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{ACTION_LABELS[item.action] || item.action}</td>
                    <td>{item.details?.reason ? String(item.details.reason) : '—'}</td>
                    <td>{item.actor_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <EditMemberModal isOpen={editOpen} onClose={() => setEditOpen(false)} member={member} />
      <AssignTrainerModal isOpen={reassignOpen} onClose={() => setReassignOpen(false)} member={member} />
      {confirmAction && (
        <ConfirmModal
          isOpen={!!confirmAction}
          onClose={() => setConfirmAction(null)}
          onConfirm={async () => {
            try {
              if (confirmAction === 'suspend') await suspendMember(member.id);
              else if (confirmAction === 'reactivate') await reactivateMember(member.id);
              else await removeMember(member.id);
              showToast(`${member.name} ${confirmAction === 'suspend' ? 'suspended' : confirmAction === 'reactivate' ? 'reactivated' : 'removed'}`);
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Action failed');
            }
          }}
          title={
            confirmAction === 'suspend' ? 'Suspend member?'
              : confirmAction === 'reactivate' ? 'Reactivate member?'
              : 'Remove member from gym?'
          }
          description={
            confirmAction === 'suspend' ? `${member.name}'s gym access will be suspended immediately. Their account and history are preserved.`
              : confirmAction === 'reactivate' ? `${member.name} will regain active access.`
              : `${member.name} will be removed from this gym. Their FitLog account and workout history are preserved.`
          }
          confirmLabel={confirmAction === 'suspend' ? 'Suspend' : confirmAction === 'reactivate' ? 'Reactivate' : 'Remove'}
          variant={confirmAction === 'reactivate' ? 'primary' : 'danger'}
        />
      )}
    </div>
  );
}
