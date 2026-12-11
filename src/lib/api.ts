import {
  parsePaginatedResponse,
  type DateRangeParams,
  type PaginatedResponse,
} from '@fitlog/shared';
import type {
  AssignedWorkout,
  AuditLog,
  Blueprint,
  BodyMeasurement,
  CardioEntry,
  CreatePlanResponse,
  DailyLog,
  DashboardStats,
  Exercise,
  Food,
  Gym,
  GymBranchData,
  GymDirectoryEntry,
  GymHolidayEntry,
  GymInvitation,
  GymJoinRequest,
  GymMembership,
  GymOpeningHoursEntry,
  JourneyDetail,
  JourneyHistoryEntry,
  JourneyMode,
  JourneyPacingData,
  MacroTarget,
  MealEntry,
  MeasurementCompareResponse,
  MeasurementSummaryData,
  NutritionDay,
  NutritionDayResponse,
  NutritionHistoryResponse,
  PersonalRecord,
  PlanRequest,
  PlanRoadmap,
  PlanState,
  ProgramDay,
  RecentFood,
  RecommendedTargets,
  Routine,
  TargetField,
  TargetsPayload,
  TrainerClientAssignment,
  TrainingSplit,
  UpdatePlanWeekdaysResponse,
  User,
  WeightEntry,
  WorkoutPlanResponse,
  WorkoutPlanProgram,
  WorkoutSession,
} from './types';

export interface TodayWorkoutResponse {
  program: WorkoutPlanProgram | null;
  plan_state?: PlanState;
  is_pre_start?: boolean;
  days_until_start?: number;
  today: ProgramDay | null;
  upcoming_start_day?: ProgramDay | null;
}
import type { AdminUser, AdminUserDetail } from '@/components/admin/adminTypes';
import { localDateKey } from './date';
import { domainEvents } from './events';
import { HttpClient, HttpError } from './httpClient';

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

class ApiClient {
  private http = new HttpClient();

  setToken(token: string | null) {
    this.http.setToken(token);
  }

  setRefreshToken(token: string | null) {
    this.http.setRefreshToken(token);
  }

  getToken(): string | null {
    return this.http.getToken();
  }

  logout() {
    this.http.logout();
  }

