'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2, Mail, MapPin, MoreVertical, Pencil, Phone, Plus, Search, Star, Trash2, Users, Clock, UserCog,
} from 'lucide-react';
import { api } from '@/lib/api';
import { GymBranchData } from '@/lib/types';
import { useGymOwner } from '../gymOwnerContext';
import { useGymOwnerToast } from '../Toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { BranchFormDraft } from '../gymOwnerTypes';
import { BranchFormModal } from './BranchFormModal';
import styles from './gymSettingsTabs.module.css';

const emptyDraft = (): BranchFormDraft => ({
  name: '', address: '', phone: '', city: '', state: '', country: 'India', postalCode: '', email: '', managerName: '', isActive: true,
});

export const BranchesTab: React.FC = () => {
  const { gymProfile, refreshGymProfile } = useGymOwner();
  const { showToast } = useGymOwnerToast();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingBranch, setEditingBranch] = useState<GymBranchData | null>(null);
  const [initialDraft, setInitialDraft] = useState<BranchFormDraft>(emptyDraft());
  const [branchSaving, setBranchSaving] = useState(false);
  const [branchError, setBranchError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenuId) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpenMenuId(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMenuId]);

  const branches = gymProfile?.branches ?? [];

  const filteredBranches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return branches;
    return branches.filter((b) => b.name.toLowerCase().includes(q) || b.address.toLowerCase().includes(q));
  }, [branches, search]);

  const openAddModal = () => {
    const isFirstBranch = branches.length === 0;
    setModalMode('add');
    setEditingBranch(null);
    setInitialDraft(
      isFirstBranch && gymProfile
        ? {
            name: `${gymProfile.name} — Main Branch`,
            address: gymProfile.address,
            phone: gymProfile.phone,
            city: gymProfile.city,
            state: gymProfile.state,
            country: gymProfile.country || 'India',
            postalCode: gymProfile.postal_code,
            email: gymProfile.email,
            managerName: '',
            isActive: true,
          }
        : emptyDraft(),
    );
    setBranchError(null);
    setModalOpen(true);
  };

  const openEditModal = (branch: GymBranchData) => {
    setModalMode('edit');
    setEditingBranch(branch);
    setInitialDraft({
      name: branch.name,
      address: branch.address,
      phone: branch.phone,
      city: branch.city,
      state: branch.state,
      country: branch.country || 'India',
      postalCode: branch.postal_code,
      email: branch.email,
      managerName: branch.manager_name,
      isActive: branch.is_active,
    });
    setBranchError(null);
    setModalOpen(true);
    setOpenMenuId(null);
  };

  const closeModal = () => {
    setModalOpen(false);
    setBranchError(null);
  };

  const handleSubmit = async (draft: BranchFormDraft) => {
    if (!gymProfile) return;
    setBranchSaving(true);
    setBranchError(null);
    try {
      const payload = {
        name: draft.name.trim(),
        address: draft.address.trim(),
        phone: draft.phone.trim(),
        email: draft.email.trim(),
        manager_name: draft.managerName.trim(),
        is_active: draft.isActive,
        city: draft.city,
        state: draft.state,
        country: draft.country,
        postal_code: draft.postalCode,
      };
      if (modalMode === 'add') {
        await api.createGymBranch({ gym: gymProfile.id, ...payload });
        showToast('Branch added');
      } else if (editingBranch) {
        await api.updateGymBranch(editingBranch.id, payload);
        showToast('Branch updated');
      }
      await refreshGymProfile();
      setModalOpen(false);
    } catch (err: any) {
      setBranchError(err?.message || 'Could not save this branch. Please try again.');
    } finally {
      setBranchSaving(false);
    }
  };

  const handleDelete = async (branch: GymBranchData) => {
    setOpenMenuId(null);
    if (typeof window !== 'undefined' && !window.confirm(`Remove "${branch.name}"? This cannot be undone.`)) return;
    setDeletingId(branch.id);
    try {
      await api.deleteGymBranch(branch.id);
      await refreshGymProfile();
      showToast('Branch removed');
    } catch (err: any) {
      setBranchError(err?.message || 'Could not remove this branch. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSetMain = async (branchId: string) => {
    setOpenMenuId(null);
    try {
      await api.setGymBranchAsMain(branchId);
      await refreshGymProfile();
      showToast('Main branch updated');
    } catch (err: any) {
      setBranchError(err?.message || 'Could not update the main branch.');
    }
  };

  const handleToggleActive = async (branch: GymBranchData) => {
    setOpenMenuId(null);
    try {
      await api.updateGymBranch(branch.id, { is_active: !branch.is_active });
      await refreshGymProfile();
    } catch (err: any) {
      setBranchError(err?.message || 'Could not update this branch.');
    }
  };

  if (!gymProfile) {
    return <div className={styles.card}><div className={styles.cardPad}>Loading branches...</div></div>;
  }

  return (
    <div>
      <div className={styles.branchesToolbar}>
        <div className={styles.branchesToolbarLeft}>
          <h2 className={styles.cardTitle}>Gym branches</h2>
          <span className={styles.branchCount}>
            {branches.length} {branches.length === 1 ? 'branch' : 'branches'} · {gymProfile.members_count} active members gym-wide
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div className={styles.branchSearchBox}>
            <Search size={15} className={styles.branchSearchIcon} />
            <input placeholder="Search branches..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Button type="button" variant="primary" onClick={openAddModal}>
            <Plus size={16} />
            Add Branch
          </Button>
        </div>
      </div>

      {branchError && <div className={styles.generalError}>{branchError}</div>}

      {filteredBranches.length === 0 ? (
        <div className={styles.card}>
          <div className={styles.emptyState}>
            <Building2 size={28} />
            <span>{branches.length === 0 ? 'No branches added yet. Add your first branch to get started.' : 'No branches match your search.'}</span>
          </div>
        </div>
      ) : (
        <div className={styles.branchGrid}>
          {filteredBranches.map((branch) => (
            <div key={branch.id} className={styles.branchCard}>
              <div className={styles.branchCardTop}>
                <div className={styles.branchThumb}>
                  <Building2 size={18} />
                </div>
                <div className={styles.branchCardHeading}>
                  <div className={styles.branchCardNameRow}>
                    <span className={styles.branchCardName}>{branch.name}</span>
                    {branch.is_main && <Badge variant="violet" size="sm">Main Branch</Badge>}
                    <Badge variant={branch.is_active ? 'emerald' : 'slate'} size="sm">
                      {branch.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className={styles.branchCardAddress}>{branch.address}</div>
                </div>
                <div className={styles.branchMenuWrap} ref={openMenuId === branch.id ? menuRef : undefined}>
                  <button
                    type="button"
                    className={styles.branchMenuBtn}
                    onClick={() => setOpenMenuId((prev) => (prev === branch.id ? null : branch.id))}
                    aria-label="Branch actions"
                  >
                    <MoreVertical size={16} />
                  </button>
                  {openMenuId === branch.id && (
                    <div className={styles.branchMenuDropdown}>
                      <button type="button" className={styles.branchMenuItem} onClick={() => openEditModal(branch)}>
                        <Pencil size={14} /> Edit branch
                      </button>
                      {!branch.is_main && (
                        <button type="button" className={styles.branchMenuItem} onClick={() => handleSetMain(branch.id)}>
                          <Star size={14} /> Set as main
                        </button>
                      )}
                      <button type="button" className={styles.branchMenuItem} onClick={() => handleToggleActive(branch)}>
                        <Users size={14} /> {branch.is_active ? 'Mark inactive' : 'Mark active'}
                      </button>
                      <button
                        type="button"
                        className={`${styles.branchMenuItem} ${styles.branchMenuItemDanger}`}
                        onClick={() => handleDelete(branch)}
                        disabled={deletingId === branch.id}
                      >
                        <Trash2 size={14} /> Delete branch
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className={styles.branchMetaGrid}>
                {branch.phone && <div className={styles.branchMetaItem}><Phone size={13} /> {branch.phone}</div>}
                {branch.email && <div className={styles.branchMetaItem}><Mail size={13} /> {branch.email}</div>}
                <div className={styles.branchMetaItem}><Clock size={13} /> Gym hours apply</div>
                {branch.manager_name && <div className={styles.branchMetaItem}><UserCog size={13} /> {branch.manager_name}</div>}
                {(branch.city || branch.state) && (
                  <div className={styles.branchMetaItem}><MapPin size={13} /> {[branch.city, branch.state].filter(Boolean).join(', ')}</div>
                )}
              </div>

              <div className={styles.branchCardFooter}>
                <button type="button" className={styles.manageBranchLink} onClick={() => openEditModal(branch)}>
                  Manage branch →
                </button>
                <button type="button" className={styles.branchMenuBtn} onClick={() => openEditModal(branch)} aria-label="Edit branch">
                  <Pencil size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <BranchFormModal
        isOpen={modalOpen}
        title={modalMode === 'add' ? 'Add Branch' : 'Edit Branch'}
        initialDraft={initialDraft}
        saving={branchSaving}
        error={branchError}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />
    </div>
  );
};
