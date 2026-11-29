import type { Post } from "../../features/posts/types";

interface PostsListProps {
  posts: Post[];
  selectedPost: Post | null;
  onSelectPost: (post: Post) => void;
  search: string;
  onSearchChange: (value: string) => void;
  isLoading: boolean;
  error: Error | null;
}

export function PostsList({
  posts,
  selectedPost,
  onSelectPost,
  search,
  onSearchChange,
  isLoading,
  error,
}: PostsListProps) {
  return (
    <aside className="flex h-full w-80 flex-col border-r border-gray-200 bg-white">
      <div className="border-b border-gray-200 p-3">
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search captions…"
          aria-label="Search captions"
          className="w-full rounded border border-gray-300 px-2 py-1"
        />
        <p className="mt-1 text-xs text-gray-500">
          {isLoading ? "Loading…" : `${posts.length} posts`}
        </p>
      </div>
      {error && (
        <div role="alert" className="p-3 text-sm text-red-600">
          Unable to load posts: {error.message}
        </div>
      )}
      <ul className="flex-1 overflow-y-auto">
        {posts.map((post) => (
          <li key={post.id}>
            <button
              type="button"
              onClick={() => onSelectPost(post)}
              className={`w-full border-b border-gray-100 p-3 text-left hover:bg-gray-50 ${
                selectedPost?.id === post.id ? "bg-green-50" : ""
              }`}
            >
              <p className="line-clamp-3 text-sm">
                {post.caption || <em>No caption</em>}
              </p>
              {post.location && (
                <p className="mt-1 text-xs text-gray-500">{post.location}</p>
              )}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
