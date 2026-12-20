import { useState } from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { getMediaUrl } from "../../api/posts";
import type { PostMedia } from "../../features/posts/types";

export function MediaCarousel({ media }: { media: PostMedia[] }) {
  const [index, setIndex] = useState(0);
  if (media.length === 0) return null;

  const current = Math.min(index, media.length - 1);
  const go = (delta: number) =>
    setIndex((current + delta + media.length) % media.length);

  // Only the current item and its neighbours are mounted; the browser streams
  // and caches them via the API's immutable, range-enabled media endpoint.
  const visible = new Set([
    current,
    (current + 1) % media.length,
    (current - 1 + media.length) % media.length,
  ]);

  return (
    <div className="relative w-full overflow-hidden rounded bg-black">
      <div className="flex aspect-square w-full items-center justify-center">
        {media.map((m, i) =>
          !visible.has(i) ? null : (
            <div
              key={m.id}
              className="h-full w-full"
              style={{ display: i === current ? "block" : "none" }}
            >
              {m.mime_type.startsWith("video/") ? (
                <video
                  src={getMediaUrl(m.id)}
                  controls
                  preload={i === current ? "metadata" : "none"}
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                <img
                  src={getMediaUrl(m.id)}
                  alt={m.title ?? m.filename}
                  loading={i === current ? "eager" : "lazy"}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              )}
            </div>
          ),
        )}
      </div>

      {media.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous media"
            className="absolute top-1/2 left-1 -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-1 text-white hover:bg-black/70"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next media"
            className="absolute top-1/2 right-1 -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-1 text-white hover:bg-black/70"
          >
            <ChevronRight size={18} />
          </button>
          <div className="pointer-events-none absolute right-0 bottom-1 left-0 flex justify-center gap-1">
            {media.map((m, i) => (
              <span
                key={m.id}
                className={`h-1.5 w-1.5 rounded-full ${i === current ? "bg-white" : "bg-white/50"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
