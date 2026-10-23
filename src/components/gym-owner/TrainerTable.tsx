'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical, Eye, Ban, CheckCircle } from 'lucide-react';
import { GymOwnerTrainer } from './gymOwnerTypes';
import { InitialsAvatar, TrainerStatusBadge } from './statusBadge';
import styles from '@/app/gym-owner/gym-owner.module.css';

interface TrainerTableProps {
  trainers: GymOwnerTrainer[];
  onDeactivate: (trainer: GymOwnerTrainer) => void;
  onActivate: (trainer: GymOwnerTrainer) => void;
  onViewProfile: (trainer: GymOwnerTrainer) => void;
}

interface MenuAnchor {
  trainerId: string;
  top: number;
  right: number;
}

export const TrainerTable: React.FC<TrainerTableProps> = ({ trainers, onDeactivate, onActivate, onViewProfile }) => {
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
            <th>Specialization</th>
            <th>Status</th>
            <th>Join Date</th>
            <th style={{ width: 48 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {trainers.map((trainer) => (
            <tr key={trainer.id}>
              <td>
                <div className={styles.memberCell}>
                  <InitialsAvatar name={trainer.name} color={trainer.avatarColor} />
                  <span>
                    <span className={styles.memberName}>{trainer.name}</span>
                    <span className={styles.memberSub}>{trainer.email}</span>
                  </span>
                </div>
              </td>
              <td>{trainer.clients}</td>
              <td>
                <span className={styles.planLabel}>{trainer.specialization}</span>
                <span className={styles.planSub}>{trainer.secondaryFocus}</span>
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
                        <button
                          className={styles.actionMenuItem}
                          onClick={() => {
                            setMenuAnchor(null);
                            onViewProfile(trainer);
                          }}
                        >
                          <Eye size={15} /> View Profile
                        </button>
                        {trainer.status === 'Inactive' ? (
                          <button
                            className={styles.actionMenuItem}
                            onClick={() => {
                              setMenuAnchor(null);
                              onActivate(trainer);
                            }}
                          >
                            <CheckCircle size={15} /> Mark Active
                          </button>
                        ) : (
                          <button
                            className={`${styles.actionMenuItem} ${styles.actionMenuItemDanger}`}
                            onClick={() => {
                              setMenuAnchor(null);
                              onDeactivate(trainer);
                            }}
                          >
                            <Ban size={15} /> Mark Inactive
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
