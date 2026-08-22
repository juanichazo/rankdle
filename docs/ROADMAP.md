# Rankdle — Roadmap

Written against `feat/game-experience`. Assumes two in-flight workstreams have landed:
real drag-and-drop (`@dnd-kit/*` is already in `package.json`) plus animation polish, and
~8–12 additional metrics in `src/data/metrics.js`. Nothing below re-plans either.

Document language is English; every user-facing string it proposes stays es-AR, per
`CLAUDE.md`.

---

## 1. Where this is going

### The tension

The name is Rankdle. The header says *"Juego diario de geografía"* and prints today's date.
The visual language is NYT Games. Everything about the packaging promises a **daily puzzle**.

The game underneath is an **endless random practice mode**: `buildRounds()` in
`GameSession.jsx` calls `getRandomMetrics(5)` and `getRandomCountriesForMetric()`, both of
which bottom out in `Math.random()`. "Jugar de nuevo" in `ResultsSummary.jsx` remounts
`GameSession` and deals a brand-new session. You can play forty times an hour. Nothing is
saved, nothing is shared, no two players ever see the same puzzle.

This is not a cosmetic mismatch. The two products want opposite things:

| | Daily puzzle | Endless practice |
|---|---|---|
| Needs | Seeded shared challenge, one attempt, streak, share string | Difficulty curve, huge content pool, session variety |
| Retention comes from | Scarcity + habit + social proof | Depth + mastery + progression |
| Fails when | Content is stale, or you can replay it | Content repeats, or difficulty is flat |
| Backend needed | None | None |

### The call: daily-first, practice as the pressure valve

**Rankdle is a daily puzzle.** One seeded puzzle per calendar day, one attempt, a streak, a
spoiler-free share string. The endless mode that exists today survives as an explicitly
secondary **"Práctica libre"** — unlimited, unranked, does not touch the streak.

Reasons, in order of weight:

1. **It is the cheapest path to a game people return to.** A solo dev with no backend can
   ship a credible daily in a few days: a date-seeded PRNG, `localStorage`, and a clipboard
   string. An endless game that holds attention needs a difficulty system *and* a content
   pool an order of magnitude bigger than 20 countries. Daily buys retention with
   engineering we can actually afford.
2. **Scarcity turns the thin core loop into a feature.** Five rounds is a short experience.
   As "the only five rounds you get today" it is correctly sized. As "five rounds out of
   infinity" it reads as a demo.
3. **The share string is the entire distribution plan.** No backend means no accounts, no
   leaderboards, no push. An emoji grid pasted into a group chat is the only growth
   mechanism available, and it only works if everyone played *the same* puzzle.
4. **The design already committed.** Serif display face, cream card, one restrained accent,
   a dateline in the header. That is daily-puzzle costume. Committing makes it coherent;
   staying endless makes it a lie the header tells every day.

Keeping practice alongside it costs almost nothing once puzzle generation is seedable — same
`GameSession`, different seed and config — and it absorbs the "I want more" energy that would
otherwise pressure us into diluting the daily.

### What this commits us to

- The daily is **one attempt**. Refresh does not re-deal. Without that, "daily" is a label.
- Same date ⇒ same puzzle for every player. That makes determinism a **correctness property**,
  not a nicety, and is why a runtime data API is ruled out (§8) and why a handful of tests
  arrive with the seed (§9).
- Results must be shareable **without spoilers**: no metric names, no country names, no values.
- The daily must never break. A puzzle that 404s on a Tuesday costs a streak, and streaks are
  the only thing we have.

---

## 2. Sequencing at a glance

Effort scale: **S** ≈ under 2h · **M** ≈ half a day · **L** ≈ 1–2 days · **XL** ≈ 3+ days.

| Tier | Theme | Items | Total |
|---|---|---|---|
| 0 | Foundations — nothing else works without these | Seeded RNG + puzzle module, spread-aware sampler, storage module, live date | ~L |
| 1 | Ship the daily — the identity | Daily seed, one-attempt lock, streak, share string, stats modal | ~L–XL |
| 2 | Depth of play — the reason to stay | Dataset to 60–80, difficulty ramp, second guess, per-metric stats | ~XL |
| 3 | Practice as a real mode | Filters, seeded shareable practice links, weak-metric drill | ~L |
| 4 | Speculative — revisit after real usage | Survival, archive, build-time data pipeline, EN locale | — |

