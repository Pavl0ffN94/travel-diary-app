export interface UserRow {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface TripRow {
  id: number;
  user_id: number;
  title: string;
  description: string;
  location_name: string;
  latitude: number | null;
  longitude: number | null;
  cost: number | null;
  currency: string | null;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TripImageRow {
  id: number;
  trip_id: number;
  image_url: string;
  caption: string | null;
  sort_order: number;
}

export interface AuthPayload {
  id: number;
  username: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}
