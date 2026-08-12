

export default function Playlist({ tracks, currentId, onSelect, open, onClose }) {
  if (!open) return null;

  return (
    <>
      <div className="queue__scrim" onClick={onClose} />
      <div className="queue" role="dialog" aria-label="Playlist">
        <div className="queue__header">
          <span>Playlist</span>
          <span className="queue__count">{tracks.length} track{tracks.length === 1 ? "" : "s"}</span>
        </div>

        <div className="queue__list">
          {tracks.map((t) => {
            const active = t.id === currentId;
            return (
              <button
                key={t.id}
                type="button"
                className={`queue__item ${active ? "is-active" : ""}`}
                onClick={() => onSelect(t)}
              >
                <img className="queue__art" src={t.picture || busArt} alt="" />
                <span className="queue__meta">
                  <span className="queue__title">{t.title}</span>
                  <span className="queue__artist">{t.artist}</span>
                </span>
                {active && <span className="queue__eq" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