Tier 0 is genuinely blocking. Tier 2's difficulty work is blocked on Tier 2's dataset work —
that ordering is load-bearing and explained in §8.

---

## 3. Tier 0 — Foundations

### 0.1 Seeded RNG + extract puzzle generation

**What.** A new `src/utils/random.js` (`xmur3(str)` string hash → `mulberry32(seed)` PRNG →
`shuffle(array, rng)` Fisher–Yates → `sample(array, n, rng)`), and a new `src/game/puzzle.js`
exporting `buildSession({ seed, rounds, roundSize, filters })`.

**Why it matters.** It is the single unlock. Daily puzzles, shareable practice links,
difficulty configs and testability all fall out of it, and none are possible without it.

**Sketch.**
- `getRandomMetrics(count)` in `src/data/metrics.js` → `pickMetrics(count, rng)`; the
  `sort(() => Math.random() - 0.5)` on line 20 becomes `shuffle(METRICS, rng)`.
- `getRandomCountriesForMetric(metric, count)` in `src/data/countries.js` → takes `rng`;
  `shuffledCountries()` (line 31–33) loses its `Math.random()` sort the same way.
- `buildRounds()` moves out of `GameSession.jsx` (lines 11–16) into `src/game/puzzle.js`.
  `GameSession` stops constructing puzzles and starts *receiving* them:
  `<GameSession session={session} onComplete={…} />`, with `App.jsx` owning construction.
  That prop change is what lets one component serve both daily and practice.
- Note both current shuffles are `Array.prototype.sort` with a random comparator, which is
  **not** a uniform shuffle. Tolerable while results are throwaway; not tolerable once the
  same bias is baked into every player's daily.

**Effort.** M. **Risk.** Low. Touches three files but the surface is small and the behaviour
before/after is indistinguishable until §4 uses it.

### 0.2 Replace the retry sampler with a gap-aware sampler

**What.** `getRandomCountriesForMetric` currently shuffles up to 20 times hoping for 4
distinct values (`countries.js:37–44`) and, on failure, **silently returns a set with ties** —
an unsolvable round the player is scored wrong on. Replace it with an explicit spread
constraint.

**Why it matters.** It is a latent correctness bug today (`numLandBorders` has heavy ties:
0,0,1,1,2,3,3,4,4,5,6,6,6,7,8,9,10,14,14), it gets sharply worse as round size grows, and the
fix *is* the difficulty knob — so the same afternoon buys a bug fix and the mechanism §5.2
needs.

**Sketch.** `sampleWithSpread(pool, metric, count, { minGap, maxGap }, rng)` in
`src/game/puzzle.js`. Normalize gaps against the metric's range across the whole pool rather
than using raw ratios — life expectancy 76.5 vs 76.0 is a ratio of 1.007 but a real gap, and
GDP spans five orders of magnitude:

```
range = max(pool[key]) - min(pool[key])
gap(a, b) = |a[key] - b[key]| / range          // 0..1, comparable across metrics
```

Accept a candidate set only if every adjacent sorted pair satisfies the configured band.
`minGap > 0` subsumes the old distinct-values requirement. Easy rounds ask for
`minGap ≥ 0.15`; hard rounds cap `maxGap ≤ 0.08` so the values cluster. Fall back by relaxing
`minGap` in steps, and — unlike today — never return a set containing an exact tie.

**Effort.** M. **Risk.** Low, but note some metric/pool combinations cannot satisfy a tight
band with only 20 countries; the relaxation ladder must be deterministic so the daily stays
reproducible.

### 0.3 Storage module

**What.** `src/storage/progress.js` — a single versioned `localStorage` key (`rankdle:v1`)
behind `readProgress()` / `writeProgress(next)` / `recordSession(result)`.

**Why it matters.** Streaks, stats, the one-attempt lock and per-metric history all read and
write the same blob. Letting three components each do their own `JSON.parse` is how the
schema rots.

**Sketch.**

```js
{ version: 1,
  streak: { current, best, lastDate },          // lastDate = 'YYYY-MM-DD' local
  history: { '2026-08-20': { total, perRound, metricIds } },   // cap ~60 days
  metricStats: { gdp: { rounds, correctSlots, totalSlots } } }
```

