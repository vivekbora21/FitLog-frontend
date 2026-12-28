import {
  validateApiPayload,
  type ApiErrorResponse,
  type TokenRefreshResponse,
} from '@fitlog/shared';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export class HttpError extends Error {
  status: number;
  response: ApiErrorResponse;

  constructor(message: string, status: number, response: ApiErrorResponse) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.response = response;
  }
}

export class HttpClient {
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
    const refresh =
      typeof window !== 'undefined'
        ? localStorage.getItem('fitlog_refresh_token')
        : null;
    if (refresh && this.token) {
      this.request('/auth/logout/', {
        method: 'POST',
        body: JSON.stringify({ refresh }),
      }).catch(() => {});
    }
    this.setToken(null);
    this.setRefreshToken(null);
  }

  private redirectIfProtectedRoute() {
    if (typeof window === 'undefined') return;
    const p = window.location.pathname;
    if (
      p.startsWith('/dashboard') ||
      p.startsWith('/today') ||
      p.startsWith('/workouts') ||
      p.startsWith('/exercises') ||
      p.startsWith('/nutrition') ||
      p.startsWith('/daily') ||
      p.startsWith('/measurements') ||
      p.startsWith('/progress') ||
      p.startsWith('/review') ||
      p.startsWith('/guidelines') ||
      p.startsWith('/expectations') ||
      p.startsWith('/gyms') ||
      p.startsWith('/settings') ||
      p.startsWith('/admin') ||
      p.startsWith('/gym-owner') ||
      p.startsWith('/trainer') ||
      p.startsWith('/onboarding')
    ) {
      window.location.href = '/login';
    }
  }

  private buildHeaders(options: RequestInit = {}): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-API-Version': '1',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    if (!headers['X-Timezone']) {
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz) headers['X-Timezone'] = tz;
      } catch {
        // Intl unavailable — middleware falls back to stored profile timezone.
      }
    }

    return headers;
  }

  async requestRaw(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    return fetch(url, {
      ...options,
      headers: this.buildHeaders(options),
    });
  }

  async request<T>(endpoint: string, options: RequestInit = {}, isRetry = false): Promise<T> {
    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const res = await fetch(url, {
      ...options,
      headers: this.buildHeaders(options),
    });

    if (res.status === 401 && !isRetry) {
      const isAuthEndpoint =
        endpoint.includes('/auth/login') ||
        endpoint.includes('/auth/refresh') ||
        endpoint.includes('/auth/register');
      const refreshToken =
        typeof window !== 'undefined'
          ? localStorage.getItem('fitlog_refresh_token')
          : null;

      if (!isAuthEndpoint && refreshToken) {
        if (this.isRefreshing) {
          return new Promise<T>((resolve, reject) => {
            this.addRefreshSubscriber(async (newToken) => {
              if (!newToken) {
                return reject(new Error('Session expired. Please log in again.'));
              }
              try {
                resolve(await this.request<T>(endpoint, options, true));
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

          const refreshData = (await refreshRes.json()) as TokenRefreshResponse;
          this.setToken(refreshData.access);
          if (refreshData.refresh) {
            this.setRefreshToken(refreshData.refresh);
          }

          this.isRefreshing = false;
          this.onTokenRefreshed(refreshData.access);
          return this.request<T>(endpoint, options, true);
        } catch (refreshErr) {
          this.isRefreshing = false;
          this.onTokenRefreshed(null);
          this.logout();
          this.redirectIfProtectedRoute();
          throw refreshErr;
        }
      } else if (typeof window !== 'undefined') {
        this.logout();
        this.redirectIfProtectedRoute();
      }
    }

    if (!res.ok) {
      let errorBody: ApiErrorResponse = {};
      try {
        errorBody = (await res.json()) as ApiErrorResponse;
      } catch {
        // Non-JSON response body
      }

      const msg =
        errorBody.detail ||
        errorBody.error?.message ||
        `API Error: ${res.status} ${res.statusText}`;
      throw new HttpError(msg, res.status, errorBody);
    }

    if (res.status === 204) {
      return {} as T;
    }

    return validateApiPayload<T>(await res.json());
  }
}
