import { validateApiPayload, type DateRangeParams } from '@fitlog/shared';
import type { Blueprint, TrainingSplit, CreatePlanResponse, Food, JourneyDetail, JourneyMode, MacroTarget, PlanRequest, PlanRoadmap, RecommendedTargets, RecentFood, NutritionDayResponse, NutritionHistoryResponse, TargetField, TargetsPayload, WeightEntry, BodyMeasurement, PrTrendPoint } from './types';
import { domainEvents } from './events';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

interface GymBranchWritePayload {
  name: string;
  address: string;
  phone?: string;
  email?: string;
  manager_name?: string;
  is_active?: boolean;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
}

function localDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

class ApiClient {
  private token: string | null = null;
  private isRefreshing = false;
  private refreshSubscribers: ((token: string | null) => void)[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('fitlog_access_token');
    }
  }

  private onTokenRefreshed(token: string | null) {
    this.refreshSubscribers.forEach((cb) => cb(token));
    this.refreshSubscribers = [];
  }

  private addRefreshSubscriber(cb: (token: string | null) => void) {
    this.refreshSubscribers.push(cb);
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('fitlog_access_token', token);
      } else {
        localStorage.removeItem('fitlog_access_token');
      }
    }
  }

  setRefreshToken(token: string | null) {
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('fitlog_refresh_token', token);
      } else {
        localStorage.removeItem('fitlog_refresh_token');
      }
    }
  }

  getToken(): string | null {
    return this.token;
  }

  logout() {
    // Best-effort: revoke the refresh token server-side so it can't be replayed after sign-out.
    const refresh = typeof window !== 'undefined' ? localStorage.getItem('fitlog_refresh_token') : null;
    if (refresh && this.token) {
      this.request('/auth/logout/', {
        method: 'POST',
        body: JSON.stringify({ refresh }),
      }).catch(() => {});
    }
    this.setToken(null);
    this.setRefreshToken(null);
  }

  private async request<T>(endpoint: string, options: RequestInit = {}, isRetry = false): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-API-Version': '1',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    // The backend's TimezoneMiddleware resolves every "today"/calendar
    // boundary from this header (falling back to the stored profile
    // timezone, which nothing currently writes) — without it, streaks and
    // daily nutrition/workout totals compute against server UTC for any
    // user outside that zone.
    if (!headers['X-Timezone']) {
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz) headers['X-Timezone'] = tz;
      } catch {
        // Intl unavailable — middleware falls back to stored profile timezone.
      }
    }

    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    let res: Response;
    try {
      res = await fetch(url, {
        ...options,
        headers,
      });
    } catch (networkError) {
      throw networkError;
    }

    if (res.status === 401 && !isRetry) {
      const isAuthEndpoint =
        endpoint.includes('/auth/login') ||
        endpoint.includes('/auth/refresh') ||
        endpoint.includes('/auth/register');
      const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('fitlog_refresh_token') : null;

      if (!isAuthEndpoint && refreshToken) {
        if (this.isRefreshing) {
          return new Promise<T>((resolve, reject) => {
            this.addRefreshSubscriber(async (newToken) => {
              if (!newToken) {
                return reject(new Error('Session expired. Please log in again.'));
              }
              try {
                const retryResult = await this.request<T>(endpoint, options, true);
                resolve(retryResult);
              } catch (err) {
                reject(err);
              }
            });
          });
        }

        this.isRefreshing = true;

        try {
          const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-API-Version': '1',
            },
            body: JSON.stringify({ refresh: refreshToken }),
          });

          if (refreshRes.status >= 500) {
            this.isRefreshing = false;
            this.onTokenRefreshed(null);
            throw new Error(`Server error during token refresh: ${refreshRes.status}`);
          }

          if (!refreshRes.ok) {
            throw new Error('Refresh token invalid or expired');
          }

          const refreshData = await refreshRes.json();
          const newAccess = refreshData.access;
          this.setToken(newAccess);
          if (refreshData.refresh) {
            this.setRefreshToken(refreshData.refresh);
          }

          this.isRefreshing = false;
          this.onTokenRefreshed(newAccess);

          // Retry the original request with new access token
          return this.request<T>(endpoint, options, true);
        } catch (refreshErr) {
          this.isRefreshing = false;
          this.onTokenRefreshed(null);
          this.logout();
          if (typeof window !== 'undefined' && (window.location.pathname.startsWith('/app') || window.location.pathname.startsWith('/admin'))) {
            window.location.href = '/login';
          }
          throw refreshErr;
        }
      } else {
        if (typeof window !== 'undefined') {
          this.logout();
          if (window.location.pathname.startsWith('/app') || window.location.pathname.startsWith('/admin')) {
            window.location.href = '/login';
          }
        }
      }
    }

    if (!res.ok) {
      let errorBody: any = {};
      try {
        errorBody = await res.json();
      } catch (e) {
        // Not JSON
      }

      const msg = errorBody.detail || errorBody.error?.message || `API Error: ${res.status} ${res.statusText}`;
      const error = new Error(msg);
      (error as any).response = errorBody;
      (error as any).status = res.status;
      throw error;
    }

    if (res.status === 204) {
      return {} as T;
    }

    return validateApiPayload<T>(await res.json());
  }

  // Auth
  async login(email: string, password: string) {
    const data = await this.request<{ access: string; refresh: string }>('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.access);
    this.setRefreshToken(data.refresh);
    return data;
  }

  async register(payload: { email: string; password: string; first_name: string; last_name: string; account_type?: 'USER' | 'GYM_OWNER' | 'TRAINER' }) {
    const data = await this.request<{ user: any; tokens: { access: string; refresh: string } }>('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    this.setToken(data.tokens.access);
    this.setRefreshToken(data.tokens.refresh);
    return data;
  }

  async getMe() {
    return this.request<any>('/auth/me/');
  }

  async updateMe(payload: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    avatar_url?: string | null;
    profile?: {
      date_of_birth?: string | null;
      height_cm?: number | null;
      weight_kg?: number | null;
      sex?: string;
      activity_level?: string;
      fitness_goal?: string;
      unit_preference?: string;
      timezone?: string;
      bio?: string;
    };
  }) {
    return this.request<any>('/auth/me/', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  async changePassword(old_password: string, new_password: string) {
    return this.request<{ detail: string }>('/auth/change-password/', {
      method: 'POST',
      body: JSON.stringify({ old_password, new_password }),
    });
  }

  // Always resolves with a generic message, even for unknown emails, so the
  // endpoint can't be used to probe which addresses have an account.
  async requestPasswordReset(email: string) {
    return this.request<{ detail: string }>('/auth/password-reset/', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async confirmPasswordReset(email: string, code: string, new_password: string) {
    return this.request<{ detail: string }>('/auth/password-reset/confirm/', {
      method: 'POST',
      body: JSON.stringify({ email, code, new_password }),
    });
  }

  // Permanently deletes the signed-in account. Backend returns 400 with a
  // `password` field error for a wrong password, and 409 with `detail` when
  // the account still owns data (e.g. a gym) other members depend on.
  async deleteAccount(password: string) {
    return this.request<{ detail?: string }>('/auth/delete-account/', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  }

  // Returns the raw PDF bytes of the user's data export. Bypasses request(),
  // which always parses JSON.
  async exportUserDataPdf(): Promise<Blob> {
    const url = `${API_BASE_URL}/auth/export-data/`;
    const res = await fetch(url, {
      headers: {
        Accept: 'application/pdf',
        'X-API-Version': '1',
        ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      },
    });
    if (!res.ok) {
      throw new Error(`API Error: ${res.status} ${res.statusText}`);
    }
    return res.blob();
  }

  // Gyms & Memberships
  async getGyms() {
    return this.request<any>('/gyms/');
  }

  async createGym(payload: {
    name: string;
    description?: string;
    address?: string;
    city?: string;
    phone?: string;
    email?: string;
    logo_url?: string;
    business_type?: string;
    website?: string;
    country?: string;
    state?: string;
    postal_code?: string;
    facilities?: { groups: { category: string; items: { id: string; label: string; selected: boolean }[] }[]; custom: string[] };
    branches?: GymBranchWritePayload[];
  }) {
    return this.request<any>('/gyms/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateGym(gymId: string, payload: Partial<{
    name: string;
    description: string;
    address: string;
    city: string;
    phone: string;
    email: string;
    logo_url: string | null;
    business_type: string;
    website: string;
    country: string;
    state: string;
    postal_code: string;
    facilities: { groups: { category: string; items: { id: string; label: string; selected: boolean }[] }[]; custom: string[] };
  }>) {
    return this.request<any>(`/gyms/${gymId}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  async createGymBranch(payload: GymBranchWritePayload & { gym: string }) {
    return this.request<any>('/gym-branches/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateGymBranch(branchId: string, payload: Partial<GymBranchWritePayload>) {
    return this.request<any>(`/gym-branches/${branchId}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  async deleteGymBranch(branchId: string) {
    return this.request<any>(`/gym-branches/${branchId}/`, {
      method: 'DELETE',
    });
  }

  async setGymBranchAsMain(branchId: string) {
    return this.request<any>(`/gym-branches/${branchId}/set-main/`, {
      method: 'POST',
    });
  }

  async getGymOpeningHours(gymId: string) {
    return this.request<any>(`/gyms/${gymId}/opening-hours/`);
  }

  async setGymOpeningHours(gymId: string, days: { day: string; is_open: boolean; open_time: string | null; close_time: string | null }[]) {
    return this.request<any>(`/gyms/${gymId}/opening-hours/`, {
      method: 'PUT',
      body: JSON.stringify(days),
    });
  }

  async getGymHolidays(gymId: string) {
    return this.request<any>(`/gym-holidays/?gym_id=${gymId}`);
  }

  async createGymHoliday(payload: { gym: string; date: string; label: string }) {
    return this.request<any>('/gym-holidays/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async deleteGymHoliday(holidayId: string) {
    return this.request<any>(`/gym-holidays/${holidayId}/`, {
      method: 'DELETE',
    });
  }

  async getMembers(gymId?: string) {
    const query = gymId ? `?gym_id=${gymId}` : '';
    return this.request<any>(`/memberships/${query}`);
  }

  async updateMembership(membershipId: string, updates: Record<string, unknown>) {
    return this.request<any>(`/memberships/${membershipId}/`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async suspendMembership(membershipId: string, reason?: string) {
    return this.request<any>(`/memberships/${membershipId}/suspend/`, {
      method: 'POST',
      body: JSON.stringify({ reason: reason || '' }),
    });
  }

  async reactivateMembership(membershipId: string) {
    return this.request<any>(`/memberships/${membershipId}/reactivate/`, {
      method: 'POST',
    });
  }

  async removeMembership(membershipId: string, reason?: string) {
    return this.request<any>(`/memberships/${membershipId}/remove/`, {
      method: 'POST',
      body: JSON.stringify({ reason: reason || '' }),
    });
  }

  async leaveGym(membershipId: string) {
    return this.request<any>(`/memberships/${membershipId}/`, {
      method: 'DELETE',
    });
  }

  async getTrainerClients(gymId?: string) {
    const query = gymId ? `?gym_id=${gymId}` : '';
    return this.request<any>(`/trainer-clients/${query}`);
  }

  async assignTrainerToClient(trainerMembershipId: string, clientMembershipId: string) {
    return this.request<any>('/trainer-clients/', {
      method: 'POST',
      body: JSON.stringify({ trainer_membership: trainerMembershipId, client_membership: clientMembershipId }),
    });
  }

  async unassignTrainerFromClient(assignmentId: string) {
    return this.request<any>(`/trainer-clients/${assignmentId}/`, {
      method: 'DELETE',
    });
  }

  async getInvitations(gymId: string) {
    return this.request<any>(`/invitations/?gym_id=${gymId}`);
  }

  async createInvitation(gymId: string, email: string, role: string, branchId?: string | null) {
    return this.request<any>('/invitations/', {
      method: 'POST',
      body: JSON.stringify({ gym: gymId, email, role, branch: branchId || null }),
    });
  }

  async revokeInvitation(invitationId: string) {
    return this.request<any>(`/invitations/${invitationId}/revoke/`, {
      method: 'POST',
    });
  }

  async acceptInvitation(token: string) {
    return this.request<any>(`/invitations/${token}/accept/`, {
      method: 'POST',
    });
  }

  async declineInvitation(token: string) {
    return this.request<any>(`/invitations/${token}/decline/`, {
      method: 'POST',
    });
  }

  // Browse all gyms (not just the caller's own) for self-service joining.
  async getGymDirectory(search?: string) {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.request<any>(`/gyms/directory/${query}`);
  }

  // Returns a GymMembership (201, instant join) or a GymJoinRequest (202,
  // pending owner approval) depending on the gym's allow_open_join setting.
  async joinGym(gymId: string, branchId?: string | null) {
    return this.request<any>('/memberships/join/', {
      method: 'POST',
      body: JSON.stringify({ gym: gymId, branch: branchId || null }),
    });
  }

  async getMyJoinRequests() {
    return this.request<any>('/join-requests/');
  }

  async getJoinRequests(gymId: string) {
    return this.request<any>(`/join-requests/?gym_id=${gymId}`);
  }

  async cancelJoinRequest(joinRequestId: string) {
    return this.request<any>(`/join-requests/${joinRequestId}/`, {
      method: 'DELETE',
    });
  }

  async approveJoinRequest(joinRequestId: string) {
    return this.request<any>(`/join-requests/${joinRequestId}/approve/`, {
      method: 'POST',
    });
  }

  async rejectJoinRequest(joinRequestId: string, reason?: string) {
    return this.request<any>(`/join-requests/${joinRequestId}/reject/`, {
      method: 'POST',
      body: JSON.stringify({ reason: reason || '' }),
    });
  }

  // Exercises
  async getExercises(params?: { muscle?: string; equipment?: string; search?: string; gym_id?: string }) {
    const query = new URLSearchParams();
    if (params?.muscle) query.append('muscle', params.muscle);
    if (params?.equipment) query.append('equipment', params.equipment);
    if (params?.search) query.append('search', params.search);
    if (params?.gym_id) query.append('gym_id', params.gym_id);
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return this.request<any>(`/exercises/${queryString}`);
  }

  async getMuscleGroups() {
    return this.request<any>('/muscle-groups/');
  }

  async getEquipmentTypes() {
    return this.request<any>('/equipment-types/');
  }

  // Workouts
  async getWorkouts(clientId?: string) {
    const query = clientId ? `?client_id=${clientId}` : '';
    return this.request<any>(`/workouts/sessions/${query}`);
  }

  async getTodaysWorkout(dateStr?: string) {
    const query = dateStr ? `?date=${dateStr}` : '';
    return this.request<any>(`/workouts/sessions/today/${query}`);
  }

  async getWorkoutPlan() {
    return this.request<any>('/workouts/sessions/plan/');
  }

  async extendPlan() {
    const res = await this.request<any>('/workouts/sessions/extend-plan/', { method: 'POST', body: JSON.stringify({}) });
    domainEvents.emit('plan-updated');
    return res;
  }

  async declinePlanExtension() {
    return this.request<any>('/workouts/sessions/decline-plan-extension/', { method: 'POST', body: JSON.stringify({}) });
  }

  async getCardio() {
    return this.request<any>('/workouts/cardio/');
  }

  async logCardio(payload: { date: string; modality: string; duration_minutes: number; intensity?: string; heart_rate?: number }) {
    return this.request<any>('/workouts/cardio/', { method: 'POST', body: JSON.stringify(payload) });
  }

  async createWorkoutSession(sessionData: any) {
    const res = await this.request<any>('/workouts/sessions/', {
      method: 'POST',
      body: JSON.stringify(sessionData),
    });
    domainEvents.emit('workout-completed', {
      program_day_id: sessionData.program_day_id,
      session_id: res?.id,
    });
    return res;
  }

  async deleteWorkoutSession(sessionId: string) {
    const res = await this.request<any>(`/workouts/sessions/${sessionId}/`, {
      method: 'DELETE',
    });
    domainEvents.emit('workout-deleted', { session_id: sessionId });
    return res;
  }

  // Swap the recommended exercise for a routine-exercise slot on a specific program day.
  // Sending the slot's own original `exercise` id as exercise_id reverts the override.
  // Returns the full updated ProgramDay payload (same shape as one entry of plan.days[]).
  async swapExercise(payload: { day_number: number; routine_exercise_id: string; exercise_id: string }) {
    const res = await this.request<any>('/workouts/sessions/swap-exercise/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    domainEvents.emit('plan-updated');
    return res;
  }

  // Manually rewrite one program day's exercise list (sets/reps/rest/RPE/load/notes,
  // plus add/remove/reorder). Scoped to this day only -- does not touch the shared
  // Routine template, which other days may reuse. Returns the updated ProgramDay.
  async editProgramDay(payload: {
    day_number: number;
    exercises: Array<{
      exercise_id: string;
      target_sets: number;
      target_reps: string;
      rest_seconds: number;
      target_rpe?: number | null;
      suggested_weight_kg?: number | null;
      focus?: string;
      notes?: string;
    }>;
  }) {
    const res = await this.request<any>('/workouts/sessions/edit-program-day/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    domainEvents.emit('plan-updated');
    return res;
  }

  async getRoutines() {
    return this.request<any>('/workouts/routines/');
  }

  async createRoutine(routineData: any) {
    return this.request<any>('/workouts/routines/', {
      method: 'POST',
      body: JSON.stringify(routineData),
    });
  }

  async getAssignedWorkouts() {
    return this.request<any>('/assigned-workouts/');
  }

  async assignWorkout(payload: { gym: string; client: string; routine: string; scheduled_date: string }) {
    return this.request<any>('/assigned-workouts/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async postTrainerFeedback(assignedId: string, feedback: string) {
    return this.request<any>(`/assigned-workouts/${assignedId}/feedback/`, {
      method: 'POST',
      body: JSON.stringify({ feedback }),
    });
  }

  // Builds a gym-template Routine and assigns it to a member in one call.
  async createWorkoutPlan(payload: {
    gym: string;
    trainer?: string | null;
    client: string;
    name: string;
    description?: string;
    scheduled_date: string;
    exercises: Array<{
      exercise: string;
      target_sets?: number;
      target_reps?: string;
      rest_seconds?: number;
      target_rpe?: number | null;
      suggested_weight_kg?: number | null;
      focus?: string;
      notes?: string;
    }>;
  }) {
    return this.request<any>('/workouts/plans/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Nutrition
  async getNutrition(dateStr: string = 'today') {
    return this.request<NutritionDayResponse>(`/nutrition/${dateStr}/`);
  }

  async getNutritionHistory(days: number = 30) {
    return this.request<NutritionHistoryResponse>(`/nutrition/history/?days=${days}`);
  }

  // Pass `food` + `servings` or `quantity` to have the server compute macros; otherwise send them explicitly.
  async addMeal(mealData: { meal_type: string; name?: string; food?: string; servings?: number; quantity?: number; calories?: number; protein_g?: number; carbs_g?: number; fat_g?: number; date?: string; idempotency_key?: string }) {
    const res = await this.request<any>('/nutrition/meals/', {
      method: 'POST',
      body: JSON.stringify(mealData),
    });
    domainEvents.emit('nutrition-updated', { date: mealData.date });
    return res;
  }

  async deleteMeal(mealId: string) {
    const res = await this.request<any>(`/nutrition/meals/${mealId}/`, {
      method: 'DELETE',
    });
    domainEvents.emit('nutrition-updated');
    return res;
  }

  async updateMeal(mealId: string, mealData: { name?: string; servings?: number; quantity?: number; calories?: number; protein_g?: number; carbs_g?: number; fat_g?: number }) {
    const res = await this.request<any>(`/nutrition/meals/${mealId}/`, {
      method: 'PATCH',
      body: JSON.stringify(mealData),
    });
    domainEvents.emit('nutrition-updated');
    return res;
  }

  async getRecentFoods() {
    return this.request<RecentFood[]>('/nutrition/recent-foods/');
  }

  async repeatYesterdayMeal(mealType?: string, date?: string) {
    const res = await this.request<{ copied_count: number; meals: any[]; day: any }>('/nutrition/repeat-yesterday/', {
      method: 'POST',
      body: JSON.stringify({ meal_type: mealType, date }),
    });
    domainEvents.emit('nutrition-updated', { date });
    return res;
  }

  async searchFoods(search: string = '') {
    return this.request<Food[]>(`/nutrition/foods/?search=${encodeURIComponent(search)}`);
  }

  async createFood(food: { name: string; serving_label: string; calories: number; protein_g: number; carbs_g: number; fat_g: number }) {
    return this.request<Food>('/nutrition/foods/', {
      method: 'POST',
      body: JSON.stringify(food),
    });
  }

  async getTargets() {
    return this.request<TargetsPayload>('/nutrition/macro-targets/');
  }

  /** Partial edit. With dryRun the server returns the rebalanced result and warnings without saving. */
  async updateTargets(changes: Partial<Record<TargetField, number | null>>, dryRun = false) {
    const res = await this.request<TargetsPayload>('/nutrition/macro-targets/', {
      method: 'PUT',
      body: JSON.stringify({ ...changes, dry_run: dryRun }),
    });
    if (!dryRun) {
      domainEvents.emit('nutrition-updated');
      domainEvents.emit('plan-updated');
    }
    return res;
  }

  async getRecommendedTargets() {
    return this.request<RecommendedTargets>('/nutrition/macro-targets/recommended/');
  }

  async applyRecommendedTargets() {
    const res = await this.request<MacroTarget>('/nutrition/macro-targets/recommended/', { method: 'POST' });
    domainEvents.emit('nutrition-updated');
    domainEvents.emit('plan-updated');
    return res;
  }

  async updateWater(dateStr: string, waterMl: number, idempotencyKey?: string) {
    const res = await this.request<any>(`/nutrition/${dateStr}/`, {
      method: 'PATCH',
      body: JSON.stringify({
        water_consumed_ml: waterMl,
        ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {}),
      }),
    });
    domainEvents.emit('nutrition-updated', { date: dateStr });
    return res;
  }

  // Progress
  async getWeights(clientId?: string, range: DateRangeParams = {}) {
    const params = new URLSearchParams({ ...(clientId ? { client_id: clientId } : {}), ...range });
    return this.request<WeightEntry[] | { results: WeightEntry[] }>(`/progress/weight/${params.toString() ? `?${params}` : ''}`);
  }

  async logWeight(weight_kg: number, body_fat_pct?: number, notes?: string) {
    const today = localDateKey();
    const res = await this.request<any>('/progress/weight/', {
      method: 'POST',
      body: JSON.stringify({ date: today, weight_kg, body_fat_pct, notes: notes || '' }),
    });
    domainEvents.emit('measurement-updated', { date: today });
    return res;
  }

  async getMeasurements(clientId?: string, range: DateRangeParams = {}) {
    const params = new URLSearchParams({ ...(clientId ? { client_id: clientId } : {}), ...range });
    return this.request<BodyMeasurement[] | { results: BodyMeasurement[] }>(`/progress/measurements/${params.toString() ? `?${params}` : ''}`);
  }

  async getMeasurementSummary(clientId?: string) {
    const params = new URLSearchParams(clientId ? { client_id: clientId } : {});
    return this.request<any>(`/progress/measurements/summary/${params.toString() ? `?${params}` : ''}`);
  }

  async compareMeasurements(dateA: string, dateB: string) {
    const params = new URLSearchParams({ date_a: dateA, date_b: dateB });
    return this.request<any>(`/progress/measurements/compare/?${params.toString()}`);
  }

  async logMeasurement(data: Record<string, any>) {
    const res = await this.request<any>('/progress/measurements/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    domainEvents.emit('measurement-updated', { date: data.date });
    return res;
  }

  async updateMeasurement(id: string, data: Record<string, any>) {
    const res = await this.request<any>(`/progress/measurements/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    domainEvents.emit('measurement-updated', { date: data.date });
    return res;
  }

  async deleteMeasurement(id: string) {
    const res = await this.request<any>(`/progress/measurements/${id}/`, {
      method: 'DELETE',
    });
    domainEvents.emit('measurement-updated');
    return res;
  }

  async getPersonalRecords(clientId?: string) {
    const query = clientId ? `?client_id=${clientId}` : '';
    return this.request<any>(`/progress/prs/${query}`);
  }

  async getPersonalRecordTrend(exerciseId: string, clientId?: string) {
    const params = new URLSearchParams({ exercise_id: exerciseId, ...(clientId ? { client_id: clientId } : {}) });
    return this.request<{ exercise_id: string; trend: PrTrendPoint[] }>(`/progress/pr-trend/?${params}`);
  }

  // Daily Lifestyle, Steps & Sleep Log
  async getDailyLogs(clientId?: string, range: DateRangeParams = {}) {
    const params = new URLSearchParams({ ...(clientId ? { client_id: clientId } : {}), ...range });
    return this.request<unknown>(`/progress/daily/${params.toString() ? `?${params}` : ''}`);
  }

  async getDailyLogForDate(dateStr: string) {
    const res = await this.request<any>(`/progress/daily/?date=${dateStr}`);
    const list = Array.isArray(res) ? res : (res?.results || []);
    return list.length > 0 ? list[0] : null;
  }

  async logDaily(data: {
    date?: string;
    steps?: number | null;
    sleep_hours?: number | null;
    sleep_quality?: number | null;
    energy_level?: number | null;
    recovery_notes?: string;
  }) {
    const today = localDateKey();
    const date = data.date || today;
    const res = await this.request<any>('/progress/daily/', {
      method: 'POST',
      body: JSON.stringify({
        date,
        steps: data.steps != null ? Number(data.steps) : null,
        sleep_hours: data.sleep_hours != null ? Number(data.sleep_hours) : null,
        sleep_quality: data.sleep_quality != null ? Number(data.sleep_quality) : null,
        energy_level: data.energy_level != null ? Number(data.energy_level) : null,
        recovery_notes: data.recovery_notes || '',
      }),
    });
    domainEvents.emit('daily-log-updated', { date });
    return res;
  }


  // Notifications
  async getNotifications() {
    return this.request<any>('/notifications/');
  }

  async markNotificationRead(id: string) {
    return this.request<any>(`/notifications/${id}/read/`, {
      method: 'PATCH',
    });
  }

  // Audit Logs
  async getAuditLogs(gymId: string, resourceId?: string) {
    const query = resourceId ? `&resource_id=${resourceId}` : '';
    return this.request<any>(`/audit-logs/?gym_id=${gymId}${query}`);
  }

  // Analytics & Journey
  async getDashboardStats() {
    return this.request<any>('/analytics/dashboard/');
  }

  async getJourneyPacingStatus() {
    return this.request<any>('/analytics/journey-status/');
  }

  async getJourneyHistory() {
    return this.request<any>('/workouts/sessions/journey-history/');
  }

  async getJourneyDetail(id: string) {
    return this.request<JourneyDetail>(`/workouts/sessions/journey/${id}/`);
  }

  // Guided Plan Builder
  async getBlueprints() {
    return this.request<{ blueprints: Blueprint[] }>('/plans/blueprints/');
  }

  async getTrainingSplits(params?: { daysPerWeek?: number; equipmentLevel?: string }) {
    const query = new URLSearchParams();
    if (params?.daysPerWeek) query.set('days_per_week', String(params.daysPerWeek));
    if (params?.equipmentLevel) query.set('equipment_level', params.equipmentLevel);
    return this.request<{ splits: TrainingSplit[] }>(`/plans/splits/${query.toString() ? `?${query}` : ''}`);
  }

  async previewPlan(payload: PlanRequest) {
    return this.request<PlanRoadmap>('/plans/preview/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async createPlan(payload: PlanRequest) {
    const res = await this.request<CreatePlanResponse>('/plans/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    domainEvents.emit('plan-updated');
    return res;
  }

  async recommendGoalWeight(payload: { mode: JourneyMode; current_weight_kg: number; height_cm: number; duration_days: number }) {
    return this.request<{ goal_weight_kg: number }>('/plans/recommended-goal-weight/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Super Admin Endpoints
  async getAdminUsers() {
    return this.request<any[]>('/admin/users/');
  }

  async getAdminRoles() {
    return this.request<Array<{ label: string; value: string; code: string; source?: string }>>('/admin/roles/');
  }

  async getAdminUserDetail(userId: string | number) {
    return this.request<any>(`/admin/users/${userId}/`);
  }

  async updateAdminUserStatus(userId: string | number, status: string, reason?: string) {
    return this.request<{ success: boolean; id: string; status: string }>(`/admin/users/${userId}/`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reason }),
    });
  }

  async updateAdminUser(userId: string | number, payload: Record<string, unknown>) {
    return this.request<any>(`/admin/users/${userId}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }
}

export const api = new ApiClient();

