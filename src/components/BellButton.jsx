import { useCallback, useRef, useState } from "react";
import bellSrc from "../assets/bell.mp3";

/**
 * BellButton — rings a 1-second bell clip.
 *  - 1st press  → ring once  (~1 s)
 *  - 2nd press  → rapid double-ring: bell 2 fires 350 ms into bell 1,
 *                 so both overlap and the whole thing stays within ~1.3 s
 *  - 3rd press  → resets and rings once again (cycle repeats)
 */

// How many ms after bell-1 starts that bell-2 fires in double-ring mode
const DOUBLE_OFFSET_MS = 350;

export default function BellButton() {
  // 0 → next press rings 1×; 1 → next press rings 2×
  const [ringCount, setRingCount] = useState(0);
  const [ringing, setRinging] = useState(false);
  const timeoutRef = useRef(null);

  /** Play one instance of the bell; resolves when it finishes. */
  const playBell = useCallback(() => {
    return new Promise((resolve) => {
      const audio = new Audio(bellSrc);
      audio.addEventListener("ended", resolve, { once: true });
      audio.play().catch(resolve);
    });
  }, []);

  /** Simple timer promise. */
  const wait = useCallback(
    (ms) =>
      new Promise((r) => {
        timeoutRef.current = setTimeout(r, ms);
      }),
    []
  );

  const handleClick = useCallback(async () => {
    if (ringing) return;

    const times = ringCount === 0 ? 1 : 2;
    setRingCount((prev) => (prev === 0 ? 1 : 0)); // toggle for next press
    setRinging(true);

    if (times === 1) {
      // Single ring — play and wait for it to finish
      await playBell();
    } else {
      // Double ring — overlap both bells:
      //   t = 0 ms        bell 1 starts
      //   t = 350 ms      bell 2 starts (bell 1 still ringing)
      //   t ≈ 1350 ms     bell 2 finishes → done
      const bell1Done = playBell();
      await wait(DOUBLE_OFFSET_MS);
      const bell2Done = playBell();
      await Promise.all([bell1Done, bell2Done]);
    }

    setRinging(false);
  }, [ringing, ringCount, playBell, wait]);

  return (
    <button
      id="bell-btn"
      type="button"
      className={`bell-btn${ringing ? " bell-btn--ringing" : ""}`}
      onClick={handleClick}
      aria-label={ringing ? "Bell ringing…" : `Ring bell (${ringCount === 0 ? 1 : 2}×)`}
      title={ringing ? "Ringing…" : `Ring ${ringCount === 0 ? "once" : "twice"}`}
      disabled={ringing}
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        aria-hidden="true"
        className="bell-btn__icon"
      >
        <path
          fill="currentColor"
          d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2Zm6-6V11a6 6 0 0 0-5-5.91V4a1 1 0 0 0-2 0v1.09A6 6 0 0 0 6 11v5l-1.29 1.29A1 1 0 0 0 5 19h14a1 1 0 0 0 .71-1.71L18 16Z"
        />
      </svg>
    </button>
  );
}
