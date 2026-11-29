import { apiFetch } from "./client";
import type { Post } from "../features/posts/types";

export async function getPosts(q?: string): Promise<Post[]> {
  const query = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
  return apiFetch<Post[]>(`/posts${query}`);
}
