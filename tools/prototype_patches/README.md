# Prototype patches

`index.html` is the single-file prototype. From v1.7 the changes are kept here as readable sources:
`vX/*.js` (game code appended before the BOOT section), `vX/*.css` (appended to the main `<style>`) and
`patch_vX.py` (the exact text edits made to existing functions, with assertions). They are already applied to `index.html`.

The offline build (`download/Lexicore-offline.html`) is `index.html` with the Google Fonts links replaced by inlined
`@font-face` rules and the music embedded as `window.EMBED_AUDIO`. The Windows build packs that file as
`resources/index.html` inside `resources.neu` (an asar archive) next to the Neutralino `Lexicore.exe`.
