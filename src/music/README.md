# Music folder

Drop any `.mp3` file in here. That's it — no code to touch, no manual
registration.

On load, the app:
1. Finds every `.mp3` in this folder (`usePlaylist.js`, via `import.meta.glob`).
2. Reads each file's ID3 tags in the browser (`src/lib/id3.js`) to pull out
   title, artist, and embedded cover art.
3. Falls back to a cleaned-up filename / "Unknown Artist" / the default bus
   artwork for any file that's missing tags.

Scales to any number of tracks — the playlist panel (tap the list icon in
the header) just grows to fit.
