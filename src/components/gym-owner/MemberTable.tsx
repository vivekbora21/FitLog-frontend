'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { MoreVertical, Eye, UserCog, Ban, CheckCircle, UserX } from 'lucide-react';
import { GymOwnerMember } from './gymOwnerTypes';
import { InitialsAvatar, MembershipStatusBadge } from './statusBadge';
import styles from '@/app/gym-owner/gym-owner.module.css';

interface MenuAnchor {
  memberId: string;
  top: number;
  right: number;
}

interface MemberTableProps {
  members: GymOwnerMember[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onSuspend: (member: GymOwnerMember) => void;
  onReactivate: (member: GymOwnerMember) => void;
  onRemove: (member: GymOwnerMember) => void;
  onReassignTrainer: (member: GymOwnerMember) => void;
}

export const MemberTable: React.FC<MemberTableProps> = ({
  members,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onSuspend,
  onReactivate,
  onRemove,
  onReassignTrainer,
}) => {
  const [menuAnchor, setMenuAnchor] = useState<MenuAnchor | null>(null);
  const allSelected = members.length > 0 && members.every((m) => selectedIds.has(m.id));

  const toggleMenu = (memberId: string, e: React.MouseEvent<HTMLButtonElement>) => {
    if (menuAnchor?.memberId === memberId) {
      setMenuAnchor(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuAnchor({ memberId, top: rect.bottom + 4, right: window.innerWidth - rect.right });
  };

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th style={{ width: 36 }}>
              <input type="checkbox" checked={allSelected} onChange={onToggleSelectAll} aria-label="Select all members on this page" />
            </th>
            <th>Member</th>
            <th>Membership</th>
            <th>Trainer</th>
            <th>Status</th>
            <th>Join Date</th>
            <th style={{ width: 48 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selectedIds.has(member.id)}
                  onChange={() => onToggleSelect(member.id)}
                  aria-label={`Select ${member.name}`}
                />
              </td>
              <td>
                <Link href={`/gym-owner/members/${member.id}`} className={styles.memberCell} style={{ textDecoration: 'none' }}>
                  <InitialsAvatar name={member.name} color={member.avatarColor} />
                  <span>
                    <span className={styles.memberName}>{member.name}</span>
                    <span className={styles.memberSub}>{member.email}</span>
                  </span>
                </Link>
              </td>
              <td>
                {member.isReal ? (
                  <>
                    <span className={styles.planLabel}>{member.membershipPlanName || member.branchName || 'No branch'}</span>
                    <span className={styles.planSub}>
                      {[member.membershipPlanName ? member.branchName : null, member.joinMethod ? member.joinMethod.replace('_', ' ').toLowerCase() : null].filter(Boolean).join(' · ')}
                    </span>
                  </>
                ) : (
                  <>
                    <span className={styles.planLabel}>{member.membershipPlan}</span>
                    <span className={styles.planSub}>{member.membershipDuration}</span>
                  </>
                )}
              </td>
              <td>
                {member.trainer ? (
                  <div className={styles.trainerCell}>
                    <InitialsAvatar name={member.trainer.name} color="#64748B" size={24} />
                    <span>{member.trainer.name}</span>
                  </div>
                ) : (
                  <span className={styles.unassigned}>Unassigned</span>
                )}
              </td>
              <td>
                <MembershipStatusBadge status={member.status} />
              </td>
              <td>{member.joinDate}</td>
              <td>
                <div className={styles.actionMenuWrap}>
                  <button
                    className={styles.actionMenuBtn}
                    onClick={(e) => toggleMenu(member.id, e)}
                    aria-label={`Actions for ${member.name}`}
                  >
                    <MoreVertical size={16} />
                  </button>
                  {menuAnchor?.memberId === member.id && createPortal(
                    <>
                      <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setMenuAnchor(null)} />
                      <div
                        className={styles.actionMenu}
                        style={{ position: 'fixed', top: menuAnchor.top, right: menuAnchor.right }}
                      >
                        <Link href={`/gym-owner/members/${member.id}`} className={styles.actionMenuItem} onClick={() => setMenuAnchor(null)}>
                          <Eye size={15} /> View Profile
                        </Link>
                        <button
                          className={styles.actionMenuItem}
                          onClick={() => {
                            setMenuAnchor(null);
                            onReassignTrainer(member);
                          }}
                        >
                          <UserCog size={15} /> Reassign Trainer
                        </button>
                        {(member.status === 'Suspended' || member.status === 'Removed' || member.status === 'Inactive') && (
                          <button
                            className={styles.actionMenuItem}
                            onClick={() => {
                              setMenuAnchor(null);
                              onReactivate(member);
                            }}
                          >
                            <CheckCircle size={15} /> Reactivate
                          </button>
                        )}
                        {member.status === 'Active' && (
                          <button
                            className={styles.actionMenuItem}
                            onClick={() => {
                              setMenuAnchor(null);
                              onSuspend(member);
                            }}
                          >
                            <Ban size={15} /> Suspend
                          </button>
                        )}
                        {member.status !== 'Removed' && (
                          <button
                            className={`${styles.actionMenuItem} ${styles.actionMenuItemDanger}`}
                            onClick={() => {
                              setMenuAnchor(null);
                              onRemove(member);
                            }}
                          >
                            <UserX size={15} /> Remove from Gym
                          </button>
                        )}
                      </div>
                    </>,
                    document.body,
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
