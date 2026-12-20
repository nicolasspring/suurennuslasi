import { useEffect, useState } from "react";
import { Database, PanelLeftClose, PanelLeftOpen, Upload } from "lucide-react";

import { PostsMap } from "../components/map/PostsMap";
import { PostsList } from "../components/posts/PostsList";
import { IngestionUploader } from "../components/ingestion/IngestionUploader";
import { SourcesPanel } from "../components/sources/SourcesPanel";
import { usePosts } from "../features/posts/hooks/usePosts";

import type { Post } from "../features/posts/types";

export function HomePage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [panel, setPanel] = useState<"import" | "sources" | null>(null);

  const togglePanel = (name: "import" | "sources") =>
    setPanel((current) => (current === name ? null : name));
  const buttonClass = (active: boolean) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium shadow-lg ${
      active
        ? "bg-slate-900 text-white"
        : "bg-white text-slate-900 hover:bg-slate-100"
    }`;

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const { data, error, isLoading } = usePosts({ q: debouncedSearch });
  const posts = data ?? [];

  return (
    <main className="flex h-screen w-screen">
      <div className={sidebarOpen ? "h-full" : "hidden"}>
        <PostsList
          posts={posts}
          selectedPost={selectedPost}
          onSelectPost={setSelectedPost}
          search={search}
          onSearchChange={setSearch}
          isLoading={isLoading}
          error={error}
        />
      </div>
      <div className="relative h-full flex-1">
        <PostsMap
          posts={posts}
          selectedPost={selectedPost}
          onSelectPost={setSelectedPost}
        />
        <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex flex-col gap-3">
          <div className="pointer-events-auto flex gap-2">
            <button
              type="button"
              className={buttonClass(false)}
              onClick={() => setSidebarOpen((open) => !open)}
              aria-label={sidebarOpen ? "Hide posts list" : "Show posts list"}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? (
                <PanelLeftClose size={18} />
              ) : (
                <PanelLeftOpen size={18} />
              )}
              Posts
            </button>
            <button
              type="button"
              className={buttonClass(panel === "import")}
              onClick={() => togglePanel("import")}
              aria-expanded={panel === "import"}
            >
              <Upload size={18} /> Import
            </button>
            <button
              type="button"
              className={buttonClass(panel === "sources")}
              onClick={() => togglePanel("sources")}
              aria-expanded={panel === "sources"}
            >
              <Database size={18} /> Sources
            </button>
          </div>
          <div
            className={panel === "import" ? "pointer-events-auto" : "hidden"}
          >
            <IngestionUploader />
          </div>
          <div
            className={panel === "sources" ? "pointer-events-auto" : "hidden"}
          >
            <SourcesPanel />
          </div>
        </div>
      </div>
    </main>
  );
}
