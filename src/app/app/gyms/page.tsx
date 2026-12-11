'use client';

import React, { useState, useEffect } from 'react';
import { Search, Building2, Users, CheckCircle2, Clock, X } from 'lucide-react';
import { api } from '@/lib/api';
import { GymDirectoryEntry, GymJoinRequest } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/lib/authContext';

import styles from './gyms.module.css';

export default function FindGymPage() {
  const { user, refreshUser } = useAuth();
  const [gyms, setGyms] = useState<GymDirectoryEntry[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [branchChoice, setBranchChoice] = useState<Record<string, string>>({});
  const [joinRequests, setJoinRequests] = useState<GymJoinRequest[]>([]);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const joinedGymIds = new Set((user?.memberships || []).map((m) => m.gym_id || m.gym));
  const pendingRequestByGymId = new Map(joinRequests.filter((r) => r.status === 'PENDING').map((r) => [r.gym, r]));

  const loadDirectory = async (searchTerm?: string) => {
    setLoading(true);
    try {
      const data = await api.getGymDirectory(searchTerm);
      setGyms(data.results || data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadJoinRequests = async () => {
    try {
      const data = await api.getMyJoinRequests();
      setJoinRequests(data.results || data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(() => {
      loadDirectory();
      loadJoinRequests();
    });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadDirectory(search.trim() || undefined);
  };

  const handleJoin = async (gym: GymDirectoryEntry) => {
    setJoinError(null);
    setJoiningId(gym.id);
    try {
      // Returns a membership (instant join) or a pending join request,
      // depending on the gym's allow_open_join setting.
      await api.joinGym(gym.id, branchChoice[gym.id] || null);
      await Promise.all([refreshUser(), loadJoinRequests()]);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : `Could not join ${gym.name}.`);
    } finally {
      setJoiningId(null);
    }
  };

  const handleCancelRequest = async (requestId: string) => {
    setCancellingId(requestId);
    try {
      await api.cancelJoinRequest(requestId);
      await loadJoinRequests();
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : 'Could not cancel the request.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Find a Gym</h1>
        <p className={styles.subtitle}>
          Browse gyms on FitLog Pro and join as a member — no invitation needed. Some gyms require
          owner approval; for those, your request goes into a pending queue instead of joining instantly.
        </p>
      </div>

      <form onSubmit={handleSearch} className={styles.searchWrap}>
        <Search size={18} className={styles.searchIcon} />
        <input
          type="text"
          placeholder="Search by gym name or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.searchInput}
        />
        <Button type="submit" variant="secondary" size="sm">
          Search
        </Button>
      </form>

      {joinError && <p className={styles.errorText}>{joinError}</p>}

      {joinRequests.some((r) => r.status === 'PENDING') && (
        <div className={styles.myGymsSection}>
          <h2 className={styles.sectionTitle}>Pending Requests</h2>
          <div className={styles.gymGrid}>
            {joinRequests.filter((r) => r.status === 'PENDING').map((r) => (
              <Card key={r.id} className={styles.gymCard}>
                <div>
                  <div className={styles.cardHeader}>
                    <Clock size={20} color="var(--color-amber, #D97706)" />
                    <h3 className={styles.gymName}>{r.gym_name}</h3>
                  </div>
                  <div className={styles.badgeRow}>
                    <Badge variant="amber">Awaiting owner approval</Badge>
                    {r.branch_name && <Badge variant="slate">{r.branch_name}</Badge>}
                  </div>
                </div>
                <div className={styles.cardFooter}>
                  <Button
                    variant="secondary"
                    fullWidth
                    disabled={cancellingId === r.id}
                    onClick={() => handleCancelRequest(r.id)}
                  >
                    <X size={16} />
                    <span>{cancellingId === r.id ? 'Cancelling…' : 'Cancel Request'}</span>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {user && user.memberships.length > 0 && (
        <div className={styles.myGymsSection}>
          <h2 className={styles.sectionTitle}>My Gyms</h2>
          <div className={styles.gymGrid}>
            {user.memberships.map((membership) => (
              <Card key={membership.id} className={styles.gymCard}>
                <div>
                  <div className={styles.cardHeader}>
                    <Building2 size={20} color="var(--color-primary)" />
                    <h3 className={styles.gymName}>{membership.gym_name}</h3>
                  </div>
                  <div className={styles.badgeRow}>
                    <Badge variant={membership.role === 'OWNER' ? 'violet' : membership.role === 'TRAINER' ? 'cyan' : 'slate'}>
                      {membership.role}
                    </Badge>
                    <Badge variant={membership.status === 'ACTIVE' ? 'emerald' : membership.status === 'SUSPENDED' ? 'rose' : 'amber'}>
                      {membership.status}
                    </Badge>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <h2 className={styles.sectionTitle}>Browse Gyms</h2>

      {loading ? (
        <div className={styles.loading}>Loading gyms...</div>
      ) : gyms.length === 0 ? (
        <Card>
          <p className={styles.emptyText}>No gyms match your search.</p>
        </Card>
      ) : (
        <div className={styles.gymGrid}>
          {gyms.map((gym) => {
            const alreadyJoined = joinedGymIds.has(gym.id);
            const pendingRequest = pendingRequestByGymId.get(gym.id);
            return (
              <Card key={gym.id} className={styles.gymCard}>
                <div>
                  <div className={styles.cardHeader}>
                    <Building2 size={20} color="var(--color-primary)" />
                    <h3 className={styles.gymName}>{gym.name}</h3>
                  </div>

                  <div className={styles.badgeRow}>
                    {gym.business_type && <Badge variant="cyan">{gym.business_type}</Badge>}
                    {(gym.city || gym.state) && (
                      <Badge variant="slate">{[gym.city, gym.state].filter(Boolean).join(', ')}</Badge>
                    )}
                    {!gym.allow_open_join && <Badge variant="amber">Requires Approval</Badge>}
                  </div>

                  {gym.description && <p className={styles.description}>{gym.description}</p>}

                  <div className={styles.membersRow}>
                    <Users size={14} />
                    <span>{gym.members_count} member{gym.members_count === 1 ? '' : 's'}</span>
                  </div>

                  {!alreadyJoined && !pendingRequest && gym.branches.length > 0 && (
                    <select
                      className={styles.searchInput}
                      style={{ padding: '8px 12px', marginTop: '0.5rem', fontSize: '0.8125rem' }}
                      value={branchChoice[gym.id] || ''}
                      onChange={(e) => setBranchChoice((prev) => ({ ...prev, [gym.id]: e.target.value }))}
                    >
                      <option value="">No branch preference</option>
                      {gym.branches.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div className={styles.cardFooter}>
                  {alreadyJoined ? (
                    <Button variant="secondary" disabled fullWidth>
                      <CheckCircle2 size={16} />
                      <span>Already a Member</span>
                    </Button>
                  ) : pendingRequest ? (
                    <Button variant="secondary" disabled fullWidth>
                      <Clock size={16} />
                      <span>Request Pending</span>
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      fullWidth
                      disabled={joiningId === gym.id}
                      onClick={() => handleJoin(gym)}
                    >
                      {joiningId === gym.id ? 'Submitting…' : gym.allow_open_join ? 'Join Gym' : 'Request to Join'}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