  // Auth
  async login(email: string, password: string) {
    const data = await this.http.request<{ access: string; refresh: string }>('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.access);
    this.setRefreshToken(data.refresh);
    return data;
  }

  async register(payload: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    account_type?: 'USER' | 'GYM_OWNER' | 'TRAINER';
  }) {
    const data = await this.http.request<{
      user: User;
      tokens: { access: string; refresh: string };
    }>('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    this.setToken(data.tokens.access);
    this.setRefreshToken(data.tokens.refresh);
    return data;
  }

  async getMe(): Promise<User> {
    return this.http.request<User>('/auth/me/');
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
  }): Promise<User> {
    return this.http.request<User>('/auth/me/', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  async changePassword(old_password: string, new_password: string) {
    return this.http.request<{ detail: string }>('/auth/change-password/', {
      method: 'POST',
      body: JSON.stringify({ old_password, new_password }),
    });
  }

  // Always resolves with a generic message, even for unknown emails, so the
  // endpoint can't be used to probe which addresses have an account.
  async requestPasswordReset(email: string) {
    return this.http.request<{ detail: string }>('/auth/password-reset/', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async confirmPasswordReset(email: string, code: string, new_password: string) {
    return this.http.request<{ detail: string }>('/auth/password-reset/confirm/', {
      method: 'POST',
      body: JSON.stringify({ email, code, new_password }),
    });
  }

  // Permanently deletes the signed-in account. Backend returns 400 with a
  // `password` field error for a wrong password, and 409 with `detail` when
  // the account still owns data (e.g. a gym) other members depend on.
  async deleteAccount(password: string) {
    return this.http.request<{ detail?: string }>('/auth/delete-account/', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  }

  // Returns the raw PDF bytes of the user's data export. Bypasses request(),
  // which always parses JSON.
  async exportUserDataPdf(): Promise<Blob> {
    const res = await this.http.requestRaw('/auth/export-data/', {
      headers: { Accept: 'application/pdf' },
    });
    if (!res.ok) {
      throw new HttpError(`API Error: ${res.status} ${res.statusText}`, res.status, {});
    }
    return res.blob();
  }

  // Gyms & Memberships
  async getGyms(): Promise<PaginatedResponse<Gym>> {
    return parsePaginatedResponse<Gym>(await this.http.request<unknown>('/gyms/'));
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
    facilities?: {
      groups: {
        category: string;
        items: { id: string; label: string; selected: boolean }[];
      }[];
      custom: string[];
    };
    branches?: GymBranchWritePayload[];
  }): Promise<Gym> {
    return this.http.request<Gym>('/gyms/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateGym(
    gymId: string,
    payload: Partial<{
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
      facilities: {
        groups: {
          category: string;
          items: { id: string; label: string; selected: boolean }[];
        }[];
        custom: string[];
      };
    }>,
  ): Promise<Gym> {
    return this.http.request<Gym>(`/gyms/${gymId}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  async createGymBranch(payload: GymBranchWritePayload & { gym: string }): Promise<GymBranchData> {
    return this.http.request<GymBranchData>('/gym-branches/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateGymBranch(
    branchId: string,
    payload: Partial<GymBranchWritePayload>,
  ): Promise<GymBranchData> {
    return this.http.request<GymBranchData>(`/gym-branches/${branchId}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  async deleteGymBranch(branchId: string): Promise<Record<string, never>> {
    return this.http.request<Record<string, never>>(`/gym-branches/${branchId}/`, {
      method: 'DELETE',
    });
  }

  async setGymBranchAsMain(branchId: string): Promise<GymBranchData> {
    return this.http.request<GymBranchData>(`/gym-branches/${branchId}/set-main/`, {
      method: 'POST',
    });
  }

  async getGymOpeningHours(gymId: string): Promise<GymOpeningHoursEntry[]> {
    return this.http.request<GymOpeningHoursEntry[]>(`/gyms/${gymId}/opening-hours/`);
  }

  async setGymOpeningHours(
    gymId: string,
    days: { day: string; is_open: boolean; open_time: string | null; close_time: string | null }[],
  ): Promise<GymOpeningHoursEntry[]> {
    return this.http.request<GymOpeningHoursEntry[]>(`/gyms/${gymId}/opening-hours/`, {
      method: 'PUT',
      body: JSON.stringify(days),
    });
  }

  async getGymHolidays(gymId: string): Promise<PaginatedResponse<GymHolidayEntry>> {
    return parsePaginatedResponse<GymHolidayEntry>(
      await this.http.request<unknown>(`/gym-holidays/?gym_id=${gymId}`),
    );
  }

  async createGymHoliday(payload: {
    gym: string;
    date: string;
    label: string;
  }): Promise<GymHolidayEntry> {
    return this.http.request<GymHolidayEntry>('/gym-holidays/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async deleteGymHoliday(holidayId: string): Promise<Record<string, never>> {
    return this.http.request<Record<string, never>>(`/gym-holidays/${holidayId}/`, {
      method: 'DELETE',
    });
  }

  async getMembers(gymId?: string): Promise<PaginatedResponse<GymMembership>> {
    const query = gymId ? `?gym_id=${gymId}` : '';
    return parsePaginatedResponse<GymMembership>(
      await this.http.request<unknown>(`/memberships/${query}`),
    );
  }

  async suspendMembership(membershipId: string, reason?: string): Promise<GymMembership> {
    return this.http.request<GymMembership>(`/memberships/${membershipId}/suspend/`, {
      method: 'POST',
      body: JSON.stringify({ reason: reason || '' }),
    });
  }

  async reactivateMembership(membershipId: string): Promise<GymMembership> {
    return this.http.request<GymMembership>(`/memberships/${membershipId}/reactivate/`, {
      method: 'POST',
    });
  }

  async removeMembership(membershipId: string, reason?: string): Promise<GymMembership> {
    return this.http.request<GymMembership>(`/memberships/${membershipId}/remove/`, {
      method: 'POST',
      body: JSON.stringify({ reason: reason || '' }),
    });
  }

  async getTrainerClients(gymId?: string): Promise<PaginatedResponse<TrainerClientAssignment>> {
    const query = gymId ? `?gym_id=${gymId}` : '';
    return parsePaginatedResponse<TrainerClientAssignment>(
      await this.http.request<unknown>(`/trainer-clients/${query}`),
    );
  }

  async assignTrainerToClient(
    trainerMembershipId: string,
    clientMembershipId: string,
  ): Promise<TrainerClientAssignment> {
    return this.http.request<TrainerClientAssignment>('/trainer-clients/', {
      method: 'POST',
      body: JSON.stringify({
        trainer_membership: trainerMembershipId,
        client_membership: clientMembershipId,
      }),
    });
  }

  async unassignTrainerFromClient(assignmentId: string): Promise<Record<string, never>> {
    return this.http.request<Record<string, never>>(`/trainer-clients/${assignmentId}/`, {
      method: 'DELETE',
    });
  }

  async getInvitations(gymId: string): Promise<PaginatedResponse<GymInvitation>> {
    return parsePaginatedResponse<GymInvitation>(
      await this.http.request<unknown>(`/invitations/?gym_id=${gymId}`),
    );
  }

  async createInvitation(
    gymId: string,
    email: string,
    role: string,
    branchId?: string | null,
  ): Promise<GymInvitation> {
    return this.http.request<GymInvitation>('/invitations/', {
      method: 'POST',
      body: JSON.stringify({ gym: gymId, email, role, branch: branchId || null }),
    });
  }

  async revokeInvitation(invitationId: string): Promise<GymInvitation> {
    return this.http.request<GymInvitation>(`/invitations/${invitationId}/revoke/`, {
      method: 'POST',
    });
  }

  async acceptInvitation(token: string): Promise<GymMembership> {
    return this.http.request<GymMembership>(`/invitations/${token}/accept/`, {
      method: 'POST',
    });
  }

  // Browse all gyms (not just the caller's own) for self-service joining.
  async getGymDirectory(search?: string): Promise<PaginatedResponse<GymDirectoryEntry>> {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return parsePaginatedResponse<GymDirectoryEntry>(
      await this.http.request<unknown>(`/gyms/directory/${query}`),
    );
  }

  // Returns a GymMembership (201, instant join) or a GymJoinRequest (202,
  // pending owner approval) depending on the gym's allow_open_join setting.
  async joinGym(gymId: string, branchId?: string | null): Promise<GymMembership | GymJoinRequest> {
    return this.http.request<GymMembership | GymJoinRequest>('/memberships/join/', {
      method: 'POST',
      body: JSON.stringify({ gym: gymId, branch: branchId || null }),
    });
  }

  async getMyJoinRequests(): Promise<PaginatedResponse<GymJoinRequest>> {
    return parsePaginatedResponse<GymJoinRequest>(
      await this.http.request<unknown>('/join-requests/'),
    );
  }

  async getJoinRequests(gymId: string): Promise<PaginatedResponse<GymJoinRequest>> {
    return parsePaginatedResponse<GymJoinRequest>(
      await this.http.request<unknown>(`/join-requests/?gym_id=${gymId}`),
    );
  }

  async cancelJoinRequest(joinRequestId: string): Promise<Record<string, never>> {
    return this.http.request<Record<string, never>>(`/join-requests/${joinRequestId}/`, {
      method: 'DELETE',
    });
  }

  async approveJoinRequest(joinRequestId: string): Promise<GymJoinRequest> {
    return this.http.request<GymJoinRequest>(`/join-requests/${joinRequestId}/approve/`, {
      method: 'POST',
    });
  }

  async rejectJoinRequest(joinRequestId: string, reason?: string): Promise<GymJoinRequest> {
    return this.http.request<GymJoinRequest>(`/join-requests/${joinRequestId}/reject/`, {
      method: 'POST',
      body: JSON.stringify({ reason: reason || '' }),
    });
  }

  // Exercises
  async getExercises(params?: {
    muscle?: string;
    equipment?: string;
    search?: string;
    gym_id?: string;
  }): Promise<PaginatedResponse<Exercise>> {
    const query = new URLSearchParams();
    if (params?.muscle) query.append('muscle', params.muscle);
    if (params?.equipment) query.append('equipment', params.equipment);
    if (params?.search) query.append('search', params.search);
    if (params?.gym_id) query.append('gym_id', params.gym_id);
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return parsePaginatedResponse<Exercise>(
      await this.http.request<unknown>(`/exercises/${queryString}`),
    );
  }

  // Workouts
  async getWorkouts(clientId?: string): Promise<PaginatedResponse<WorkoutSession>> {
    const query = clientId ? `?client_id=${clientId}` : '';
    return parsePaginatedResponse<WorkoutSession>(
      await this.http.request<unknown>(`/workouts/sessions/${query}`),
    );
  }

  async getTodaysWorkout(dateStr?: string): Promise<TodayWorkoutResponse> {
    const query = dateStr ? `?date=${dateStr}` : '';
    return this.http.request<TodayWorkoutResponse>(`/workouts/sessions/today/${query}`);
  }

  async getWorkoutPlan(): Promise<WorkoutPlanResponse> {
    return this.http.request<WorkoutPlanResponse>('/workouts/sessions/plan/');
  }

  async extendPlan(): Promise<WorkoutPlanResponse> {
    const res = await this.http.request<WorkoutPlanResponse>(
      '/workouts/sessions/extend-plan/',
      { method: 'POST', body: JSON.stringify({}) },
    );
    domainEvents.emit('plan-updated');
    return res;
  }

  async declinePlanExtension(): Promise<{ detail?: string }> {
    return this.http.request<{ detail?: string }>('/workouts/sessions/decline-plan-extension/', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  }

  async updatePlanWeekdays(weekdays: number[]): Promise<UpdatePlanWeekdaysResponse> {
    const res = await this.http.request<UpdatePlanWeekdaysResponse>(
      '/workouts/sessions/update-plan-weekdays/',
      { method: 'POST', body: JSON.stringify({ weekdays }) },
    );
    domainEvents.emit('plan-updated');
    return res;
  }

  async getCardio(): Promise<PaginatedResponse<CardioEntry>> {
    return parsePaginatedResponse<CardioEntry>(
      await this.http.request<unknown>('/workouts/cardio/'),
    );
  }

  async logCardio(payload: {
    date: string;
    modality: string;
    duration_minutes: number;
    intensity?: string;
    heart_rate?: number;
  }): Promise<CardioEntry> {
    return this.http.request<CardioEntry>('/workouts/cardio/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async createWorkoutSession(
    sessionData: Record<string, unknown> & { program_day_id?: string | null },
  ): Promise<WorkoutSession> {
    const res = await this.http.request<WorkoutSession>('/workouts/sessions/', {
      method: 'POST',
      body: JSON.stringify(sessionData),
    });
    domainEvents.emit('workout-completed', {
      program_day_id: sessionData.program_day_id ?? undefined,
      session_id: res?.id,
    });
    return res;
  }

  // Swap the recommended exercise for a routine-exercise slot on a specific program day.
  // Sending the slot's own original `exercise` id as exercise_id reverts the override.
  // Returns the full updated ProgramDay payload (same shape as one entry of plan.days[]).
  async swapExercise(payload: {
    day_number: number;
    routine_exercise_id: string;
    exercise_id: string;
  }): Promise<ProgramDay> {
    const res = await this.http.request<ProgramDay>('/workouts/sessions/swap-exercise/', {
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
  }): Promise<ProgramDay> {
    const res = await this.http.request<ProgramDay>('/workouts/sessions/edit-program-day/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    domainEvents.emit('plan-updated');
    return res;
  }

  async getRoutines(): Promise<PaginatedResponse<Routine>> {
    return parsePaginatedResponse<Routine>(
      await this.http.request<unknown>('/workouts/routines/'),
    );
  }

  async createRoutine(routineData: {
    name: string;
    description?: string;
    exercises: Array<{
      exercise: string;
      order: number;
      target_sets: number;
      target_reps: string;
      rest_seconds: number;
      notes?: string;
    }>;
  }): Promise<Routine> {
    return this.http.request<Routine>('/workouts/routines/', {
      method: 'POST',
      body: JSON.stringify(routineData),
    });
  }

  async getAssignedWorkouts(): Promise<PaginatedResponse<AssignedWorkout>> {
    return parsePaginatedResponse<AssignedWorkout>(
      await this.http.request<unknown>('/assigned-workouts/'),
    );
  }

  async assignWorkout(payload: {
    gym: string;
    client: string;
    routine: string;
    scheduled_date: string;
  }): Promise<AssignedWorkout> {
    return this.http.request<AssignedWorkout>('/assigned-workouts/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async postTrainerFeedback(assignedId: string, feedback: string): Promise<AssignedWorkout> {
    return this.http.request<AssignedWorkout>(`/assigned-workouts/${assignedId}/feedback/`, {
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
  }): Promise<AssignedWorkout> {
    return this.http.request<AssignedWorkout>('/workouts/plans/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Nutrition
  async getNutrition(dateStr: string = 'today') {
    return this.http.request<NutritionDayResponse>(`/nutrition/${dateStr}/`);
  }

  async getNutritionHistory(days: number = 30) {
    return this.http.request<NutritionHistoryResponse>(`/nutrition/history/?days=${days}`);
  }

  // Pass `food` + `servings` or `quantity` to have the server compute macros; otherwise send them explicitly.
  async addMeal(mealData: {
    meal_type: string;
    name?: string;
    food?: string;
    servings?: number;
    quantity?: number;
    calories?: number;
    protein_g?: number;
    carbs_g?: number;
    fat_g?: number;
    date?: string;
    idempotency_key?: string;
  }): Promise<MealEntry> {
    const res = await this.http.request<MealEntry>('/nutrition/meals/', {
      method: 'POST',
      body: JSON.stringify(mealData),
    });
    domainEvents.emit('nutrition-updated', { date: mealData.date });
    return res;
  }

  async deleteMeal(mealId: string): Promise<Record<string, never>> {
    const res = await this.http.request<Record<string, never>>(`/nutrition/meals/${mealId}/`, {
      method: 'DELETE',
    });
    domainEvents.emit('nutrition-updated');
    return res;
  }

  async updateMeal(
    mealId: string,
    mealData: {
      name?: string;
      servings?: number;
      quantity?: number;
      calories?: number;
      protein_g?: number;
      carbs_g?: number;
      fat_g?: number;
    },
  ): Promise<MealEntry> {
    const res = await this.http.request<MealEntry>(`/nutrition/meals/${mealId}/`, {
      method: 'PATCH',
      body: JSON.stringify(mealData),
    });
    domainEvents.emit('nutrition-updated');
    return res;
  }

  async getRecentFoods() {
    return this.http.request<RecentFood[]>('/nutrition/recent-foods/');
  }

  async repeatYesterdayMeal(mealType?: string, date?: string) {
    const res = await this.http.request<{
      copied_count: number;
      meals: MealEntry[];
      day: NutritionDay;
    }>('/nutrition/repeat-yesterday/', {
      method: 'POST',
      body: JSON.stringify({ meal_type: mealType, date }),
    });
    domainEvents.emit('nutrition-updated', { date });
    return res;
  }

  async searchFoods(search: string = '') {
    return this.http.request<Food[]>(`/nutrition/foods/?search=${encodeURIComponent(search)}`);
  }

  async createFood(food: {
    name: string;
    serving_label: string;
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  }) {
    return this.http.request<Food>('/nutrition/foods/', {
      method: 'POST',
      body: JSON.stringify(food),
    });
  }

  async getTargets() {
    return this.http.request<TargetsPayload>('/nutrition/macro-targets/');
  }

  /** Partial edit. With dryRun the server returns the rebalanced result and warnings without saving. */
  async updateTargets(changes: Partial<Record<TargetField, number | null>>, dryRun = false) {
    const res = await this.http.request<TargetsPayload>('/nutrition/macro-targets/', {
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
    return this.http.request<RecommendedTargets>('/nutrition/macro-targets/recommended/');
  }

  async applyRecommendedTargets() {
    const res = await this.http.request<MacroTarget>('/nutrition/macro-targets/recommended/', {
      method: 'POST',
    });
    domainEvents.emit('nutrition-updated');
    domainEvents.emit('plan-updated');
    return res;
  }

  async updateWater(dateStr: string, waterMl: number, idempotencyKey?: string): Promise<NutritionDay> {
    const res = await this.http.request<NutritionDay>(`/nutrition/${dateStr}/`, {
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
    return this.http.request<WeightEntry[] | { results: WeightEntry[] }>(
      `/progress/weight/${params.toString() ? `?${params}` : ''}`,
    );
  }

  async logWeight(weight_kg: number, body_fat_pct?: number, notes?: string): Promise<WeightEntry> {
    const today = localDateKey();
    const res = await this.http.request<WeightEntry>('/progress/weight/', {
      method: 'POST',
      body: JSON.stringify({ date: today, weight_kg, body_fat_pct, notes: notes || '' }),
    });
    domainEvents.emit('measurement-updated', { date: today });
    return res;
  }

  async getMeasurements(clientId?: string, range: DateRangeParams = {}) {
    const params = new URLSearchParams({ ...(clientId ? { client_id: clientId } : {}), ...range });
    return this.http.request<BodyMeasurement[] | { results: BodyMeasurement[] }>(
      `/progress/measurements/${params.toString() ? `?${params}` : ''}`,
    );
  }

  async getMeasurementSummary(clientId?: string): Promise<MeasurementSummaryData> {
    const params = new URLSearchParams(clientId ? { client_id: clientId } : {});
    return this.http.request<MeasurementSummaryData>(
      `/progress/measurements/summary/${params.toString() ? `?${params}` : ''}`,
    );
  }

  async compareMeasurements(dateA: string, dateB: string): Promise<MeasurementCompareResponse> {
    const params = new URLSearchParams({ date_a: dateA, date_b: dateB });
    return this.http.request<MeasurementCompareResponse>(
      `/progress/measurements/compare/?${params.toString()}`,
    );
  }

  async logMeasurement(data: Record<string, unknown> & { date?: string }): Promise<BodyMeasurement> {
    const res = await this.http.request<BodyMeasurement>('/progress/measurements/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    domainEvents.emit('measurement-updated', { date: data.date });
    return res;
  }

  async updateMeasurement(
    id: string,
    data: Record<string, unknown> & { date?: string },
  ): Promise<BodyMeasurement> {
    const res = await this.http.request<BodyMeasurement>(`/progress/measurements/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    domainEvents.emit('measurement-updated', { date: data.date });
    return res;
  }

  async deleteMeasurement(id: string): Promise<Record<string, never>> {
    const res = await this.http.request<Record<string, never>>(`/progress/measurements/${id}/`, {
      method: 'DELETE',
    });
    domainEvents.emit('measurement-updated');
    return res;
  }

  async getPersonalRecords(clientId?: string): Promise<PaginatedResponse<PersonalRecord>> {
    const query = clientId ? `?client_id=${clientId}` : '';
    return parsePaginatedResponse<PersonalRecord>(
      await this.http.request<unknown>(`/progress/prs/${query}`),
    );
  }

  // Daily Lifestyle, Steps & Sleep Log
  async getDailyLogForDate(dateStr: string): Promise<DailyLog | null> {
    const res = parsePaginatedResponse<DailyLog>(
      await this.http.request<unknown>(`/progress/daily/?date=${dateStr}`),
    );
    return res.results.length > 0 ? res.results[0] : null;
  }

  async logDaily(data: {
    date?: string;
    steps?: number | null;
    sleep_hours?: number | null;
    sleep_quality?: number | null;
    energy_level?: number | null;
    recovery_notes?: string;
  }): Promise<DailyLog> {
    const today = localDateKey();
    const date = data.date || today;
    const res = await this.http.request<DailyLog>('/progress/daily/', {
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

  // Audit Logs
  async getAuditLogs(gymId: string, resourceId?: string): Promise<PaginatedResponse<AuditLog>> {
    const query = resourceId ? `&resource_id=${resourceId}` : '';
    return parsePaginatedResponse<AuditLog>(
      await this.http.request<unknown>(`/audit-logs/?gym_id=${gymId}${query}`),
    );
  }

  // Analytics & Journey
  async getDashboardStats(): Promise<DashboardStats> {
    return this.http.request<DashboardStats>('/analytics/dashboard/');
  }

  async getJourneyPacingStatus(): Promise<JourneyPacingData> {
    return this.http.request<JourneyPacingData>('/analytics/journey-status/');
  }

  async getJourneyHistory(): Promise<{ journeys: JourneyHistoryEntry[] }> {
    return this.http.request<{ journeys: JourneyHistoryEntry[] }>('/workouts/sessions/journey-history/');
  }

  async getJourneyDetail(id: string) {
    return this.http.request<JourneyDetail>(`/workouts/sessions/journey/${id}/`);
  }

  // Guided Plan Builder
  async getBlueprints() {
    return this.http.request<{ blueprints: Blueprint[] }>('/plans/blueprints/');
  }

  async getTrainingSplits(params?: { daysPerWeek?: number; equipmentLevel?: string }) {
    const query = new URLSearchParams();
    if (params?.daysPerWeek) query.set('days_per_week', String(params.daysPerWeek));
    if (params?.equipmentLevel) query.set('equipment_level', params.equipmentLevel);
    return this.http.request<{ splits: TrainingSplit[] }>(
      `/plans/splits/${query.toString() ? `?${query}` : ''}`,
    );
  }

  async previewPlan(payload: PlanRequest) {
    return this.http.request<PlanRoadmap>('/plans/preview/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async createPlan(payload: PlanRequest) {
    const res = await this.http.request<CreatePlanResponse>('/plans/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    domainEvents.emit('plan-updated');
    return res;
  }

  async recommendGoalWeight(payload: {
    mode: JourneyMode;
    current_weight_kg: number;
    height_cm: number;
    duration_days: number;
  }) {
    return this.http.request<{ goal_weight_kg: number }>('/plans/recommended-goal-weight/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Super Admin Endpoints
  async getAdminUsers(): Promise<AdminUser[]> {
    return this.http.request<AdminUser[]>('/admin/users/');
  }

  async getAdminRoles() {
    return this.http.request<Array<{ label: string; value: string; code: string; source?: string }>>(
      '/admin/roles/',
    );
  }

  async getAdminUserDetail(userId: string | number): Promise<AdminUserDetail> {
    return this.http.request<AdminUserDetail>(`/admin/users/${userId}/`);
  }

  async updateAdminUserStatus(userId: string | number, status: string, reason?: string) {
    return this.http.request<{ success: boolean; id: string; status: string }>(
      `/admin/users/${userId}/`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      },
    );
  }

  async updateAdminUser(
    userId: string | number,
    payload: Record<string, unknown>,
  ): Promise<AdminUserDetail> {
    return this.http.request<AdminUserDetail>(`/admin/users/${userId}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }
}

export const api = new ApiClient();
