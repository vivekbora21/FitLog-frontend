'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical, Eye, Ban, CheckCircle, UserX, XCircle } from 'lucide-react';
import { GymOwnerTrainer } from './gymOwnerTypes';
import { InitialsAvatar, TrainerStatusBadge } from './statusBadge';
import styles from '@/app/gym-owner/gym-owner.module.css';

interface TrainerTableProps {
  trainers: GymOwnerTrainer[];
  onSuspend: (trainer: GymOwnerTrainer) => void;
  onReactivate: (trainer: GymOwnerTrainer) => void;
  onRemove: (trainer: GymOwnerTrainer) => void;
  onRevokeInvite?: (trainer: GymOwnerTrainer) => void;
  onViewProfile: (trainer: GymOwnerTrainer) => void;
}

interface MenuAnchor {
  trainerId: string;
  top: number;
  right: number;
}

export const TrainerTable: React.FC<TrainerTableProps> = ({
  trainers,
  onSuspend,
  onReactivate,
  onRemove,
  onRevokeInvite,
  onViewProfile,
}) => {
  const [menuAnchor, setMenuAnchor] = useState<MenuAnchor | null>(null);

  const toggleMenu = (trainerId: string, e: React.MouseEvent<HTMLButtonElement>) => {
    if (menuAnchor?.trainerId === trainerId) {
      setMenuAnchor(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuAnchor({ trainerId, top: rect.bottom + 4, right: window.innerWidth - rect.right });
  };

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Trainer</th>
            <th>Clients</th>
            <th>Branch</th>
            <th>Status</th>
            <th>Join Date</th>
            <th style={{ width: 48 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {trainers.map((trainer) => (
            <tr key={trainer.id}>
              <td>
                <button
                  type="button"
                  onClick={() => onViewProfile(trainer)}
                  className={styles.memberCell}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}
                >
                  <InitialsAvatar name={trainer.name} color={trainer.avatarColor} />
                  <span>
                    <span className={styles.memberName}>{trainer.name}</span>
                    <span className={styles.memberSub}>{trainer.email}</span>
                  </span>
                </button>
              </td>
              <td>{trainer.isInvitation ? '—' : trainer.clients}</td>
              <td>
                <span className={styles.planLabel}>{trainer.branchName || 'All Branches'}</span>
                {trainer.secondaryFocus && <span className={styles.planSub}>{trainer.secondaryFocus}</span>}
              </td>
              <td>
                <TrainerStatusBadge status={trainer.status} />
              </td>
              <td>{trainer.joinDate}</td>
              <td>
                <div className={styles.actionMenuWrap}>
                  <button
                    className={styles.actionMenuBtn}
                    onClick={(e) => toggleMenu(trainer.id, e)}
                    aria-label={`Actions for ${trainer.name}`}
                  >
                    <MoreVertical size={16} />
                  </button>
                  {menuAnchor?.trainerId === trainer.id && createPortal(
                    <>
                      <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setMenuAnchor(null)} />
                      <div
                        className={styles.actionMenu}
                        style={{ position: 'fixed', top: menuAnchor.top, right: menuAnchor.right }}
                      >
                        {trainer.isInvitation ? (
                          onRevokeInvite && (
                            <button
                              className={`${styles.actionMenuItem} ${styles.actionMenuItemDanger}`}
                              onClick={() => {
                                setMenuAnchor(null);
                                onRevokeInvite(trainer);
                              }}
                            >
                              <XCircle size={15} /> Revoke Invite
                            </button>
                          )
                        ) : (
                          <>
                            <button
                              className={styles.actionMenuItem}
                              onClick={() => {
                                setMenuAnchor(null);
                                onViewProfile(trainer);
                              }}
                            >
                              <Eye size={15} /> View Profile
                            </button>
                            {trainer.status === 'Active' ? (
                              <button
                                className={styles.actionMenuItem}
                                onClick={() => {
                                  setMenuAnchor(null);
                                  onSuspend(trainer);
                                }}
                              >
                                <Ban size={15} /> Suspend
                              </button>
                            ) : (
                              <button
                                className={styles.actionMenuItem}
                                onClick={() => {
                                  setMenuAnchor(null);
                                  onReactivate(trainer);
                                }}
                              >
                                <CheckCircle size={15} /> Reactivate
                              </button>
                            )}
                            {trainer.status !== 'Removed' && (
                              <button
                                className={`${styles.actionMenuItem} ${styles.actionMenuItemDanger}`}
                                onClick={() => {
                                  setMenuAnchor(null);
                                  onRemove(trainer);
                                }}
                              >
                                <UserX size={15} /> Remove from Gym
                              </button>
                            )}
                          </>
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