Every read and write wrapped in `try/catch` — Safari private mode throws on write, and some
users have storage disabled entirely. A storage failure must degrade to "stats off", never
crash the round. Ship the `version` field and a `migrate(stored)` switch from day one; it is
free now and impossible to retrofit once real streaks exist in the wild.

**Effort.** S–M. **Risk.** Low. **Open question.** Do we ever surface "your data is stored
only in this browser"? A one-line note in the stats modal is honest and cheap.

### 0.4 Make the date live

**What.** `Header.jsx` computes `today` and `formattedDate` at *module scope* (lines 1–6), so
they freeze when the bundle loads. A tab left open overnight shows yesterday.

**Why it matters.** Cosmetic today. Once the puzzle is date-derived, the header and the
puzzle can disagree about what day it is — the exact bug that eats a streak and destroys trust
in the thing our whole retention story rests on.

**Sketch.** Move the computation inside the component, derive it from a shared
`todayKey()` helper in `src/game/daily.js` (§4.1), and re-check on `visibilitychange` /
`focus` so a returning tab picks up the rollover and can prompt "hay un Rankdle nuevo".

**Effort.** S. **Risk.** None.

---

## 4. Tier 1 — Ship the daily

### 4.1 Date-seeded daily puzzle

**What.** `src/game/daily.js`: `todayKey()` → `'YYYY-MM-DD'`, `puzzleNumber(dateKey)` → days
since a fixed epoch, `dailySession(dateKey)` → `buildSession({ seed: xmur3(dateKey), … })`.
`App.jsx` builds the session for today and hands it to `GameSession`.

**Why it matters.** It is the product. Everything in Tier 1 is downstream of it.

**Sketch.** Use the **local** calendar date (`getFullYear/getMonth/getDate`), not a UTC
instant. The tradeoff is deliberate: local means a friend in another timezone can briefly be on
a different puzzle number, but UTC means the puzzle flips at 9pm for a chunk of the Americas,
which is worse for the habit we are trying to build. Wordle made the same call. Accept a
`?date=YYYY-MM-DD` override in dev only, so a bad daily can be reproduced and inspected.

**Effort.** S once 0.1 exists. **Risk.** The epoch date is permanent — a change renumbers
everyone's history. Pick it once, hardcode it, comment it loudly.

### 4.2 One attempt per day

**What.** If `progress.history[todayKey()]` exists, the daily is done. `LandingPage.jsx` shows
the result, the streak, share, and a countdown to midnight instead of "Jugar".

**Why it matters.** Without this the daily is just an endless game wearing a date. It is also
the moment `LandingPage` earns its keep — right now it is a static rules card most players
will read once.

**Sketch.** `App.jsx` reads progress on mount and picks the initial screen; add a
`SCREEN.DONE` (or let `LandingPage` branch on a `todaysResult` prop — cheaper, one fewer
screen). A small `NextPuzzleCountdown` component owns its own `setInterval` so the ticking
second doesn't re-render the board. Practice mode stays reachable from this state — that is
the whole point of having it.

**Effort.** M. **Risk.** Players *will* find that clearing site data replays the day. Ignore
it. Client-side puzzles are unenforceable and the people doing it are not the audience.

### 4.3 Streak

**What.** Current and best streak, incremented on completion, shown on landing, results and
share.

**Sketch.** Pure function in `src/storage/progress.js`: same day ⇒ unchanged; `lastDate` is
yesterday ⇒ `current + 1`; older ⇒ reset to 1. Be forgiving with clock weirdness — a
`lastDate` in the *future* (traveller, skewed clock) should be ignored, never treated as a
break. Consider counting a streak on *playing*, not on scoring above a threshold: punishing a
bad day with a broken streak makes people stop playing on bad days.

**Effort.** S. **Risk.** Low. **Open question.** Streak freezes / one-day grace. Popular, and
a documented, predictable rule beats a generous-but-fuzzy one. Defer until people complain.

### 4.4 Share string

**What.** A spoiler-free emoji grid on `ResultsSummary.jsx`.

```
Rankdle #142 · 400/500
🟩🟩🟩🟩
🟩🟩⬜⬜
🟩🟩🟩🟩
⬜🟩🟩⬜
🟩🟩🟩🟩
🔥 7
```

One row per round, one square per slot in board order. No metric names, no countries, no
values — nothing that spoils a friend who hasn't played.

