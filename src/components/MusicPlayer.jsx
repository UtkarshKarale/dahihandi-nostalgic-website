import { useEffect, useRef, useState, useCallback } from "react";
import busArt from "../assets/dahihandi-ustav-desktop.webp";

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function MusicPlayer({ audioRef, track, isPlaying, onTogglePlay, onPrev, onNext, onEnded }) {
  const trackRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoaded = () => setDuration(audio.duration || 0);
    const onTime = () => setCurrentTime(audio.currentTime);
    const handleEnded = () => onEnded();

    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [audioRef, onEnded]);

  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
  }, [track?.id]);

  const handleSeek = useCallback(
    (clientX) => {
      const audio = audioRef.current;
      const trackEl = trackRef.current;
      if (!audio || !trackEl || !duration) return;
      const rect = trackEl.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      audio.currentTime = ratio * duration;
      setCurrentTime(audio.currentTime);
    },
    [audioRef, duration]
  );

  const skip = useCallback(
    (delta) => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.currentTime = Math.min(duration, Math.max(0, audio.currentTime + delta));
      setCurrentTime(audio.currentTime);
    },
    [audioRef, duration]
  );

  if (!track) return null;

  const progressPct = duration ? (currentTime / duration) * 100 : 0;
  const art = track.picture || busArt;

  return (
    <div className="player">
      <audio ref={audioRef} src={track.url} preload="metadata" />

      <button
        type="button"
        className="player__art"
        onClick={() => onTogglePlay()}
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        <img src={art} alt="" className={isPlaying ? "spinning" : ""} />
      </button>

      <div className="player__body">
        <div className="player__meta">
          <span className="player__title">{track.title}</span>
          <span className="player__artist">{track.artist}</span>
        </div>

        <div
          className="player__track"
          ref={trackRef}
          onClick={(e) => handleSeek(e.clientX)}
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={duration}
          aria-valuenow={currentTime}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") skip(5);
            if (e.key === "ArrowLeft") skip(-5);
          }}
        >
          <div className="player__track-bg" />
          <div className="player__track-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <span className="player__time">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      <div className="player__controls">
        <button type="button" className="player__skip" onClick={onPrev} aria-label="Previous track">
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
            <rect x="3" y="3.5" width="2" height="13" rx="0.6" fill="currentColor" />
            <path fill="currentColor" d="M17 3.5v13L6.5 10 17 3.5Z" />
          </svg>
        </button>

        <button
          type="button"
          className="player__play"
          onClick={() => onTogglePlay()}
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
              <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
            </svg>
          )}
        </button>

        <button type="button" className="player__skip" onClick={onNext} aria-label="Next track">
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
            <rect x="15" y="3.5" width="2" height="13" rx="0.6" fill="currentColor" />
            <path fill="currentColor" d="M3 3.5v13L13.5 10 3 3.5Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
