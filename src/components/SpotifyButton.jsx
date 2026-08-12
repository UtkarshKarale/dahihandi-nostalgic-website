export default function SpotifyButton({ url, className = "" }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer noopener"
      className={`iconlink ${className}`.trim()}
      aria-label="Open Spotify playlist"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24Zm5.5 17.3a.75.75 0 0 1-1.03.26c-2.82-1.72-6.37-2.11-10.55-1.16a.75.75 0 1 1-.33-1.46c4.58-1.04 8.5-.6 11.65 1.32.36.22.47.7.26 1.04Zm1.47-3.27a.94.94 0 0 1-1.29.31c-3.23-1.98-8.15-2.56-11.97-1.4a.94.94 0 1 1-.55-1.8c4.37-1.32 9.8-.68 13.5 1.6.44.27.58.85.31 1.29Zm.13-3.4C15.98 8.4 9.98 8.2 6.5 9.26a1.12 1.12 0 1 1-.66-2.15c4-1.22 10.6-.98 14.78 1.52a1.12 1.12 0 1 1-1.15 1.93l-.07-.03Z"
        />
      </svg>
    </a>
  );
}
