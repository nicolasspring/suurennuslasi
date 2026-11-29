import { MapPin } from "lucide-react";

import type { Post } from "../../features/posts/types";
import { MediaCarousel } from "./MediaCarousel";

export function PostPopupContent({ post }: { post: Post }) {
  const media = [...(post.media ?? [])].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  );

  return (
    <div className="flex w-[280px] max-w-full flex-col gap-2 text-sm">
      <MediaCarousel key={post.id} media={media} />
      {post.caption && (
        <p className="m-0 max-h-32 overflow-y-auto break-words whitespace-pre-wrap">
          {post.caption}
        </p>
      )}
      <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
        {post.location && (
          <span className="flex items-center gap-1">
            <MapPin size={12} />
            {post.location}
          </span>
        )}
        {post.created_at && (
          <time dateTime={post.created_at}>
            {new Date(post.created_at).toLocaleDateString()}
          </time>
        )}
      </div>
    </div>
  );
}
