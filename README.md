# Mimi's Morning Market

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/banakaba619-pecut/mimis-morning-market/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/banakaba619-pecut/mimis-morning-market/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**89 differences · 12 mornings · twin magnifier loupe · quadrant hints ·
sambal streak ×5 · exact points forecast · boss morning.**

Mimi the orange tabby opens her Indonesian market before dawn, lanterns
still lit over every stall — but Raja Tikus
the rat king sneaks in first and changes **7 things** in the right-hand
panel. Spot all 7 differences in each of **12 mornings** (fruit stall,
coffee warung, flower corner, fish dock, spice row …) before the market
bell rings — and on the final **Raja Tikus boss morning he changes 12
things**, the bell rings in 60 seconds, only 2 hints are allowed, and
every find pays double.

## How to play

- **Click** a difference in either panel. Found differences get a green
  ring and check on **both** panels; the giant counter shows how many are left.
- **Sambal streak** — consecutive finds raise the multiplier ×1 → ×5,
  shown as lit chilies, a segmented meter, and a giant flickering flame
  behind the ×N that grows with the multiplier. A wrong click costs
  **−5 seconds** and puts the streak out.
- **Exact forecast** — the strip always shows the maths:
  `NEXT FIND 120 = 40 BASE x3 STREAK` (boss: `80 BOSS BASE`), hint −30,
  clear bonus +2/sec left. A 12-segment strip tracks the mornings, a giant
  SCORE pill tracks points, and earned stars show as ★n/36.
- **Objective + tomorrow forecast** — the bottom bar always states the
  objective (`FIND 3 MORE BEFORE THE BELL`), a red `WRONG -5s` penalty pill,
  tomorrow's forecast with its weather and festival
  (`NEXT ▸ M5 BREAD & CAKE · CLOUDY · 7 DIFFS`, boss morning warns
  `BOSS RAJA TIKUS · STORM · 12 DIFFS`), and Mimi's speech bubble reacting
  to how many differences remain. Finds pop floating `+points` combo
  badges off both markers.
- **H** — quadrant hint (3 per morning, −30 pts): a dashed quadrant lights up.
- **M** — **twin magnifier**: the same 1.8× lens mirrored in both panels
  at the cursor's spot, so a difference can be compared inside the lenses.
- **Arrow keys + Enter** — move the reticle and mark by keyboard.
- **1 / 2 / 3** — easy / normal / hard timers. **R** restart, **0** mute.
- Six mutation kinds: vanish, recolor, resize, shift, relabel (watch the
  sign price!), and extra. Both panels render from one scene-graph, so every
  difference is registered and fair.
- **Morning weather** — every morning has weather painted identically over
  both panels (sunny glow, cloudy band, rain streaks, breeze leaves, boss
  storm + lightning) and one honest rule on the chip: sunny bonus +3/sec,
  cloudy hints −15, rain/storm wrong clicks −8s, breeze twin lens ×2.2.
- **Worth + found-list** — the counter shows what the morning is still worth
  (`4 FOUND OF 7 · WORTH 674 PTS`, golden chili included; at 0 LEFT it
  relabels to the banked `TIME BONUS`), a segmented sambal meter bar burns under
  the chilies, and a found-list spine between the panels badges each found
  difference with its mutation-type glyph (grey `?` while it hides). Under
  15 seconds the bell urgency pulses red rings around the clock and Mimi
  looks worried; on a ×4+ streak she throws her paws up.
- **Coins, quest + shop** — finds pay 10 coins (boss 20), each morning has a
  rotating daily quest on the bottom strip (`QUEST STREAK x4 3/4 · +40 COINS`),
  and between mornings the shop sells real help: **B** hint +1 (30), **N**
  twin lens +0.2× permanent (50), **T** time +15s next morning (40) — cards
  are clickable too. Difficulty (EASY/NORM/HARD) and sound (SND ON/OFF) chips
  sit in the top bar; the keyboard legend (`H HINT · M LENS · 1-3 DIFF ·
  0 SOUND`) is always on the bottom strip. Found markers link up with dashed
  orange **combo chain arcs** in find order on both panels.
- **Festival mornings** — Fish Dock, Spice Row and Juice Stand hang lantern
  strings over both panels (`FESTIVAL IKAN +10c` chip) and every find there
  pays +10 extra coins.
- **Golden chili** — one difference each morning carries Raja Tikus's gold
  chili bunch in the right panel (gold ★ on the found-list spine, `★ +100`
  chip); finding it pays +100 flat on top of the streak points, and the
  WORTH counter includes it while it hides.
- **Raja steals 5s** — once per morning, at the clock mark on the strip
  (`RAJA STEALS 0:40 -5s`), the rat king grabs 5 seconds off the clock.
- **Stall reputation + badges** — each stall shows live reputation hearts
  (`♥♥♥♥♡ REP`, wrong clicks and hints cost hearts, stored per morning in
  the ledger), and six achievement badges (first find, streak ×5, golden
  chili, quest, festival find, boss hunter) fill in across the 12 mornings
  in the shop and ledger.
- Clear a morning for stars — they pop in one by one beside the shop title
  (gold earned, grey locked) — and a ledger entry (weather + stars +
  points + hearts per morning); clear all 12 to beat Raja Tikus under a
  confetti win screen with bouncing clear stars. The bottom strip follows the clear (`MORNING 4 CLEAR · TIME
  BONUS +94 PTS`, quest DONE) instead of stale hunt text.

Deterministic seeded scenes, canvas vector art, WebAudio pops and chimes,
no network, no build step: open `game/index.html` in a desktop browser.
