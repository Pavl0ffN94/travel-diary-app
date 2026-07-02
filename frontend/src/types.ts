export interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface TripImage {
  id?: number;
  image_url: string;
  caption?: string;
}

export interface Trip {
  id: number;
  user_id: number;
  author_username: string;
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
  images: TripImage[];
}
