export interface PostMedia {
  id: string;
  filename: string;
  mime_type: string;
  title?: string | null;
  position?: number | null;
}

export interface Post {
  id: string;
  caption?: string | null;
  location?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  created_at?: string | null;
  media?: PostMedia[];
}
