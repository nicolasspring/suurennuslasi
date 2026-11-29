import { useEffect, useRef } from "react";

import Map, { Marker, Popup, type MapRef } from "react-map-gl/maplibre";
import type { StyleSpecification } from "maplibre-gl";

import "maplibre-gl/dist/maplibre-gl.css";

import type { Post } from "../../features/posts/types";
import { PostPopupContent } from "../posts/PostPopupContent";

const mapStyle: StyleSpecification = {
  version: 8,
  sources: {
    openstreetmap: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>',
    },
  },
  layers: [{ id: "openstreetmap", type: "raster", source: "openstreetmap" }],
};

type GeoPost = Post & { latitude: number; longitude: number };

function hasCoordinates(post: Post): post is GeoPost {
  return post.latitude != null && post.longitude != null;
}

interface PostsMapProps {
  posts: Post[];
  selectedPost: Post | null;
  onSelectPost: (post: Post | null) => void;
}

const POPUP_FOCUS_PADDING = {
  top: 56,
  right: 24,
  bottom: 280,
  left: 24,
} as const;

function TeardropMarker({ isSelected }: { isSelected: boolean }) {
  return (
    <svg width="26" height="38" viewBox="0 0 26 38" aria-hidden="true">
      <path
        d="M13 1C6.373 1 1 6.373 1 13c0 10.5 12 24 12 24s12-13.5 12-24C25 6.373 19.627 1 13 1z"
        fill={isSelected ? "#b91c1c" : "#ef4444"}
        stroke="#ffffff"
        strokeWidth="2"
      />
      <circle cx="13" cy="13" r="4.5" fill="#ffffff" />
    </svg>
  );
}

export function PostsMap({
  posts,
  selectedPost,
  onSelectPost: setSelectedPost,
}: PostsMapProps) {
  const mapRef = useRef<MapRef>(null);

  useEffect(() => {
    if (selectedPost && hasCoordinates(selectedPost)) {
      mapRef.current?.flyTo({
        center: [selectedPost.longitude, selectedPost.latitude],
        padding: POPUP_FOCUS_PADDING,
        duration: 450,
      });
    }
  }, [selectedPost]);

  return (
    <Map
      ref={mapRef}
      initialViewState={{ longitude: 8.5417, latitude: 47.3769, zoom: 3 }}
      style={{ width: "100%", height: "100%" }}
      mapStyle={mapStyle}
    >
      {posts.filter(hasCoordinates).map((post) => (
        <Marker
          key={post.id}
          longitude={post.longitude}
          latitude={post.latitude}
          anchor="bottom"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedPost(post);
            }}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
            aria-label="Select post location"
          >
            <TeardropMarker isSelected={selectedPost?.id === post.id} />
          </button>
        </Marker>
      ))}

      {selectedPost && hasCoordinates(selectedPost) && (
        <Popup
          longitude={selectedPost.longitude}
          latitude={selectedPost.latitude}
          anchor="top"
          className="posts-map-popup"
          maxWidth="320px"
          onClose={() => setSelectedPost(null)}
        >
          <PostPopupContent post={selectedPost} />
        </Popup>
      )}
    </Map>
  );
}
