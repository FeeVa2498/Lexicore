# Lexicore – Audio export (for Unity)

Exported from the prototype (FeeVa2498/Lexicore, build of 17 Oct 2026). 5 music tracks + 8 sound effects. In this repo: SFX in `audio/sfx/`, music sources in `audio/` (the loop-ready OGG pack is `Lexicore_Audio.zip`, shared separately).

## Folders

| Folder | What | Use it for |
|---|---|---|
| `music/unity_ready/` | OGG Vorbis (q7, 44.1 kHz stereo). Gameplay/Shop/Rest have the leading and trailing silence cut exactly like the prototype does, so they loop with no gap. | **Import these into Unity.** |
| `music/original/` | The source files as delivered by the composer (Menu = `Pattern_3.wav`, the rest MP3). | Archive / re-encoding. Don't loop the MP3s directly: MP3 adds silence at both ends and the loop will click. |
| `sfx/` | 8 sound effects, WAV 16-bit 44.1 kHz mono, peak −1 dBFS. Rendered with the exact Web Audio graph of the prototype's `snd()`. | Import into Unity. `sfx_params.json` has the synth parameters if you want to remake or replace them. |

## Music

| File | When it plays | Loop | Notes |
|---|---|---|---|
| `bgm_menu.ogg` | Splash / main menu, character select, Tower liftoff slideshow | Yes (whole file) | 33.39 s; the loop point has a small waveform jump (same in the prototype). If you hear a click, give the loop a 5–10 ms crossfade. |
| `bgm_gameplay.ogg` | Map, combat, rewards, events, altar, treasure (Acts 1–3) | Yes | 108.78 s |
| `bgm_shop.ogg` | Shop (Caravan Brothers), Acts 1–3 | Yes | 130.30 s |
| `bgm_rest.ogg` | Rest Site, Acts 1–3 | Yes | 48.03 s |
| `bgm_ending.ogg` | Ending: starts when the first silo slide fades in, plays **once** | No | 39.05 s; slides/quote are timed to it (GDD §18.2) |

Rules from the prototype:
- **Act 4 is silent**: no music at any node, nor in the LEXICORE fight or the ending dialogue.
- Switching tracks: old track fades out over **0.35 s**, new one fades in over **0.3 s**. Going to silence: 0.8 s fade-out.
- **Popup muffle**: while a popup is open in a run, the music goes through a low-pass filter (cutoff 20 kHz → **420 Hz** over 0.35 s, Q 0.7 → 6; back over 0.45 s). In Unity: an `AudioLowPassFilter` on the music source, or a mixer snapshot.
- Music bus level = 0.75 × (music volume / 10). Default volumes: music 7, SFX 8 (scale 0–10, saved in settings).

## Sound effects

| File | Plays when (examples) | Length | Mix volume* |
|---|---|---|---|
| `sfx_tap.wav` | UI clicks: select weapon, place/remove tile, buttons, discard consumable, volume change | 80 ms | 0.55 |
| `sfx_buzz.wav` | Invalid action: invalid word, locked hero, limits ("Five tiles at most"), Firewall cap reached | 310 ms | 0.79 |
| `sfx_hit.wav` | A hit lands on an enemy or the hero (with screen shake), Thorns hits, Woodpecker pecks | 190 ms | 0.70 |
| `sfx_shield.wav` | Shield gained (hero or enemy), using a consumable, Rest heal, Scrapipede reassembled | 170 ms | 0.87 |
| `sfx_crit.wav` | Critical effects, Stun, Phoenix Feather revive, hero unlocked, unlock level-up, clicking the Tower on the menu | 330 ms | 1.00 |
| `sfx_coin.wav` | Gold gained (coins, gold paint), buying, taking a reward tile or relic, rerolls, Rest upgrade, Painter, claw magnet grab | 120 ms | 0.73 |
| `sfx_hurt.wav` | Hero takes damage (enemy attacks, Smoldering, Poison, Sporeling burst, Wheel zap), tossing a tile in the shop, the unpicked altar weapon breaking | 250 ms | 0.84 |
| `sfx_win.wav` | Fight won, achievement unlocked, Word Stone solved, hero cheer on the main menu | 430 ms | 0.86 |

\*Mix volume = loudness relative to `sfx_crit` in the prototype. The files are normalised, so set each `AudioSource.volume` (or the clip's mixer gain) to this value to keep the original balance. In the prototype the SFX sit well under the music (SFX peaks ≈ 0.14 vs music bus 0.75), so start the SFX mixer group around −12 dB relative to music and adjust by ear.

These SFX are simple placeholder synth blips; the GDD's explosion "filtered noise" is not in the current build. Replace freely with final sounds, keeping the same 8 events.
