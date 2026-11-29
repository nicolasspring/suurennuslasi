import { useEffect, useRef } from "react";

import Map, { Marker, Popup, type MapRef } from "react-map-gl/maplibre";

import { MapPin } from "lucide-react";

import "maplibre-gl/dist/maplibre-gl.css";

import type { Post } from "../../features/posts/types";

type GeoPost = Post & { latitude: number; longitude: number };

function hasCoordinates(post: Post): post is GeoPost {
  return post.latitude != null && post.longitude != null;
}

interface PostsMapProps {
  posts: Post[];
  selectedPost: Post | null;
  onSelectPost: (post: Post | null) => void;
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
      });
    }
  }, [selectedPost]);

  return (
    <Map
      ref={mapRef}
      initialViewState={{ longitude: 8.5417, latitude: 47.3769, zoom: 3 }}
      style={{ width: "100%", height: "100%" }}
      mapStyle="https://demotiles.maplibre.org/style.json"
    >
      {posts.filter(hasCoordinates).map((post) => (
        <Marker
          key={post.id}
          longitude={post.longitude}
          latitude={post.latitude}
        >
          <button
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
          >
            <MapPin
              color={selectedPost?.id === post.id ? "green" : "black"}
              size={32}
            />
          </button>
        </Marker>
      ))}

      {selectedPost && hasCoordinates(selectedPost) && (
        <Popup
          longitude={selectedPost.longitude}
          latitude={selectedPost.latitude}
          anchor="top"
          onClose={() => setSelectedPost(null)}
        >
          <div
            style={{
              maxWidth: 200,
            }}
          >
            <p
              style={{
                margin: 0,
              }}
            >
              {selectedPost.caption}
            </p>
          </div>
        </Popup>
      )}
    </Map>
  );
}
