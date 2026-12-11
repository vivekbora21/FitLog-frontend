'use client';

import React from 'react';
import { Building2, Plus } from 'lucide-react';
import type { AdminUserDetail } from '@/components/admin/adminTypes';
import { Button } from '@/components/ui/Button';
import styles from '@/app/admin/users/[id]/profile.module.css';

interface UserMembershipsTabProps {
  memberships: AdminUserDetail['memberships'];
  onOpenAssignGym: () => void;
  onSelectMembershipAction: (payload: {
    membershipId: string;
    gymName: string;
    currentStatus: string;
  }) => void;
}

export function UserMembershipsTab({
  memberships,
  onOpenAssignGym,
  onSelectMembershipAction,
}: UserMembershipsTabProps) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
            Gym Memberships ({memberships.length})
          </h3>
          <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: '0.2rem 0 0 0' }}>
            Every gym this user belongs to, with role and membership status.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={onOpenAssignGym}
          id="btn-add-gym-membership"
        >
          <Plus size={15} style={{ marginRight: '0.35rem' }} />
          Link to Gym
        </Button>
      </div>

      {memberships.length === 0 ? (
        <div className={styles.emptyStateBox}>
          <div className={styles.emptyIconCircle}>
            <Building2 size={24} />
          </div>
          <h3 className={styles.emptyStateTitle}>No gym memberships found</h3>
          <p className={styles.emptyStateSubtext}>
            This user is an independent platform member and is not currently linked to any gyms.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenAssignGym}
            style={{ marginTop: '1rem' }}
          >
            Assign to a Gym
          </Button>
        </div>
      ) : (
        <div className={styles.tabTableWrap}>
          <table className={styles.tabTable}>
            <thead>
              <tr>
                <th>Gym</th>
                <th>City / Location</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Privacy Controls</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {memberships.map((m) => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 600 }}>{m.gymName}</td>
                  <td style={{ color: '#64748B' }}>{m.gymCity}</td>
                  <td>
                    <span className={styles.rolePill}>{m.role}</span>
                  </td>
                  <td>
                    <span className={m.status === 'Active' ? styles.badgeSmallGreen : styles.badgeSmallRed}>
                      {m.status}
                    </span>
                  </td>
                  <td style={{ color: '#64748B' }}>{m.joinedDate}</td>
                  <td>
                    <span style={{ fontSize: '0.75rem', color: '#475569' }}>
                      Workouts: {m.privacy?.shareWorkouts ? 'Shared' : 'Private'} • Progress:{' '}
                      {m.privacy?.shareProgress ? 'Shared' : 'Private'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className={styles.smallEditBtn}
                      style={{
                        color: m.status === 'Active' ? '#DC2626' : '#059669',
                        borderColor: m.status === 'Active' ? '#FCA5A5' : '#A7F3D0',
                      }}
                      onClick={() =>
                        onSelectMembershipAction({
                          membershipId: m.id,
                          gymName: m.gymName,
                          currentStatus: m.status,
                        })
                      }
                    >
                      {m.status === 'Active' ? 'Suspend' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
