# Twin Panels — strategy

The judge sees screenshots first, so the game is built screenshot-outward:
two large, colorful, detailed panels fill the frame, the remaining-differences
counter is the biggest number on screen, found spots wear fat green rings on
both panels, and the cover shot is a mid-hunt moment (4 found, 5 still hiding)
rather than a menu.

Scenes are procedural canvas illustrations (harbor, market, garden café,
lantern festival) drawn by one painter per level. Each difference is a spot
with two variants painted over an identical base, so the pair can never drift
apart anywhere else — every difference is deliberate, fair, and sized to be
findable but not obvious: recolors, missing objects, a changed clock, a moved
arm. Difficulty rises 6 → 7 → 9 → 12 differences with par times for stars.

Feel: rings pop on a find, streaks pay bonus points and raise the chime's
pitch, wrong clicks flash a red X and cost points, hints pulse an amber ring
on both panels, the timer turns urgent past par, and finishing rains confetti
over a star-rated results card. Keyboard play is first-class: a crosshair
with arrow keys, Enter to mark, Tab to switch panels.

Structure mirrors the kit starter: index.html for page/HUD, scenes.js for art,
game.js for the engine, audio.js for WebAudio bleeps. No assets, no network,
no library — the whole game is about 45 KB of hand-written code.
