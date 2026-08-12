import { useEffect, useState } from "react";
import { parseId3 } from "../lib/id3";

// Drop any .mp3 file into src/music/ and it shows up here automatically —
// nothing to register by hand. Vite resolves this glob at build time.
const musicFiles = import.meta.glob("../music/*.mp3", { eager: true, query: "?url", import: "default" });

function titleFromFilename(path) {
  const name = path.split("/").pop().replace(/\.mp3$/i, "");
  return name.replace(/[-_]+/g, " ").trim();
}

export function usePlaylist() {
  const [tracks, setTracks] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const entries = Object.entries(musicFiles).sort(([a], [b]) => a.localeCompare(b));

      const built = await Promise.all(
        entries.map(async ([path, url], index) => {
          const fallbackTitle = titleFromFilename(path);
          try {
            const res = await fetch(url);
            const buf = await res.arrayBuffer();
            const tags = parseId3(buf);
            return {
              id: path,
              index,
              url,
              title: tags.title || fallbackTitle,
              artist: tags.artist || "Unknown Artist",
              album: tags.album || "",
              picture: tags.picture || null,
            };
          } catch {
            return {
              id: path,
              index,
              url,
              title: fallbackTitle,
              artist: "Unknown Artist",
              album: "",
              picture: null,
            };
          }
        })
      );

      if (!cancelled) setTracks(built);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return tracks;
}
