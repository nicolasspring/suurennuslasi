import { apiFetch } from "./client";
import type { Post } from "../features/posts/types";

export async function getPosts(q?: string): Promise<Post[]> {
  const query = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
  return apiFetch<Post[]>(`/posts${query}`);
}

export function getMediaUrl(mediaId: string): string {
  return `${import.meta.env.VITE_API_URL}/media/${mediaId}/content`;
}
