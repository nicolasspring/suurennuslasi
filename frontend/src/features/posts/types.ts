export interface Post {
  id: string;
  caption?: string | null;
  location?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  created_at?: string | null;
  image_url?: string;
}