**Why it matters.** It is the only distribution channel a backend-free game has. It is also
the reason `GameSession` must report **per-slot** correctness up to `App`, not just a points
total — worth building into `onComplete` now rather than re-plumbing later.

**Sketch.** `src/game/share.js` → `buildShareText(result, progress)`. `navigator.share` when
available (mobile), else `navigator.clipboard.writeText` (requires a secure context), else
render the text in a selectable `<pre>` with *"Copiá esto"*. Show a *"¡Copiado!"* toast.
`onComplete` currently emits `{ rounds, scores, total }` (`GameSession.jsx:40`) — extend to
carry a `perRound: [{ metricId, correctFlags: [true,false,…] }]`.

**Effort.** M. **Risk.** Clipboard silently fails on `http://` origins that aren't localhost.
The visible-text fallback is not optional.

### 4.5 Stats modal

**What.** Games played, win rate (perfect sessions), current/best streak, a distribution
histogram of session scores.

**Why.** It is what the streak is *for*. A number with no home stops mattering.

**Sketch.** New `src/components/StatsPanel.jsx` reading `progress.history`. Render as a
`<dialog>` — native, focus-trapped, Esc-closable, zero dependencies. Reachable from landing
and results.

**Effort.** M. **Risk.** None.

---

## 5. Tier 2 — Depth of play

The core loop today is four items, one guess, values revealed, 2.5s, next. There is no
deduction, no recovery, and no ramp. This tier is where that changes. Evaluated first, in
order of how much depth each option buys per unit of work:

| Mechanic | Verdict | Reasoning |
|---|---|---|
| Difficulty ramp within a session | **Do** | Highest depth-per-hour once the sampler and dataset exist. Turns 5 flat rounds into an arc. |
| Second guess, count-only feedback | **Do, playtest-gated** | The only change that adds real deduction. Also the honest answer to "no way to recover". |
| Bigger dataset | **Do (prerequisite)** | See §8. Blocks the ramp; without it "harder" has nothing to draw from. |
| Per-metric stats | **Do** | Cheap after 0.3, and it is what makes practice mode purposeful. |
| Practice-by-category | **Do (Tier 3)** | Cheap, gives practice an identity separate from the daily. |
| Hints | **No for daily, maybe for practice** | Revealing one slot of four gives away most of the puzzle. §5.2 is the better recovery mechanic. |
| Unlockable metric categories | **No** | Gating content in a free daily is hostile, and localStorage loss silently confiscates unlocks. |
| Endless / survival | **Later (Tier 4)** | Competes with the daily for identity and exposes the 20-country ceiling faster than anything else. |
| Timer / speed scoring | **No** | Converts a thinking puzzle into a reflex game and directly fights §5.2. |
| Head-to-head / async multiplayer | **No — see §10** | Needs a backend. The seeded-URL version (§6.2) gets ~80% of the social value for ~2% of the work. |

### 5.1 Expand the dataset to 60–80 curated countries

Covered in §8. Sequenced first inside this tier because 5.2 depends on it.

### 5.2 Difficulty ramp inside the session

**What.** Rounds get harder across the five: round 1 is four countries with widely spread
values; round 5 is five or six countries with clustered values, optionally all from one
region.

**Why it matters.** It is the difference between five samples of the same task and a session
with a shape. It also gives the score a meaning — 500/500 currently says "you know that China
is bigger than Japan" five times.

**Sketch.** A `DIFFICULTY` table in `src/game/puzzle.js` consumed by `buildSession`:

```js
[ { size: 4, minGap: 0.15 },
  { size: 4, minGap: 0.10 },
  { size: 5, minGap: 0.06 },
  { size: 5, maxGap: 0.10 },
  { size: 6, maxGap: 0.08, sameRegion: true } ]
```

`sameRegion` needs the `region` tag from §8. Same-region rounds are the good kind of hard —
values genuinely cluster and the famous-country shortcut stops working.

**Two things break and must be fixed with it:**
- `ROUND_SIZE` is a module constant in `GameSession.jsx:7`; it becomes per-round data.
- `ResultsSummary.jsx:3` hardcodes `maxTotal = rounds.length * 100`, which is wrong the moment
  rounds have different sizes. **Recommendation:** normalize each round to 100 points —
  `Math.round(100 * correct / size)` — instead of a flat 25/country. The headline stays /500
  forever, scores stay comparable across difficulties, and the share string keeps one shape.
  Cost: the landing copy loses the crisp *"25 puntos por país"*; the honest replacement is
  *"cada ronda vale 100 puntos, repartidos entre los países"*.

