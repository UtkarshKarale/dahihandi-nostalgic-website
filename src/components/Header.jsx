import { useEffect, useState } from "react";
import SpotifyButton from "./SpotifyButton";
import YouTubeButton from "./YouTubeButton";

function useClock() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000 * 15);
    return () => clearInterval(id);
  }, []);
  return time;
}

function useOnlineCount() {
  const [count, setCount] = useState(() => 18 + Math.floor(Math.random() * 28));
  useEffect(() => {
    const id = setInterval(() => {
      setCount((prev) => {
        const delta = Math.floor(Math.random() * 3) - 1;
        const next = prev + delta;
        return Math.min(45, Math.max(18, next));
      });
    }, 4200);
    return () => clearInterval(id);
  }, []);
  return count;
}

const DEVA = ["०","१","२","३","४","५","६","७","८","९"];

function toDevanagari(n) {
  return String(n)
    .split("")
    .map((ch) => DEVA[+ch] ?? ch)
    .join("");
}

function formatClock(date) {
  const h24 = date.getHours();
  const min = date.getMinutes();
  const isPM = h24 >= 12;
  const h12 = h24 % 12 || 12;               // 0 → 12, 13 → 1, etc.
  const period = isPM ? "संध्याकाळी" : "सकाळी";
  const mm = String(min).padStart(2, "0");
  return `${toDevanagari(h12)}:${toDevanagari(mm)} ${period}`;
}

export default function Header({ spotifyUrl, youtubeUrl, onToggleQueue, queueOpen }) {
  const time = useClock();
  const online = useOnlineCount();

  return (
    <header className="topbar">
      <span className="topbar__time">{formatClock(time)}</span>

      <span className="topbar__online">
        <span className="topbar__dot" />
        {online} online
      </span>

      <div className="topbar__actions">
        <button
          type="button"
          className="iconlink"
          onClick={onToggleQueue}
          aria-label="Toggle playlist"
          aria-pressed={queueOpen}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              fill="currentColor"
              d="M3 5.5h13v1.6H3zm0 5.4h13v1.6H3zm0 5.4h9v1.6H3zM19.5 11v6.1a2.3 2.3 0 1 1-1.5-2.16V9.5l-4 1.1V9l5.5-1.5Z"
            />
          </svg>
        </button>
        <SpotifyButton url={spotifyUrl} />
        <YouTubeButton url={youtubeUrl} />
        <a
          href="https://github.com/UtkarshKarale/lalpari-nostalgia/tree/main/src/music"
          target="_blank"
          rel="noopener noreferrer"
          className="iconlink"
          aria-label="Music files on GitHub"
          title="Music on GitHub"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              fill="currentColor"
              d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10Z"
            />
          </svg>
        </a>
      </div>
    </header>
  );
}
