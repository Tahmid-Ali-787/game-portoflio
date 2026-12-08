DROP YOUR SPRITE FILES HERE, WITH THESE EXACT NAMES:

  hero-idle-right.png   ← first sheet (3 idle frames, facing right)
  hero-idle-left.png    ← second sheet (3 idle frames, facing left)
  hero-attack-right.png ← attack sheet (6 attack frames, facing right —
                          one row. A left-facing attack is auto-mirrored
                          from this file, so only the right one is needed)

ENEMY SHEETS (one row each; left-facing frames are auto-mirrored —
your current roster faces LEFT and is configured for that):

  enemy-witcher.png     ← antlered stag beast           (4 frames)
  enemy-elden.png       ← winged red-caped scribe      (5 frames)
  enemy-cyber.png       ← horned red brute             (5 frames)

  Opaque white backgrounds are auto-keyed to transparent when the page
  runs over http(s). To send a different creature to a different world,
  or to flip which side its art faces (facesR), edit the ENEMY_FILES
  block in js/game.js.

Optional/other names: if you prefer different names, edit the
AVATAR_FILES / ENEMY_FILES blocks at the top of js/game.js to match.

TIPS
- Transparent background preferred (white backgrounds: tiles/edges may
  show up; ask me and I'll auto-key them out).
- All frames on one row, equal-width cells (idle = 1 row × 3 frames,
  attack = 1 row × 6 frames).
- Feet near the bottom edge of the sheet.

When the files are here, no code changes are needed — the engine picks
them up on the next page load. If one file is missing, the game falls
back to the procedural hero / procedural slash for that action, so
nothing breaks.