**Effort.** L (M for the code, the rest is tuning). **Risk.** Difficulty tuning is empirical;
budget a couple of sessions of self-play. Guard against a hard round being *unsolvable* rather
than hard — if the top two values differ by 0.5%, the player is guessing, not deducing, and
that reads as unfair. Keep `maxGap` bands off the very bottom.

### 5.3 Second guess with count-only feedback

**What.** On "Comprobar", instead of ending the round, reveal **only how many countries are
in the right slot** — no colours, no values. The player rearranges and submits once more.
Values and per-row colours appear only after the final attempt. Points decay: full credit on
attempt 1, ~60% on attempt 2.

**Why it matters.** This is the biggest single change to how the game *feels*. Right now a
round is one snap judgement, resolved instantly, with no way to use what you just learned.
A count clue turns it into a small deduction problem — the Mastermind move — and it is the
correct answer to "there's no way to recover", far better than hints.

**Design detail that decides whether this works:** the feedback must be a **bare count**, not
per-row colours. With four items, "these two are wrong" forces the swap and attempt 2 becomes
free. A bare count out of 4 (24 permutations) is already generous; out of 5 (120) it is a real
puzzle. So this mechanic pairs naturally with the larger round sizes from 5.2 — another reason
5.2 lands first. Revealing *values* after attempt 1 would be strictly worse than useless: the
player could simply sort them.

**Sketch.** This is the change that breaks the current state shape. `GameSession` holds
`checked` as a boolean (line 27); it now needs attempt number, guess history, whether values
are revealed, and whether the round is closed — four flags that must never disagree. Convert
to `useReducer` with an explicit phase union at this point (§9.1):
`'ordering' | 'feedback' | 'revealed' | 'advancing'`.

