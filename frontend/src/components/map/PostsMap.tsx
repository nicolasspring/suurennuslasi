import { useEffect, useRef } from "react";

import Map, { Marker, Popup, type MapRef } from "react-map-gl/maplibre";
import type { StyleSpecification } from "maplibre-gl";

import { MapPin } from "lucide-react";

import "maplibre-gl/dist/maplibre-gl.css";

import type { Post } from "../../features/posts/types";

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
      mapStyle={mapStyle}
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
