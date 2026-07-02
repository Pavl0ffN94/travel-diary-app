import type { Trip, User } from './types';

const BASE_URL = '/api';

function getToken(): string | null {
  return localStorage.getItem('travel_diary_token');
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem('travel_diary_token', token);
  else localStorage.removeItem('travel_diary_token');
}

export function getStoredToken(): string | null {
  return getToken();
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
}

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request<T>(path: string, { method = 'GET', body, auth = true }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message =
      (data as { error?: string } | null)?.error ?? `Ошибка запроса (${res.status})`;
    throw new ApiError(message, res.status, data);
  }
  return data as T;
}

export interface TripInput {
  title: string;
  description: string;
  location_name: string;
  latitude: number | null;
  longitude: number | null;
  cost: number | null;
  currency: string;
  start_date: string | null;
  end_date: string | null;
  images: { image_url: string; caption?: string }[];
}

export const api = {
  register: (payload: { username: string; email: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload: { username: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/login', { method: 'POST', body: payload, auth: false }),
  me: () => request<{ user: User }>('/auth/me'),

  listTrips: (userId?: number) =>
    request<{ trips: Trip[] }>(`/trips${userId ? `?user_id=${userId}` : ''}`, { auth: false }),
  myTrips: () => request<{ trips: Trip[] }>('/trips/mine'),
  getTrip: (id: number | string) => request<{ trip: Trip }>(`/trips/${id}`, { auth: false }),
  createTrip: (payload: TripInput) =>
    request<{ trip: Trip }>('/trips', { method: 'POST', body: payload }),
  updateTrip: (id: number | string, payload: Partial<TripInput>) =>
    request<{ trip: Trip }>(`/trips/${id}`, { method: 'PUT', body: payload }),
  deleteTrip: (id: number | string) => request<{ ok: true }>(`/trips/${id}`, { method: 'DELETE' }),
};
