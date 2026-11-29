import { useQuery } from "@tanstack/react-query";

import { getPosts } from "../../../api/posts";

interface UsePostsOptions {
  q?: string;
  enabled?: boolean;
  refetchInterval?: number | false;
}

export function usePosts({
  q = "",
  enabled = true,
  refetchInterval,
}: UsePostsOptions = {}) {
  return useQuery({
    queryKey: ["posts", { q }],
    queryFn: () => getPosts(q),
    enabled,
    refetchInterval,
  });
}