**Effort.** L. **Risk.** The real one: it slows every round, and a daily that takes 6 minutes
is a different product from one that takes 90 seconds. **Gate it on playtesting** — build it
behind a flag in `puzzle.js` config, play a week of both, and be willing to throw it away.
Second risk: it complicates the share grid (does a square mean "right on attempt 1" or "right
eventually"?). Suggested answer: 🟩 first attempt, 🟨 second attempt, ⬜ never — which
incidentally makes the share string *more* interesting, not less.

### 5.4 Per-metric accuracy stats

**What.** Track correct-slots / total-slots per metric in `progress.metricStats`; surface a
ranked list in `StatsPanel.jsx` — *"Tu peor métrica: longitud de costa (38%)"*.

**Why it matters.** It converts a score into self-knowledge, which is the only progression a
game without unlocks can offer. It also gives practice mode its best entry point (§6.3).

**Sketch.** Falls out of `recordSession` once §4.4 makes `onComplete` report per-slot
correctness. Guard against small samples — hide a metric until it has ≥3 rounds, otherwise
one bad round brands a metric as your nemesis forever.

**Effort.** S–M. **Risk.** None.

---

## 6. Tier 3 — Practice as a real mode

### 6.1 Free practice, explicitly secondary
Today's endless behaviour, reached from a secondary link, never touching the streak, unlimited
replays. After Tier 0 this is `buildSession({ seed: randomSeed() })` — near-free. The work is
in the framing: it must be visibly *not* the daily, or it cannibalises it. **Effort.** S.

### 6.2 Seeded, shareable practice links
`#/practice?seed=abc123` reproduces an exact session. *"Te reto con esta"* — the cheap 80% of
async multiplayer: your friend plays your exact five rounds and sends back a score, with no
server, no accounts, no matchmaking. Needs the hash-route helper from §9.2. **Effort.** S–M.
**Open question.** Should the link carry the score to beat? Encoding it in the fragment is
trivial and trivially forged; forging it only cheats yourself. Ship it.

### 6.3 Filters + weak-metric drill
Practice restricted to a metric category (demografía / economía / geografía física) or a
region, plus a one-tap *"Practicá tu peor métrica"* fed by §5.4. Categories as **filters**,
never as **unlocks** (§10). Needs a `category` field on each metric in `src/data/metrics.js` —
coordinate with the in-flight metrics work rather than adding it twice. **Effort.** M.

---

## 7. Tier 4 — Speculative

Revisit only with real usage data.

- **Survival / endless mode.** Rounds until you miss, escalating difficulty. Genuinely fun,
  and the natural top end of practice — but it burns content faster than any other mode and is
  pointless below ~80 countries. Revisit after §8.
- **Archive of past dailies.** Free to generate (any past date reseeds deterministically), and
  it is the standard answer for new players who arrive on day 40. The question is whether
  archive play should count for anything. It should not; keep it unranked or the streak stops
  meaning "showed up every day".
- **Build-time data pipeline.** A `scripts/fetch-countries.mjs` that pulls World Bank / REST
  Countries once, normalizes to a single reference year, and writes a committed data file.
  This is the *only* form of "use a real API" worth doing (§8).
- **English locale.** Real reach unlock, but it means extracting every hardcoded Spanish
  string. Not worth it until the daily proves it retains anyone.
- **PWA / offline.** A daily puzzle with fully local data is the ideal offline app, and an
  installed icon is a strong habit hook. Cheap with a Vite PWA plugin — but it is a
  distribution optimisation for a game with no distribution yet.

---

## 8. The data ceiling

**This is more urgent than it looks.** With 20 countries, 4 per round, 5 rounds, the expected
number of distinct countries a player sees in **one session** is
`20 × (1 − (16/20)^5) ≈ 13.4`. Two-thirds of the entire database, every session. And because
`getRandomCountriesForMetric` samples each round independently with no cross-round memory, the
same country routinely shows up in three rounds of the same five. Recognition is not something
that sets in after a few weeks — it is immediate, and it is the fastest route to a player
deciding they have "finished" the game.

It also caps difficulty. You cannot build a same-region round from a pool with two African
countries in it, and you cannot build a tight-cluster round when the pool is 20 mostly-famous
outliers.

### Options

| Option | Cost | Verdict |
|---|---|---|
| Expand hardcoded array to 60–80 curated countries | ~half a day of careful data entry, mostly not engineering | **Do this** |
| Fetch from REST Countries / World Bank **at runtime** | ~M to write, permanent operational risk | **No** |
| Fetch at **build time**, commit the output | ~M–L, one-off | **Later** (Tier 4) — the right shape if we ever want 150+ |
| Tag countries with `region` + fame `tier` | ~S alongside the expansion | **Do, at the same time** |

### Why not a runtime API

1. **It breaks the daily's core guarantee.** The correct answer to a round is derived from the
   data. If the data can change between two players, or between a cached and an uncached load,
   two people can get different "correct" orders for puzzle #142. That is not a bug we can
   paper over — it is the daily promise failing.
2. **It makes the game fail when someone else's free API does.** A missed daily costs a
   streak, and the streak is the product.
3. **World Bank data is sparse and year-inconsistent per indicator.** "Latest available"
   silently mixes a 2019 GDP with a 2023 one and produces rankings that are *wrong* while
   looking authoritative. Any real pipeline must pin one reference year per metric and drop
   countries missing it — which is exactly the kind of judgement that belongs in a build step
   a human reviews, not in a `fetch()` at load.
4. REST Countries covers area/borders/coastline-adjacent fields but not GDP or life
   expectancy, so it is not one API anyway.

### Recommended shape

Grow `src/data/countries.js` to 60–80 rows, add two fields, keep the existing field names so
nothing downstream changes:

```js
{ name: 'Perú', iso2: 'PE', region: 'Sudamérica', tier: 2, population: …, … }
```

- `region` — enables same-region hard rounds (§5.2) and practice filters (§6.3).
- `tier` — 1 globally famous / 2 well known / 3 obscure. Difficulty is then "which tiers may
  the sampler draw from", which is a far better knob than value spread alone. Keep the daily
  mostly tier 1–2; let practice open tier 3.

**Costs to accept.** Data accuracy is now a real liability — a wrong value produces a puzzle
that punishes players who actually know the answer, which is the worst possible failure for a
knowledge game. Mitigations: one documented source and reference year per metric in a header
comment, and a `scripts/validate-countries.mjs` sanity pass (no nulls, no negatives, density
and GDP-per-capita recompute correctly, no exact ties within a region for any metric). Bundle
size is a non-issue: 80 countries × ~15 numeric fields is well under 40 kB before gzip.

---

## 9. Architecture: when the current shape stops being adequate

The current architecture is *correct for what it does today*, and most of it should survive.
Specific triggers and specific responses:

| Current | Adequate until | Then do |
|---|---|---|
| All round state in `useState` in `GameSession` | The round has more than one phase (§5.3) | `useReducer` in `src/game/sessionReducer.js` with an explicit phase union |
| `screen` string in `App.jsx` | We want deep links or a working back button (§6.2) | ~30-line `useHashRoute`, **not** React Router |
| Nothing persisted | Streaks (§4.3) | `src/storage/progress.js`, versioned, try/catch everywhere (§0.3) |
| Puzzle built inside `GameSession` | Two modes need different puzzles (§4.1) | Already handled by §0.1 — do it now |
| Hardcoded 20-country array | Difficulty needs a pool (§5.2) | Bigger curated array + tags (§8). Still no API |
| No tests | The daily makes determinism a correctness claim | Vitest + ~5 targeted tests |

### 9.1 The reducer trigger

Do **not** pre-emptively reducer-ify. `checked`/`order`/`roundIndex`/`scores` as four
`useState`s is readable and fine. The trigger is 5.3: the moment a round has
`ordering → feedback → revealed → advancing`, boolean flags start admitting impossible states
(`checked && !revealed && attempt === 2`) and the auto-advance effect has to reason about all
of them. Move to a reducer *at that commit*, not before.

### 9.2 Routing

Four screens do not justify a router dependency. A `useHashRoute()` hook reading
`location.hash` and subscribing to `hashchange` (`#/`, `#/practice`, `#/stats`,
`#/practice?seed=…`) is ~30 lines, gives back-button support and shareable practice links, and
adds nothing to the bundle. We already spent our dependency budget on `@dnd-kit` — which was
worth it, because hand-rolled accessible drag is genuinely hard. Routing is not.

### 9.3 Tests

There is no test framework, and for the current game that is a defensible choice. It stops
being defensible when we start telling users "everyone gets the same puzzle today". Add Vitest
alongside §4.1 and write **five** tests, not a suite:

1. `mulberry32(xmur3('2026-08-20'))` produces a fixed known sequence.
2. `dailySession('2026-08-20')` deep-equals itself across two calls, and differs from
   `'2026-08-21'`.
3. `correctOrder` handles `asc` metrics (currently **dead code** — every metric in
   `metrics.js` is `desc`, so that branch has never executed).
4. `sampleWithSpread` never returns a set containing a tie, for every metric.
5. `readProgress` survives corrupt JSON, a missing key, and a `version: 0` blob.

That is roughly an hour and it covers every claim the daily makes.

### 9.4 The latent effect bug to fix on the way past

`GameSession.jsx:35–50` — the auto-advance `useEffect` lists `onComplete` and `scores` in its
dependency array. It works today only because `App` happens never to re-render during a
session. The moment `App` holds anything that changes mid-session (a streak badge, a live
countdown, a stats value), `handleSessionComplete` gets a new identity on every render, the
effect re-runs, `clearTimeout` fires, and **the round never advances** — an infinitely
resetting 2.5s bar with no error in the console. Since §4 puts exactly that kind of state in
`App`, fix it in the same change: wrap `handleSessionComplete` in `useCallback`, or store it in
a ref, or (best) let the reducer from 9.1 own the phase and key the timer off phase alone.

---

## 10. Explicitly not doing

- **Real-time or async multiplayer with a server.** Needs a backend, persistence, matchmaking
  or invites, and reconnection handling — weeks of work and permanent operational cost, for a
  solo dev on a game with no players yet. §6.2's seeded URL delivers most of the social value
  for an afternoon.
- **Accounts and global leaderboards.** Same backend cost, plus moderation and data handling,
  and the scores are unenforceable: the entire dataset ships in the bundle, so any leaderboard
  is a list of who wrote the best console script. The share string *is* the leaderboard.
- **Unlockable metric categories.** Progression gating in a free daily puzzle is hostile, and
  with `localStorage`-only persistence, clearing site data silently confiscates everything a
  player earned. Categories as filters (§6.3): yes. As unlocks: never.
- **Hints in the daily.** With 4–6 items, revealing one placement gives away 25%+ of the
  puzzle. §5.3 is the better answer to the same need. A paid-in-points hint in *practice* is
  defensible later.
- **Timed rounds / speed bonuses.** Directly opposed to the deduction the game is trying to
  reward, and hostile to the deliberate, unhurried feel the NYT-ish design promises.
- **Runtime data API.** §8. A build-time script is the version worth having.
- **React Router / Zustand / Redux.** §9.2. Four screens and one session object.
- **TypeScript migration.** The only place types would pay is the country/metric data shape,
  and `scripts/validate-countries.mjs` (§8) covers that at a fraction of the cost. Revisit only
  if the data pipeline lands.
- **Sound.** Not rejected on merit — just consistently below everything above it, and a large
  share of daily-puzzle play happens muted.
- **A backend of any kind, for now.** Every feature in Tiers 0–3 is deliberately reachable
  with a static build on a CDN. That constraint is doing useful work: it keeps scope honest.

---

## Appendix — bugs and sharp edges found while reading

Rows 1–5 and 9–10 were **fixed in the same branch that added this document**, after this
roadmap was written. They are kept here with their resolution because the sections above
still reference them; where a section is written as future work for one of these, read it
as already done.

| # | Where | Issue | Status |
|---|---|---|---|
| 1 | `GameSession.jsx` | Auto-advance effect depended on `onComplete` + `scores`; would break if `App` re-rendered mid-session (§9.4). **Highest severity.** | **Fixed** — routed through `onCompleteRef`/`scoresRef`; deps are now GameSession-owned only. |
| 2 | `countries.js` | Sampler silently returned tied values after 20 failed attempts ⇒ unsolvable round, player scored wrong (§0.2). | **Fixed** — walks one shuffled permutation skipping seen values; 0 ties in 230k draws. |
| 3 | `countries.js`, `metrics.js` | `sort(() => Math.random() - 0.5)` is a biased shuffle. Measured 2.1× spread, under-drawing exactly the newest metrics. | **Fixed** — `utils/shuffle.js` (Fisher-Yates); spread now 1.02×. |
| 4 | `Header.jsx` | Date computed at module scope; stale in a tab left open past midnight (§0.4). | Open — cosmetic today, matters once the puzzle is date-derived. |
| 5 | `ResultsSummary.jsx` | `maxTotal` hardcoded 4 countries/round; wrong under variable round sizes (§5.2). | **Fixed** — `roundSize`/`pointsPerCorrect` now travel in the `onComplete` payload. |
| 6 | `ResultsSummary.jsx` | List keyed by `round.metric.id`; duplicate-key breakage if a session ever contains a repeated metric (rounds > metric count, or a category-filtered practice run). | Open — unreachable today (5 rounds, 22 metrics, no repeats). |
| 7 | `GameSession.jsx` | `correctOrder`'s `asc` branch is unreachable — every metric is `desc`. Dead until an `asc` metric ships; untested when it does. | Open by choice — kept as the extension point `metrics.js` documents. |
| 8 | `format.js` | No compact notation: US GDP renders as `US$ 27.360.000.000.000`. Hard to scan and compare — the exact task the reveal should help with. `Intl.NumberFormat('es-AR', { notation: 'compact' })` per metric would fix it. | Open — good small win. |
| 9 | `index.html` | `<html lang="en">` on an es-AR app; affects screen readers and hyphenation. | **Fixed** — now `es-AR`. |
| 10 | `App.css` / `index.css` | No `prefers-reduced-motion` guard on the animations. | **Fixed** — global block in `index.css`. |

Found later, during review of the drag-and-drop and metrics work:

| # | Where | Issue | Status |
|---|---|---|---|
| 11 | `AnimatedNumber.jsx` | An interrupted animation restarted from the *previous* animation's origin, snapping the counter backwards for a frame. | **Fixed** — cleanup writes the on-screen value into `fromRef`. |
| 12 | `AnimatedNumber.jsx` | `data-counting` stuck at `"true"` forever for any non-integer `value`, leaving the total permanently accent-green. | **Fixed** — compares against `Math.round(value)`. |
| 13 | `GameSession.jsx` | A permutation can never have exactly *n−1* fixed points, so the `¡Casi!` branch was unreachable and a round can never score 75. | **Fixed** — dead branch removed, invariant documented. |
| 14 | `GameSession.jsx` | After checking, the board has zero focusable elements for 2.5 s and the result was never announced to screen readers. | Partly fixed — `role="status"` on the result block; the focus gap remains. |
