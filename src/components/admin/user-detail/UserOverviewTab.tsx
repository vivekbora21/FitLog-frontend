'use client';

import React from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  Building2,
  CheckCircle,
  Clock,
  Crown,
  Dumbbell,
  Edit,
  FileText,
  Globe,
  Info,
  Lock,
  Mail,
  Phone,
  Plus,
  Scale,
  Settings,
  Shield,
  User as UserIcon,
  Utensils,
  CircleSlash,
} from 'lucide-react';
import type { AdminUserDetail } from '@/components/admin/adminTypes';
import { Button } from '@/components/ui/Button';
import styles from '@/app/admin/users/[id]/profile.module.css';

export type UserDetailTab = 'overview' | 'memberships' | 'subscriptions' | 'security' | 'audit';

interface UserOverviewTabProps {
  profileData: AdminUserDetail;
  onEdit: () => void;
  onDeactivateToggle: () => void;
  onAssignGym: () => void;
  onSelectTab: (tab: UserDetailTab) => void;
}

export function UserOverviewTab({
  profileData,
  onEdit,
  onDeactivateToggle,
  onAssignGym,
  onSelectTab,
}: UserOverviewTabProps) {
  return (
    <div className={styles.overviewGrid}>
      {/* Column 1: Account details & Gym memberships */}
      <div className={styles.column}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleWrap}>
              <UserIcon size={18} className={styles.cardTitleIcon} />
              <span>Account details</span>
            </div>
            <button
              className={styles.smallEditBtn}
              onClick={onEdit}
              id="btn-edit-account-details"
            >
              Edit
            </button>
          </div>

          <div className={styles.dataList}>
            <div className={styles.dataRow}>
              <div className={styles.dataLabelWrap}>
                <UserIcon size={15} />
                <span>Full name</span>
              </div>
              <span className={styles.dataValue}>{profileData.name}</span>
            </div>

            <div className={styles.dataRow}>
              <div className={styles.dataLabelWrap}>
                <Mail size={15} />
                <span>Email address</span>
              </div>
              <span className={styles.dataValue}>{profileData.email}</span>
            </div>

            <div className={styles.dataRow}>
              <div className={styles.dataLabelWrap}>
                <Phone size={15} />
                <span>Phone number</span>
              </div>
              <span className={styles.dataValue}>{profileData.phone}</span>
            </div>

            <div className={styles.dataRow}>
              <div className={styles.dataLabelWrap}>
                <Shield size={15} />
                <span>Platform role</span>
              </div>
              <span className={styles.dataValue}>{profileData.platformRole}</span>
            </div>

            <div className={styles.dataRow}>
              <div className={styles.dataLabelWrap}>
                <CheckCircle size={15} />
                <span>Account status</span>
              </div>
              <div>
                {profileData.status === 'Active' ? (
                  <span className={styles.badgeSmallGreen}>Active</span>
                ) : (
                  <span className={styles.badgeSmallRed}>Inactive</span>
                )}
              </div>
            </div>

            {profileData.profileMetrics?.fitnessGoal && (
              <div className={styles.dataRow}>
                <div className={styles.dataLabelWrap}>
                  <Activity size={15} />
                  <span>Fitness goal</span>
                </div>
                <span className={styles.dataValue}>{profileData.profileMetrics.fitnessGoal}</span>
              </div>
            )}

            {profileData.profileMetrics?.weightKg && profileData.profileMetrics?.heightCm && (
              <div className={styles.dataRow}>
                <div className={styles.dataLabelWrap}>
                  <Scale size={15} />
                  <span>Body metrics</span>
                </div>
                <span className={styles.dataValue}>
                  {profileData.profileMetrics.weightKg} kg • {profileData.profileMetrics.heightCm} cm
                </span>
              </div>
            )}

            {profileData.profileMetrics?.timezone && (
              <div className={styles.dataRow}>
                <div className={styles.dataLabelWrap}>
                  <Globe size={15} />
                  <span>Timezone</span>
                </div>
                <span className={styles.dataValue}>{profileData.profileMetrics.timezone}</span>
              </div>
            )}

            {typeof profileData.profileMetrics?.workoutCount === 'number' &&
              profileData.profileMetrics.workoutCount > 0 && (
                <div className={styles.dataRow}>
                  <div className={styles.dataLabelWrap}>
                    <Dumbbell size={15} />
                    <span>Logged training</span>
                  </div>
                  <span className={styles.dataValue}>
                    {profileData.profileMetrics.workoutCount} workouts •{' '}
                    {profileData.profileMetrics.prCount || 0} PRs
                  </span>
                </div>
              )}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleWrap}>
              <Building2 size={18} className={styles.cardTitleIcon} />
              <span>Gym memberships</span>
            </div>
            {profileData.memberships.length > 0 && (
              <button className={styles.linkBtn} onClick={() => onSelectTab('memberships')}>
                View all
              </button>
            )}
          </div>

          {profileData.memberships.length === 0 ? (
            <div className={styles.emptyStateBox}>
              <div className={styles.emptyIconCircle}>
                <Building2 size={22} />
              </div>
              <h3 className={styles.emptyStateTitle}>
                This user is not currently linked to a gym.
              </h3>
              <p className={styles.emptyStateSubtext}>
                When the user joins a gym, their memberships will appear here.
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={onAssignGym}
                style={{ marginTop: '0.85rem' }}
              >
                <Plus size={14} style={{ marginRight: '0.35rem' }} />
                Link to Gym
              </Button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {profileData.memberships.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: '0.85rem',
                    background: '#F8FAFC',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0F172A' }}>
                      {m.gymName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                      {m.role} • Joined {m.joinedDate}
                    </div>
                  </div>
                  <span className={m.status === 'Active' ? styles.badgeSmallGreen : styles.badgeSmallRed}>
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Column 2: Subscription overview & Recent platform activity */}
      <div className={styles.column}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleWrap}>
              <Crown size={18} className={styles.cardTitleIcon} />
              <span>Subscription overview</span>
            </div>
            {profileData.subscription.isPremium && (
              <button className={styles.linkBtn} onClick={() => onSelectTab('subscriptions')}>
                Manage
              </button>
            )}
          </div>

          <div className={styles.subInnerCard}>
            <div className={styles.subInnerHeader}>
              <div className={styles.subTitleWrap}>
                <span>Personal Premium</span>
                <Info size={14} color="#64748B" />
              </div>
              {profileData.subscription.isPremium ? (
                <span className={styles.badgeSmallGreen}>Active</span>
              ) : (
                <span className={styles.badgeSmallGray}>Inactive</span>
              )}
            </div>

            <div className={styles.dataList}>
              <div className={styles.dataRow}>
                <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>Plan</span>
                <span className={styles.dataValue}>{profileData.subscription.plan}</span>
              </div>
              <div className={styles.dataRow}>
                <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>Status</span>
                <span className={styles.dataValue}>{profileData.subscription.status}</span>
              </div>
              <div className={styles.dataRow}>
                <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>Next renewal</span>
                <span className={styles.dataValue}>{profileData.subscription.nextRenewal}</span>
              </div>
              <div className={styles.dataRow}>
                <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>Billing cycle</span>
                <span className={styles.dataValue}>{profileData.subscription.billingCycle}</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleWrap}>
              <Clock size={18} className={styles.cardTitleIcon} />
              <span>Recent platform activity</span>
            </div>
            <button
              className={styles.linkBtn}
              onClick={() => onSelectTab('security')}
              id="btn-view-all-activity"
            >
              View all
            </button>
          </div>

          <div className={styles.timeline}>
            {profileData.recentActivity.map((act) => {
              const isSecurity = act.category === 'Security';
              const isWorkout = act.category === 'Workouts';
              const isProgress = act.category === 'Progress';
              const isNutrition = act.category === 'Nutrition';

              return (
                <div key={act.id} className={styles.timelineItem}>
                  <div
                    className={`${styles.timelineDotWrap} ${
                      isWorkout
                        ? styles.timelineDotWrapGreen
                        : isProgress
                          ? styles.timelineDotWrapAmber
                          : isNutrition || isSecurity
                            ? styles.timelineDotWrapBlue
                            : styles.timelineDotWrapGreen
                    }`}
                  >
                    {act.type === 'sign_in' ? (
                      <ArrowRight size={13} />
                    ) : act.type === 'workout_completed' ? (
                      <Dumbbell size={13} />
                    ) : act.type === 'meal_logged' ? (
                      <Utensils size={13} />
                    ) : act.type === 'pr_achieved' ? (
                      <Award size={13} />
                    ) : act.type === 'weight_logged' ? (
                      <Scale size={13} />
                    ) : act.type === 'password_updated' ? (
                      <Lock size={13} />
                    ) : act.type === 'account_created' ? (
                      <UserIcon size={13} />
                    ) : (
                      <FileText size={13} />
                    )}
                  </div>

                  <div className={styles.timelineContent}>
                    <div className={styles.timelineMain}>
                      <span className={styles.timelineTitle}>{act.title}</span>
                      <span className={styles.timelineTime}>{act.timestamp}</span>
                    </div>
                    <span className={styles.categoryBadge}>{act.category}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Column 3: Admin actions */}
      <div className={styles.column}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleWrap}>
              <Settings size={18} className={styles.cardTitleIcon} />
              <span>Admin actions</span>
            </div>
          </div>

          <div className={styles.adminActionsStack}>
            <button
              className={styles.actionSolidBtn}
              onClick={onEdit}
              id="btn-action-edit-account"
            >
              <Edit size={16} />
              <span>Edit account</span>
            </button>

            {profileData.status === 'Active' ? (
              <button
                className={styles.actionDangerBtn}
                onClick={onDeactivateToggle}
                id="btn-action-deactivate-account"
              >
                <CircleSlash size={16} />
                <span>Deactivate account</span>
              </button>
            ) : (
              <button
                className={styles.actionSuccessBtn}
                onClick={onDeactivateToggle}
                id="btn-action-reactivate-account"
              >
                <CheckCircle size={16} />
                <span>Reactivate account</span>
              </button>
            )}

            <button
              className={styles.actionSecondaryBtn}
              onClick={() => onSelectTab('audit')}
              id="btn-action-view-audit"
            >
              <FileText size={16} />
              <span>View audit history</span>
            </button>
          </div>

          <div
            style={{
              marginTop: '1.25rem',
              paddingTop: '1rem',
              borderTop: '1px solid #E2E8F0',
              fontSize: '0.75rem',
              color: '#64748B',
              lineHeight: '1.4',
            }}
          >
            <strong>Platform Governance Note:</strong> Account deactivation prevents global
            FitLog logins. Individual gym memberships and subscriptions can be managed
            independently in their dedicated tabs.
          </div>
        </div>
      </div>
    </div>
  );
}
