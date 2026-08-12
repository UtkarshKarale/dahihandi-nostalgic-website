import { useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import MusicPlayer from "./components/MusicPlayer"; 
import Playlist from "./components/Playlist";
import { usePlaylist } from "./hooks/usePlaylist";
import { useResponsiveBackground } from "./hooks/useResponsiveBackground";
import { SPOTIFY_URL, YOUTUBE_URL } from "./config";
import busArtDesktop from "./assets/dahihandi-ustav-desktop.webp";
import busArtMobile from "./assets/dahihandi-ustav-mobile.webp";

export default function App() {
  const audioRef = useRef(null);
  const tracks = usePlaylist();
  const bgSrc = useResponsiveBackground(busArtDesktop, busArtMobile);
  const [currentIndex, setCurrentIndex] = useState(
    () => Math.floor(Math.random() * 100) // will be clamped by goTo once tracks load
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);

  const hasTracks = Boolean(tracks && tracks.length);
  const currentTrack = hasTracks ? tracks[currentIndex % tracks.length] : null;

  const togglePlay = useCallback((force) => {
    const audio = audioRef.current;
    if (!audio) return;

    const shouldPlay = typeof force === "boolean" ? force : audio.paused;

    if (shouldPlay) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  const goTo = useCallback(
    (index, autoplay) => {
      if (!hasTracks) return;
      const next = ((index % tracks.length) + tracks.length) % tracks.length;
      setCurrentIndex(next);
      if (autoplay) {
        // wait a tick for the <audio> src to update before playing
        requestAnimationFrame(() => togglePlay(true));
      }
    },
    [hasTracks, tracks, togglePlay]
  );

  const handlePrev = useCallback(() => goTo(currentIndex - 1, isPlaying), [goTo, currentIndex, isPlaying]);
  const handleNext = useCallback(() => goTo(currentIndex + 1, isPlaying), [goTo, currentIndex, isPlaying]);
  const handleEnded = useCallback(() => goTo(currentIndex + 1, true), [goTo, currentIndex]);

  const handleSelectTrack = useCallback(
    (track) => {
      goTo(track.index, true);
      setQueueOpen(false);
    },
    [goTo]
  );

  useEffect(() => {
    setIsPlaying(false);
  }, [currentTrack?.id]);

  return (
    <div className="stage">
      <img
        className="stage__bg"
        src={bgSrc}
        alt="गोविंदा आला रे — Dahi Handi Utsav Celebration"
        loading="eager"
        fetchpriority="high"
        decoding="async"
      />
      <div className="stage__overlay" />
      <div className="stage__grain" />

      <Header
        spotifyUrl={SPOTIFY_URL}
        youtubeUrl={YOUTUBE_URL}
        queueOpen={queueOpen}
        onToggleQueue={() => setQueueOpen((v) => !v)}
      />

      <div className="player-row">
        {hasTracks ? (
          <MusicPlayer
            audioRef={audioRef}
            track={currentTrack}
            isPlaying={isPlaying}
            onTogglePlay={togglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onEnded={handleEnded}
          />
        ) : (
          <div className="player player--empty">
            <span>Drop .mp3 files into src/music to build your playlist</span>
          </div>
        )}
      </div>

      {hasTracks && (
        <Playlist
          tracks={tracks}
          currentId={currentTrack?.id}
          onSelect={handleSelectTrack}
          open={queueOpen}
          onClose={() => setQueueOpen(false)}
        />
      )}
    </div>
  );
}
