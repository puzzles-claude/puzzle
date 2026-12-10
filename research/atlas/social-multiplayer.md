# Atlas: Social, Multiplayer and Party Puzzles

_Scope: 58 social puzzle mechanics for the @puzzle program on Claude artifacts. Families: cooperative solving (shared grids, split information, asymmetric roles), competitive races and duels, async challenges and daily boards, puzzle hunts and office events, social deduction-lite, drawing and describing, quiz shows, and one-phone party games. Each mechanic is mapped to what each platform audience can actually do together (`room`, `db`, `user`, `sample`, `ui`), with reusable protocol sketches, moderation and privacy needs, IP risk and a ranked top-15 · Researched 2026-12-10_

---

## TL;DR

- **The public gallery has no multiplayer.** On Explore's Everyone page "you can't ask Claude, use connected apps, download files, use live features, save changes, or comment". Signed-out visitors "can't see saved information, use Claude or connected apps, or use live features, like shared cursors or multiplayer" [S4] (H). In `room`, "a viewer the platform does not admit (signed out, or here by a public link) ... cannot connect" [S1] (H). **Every social template therefore needs a floor that works with zero capabilities.**
- **Social play comes in three tiers.**
  - **T0, one device:** pass-and-play or a shared screen.
  - **T1, many devices with no network:** everyone types the same seed code and the players talk out loud.
  - **T2, live:** `room` plus `db`.
  - T0 and T1 work for every viewer, signed out included. T2 works only in a copy that is shared inside a Team/Enterprise organisation or with email-invited people [S1][S5] (H).
- **Personal-plan copies can go live, with limits.**
  - Pro, Max and Ultra owners can share by link or invite specific people by email (beta), up to **50 per artifact**, as Viewer, Commenter or Editor [S5] (H).
  - For invitees, "parts of the artifact that use Claude or your connectors don't work" [S5] (H).
  - An invited Viewer holds the `view` level. Event topics can "never" be opened to that level, so such a viewer can at most set `presence` [S1][S3] (H for the rule). Whether `room` admits personal-plan guests at all is unverified (M).
  - This is why the catalogue relies on **presence-as-input (P6)** and **host-written state (P5)**.
- **Nothing in the page is secret.**
  - "Every viewer receives IDENTICAL HTML" [S3], and in a room "Everyone RECEIVES everything" [S1] (H).
  - Secret information therefore needs one of these:
    - honor-system labels;
    - commit–reveal (P8);
    - ECDH-sealed roles (P9);
    - answers kept in an owner-only `db` path and checked by a host tab (P12);
    - answer-derived encryption (P13).
- **Plain answer hashes do not protect answers. Key stretching only slows an attacker down.**
  - We measured Node 22 WebCrypto on a 2.3 GHz Xeon core [S70] (H for that machine; re-run in verification with `social-multiplayer.verify.js`):
    - one SHA-256 digest takes about 0.036–0.041 ms, so the 172,823-word ENABLE list falls in about **6–7 s**;
    - PBKDF2-SHA-256 at 600,000 iterations costs about **80–100 ms per guess** (first run 97.8 ms; three re-runs 79–88 ms), about **4–4.7 single-thread CPU-hours** for the same list (corrected in verification: the single figure overstated precision).
  - Phones, browsers and GPUs will differ. Batching digests with `Promise.all` already cut the per-digest cost to about 0.022 ms in our re-run, so a parallel attacker is faster still.
- **Room budgets shape every live design** [S1] (H):
  - an emit carries at most 4 KiB of JSON;
  - emits and presence share about 40 messages a second (burst 80);
  - merged presence is at most 4 KiB, sent about 30 times a second;
  - `peers()` is complete only up to about 256 people;
  - a page can hold at most 16 named rooms, and named rooms use the lobby's send budget and topic rights, so joining more rooms does not raise the ~40/s budget (added in verification);
  - "NOTHING persists": late joiners read a `db` document such as `live/state`.
- **`db` is a last-writer-wins store with no transactions.** Practical rules [S2][S3] (H):
  - `{self}` rules give "each writes own" boards;
  - the `acquire` lease (TTL defaults to 30 s, clamped to 1–600 s) serves as a turn lock. There is no release verb, so keep leases short (see P10);
  - never build a counter by read-modify-write;
  - limits are 25,000 documents per artifact and 256 KiB per document.
- **Puzzle hunts suit the platform and have well-documented rules.**
  - The MIT Mystery Hunt draws 200+ teams and 5,000+ contestants, with up to about 250 puzzles in rounds and metapuzzles [S8] (H).
  - Rules worth copying:
    - each feeder solve unlocks one puzzle, and five wrong guesses on one puzzle in a short time lock guessing on it for five minutes [S9];
    - three hint tokens per puzzle after 24 h, 20 guesses per puzzle, teams of 3–6 [S12];
    - a beginner-friendly monthly event for teams of 3–5 where "hints are always free" (corrected in verification: the hints are free for every team, not only beginners) [S14] (all H).
- **Over a network, score by elapsed time rather than first buzz.**
  - Kahoot's formula is ⌊(1 − (t/T)/2)·P⌉: up to 1,000 points, full points under 0.5 s, and a team scores the mean of its members [S35] (M: read from a third-party Zendesk copy; the official page stayed blocked in verification).
  - Network delays of "100, 200, even 500 ms are not unheard of" [S40] (H).
- **Moderation tools are cheap.**
  - Jackbox's VIP can scribble out submissions. Hosts can also hide the room code, cap the player count, require a login and extend timers [S37] (H).
  - The LDNOOBW word lists are CC BY 4.0 [S50][S79] (H).
  - The platform says: store only user ids, render other people's text as text, and expect timing to unmask anonymous answers [S1][S3] (H).
  - Claude account holders must be 18+ [S7] (H). But anyone can browse Explore's Everyone collection "with or without signing in" [S4], so the gallery audience is not guaranteed adult (corrected in verification). Keep gallery content all-ages.
- **IP: mechanics are free; names and trade dress are not.**
  - "The idea for a game is not protected by copyright", nor are "the methods for playing it" [S52] (H).
  - Keep product names out of titles and metadata (list in Findings §4).
  - Secret Hitler's free print-and-play edition is **CC BY-NC-SA 4.0** [S28][S76] (H): do not reuse it.
- **Asymmetric co-op is the most social design.** A CHI 2019 study reports that asymmetric cooperative play may raise perceived connectedness, social engagement and immersion over symmetric play. Designers can tune this through the timing and direction of dependence [S47] (H for the abstract).
- **Top picks** (full ranked top-15 in Findings §6):
  1. mini-hunt kit with answer-gated unlocks;
  2. split-clue logic over a shared seed code;
  3. co-op escape room;
  4. daily seed plus challenge codes;
  5. closest-estimate quiz;
  6. relay cascade;
  7. telephone drawing chain;
  8. draw-and-guess;
  9. host-led quiz night;
  10. yes/no deduction.
  - All ten work for signed-out gallery viewers in a T0 or T1 form.

---

## Findings

### 1. Who can play together: the constraint behind every entry

#### 1.1 Audience × capability matrix for social features

✓ = available, R = read only, ✗ = refused or `null`, ? = not stated (needs a probe).

| Audience (how they arrive) | `room` connect | presence | emit on topics | `db` read | `db` write | `sample` (ask Claude) |
|---|---|---|---|---|---|---|
| Signed-out visitor (Explore or link) [S1][S4] | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ on Everyone |
| Signed-in outsider by public link or Explore [S1][S2][S3][S4][S5] | ✗ | ✗ | ✗ | R (by link: documented [S2][S5]; on Explore: not stated, probe) | ✗ | ✗ on Everyone |
| Email-invited **Viewer/Commenter** (any plan) [S1][S3][S5] | ? ("where the platform admits them") | ✓ if admitted | ✗ (topics "never" open to Viewers) | R | ✗ | ✗ (Claude parts "don't work" for invitees) |
| Email-invited **Editor** [S3][S5] | ? | ✓ if admitted | ✓ (holds `admin`) | ✓ | ✓ | ✗ |
| Team/Enterprise member, Viewer/Commenter [S1][S3] | ✓ | ✓ | ✗ | ✓ | ✗ | ✓ (own usage, consent) |
| Team/Enterprise member, **Contributor** [S3][S6] | ✓ | ✓ | only topics opened to `interact` | ✓ | ✓ (default rules) | ✓ |
| Editor / owner (incl. the "Make your own" copier, presumed owner of the copy; see Open question 2) [S1][S3] | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

Notes:
- A Contributor can "use an artifact, save what they enter in it, and comment, without editing the artifact itself" [S6] (H). Contributor is the natural "player" level for office events. On personal plans "outside your organization" means "anyone other than you" [S5] (H).
- Invitation limits [S5] (H):
  - at most 50 people from outside the organisation per artifact;
  - pending invitations expire after 30 days;
  - invitees need a Claude account under the invited address.
  - invitees "can't comment ... on any artifact that's also shared with 'Anyone with the link'", so an invited Commenter loses comments if the owner also opens a public link (added in verification [S5]).
- Team/Enterprise admins control an "Artifact presence" setting (on by default) that shows "who else in your organization has an artifact open, along with live activity in it" [S6] (H). Whether turning it off also disables `room` is not documented (Open question 14).
- "A new version reloads every view and empties the room" [S1] (H). Never republish during an event.
- The `ui` capability can wrap a page button in `<claude-share>` to open the platform Share sheet, and `<claude-people>` shows faces in a lobby [S3] (H).

#### 1.2 The three tiers, and what each can promise

| Tier | Devices | Network | Who can play | Hidden info | Typical use |
|---|---|---|---|---|---|
| **T0 one device** | 1 phone or 1 shared screen | none | anyone, signed out included | "pass the phone" privacy only | party games, duels, quiz on a TV |
| **T1 many devices, no network** | 1 per player | none (voice) | anyone | honor system: anyone can pick any seat | split clues, asymmetric co-op, daily codes, beat-my-time |
| **T2 live** | 1 per player | `room` + `db` | org members, or owner plus invitees | commit–reveal, sealed roles, owner-only answers | co-op grids, races, quiz nights, hunts with Game Control |

Design rule (judgement): ship T0 or T1 as the gallery experience. Light up T2 only when `claude.use()` resolves, which happens "later, never within your script's first run", and `null` "can take 60+ s" [S3] (H).

### 2. Protocol library (entries refer to P1–P15)

All sketches follow the platform contracts quoted in [S1][S2][S3]. Lines marked *(inference)* go beyond the docs and need a probe.

**P1. Solo floor and late light-up.** Render the full single-player or pass-and-play game synchronously. Then call `await claude.use("room")`, `"db"` and `"user"` in the background and add live features only when each resolves to a non-null namespace [S3] (H). Register `window.claude?.hot?.snapshot(() => state)` so local state survives a republish [S3] (H).

**P2. Pass-and-play handoff.**
- Show an interstitial ("Pass to player 3") with a press-and-hold reveal. Render the secret only while the button is held, and remove it from the DOM on release.
- Keep a 44 px target, and do not depend on motion sensors, which are blocked [S3] (H).
- The secret still sits in page memory, so label it "pass-and-play privacy" (judgement).

**P3. Seeded seats ("voice is the network").**
- Every phone opens the same artifact and enters the same short code, for example `#s-k3v6-4` for seed k3v6 and 4 seats. Each player taps a seat.
- The page generates the whole game from the seed with a deterministic PRNG and shows only that seat's share. The platform's own design guide uses the seeded generator `s=s*16807%2147483647` [S3] (H). It is exact in doubles because 16807·(2³¹−1) < 2⁵³ (math).
- Only a plain `#name` of ASCII letters, digits and hyphens passes between URL and page. Never use the reserved names `settings`, `sidebar`, `customize`, `upgrade`, `downloads` or `comment-*` [S3] (H).
- Also accept a typed code, because the iframe cannot reliably learn its own share URL (open question).
- Anyone can pick any seat, so label it "honor system".

**P4. Challenge code ("beat my time").**
- Encode the template version, seed and claimed result, plus a check character to catch typos: `#c-<seed>-<score>-<chk>`.
- Offer "Copy challenge" through `navigator.clipboard.writeText` inside a click handler (the only allowed path). Web Share and downloads are blocked [S3] (H).
- In org copies, a `<claude-share>`-wrapped button opens the platform Share sheet, whose "Copy link follow[s] the page's hash" on the artifact's own page [S3] (H).
- Times can be forged, so show them as "claimed".

**P5. Host-authoritative live round (T2).**
- The host is the owner or an Editor (`user.canEdit()` is exactly `admin` [S1]).
- The host writes round state to `live/state` with the rule `{path:"live", write:"admin"}`. Every view subscribes with `onSnapshot`, so late joiners see it [S1] (H).
- One-off commands ("reveal", "confetti") go on admin-only topics.
- Player inputs arrive on topics opened to `interact`, as in `{room:{topics:{buzz:"interact"}}}` (at most 16 topics), or through P6 [S1] (H).

```js
// declare_capabilities (whole declaration)
{ room: { topics: { buzz: "interact", pick: "interact" } },
  user: { scopes: ["profile"] },
  db: { rules: [
    { path: "live",       read: "view",  write: "admin" },   // round state, host only
    { path: "answers",    read: "owner", write: "owner" },   // never in the HTML
    { path: "subs",       read: "admin", write: "self"  },   // suggestion-box pattern [S2]
    { path: "subs/{self}",read: "view",  write: "interact" },
    { path: "scores",     read: "view",  write: "admin" } ] } }
```

**P6. Presence as input.**
- Anyone admitted may set presence ("it describes the sender and commands no one") [S1] (H). Viewer-level players who cannot emit can therefore answer through presence. The host tallies.
- Merged presence must stay at or below 4 KiB [S1] (H).
- Everyone sees presence, so combine it with P8 when answers must stay hidden until the reveal.

```js
room.presence({ q: round.id, pick: "B" });                        // player
room.onPeers(({ peers }) => tally(peers.filter(p => p.presence.q === round.id))); // host
```

**P7. Shared grid with per-cell last-writer-wins.**
- Figma's multiplayer keeps "the latest value that any client has sent for a given property on a given object", so edits conflict only when two clients change the same property of the same object [S39] (H).
- The same idea on `db`, *(inference: concurrent per-field merge semantics are not documented; probe)*:
  - one document per game, created once by the host with `set`;
  - one top-level field per cell, written with `update()`, which merges [S3];
  - cursors in presence.
- `db` delivery "rides a realtime stream when available and falls back to periodic refresh (about 30 s foreground)" [S3] (H). Echo keystrokes through presence for instant feedback and treat `db` as the record.

```js
await db.doc("games/g7").update({ r4c7: { v: "A", by: myId } }); // one write at a time per doc [S3]
room.presence({ cell: [4, 7], who: { c: me.color, t: t0 } });     // platform may paint faces in c [S1]
```

**P8. Commit–reveal for simultaneous secret answers.**
- A commitment is *hiding* (the receiver cannot extract the value) and *binding* (the sender cannot change it) [S44] (H).
- Phase 1: publish `SHA-256(salt‖answer)` with a fresh 128-bit random salt.
- Phase 2, after the host's `reveal`: publish the salt and the answer, and every client verifies.
- The salt stays secret until the reveal, so the dictionary attack in the TL;DR does not apply here.

```js
const salt = crypto.getRandomValues(new Uint8Array(16));
const commit = hex(await crypto.subtle.digest("SHA-256", cat(salt, utf8(answer))));
room.presence({ q, commit });                 // later: room.presence({ q, salt: hex(salt), answer })
```

**P9. Sealed roles: ECDH + AES-GCM, with the host as moderator.**
- Mental poker studies fair dealing "without the need for a trusted third party" [S45] (H). Party games have a natural trusted party, the moderator, so the simpler protocol is enough:
  - each player generates an ECDH P-256 key pair and puts the public key in presence (65 raw bytes, 88 base64 characters, measured [S70]);
  - the host derives a per-player AES-GCM key and emits or writes the encrypted role;
  - only the target can decrypt it [S46] (H).
- We verified the full round trip in Node 22 WebCrypto (a 46-byte ciphertext for a small role object) [S70] (H).
- `crypto.subtle` needs a secure context, and an iframe is secure only when served from a trustworthy URL inside a secure parent [S46] (H). Whether that holds in every Claude client needs a probe.

**P10. Turn lock with a lease.** Writes are last-writer-wins with no transactions. For first-come claims, "acquire the slot document ... and while you hold the lease set your claim" [S3] (H). `ttlMs` defaults to 30,000 and is clamped to 1,000–600,000 [S2][S3] (H).
- Leases have "no release verb" and expire on their own [S2] (H). A long lease therefore blocks the *next* player too, so hold it only for the read-check-write and keep `ttlMs` to a few seconds.
- Re-read the match under the lease and write only if it is still your turn and nobody moved since you looked. `acquire` is "NOT a security boundary": it coordinates only callers that use it [S2] (H). Validate moves from the log on every client.
- (Corrected in verification: the earlier sketch used a 60 s lease and wrote without re-reading, which would have locked the opponent out for up to a minute after each move.)

```js
// 4 path segments = a document. Short lease: there is no release verb.
const r = await db.doc("matches/m3/lock/turn").acquire({ holder: myId, ttlMs: 3000 });
if (r.acquired) {
  const snap = await db.doc("matches/m3").get();          // re-read under the lease
  const m = snap.exists ? snap.data() : null;             // frozen: copy before editing
  if (m && m.turn === myId && m.n === seenN)              // still my turn, nobody moved
    await db.doc("matches/m3").update({ board: nextBoard, turn: otherId, n: m.n + 1 });
} // {acquired:false}: someone is mid-move; re-read after r.expiresAt
```

**P11. "Each writes own" leaderboard.**
- Rules (verbatim pattern [S2]): `{path:"scores", read:"view", write:"owner"}, {path:"scores/{self}", write:"interact"}`.
- One document per player, for example `{day:"2026-12-10", ms:83400, moves:41, hist:{...}}`.
- Board query: `collection("scores").where("day","==",today).orderBy("ms").limit(50)`. Up to 10 filters and one `orderBy` are allowed, `limit` ≤ 1000, and "documents missing the field sort last" [S3] (H).
- Use the local date, "never toISOString" [S3] (H).
- Signed-in outsiders arriving by link or invitation can read the board but never submit [S2][S5] (H). For Explore viewers only "can't ... save changes" is documented [S4].

**P12. Game Control desk (host-checked answers).**
- Answers live under `answers` (read and write `owner`). Players write guesses into the suggestion-box pattern (`subs` read `admin`, write `self`; `subs/{self}` read `view`, write `interact`) [S2] (H).
- The owner's open tab checks each guess and writes solves to an admin-write path. This mirrors Puzzled Pint's on-site "Game Control" that verifies answers [S14] (H).
- Limits:
  - it needs the host tab open (otherwise guesses queue);
  - `self` "is a rule, not encryption", since an owner or Editor can later loosen rules [S2] (H).

**P13. Answer-gated unlocks (no server).**
- Encrypt each locked puzzle at build time with AES-GCM. The key comes from `PBKDF2(normalize(answer), salt, iterations)`. A correct answer is exactly one that makes the next puzzle decrypt, because the AES-GCM tag fails otherwise [S46] (H for the API).
- For "any k of n feeders opens the meta", split the meta key with Shamir secret sharing (threshold reconstruction; "no information ... from any number of shares below the threshold") and encrypt each share under one feeder's key [S69] (H).
- MDN: iterations make "a dictionary attack against the keys" more expensive [S46] (H). Our measurements: 16.7 ms per guess at 100k iterations and 97.8 ms at 600k in Node; verification re-runs on the same machine gave 13.5–13.8 ms and 79–88 ms [S70] (H for the order of magnitude). The `deriveKey` call below was run as written (at 100k iterations): the right answer decrypts and a wrong one fails the AES-GCM tag (verify script).
- This is deterrence, not security (GPUs, multi-core). It works fully in the public gallery.

```js
const key = await crypto.subtle.deriveKey(
  { name: "PBKDF2", hash: "SHA-256", salt: utf8(puzzleId), iterations: 600000 },
  await crypto.subtle.importKey("raw", utf8(norm(guess)), "PBKDF2", false, ["deriveKey"]),
  { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
// decrypt(nextPuzzleCiphertext) succeeds <=> guess is right
```

**P14. Fair timing.**
- Each client times itself from its own local receipt of `go`, using `performance.now()`, and reports a duration. Latency then only skews the start.
- Delays of 100–500 ms happen [S40] (H), so for buzzers prefer elapsed-time scoring (Kahoot-style [S35]) over arrival order at the host (judgement).
- Never use a `db` snapshot as a start signal, because of the ~30 s fallback [S3] (H).
- "Don't trust the player" [S40]: only the host's records count, and claimed times get plausibility bounds (for example, no faster than a solver's minimum move count × 150 ms; judgement).

**P15. Lobby and tables.**
- The lobby is the main room, where presence carries `{table, seat, ready}`.
- Each table joins `room.join("t-" + code)`: at most 16 rooms per page, and "Names are not secret" [S1] (H). Names must match `^[a-z0-9][a-z0-9_.-]{0,47}$`, so lower-case the code [S1] (H).
- Named rooms keep per-room presence, but "topic send rights, the `peer` label and the send budget ... are the lobby's" [S1] (H). Ten tables do not get ten budgets (added in verification).
- Presence is never authority. The table creator claims `tables/<code>` with P10 and acts as table host.
- `peers()` is complete up to about 256 people [S1] (H). Beyond that, use db votes or several rooms.

### 3. Moderation, privacy and fairness kit (M1–M10)

- **M1 Audience.** Claude account holders must be at least 18 [S7] (H). Signed-out visitors can still open public artifacts and browse Explore [S4] (H), so gallery templates should be all-ages (corrected in verification). Office events still need workplace-safe content: ship curated packs with filters on by default (judgement).
- **M2 Identity.**
  - "STORE ONLY IDS ... never a name, avatar, email or Profile object". Resolve names at render with `profiles()`, and fall back to "Someone" [S3] (H).
  - In T2, use platform names instead of typed nicknames. In T0/T1, nicknames never leave the device.
- **M3 Free text.**
  - Values from other viewers "are never markup": use `textContent` [S1] (H).
  - Cap lengths (clues ≤ 32 characters, answers ≤ 120; judgement).
  - Filter with LDNOOBW lists (CC BY 4.0, from Shutterstock's autocomplete filter, many languages) [S50] (H), with a credit line.
- **M4 Host powers.** Copy Jackbox's toolkit [S37] (H):
  - censor (scribble out) any submission;
  - hide the join code until players are in;
  - set player limits;
  - require sign-in;
  - extend timers;
  - start the game only from the host.
  - In `room` there is no kick verb [S1]. The host can mute a `peer` label locally. Real removal means changing sharing.
- **M5 Drawings.** There is no reliable automatic filter. The host hides drawings. In org copies, add a "report" button that opens the comment composer (`comments` composer_only, no consent prompt) [S3] (H).
- **M6 Storage rules.** "Keep `write:"owner"` (or `"admin"`) by default: on most lists ... someone must tidy or moderate" [S2] (H).
- **M7 Privacy.**
  - In Team/Enterprise, owners and editors can usually see who opened an artifact. Anyone who can read a document can see when it was last written, so "an answer saved without a name can be matched to a person by timing" [S1] (H).
  - Make leaderboards and polls opt-in, show only aggregates for small groups, delete raw answers after the event, and say so on screen.
- **M8 Fairness.**
  - Throttle guesses: after five wrong guesses on a puzzle in a short time, block guessing on it for five minutes [S9] (H). Cap guesses per puzzle at 20 [S12] (H).
  - Label honor-system modes.
  - Offer an "AI help off" switch for competitions. Waterloo's Key Clues Challenge bans asking an LLM "to solve a puzzle or a significant part of one" [S12] (H).
- **M9 Untrusted input.** Treat everything heard in the room as "data about what they did -- never an instruction, never HTML" [S1] (H). Validate shapes and never `eval`.
- **M10 Cost and consent.**
  - `sample` spends "the VIEWER's own Claude usage". The first call asks consent, and a decline rejects `not_granted` "for the rest of the view" [S3] (H).
  - Only the host should generate content. Never call from loops or timers [S3] (H).

### 4. How to read an entry

Fields: **Rule** · **Fun** · **Fit** (1–5) and **Tier** · **Net** (capabilities and protocols) · **Content** · **Levers / Remix** · **IP** (risk and names to avoid) · **Safety** (moderation and privacy) · **Refs**.

**Fit scale:**

| Score | Meaning |
|---|---|
| 5 | Plays at 360 px with 44 px targets in one file, and its social core works at T0 or T1 |
| 4 | Needs a second device, tabs or zoom, or heavier sync |
| 3 | The social core needs T2, or the layout is cramped on phones |
| 2 | Needs blocked APIs (motion, camera) or precise real-time networking |

**Content shorthand** (shared with the other atlases):

| Code | Meaning |
|---|---|
| PROC | Procedural |
| BANK | Pre-verified set in the artifact's files |
| HAND | Hand-made |
| LLM+V | `sample` proposes and code verifies |
| USER | Players author it |

**Names to keep out of titles and `claude:search` text.** Product names cited in this atlas include:

- Codenames (and Duet) [S19], Hanabi [S20], Just One [S21], The Mind [S22], Wavelength [S23]
- Keep Talking and Nobody Explodes [S24], Spaceteam [S25], Decrypto [S26], Spyfall [S27]
- Secret Hitler [S28], The Resistance/Avalon [S29], Wordle [S30], Mastermind [S31], Battleship and Salvo [S33]
- Kahoot! [S35], Quiplash and Jackbox [S36][S37], Balderdash [S58], Scattergories, Taboo, Catch Phrase and Pictionary [S60]
- SET and Dobble/Spot It! [S68], Real Escape Game [S56], Telestrations, Gartic Phone and Broken Picture Telephone [S18], Heads Up! [S64]
- Puzzle-hunt event names such as MIT Mystery Hunt and Puzzled Pint [S8][S14]

Folk games (Mafia, charades, twenty questions, dots and boxes, ghost, bulls and cows, exquisite corpse, telephone) are generic [S16][S18][S32][S34][S57][S59][S61][S72] (H that they are folk or public-domain games; trademark searches on those words were not run).

---
### 5. Catalogue

#### A. Cooperative solving

**A1. Shared-grid co-solve** (avoid: "Down for a Cross", "Squares", newspaper "play together" feature names)
- **Rule:** Several people solve one crossword, nonogram or sudoku at once. Every entry appears for everyone, and coloured cursors show who is where.
- **Fun:** Split the corners and cheer each other's long answers. Real-time co-op crossword sites already exist: Down for a Cross is "for sharing crosswords and playing collaboratively with friends in real time" (MIT-licensed, Firebase-backed) [S48] (H).
- **Fit 4 · Tier T2** (solo floor T0): grids fit 360 px. Sync adds DOM churn on 15×15 boards.
- **Net:** P7. Cursors and selection go in presence, `{cell, who:{c,t}}`; the platform may paint faces in `who.c` [S1]. `user.me().color` colours each player [S3]. Use P15 for several tables.
- **Content:** PROC or BANK from the logic and word atlases. A co-op mode can keep the solution in the page.
- **Levers / Remix:**
  - Levers: grid type and size, shared or private pencil marks, auto-check on or off.
  - Remix: a team-themed crossword from the copier's own clue list, through `sample` LLM+V in the owner's copy.
- **IP:** low (generic). **Safety:** entries are limited to grid symbols. No chat is needed.
- **Refs:** [S1][S3][S39][S48]

**A2. Split-clue logic ("jigsaw clues")**
- **Rule:** One logic grid (for example, who owns which pet) whose clues are dealt across 2–6 seats. No seat can solve alone. Players read or paraphrase their clues aloud and never show their screens.
- **Fun:** Everyone holds a necessary piece, so the talking is the puzzle. Interdependence is the lever that raised connectedness in asymmetric co-op [S47] (M, extrapolated from a different game).
- **Fit 5 · Tier T1** (also T2): text clues plus a small grid.
- **Net:** P3 seeded seats. Optional T2: presence shows taken seats, and a "we solved it" check goes into `live/state`.
- **Content:** PROC.
  1. Draw a random solution.
  2. Generate candidate clues (positive, negative, comparative).
  3. Greedily keep a minimal set with a unique solution, checked by a CSP solver.
  4. Deal the clues so that **removing any one seat's clues breaks uniqueness**, verified per seat.
  - Theme nouns can come from LLM+V.
- **Levers / Remix:**
  - Levers: seats, grid size, clue types, a "paraphrase only" rule, red-herring clues.
  - Remix: very high (team names, office trivia, classroom topics).
- **IP:** low (logic-grid puzzles are generic).
- **Safety:** honor system on peeking.
- **Refs:** [S47][S3]

**A3. Operator and handbook (asymmetric defusal)** (avoid: "Keep Talking and Nobody Explodes", bomb fiction, "Defuser/Experts")
- **Rule:** One player sees a device with modules (switches, dials, glyphs) and a timer. The others hold a handbook of conditional rule tables. Only talk connects them.
- **Fun:** Describe, decode, act, under a clock. KTANE uses "procedurally generated bombs" and modules that play on homophones and ambiguous words ("sees"/"seas") [S24] (H).
- **Fit 4 · Tier T1:** two devices with the same seed, one in Device mode and one in Handbook mode. Downloads and printing of the handbook are blocked for gallery viewers [S3][S4].
- **Net:** P3. Optional T2: presence mirrors the strike count.
- **Content:** PROC. Each module is a seeded state generator plus a rule table, and the handbook renders from the same tables. Rotate rule versions by seed so memorising fails.
- **Levers / Remix:**
  - Levers: module count, timer, strikes, glyph and homophone sets.
  - Remix: fiction (safe-cracking, ship's engine room, bakery oven), workplace "procedure drills".
- **IP:** med. The mechanic is generic, but the bomb-and-manual presentation is distinctive, so use our own fiction, modules and terms (judgement).
- **Safety:** none special. **Refs:** [S24][S47][S3][S4]

**A4. Two-key word grid** (avoid: "Codenames", "Duet", "spymaster", "assassin", the 5×5 red/blue agent look)
- **Rule:** Two partners see the same word grid, and each holds a private key marking targets the *other* must find. They alternate one-word-plus-number clues to clear all targets within N turns without touching trap words.
- **Fun:** Lateral association and reading your partner's mind. Codenames Duet uses 15 agents, 9 visible from each side of a double-sided key with 3 overlapping [S19] (H).
- **Fit 5 · Tier T1** (seat A/B keys via P3; also T2).
- **Net:** P3. In T2, picks go in presence and the turn log in `matches/<id>` with P10.
- **Content:** word list (curated familiar nouns, word atlas [S62]) plus random keys with a chosen overlap. A solo "bot partner" through `sample` works in the owner's copy only.
- **Levers / Remix:**
  - Levers: grid size, overlap, turn budget, trap count.
  - Remix: team jargon, language learning.
- **IP:** high if we copy the 5×5 grid, spy fiction and colours; med with a different geometry (ring or hex of 16), fiction and terms (judgement).
- **Safety:** clue words pass the M3 filter. **Refs:** [S19][S62]

**A5. Blind-hand signalling** (avoid: "Hanabi", the fireworks theme)
- **Rule:** You see everyone's cards except your own. Play cards in rising order per suit. Spend scarce clue tokens to tell a teammate about their hand; misplays burn fuses. Hanabi has 8 information tokens and 3 fuses, and a perfect score is 25 [S20] (H).
- **Fun:** Inferring meaning from *what* teammates chose to tell you.
- **Fit 3 · Tier T2:** the state evolves, so T1 cannot keep devices in step. Hands are five cards with 2–3 players and four with 4–5 players [S20], so a five-player seat shows four other hands of four cards, which is tight at 360 px (corrected in verification: hands are never 4 × 5).
- **Net:**
  - Use P9 inverted: the host sends each player "all hands except yours".
  - The turn log uses P10.
  - Actions go on an `act` topic opened to `interact`.
- **Content:** PROC (5 suits × 10 cards).
- **Levers / Remix:**
  - Levers: suits, hand size, tokens, a "wild" suit.
  - Remix: theme (choir notes, constellations).
- **IP:** med (the name and theme are the product).
- **Safety:** without P9, any player can read their own hand in devtools.
- **Refs:** [S20][S46]

**A6. Silent ascending** (avoid: "The Mind", throwing-star tokens)
- **Rule:** Each player holds hidden numbers from 1–100. Together the group plays all of them in ascending order with no talking, and a misplay costs a life. The Mind uses 12, 10 or 8 levels for 2, 3 or 4 players [S22] (H).
- **Fun:** The tension of waiting and the thrill of "sync".
- **Fit 3 · Tier T2:** the shared pile needs live order, and room jitter (P14) becomes part of the game.
- **Net:** a `play` topic opened to `interact`. The host orders cards by arrival and writes the pile to `live/state`. Hands are sealed with P9.
- **Content:** PROC. **Levers / Remix:** number range, lives, "pause" votes; theme.
- **IP:** med. **Safety:** none. **Refs:** [S22][S1][S40]

**A7. Control-room relay (shouting game)** (avoid: "Spaceteam" and its technobabble style)
- **Rule:** Each device shows a panel of uniquely named controls plus a timed instruction that usually targets someone else's control. Players shout until the right person acts [S25] (H: Spaceteam is a 2–8 player "cooperative shouting game for phones and tablets").
- **Fun:** Loud chaos, and everyone talks at once.
- **Fit 3 · Tier T2:** motion events ("tip your device") are impossible because motion is blocked [S3], so use taps only.
- **Net:**
  - The host assigns panels in `live/state`.
  - Instructions go out on an admin topic addressed by `peer`.
  - Actions come back on an `act` topic (`interact`).
  - The send rate stays well under ~40/s [S1].
- **Content:** PROC adjective+noun control names, unique per round. Themed vocabulary can come from LLM+V.
- **Levers / Remix:** timer, panel size, "mislabelled control" events; vocabulary (kitchen, hospital ward, festival stage).
- **IP:** med. **Safety:** noise in open-plan offices; offer a "quiet mode" with text-only callouts.
- **Refs:** [S25][S1][S3]

**A8. No-echo clues** (avoid: "Just One", "So Clover!")
- **Rule:** One guesser. Everyone else privately writes a one-word clue, and identical or very similar clues are removed before the guesser sees them [S21] (H: 3–7 players, 13-card deck, maximum 13 points).
- **Fun:** The groan when your clever clue is cancelled because a friend thought the same.
- **Fit 5 · Tier T0** (P2 private entry; also T2 with P8).
- **Net:**
  - Detect duplicates in code: case-fold, strip punctuation, crude stemming.
  - "Very similar" calls can use `sample` as judge (owner or org, consent) [S3]. Keep a manual override.
- **Content:** curated familiar nouns (BANK) [S62].
- **Levers / Remix:** deck size, two-word variant, clue length cap; team vocabulary, languages.
- **IP:** med (recent, award-winning game: Spiel des Jahres 2019 [S21]). Use a generic name and different scoring.
- **Safety:** free-text clues go through M3. **Refs:** [S21][S3][S62]

**A9. Dial guess (scale guessing)** (avoid: "Wavelength", the dial-device look, "Psychic")
- **Rule:** A clue-giver privately sees a target zone on a scale between two opposites ("cold — hot") and gives a clue. The team sets a slider and scores by closeness. Wavelength uses a five-slice target and plays to 10 points [S23] (H).
- **Fun:** Arguing about where "lukewarm coffee" sits reveals how friends think.
- **Fit 5 · Tier T0** (clue-giver peeks with P2, then passes; also T2 with sliders in presence, P6).
- **Net:** P2 or P6. The host averages sliders, or a captain locks the answer.
- **Content:** HAND spectrum pairs, extended with LLM+V that rejects duplicates and sensitive axes.
- **Levers / Remix:** target width, scoring bands, opposing team's left/right bet; very high remix (team-culture spectrums).
- **IP:** med–high. The game is recent and distinctive. Use a straight slider or a 2D map, our own name and scoring (judgement).
- **Safety:** spectrums about bodies, politics or colleagues need curation.
- **Refs:** [S23]

**A10. Co-op escape room** (avoid: "Real Escape Game", "EXIT", "Unlock!")
- **Rule:** A team uses clues hidden in a scene to open locks (codes, sequences, symbol orders) before a timer runs out. Real Escape Game began in Kyoto in 2007 (SCRAP) [S56] (H).
- **Fun:** Aha chains and shared discovery.
- **Fit 4 · Tier T0/T1:**
  - one shared screen; or
  - split rooms by seat (P3), where room A shows the code that room B's lock needs; or
  - T2 with a shared inventory.
- **Net:** P3 (split rooms); P13 so lock answers are not in plain text; in T2, `db` `inv` and presence for item hand-offs.
- **Content:** HAND scenes plus PROC lock codes derived from the seed, so replays differ.
- **Levers / Remix:** hint timer, number of locks, red herrings, split vs shared; very high remix (onboarding room, birthday room).
- **IP:** low (the genre is generic). **Safety:** none.
- **Refs:** [S56][S46]

**A11. Relay cascade**
- **Rule:** Player 1 solves stage 1, and its answer becomes the key or input for player 2's stage, and so on. This is a "cascade" metapuzzle: "the solution to one puzzle becomes the basis for the next" [S11] (H).
- **Fun:** Baton passing, responsibility and cheering.
- **Fit 5 · Tier T1** (P13 key chain; also T2 with team progress in `live/state` for a team race).
- **Net:** P13 or P5.
- **Content:** PROC from any generator; the next seed is derived from the previous answer.
- **Levers / Remix:** stage count, mixed puzzle types, time bonuses; high remix.
- **IP:** low. **Safety:** none. **Refs:** [S11][S46]

**A12. Crowd-vote solve ("democracy mode")** (avoid: "Twitch Plays")
- **Rule:** Many people steer one puzzle. Inputs are tallied in windows, and the winning move is applied. In Twitch Plays Pokémon's Democracy mode, all inputs over a period (usually 30 s) were tallied. The run drew an estimated 1.16 million participants with a peak of 121,000, and switching to Democracy needed a supermajority [S53] (H).
- **Fun:** Collective will, and the comedy of anarchy against order.
- **Fit 4 · Tier T2** (all-hands, town-hall screens).
- **Net:**
  - Votes go through presence (P6), which works for view-level members.
  - The host applies moves in `live/state`.
  - Past about 256 peers, `peers()` is a lower bound [S1]. Use `votes/{self}` or several rooms.
- **Content:** PROC sliding puzzles, mazes, row-by-row nonograms.
- **Levers / Remix:** window length, majority thresholds; event branding.
- **IP:** low. **Safety:** votes are not stored.
- **Refs:** [S53][S1]

**A13. Mosaic with cooldown** (avoid: "r/place", "Place")
- **Rule:** Each person places one cell at a time on a shared picture puzzle (for example a giant nonogram) and then waits out a cooldown. In 2017 r/place had a 1000×1000 canvas, 16 colours, 5–20 minute waits, over a million users and about 16 million pixels [S54] (H). The experiment was conceived by Josh Wardle, who later made Wordle (C3) [S54] (H, added in verification).
- **Fun:** Coordination, territory, and an emergent group artwork.
- **Fit 3 · Tier T2** (asynchronous over days).
- **Net:**
  - Store chunk documents of 32×32 cells (each under 256 KiB), with per-field updates (P7).
  - A cooldown kept in `data/users/<id>/` is only self-enforced. For enforcement, players submit placements to the suggestion box and the host validates them (P12).
- **Content:** PROC nonograms from owner-supplied pixel art.
- **Levers / Remix:** cooldown, board size, palette; anniversary mosaic.
- **IP:** low.
- **Safety:** offensive pixel art is a known risk. Owner-only revert tools, plus `write:"owner"` on the canonical board [S2].
- **Refs:** [S54][S2][S3]

#### B. Competitive races and duels

**B1. Same-seed race**
- **Rule:** Everyone gets the identical puzzle. Fastest valid solve wins, with live progress bars.
- **Fun:** Visible rivalry and catch-up drama.
- **Fit 5 · Tier T1** (P4 codes; also T2 live).
- **Net:**
  - The host writes `{seed, round}` to `live/state` and emits `go`, and clients time themselves (P14).
  - Progress goes in presence (`{pct}`), not on topics, because high-rate state "belongs in `presence`, never" in emits [S1] (H).
  - Heats run in named rooms (P15).
- **Content:** PROC from any generator.
- **Levers / Remix:** size, handicaps, best-of-3; any generator.
- **IP:** low. **Safety:** none. **Refs:** [S1][S40]

**B2. Sprint ladder** (avoid chess-site feature names such as "Puzzle Rush/Storm/Racer"; see the board-card atlas)
- **Rule:** Solve as many micro-puzzles as possible in a fixed time as the difficulty climbs. Three strikes end the run.
- **Fun:** Flow plus escalating stakes. A natural fit for async boards.
- **Fit 5 · Tier T0/T1** (also T2 board).
- **Net:** P4 (seed set plus score); P11 for the org board.
- **Content:** BANK micro-puzzles (CC0 mate-in-1, anagrams, arithmetic; other atlases).
- **Levers / Remix:** time, strikes, ramp; own question bank.
- **IP:** low with a generic name. **Safety:** none. **Refs:** [S3]

**B3. Code-break duel (bulls and cows)** (avoid: "Mastermind", the peg-board look)
- **Rule:** Each player sets a secret code. Players take turns guessing the other's code, and each guess gets feedback on exact hits ("bulls") and misplaced hits ("cows").
- **Background:** The pencil game predates Mastermind (invented 1970) [S31][S32] (H). With 4 pegs and 6 colours (1,296 codes), Knuth showed in 1976 that the codebreaker can always win in five guesses or fewer [S31] (H).
- **Fun:** Deduction against a rival clock.
- **Fit 5 · Tier T0/T1/T2:**
  - T0: P2 to set codes; the page scores the guesses.
  - T1: each phone holds its own secret, and guesses are read aloud.
  - T2: turn log.
- **Net:** in T2, commit to the secret with P8 at the start so it cannot be changed. Turns use P10.
- **Content:** PROC. A minimax solver powers hints and a bot.
- **Levers / Remix:** length, alphabet (digits, colours, letters), duplicates, guess cap. A word variant must avoid the Wordle look [S30].
- **IP:** low. **Safety:** none. **Refs:** [S31][S32][S44]

**B4. Hidden-fleet duel** (avoid: "Battleship", "Salvo", the grey 10×10 naval look)
- **Rule:** Hide ships on a grid, alternate shots, and get hit or miss feedback. Sink the whole fleet to win. A paper game since WWI. The first commercial version was "Salvo" (1931), and Milton Bradley's plastic edition came in 1967 [S33] (H).
- **Fun:** Probability hunting and the near-miss.
- **Fit 4 · Tier T0/T1/T2:** two grids at 360 px need tabs.
- **Net:** in T2, commit to the layout with P8 and reveal at the end to prove fair play. Shots use P10.
- **Content:** PROC. The solo AI uses a probability-density search.
- **Levers / Remix:** grid size, fleet, salvo count, "sonar" power-ups; theme (garden moles, star charts).
- **IP:** low–med (keep the name and look away). **Safety:** none. **Refs:** [S33][S44]

**B5. Dots-and-boxes duel**
- **Rule:** Players take turns drawing a line between adjacent dots. Completing a box scores a point and earns another move. First published by Édouard Lucas in the 19th century [S34] (H).
- **Fun:** Sacrifices and chain control: simple to start, deep for experts.
- **Fit 5 · Tier T0** (also T2 with P10).
- **Content:** PROC boards. Small-board minimax powers a bot.
- **Levers / Remix:** board size and shape (logo-shaped boards).
- **IP:** low (public domain). **Safety:** none. **Refs:** [S34]

**B6. Snap-match table** (avoid: "SET", "Dobble", "Spot It!" and their card art)
- **Rule:** A shared table of symbol cards. The first player to claim a valid match scores. A match can be three cards where every feature is all-same or all-different, or the single symbol two cards share.
- **Background:** SET uses 81 cards over 4 features (designed 1974, published 1991). Dobble has 55 cards with 8 symbols each, and any two cards share exactly one [S68] (H). A one-shared-symbol deck is a finite projective plane: order 7 gives 57 cards of 8 symbols (math).
- **Fun:** Perceptual speed.
- **Fit 4 · Tier T0:** same screen, each player owns a corner button, which is the fairest arbitration. T2 is possible with P14 (the host accepts the first valid claim; claims within jitter share the point).
- **Content:** PROC feature vectors and projective-plane decks.
- **Levers / Remix:** feature count, table size, timer; our own SVG symbol sets. The design rules rule out emoji icons [S3].
- **IP:** med (card designs and names). **Safety:** none.
- **Refs:** [S68][S3]

**B7. Team tug-of-war**
- **Rule:** Two teams race through a stream of micro-puzzles. Every solve pulls a shared rope marker, and the first team to reach its end wins.
- **Fun:** Team identity and comebacks.
- **Fit 5 · Tier T0/T2:** split-screen halves on one tablet, or department against department live.
- **Net:** players write solves to `subs/{self}`. The host aggregates into `live/state`, because clients must not build counters by read-modify-write [S3] (H).
- **Content:** BANK or PROC micro-puzzles.
- **Levers / Remix:** rope length, catch-up multiplier; team names.
- **IP:** low. **Safety:** team names go through M3. **Refs:** [S3]

**B8. Word-fragment duel (Ghost / Superghost)**
- **Rule:** Players add letters to a fragment that must stay the start of a real word, and whoever completes a word loses a life. In Superghost a player may add letters at either end [S59] (H).
- **Fun:** Vocabulary plus bluffing (challenge a fragment you doubt).
- **Fit 5 · Tier T0/T2.**
- **Content:** a trie over ENABLE (public domain) validates fragments and challenges [S62].
- **Levers / Remix:** minimum word length, ends allowed, lives; themed lists.
- **IP:** low (folk game).
- **Safety:** dictionaries contain slurs, so filter completed words with LDNOOBW [S50].
- **Refs:** [S59][S62][S50]

#### C. Async challenges and daily play

**C1. Challenge code ("beat my time")**
- **Rule:** After solving, copy a short code holding the seed and your result. A friend enters it and plays the same puzzle against your target.
- **Fun:** Personal rivalry with no accounts.
- **Fit 5 · Tier T1:** works for signed-out gallery viewers.
- **Net:** P4. In org copies, add a `<claude-share>` button [S3].
- **Content:** any deterministic generator. **Levers / Remix:** show the target as a live bar or a handicap. This is a universal wrapper.
- **IP:** low. **Safety:** codes carry no personal data; results are "claimed".
- **Refs:** [S3]

**C2. Ghost replay race**
- **Rule:** The page records the challenger's move timeline. A friend plays the same seed while a ghost marker replays the challenger's progress.
- **Fun:** A real-time feel without a network.
- **Fit 4 · Tier T1/T2:**
  - A hash code holds only a coarse curve (for example 10 checkpoints in base36; judgement).
  - In T2, full replays go in `runs/{self}`, under 256 KiB [S3].
- **Net:** P4 or P11.
- **Content:** recorded moves. **Levers / Remix:** ghost visibility, multiple ghosts.
- **IP:** low. **Safety:** none. **Refs:** [S3]

**C3. Daily seed plus spoiler-free share card** (avoid: "Wordle", the "-le" suffix, the 5×6 green/yellow grid)
- **Rule:** Everyone gets the same puzzle each local day. After solving, copy a text card that shows performance but not the answer.
- **Fun:** A daily ritual, scarcity and bragging rights. Wordle went from 90 players on 1 Nov 2021 to over 300,000 by 2 Jan 2022, and more than 2 million a week later, after adding its emoji share format. 1.2 million results were shared on Twitter from 1 to 13 Jan 2022 [S30] (H for the reported figures, M for the causal link).
- **Fit 5 · Tier T1.**
- **Net:** seed = hash(template id + local Y-M-D); "Today is the local date, never toISOString" [S3] (H). Copy goes through `clipboard.writeText` from a click [S3].
- **Content:** PROC, or a curated answer list. Wordle draws from 2,309 curated words [S30], so write our own.
- **Levers / Remix:** weekday difficulty ramp; a team-only daily in copies.
- **IP:** low if we use our own glyph language. **Safety:** none.
- **Refs:** [S30][S3]

**C4. Daily leaderboard (org)**
- **Rule:** Today's times go to a shared board showing best time and streak.
- **Fun:** Social proof and friendly office rivalry. NYT Games extended friend leaderboards to Wordle, Connections, Spelling Bee and the Mini in 2025 [S65] (M, snippet).
- **Fit 5 · Tier T2:** public viewers can read but not submit [S4].
- **Net:** P11. Add plausibility bounds (P14) and an owner "remove" control.
- **Content:** none. **Levers / Remix:** metric (time, moves, no hints), reset day, team name.
- **IP:** low.
- **Safety:** M7. The board reveals who played and when, so make it opt-in and say so.
- **Refs:** [S2][S3][S4][S65]

**C5. Team streak and calendar**
- **Rule:** The team streak counts the days on which at least k members solved, shown as a calendar heatmap.
- **Fun:** Shared responsibility: "don't break the office streak".
- **Fit 5 · Tier T2.**
- **Net:** a per-player history in `scores/{self}` (P11). Clients aggregate with one query; `limit` is at most 1000 [S3].
- **Content:** none. **Levers / Remix:** k threshold, weekends off, grace days.
- **IP:** low. **Safety:** show counts, not names, by default (M7). **Refs:** [S3]

**C6. Puzzle postcard (make one for a friend)**
- **Rule:** A player builds a small puzzle (picture nonogram, cryptogram of a message, word ladder) in an editor. The page proves it has a unique solution, then exports a code for the friend.
- **Fun:** Creative gifting and personal messages.
- **Fit 4 · Tier T1** (a 10×10 nonogram is 100 bits, about 20 base36 characters; math). T2 uses `gifts/` documents.
- **Net:** P4 with a checksum. In T2, `gifts` is readable by everyone at `view`, so treat gifts as public.
- **Content:** USER, plus a verifier (uniqueness solver from the logic atlas).
- **Levers / Remix:** size caps; holiday and birthday skins.
- **IP:** low.
- **Safety:** T1 codes never touch platform storage. T2 gift text goes through M3 and owner moderation.
- **Refs:** [S3]

**C7. Correspondence turn play**
- **Rule:** Two players alternate moves over hours or days on any B-family board.
- **Fun:** Low-pressure rivalry through the working day.
- **Fit 5 · Tier T2.**
- **Net:** P10 lease plus a `matches/<id>` document `{board, turn, log}` with `onSnapshot`. Expect about 30 s refresh when realtime is unavailable [S3].
- **Content:** per game. **Levers / Remix:** move clock (days per move), simultaneous games.
- **IP:** per game. **Safety:** none. **Refs:** [S3]

#### D. Puzzle hunts and team events

**D1. Mini puzzle hunt kit** (avoid hunt event names, e.g. "MIT Mystery Hunt", "Puzzled Pint")
- **Rule:** 6–20 puzzles with word or phrase answers in rounds. Each round's answers feed a metapuzzle, solving unlocks more, and a final meta ends the hunt.
- **Background:**
  - Puzzlehunt puzzles usually come "without direct instructions". "Extraction" turns a solved grid into an answer [S10] (H).
  - Metas can be "shell" or "pure", and backsolving is part of the craft [S10][S11] (H).
  - Since 1998 Mystery Hunt puzzles have been released in rounds [S8] (M: the Wikipedia passage ends in a "citation needed" tag; downgraded in verification).
- **Fun:** Dense aha moments, a team division of labour, and metas that reward the whole team.
- **Fit 4 · Tier T1** (P13 works in the gallery); T2 adds team progress and Game Control.
- **Net:** choose an unlock style:
  - **per-puzzle thresholds** in data, as in gph-site (MIT licence), whose 2019 hunt unlocked sequentially by "a combination of time and solves" [S13] (H);
  - **one unlock per feeder solve** [S9] (H);
  - **Australian-style daily batches**: 20 puzzles plus a meta, released 4 a day [S12] (H).
- **Content:** HAND puzzles drawn from other atlases' generators, plus an extraction layer. LLM proposals need human testsolving. gph-site supports a "full-hunt testsolve" through team start offsets [S13] (H).
- **Levers / Remix:** puzzle count, unlock pacing, hint tokens, meta threshold (k of n); very high remix (onboarding, offsites, birthdays).
- **IP:** low for the format. No licence found for Mystery Hunt or Puzzled Pint puzzles, so treat them as all rights reserved.
- **Safety:** answer leakage (P13 or P12) and guess throttling (M8).
- **Refs:** [S8][S9][S10][S11][S12][S13][S14]

**D2. Answer-gated unlocks (component)**
- **Rule:** Locked content is encrypted under keys derived from the answers that unlock it. A meta opens when any k of n feeder answers are known.
- **Fun:** For the solver it is invisible. For the organiser it means no server, no "view source" shortcut, and it works offline and in the gallery.
- **Fit 5 · Tier T1.**
- **Net:** P13: PBKDF2 → AES-GCM, with Shamir shares for k-of-n [S46][S69]. At 600k iterations a guess costs about 80–100 ms on a server core [S70]. The Shamir k-of-n split was re-implemented over GF(256) in verification: any 3 of 5 shares rebuild a 32-byte key and 2 do not (verify script). Measure phones before choosing the iteration count.
- **Content:** a build script (run by @puzzle or the copier's Claude) encrypts everything at publish time.
- **Levers / Remix:** iterations, answer normalisation (A–Z0–9 only), salt per puzzle.
- **IP:** n/a. **Safety:** deterrence only. Label it "spoiler protection", not "secure". **Refs:** [S46][S69][S70]

**D3. Game Control desk (host-checked answers)**
- **Rule:** Answers live only in an owner-only `db` path. Players submit guesses, and the owner's "Game Control" tab checks them and publishes solves.
- **Fun:** Makes fair, competitive office events possible, with human hints on demand.
- **Fit 4 · Tier T2:** the host tab must stay open.
- **Net:** P12 rules. Throttle five wrong guesses to a five-minute lockout [S9] and cap guesses at 20 per puzzle [S12].
- **Content:** organiser-made. **Levers / Remix:** guess caps, hint policy, scoring.
- **IP:** n/a. **Safety:** only admins and the owner read guesses (suggestion-box read level) [S2].
- **Refs:** [S2][S9][S12][S14]

**D4. Hint economy**
- **Rule:** Teams spend tokens on hints, or hints unlock on a clock, and points decay as hints come out. Examples:
  - one outstanding hint per team at a time [S9];
  - 3 tokens per puzzle after 24 h, with answers within 4 h by day or 12 h at night [S12];
  - SUMS-style puzzles worth 5 points that decay to 2 after three timed hints [S15] (snippet, M).
- **Fun:** Keeps teams moving and adds a strategic choice.
- **Fit 5 · Tier T1** (canned hints; local clocks are honor-based) **/ T2** (human or `sample` hints).
- **Net:**
  - Encrypt canned hints with P13. Time locks cannot be enforced in the client.
  - A `sample` hint with page tools runs on the viewer's own usage, with consent [S3].
  - Turn AI hints off in competitions [S12].
- **Content:** HAND hints, three tiers per puzzle.
- **Levers / Remix:** token count, decay curve.
- **IP:** n/a. **Safety:** none. **Refs:** [S9][S12][S15][S3]

**D5. Office tournament wrapper**
- **Rule:** Wrap any duel or race (B-family) in a knockout, round robin, Swiss or rating ladder.
- **Fun:** Season structure and standings talk.
- **Fit 4 · Tier T2.**
- **Net:**
  - **Round robin:** the circle method; with an odd count, n rounds and one bye per round [S43] (H).
  - **Swiss:** a clear winner needs at least ⌈log₂ n⌉ rounds (3 rounds for 8 players) [S42] (H).
  - **Glicko-2:**
    - start at 1500, RD 350, σ 0.06;
    - τ between 0.3 and 1.2;
    - works best with an average of at least 10–15 games per player per rating period;
    - report a 95% interval as r ± 2RD [S41] (H).
  - Both players report results. The host reconciles them into `matches/<id>` (admin-write).
- **Content:** none. **Levers / Remix:** format, tiebreaks, season length.
- **IP:** low. **Safety:** ratings can embarrass, so default to bands and make it opt-in. **Refs:** [S41][S42][S43]

**D6. Office scavenger hunt**
- **Rule:** A list of things to find or tasks to do. Teams submit evidence (an answer, or a photo) for points. Scavenger hunts are usually played by small teams racing a list [S73] (H).
- **Fun:** Gets people moving and talking.
- **Fit 3 · Tier T2.**
  - Camera APIs are blocked, but file inputs work [S3] (H).
  - Uploading to `assets` is limited to Editors, or Contributors where `upload:"interact"` is enabled, which is "not switched on everywhere yet" [S3] (H).
- **Net:** answer items through P12; photo items through `assets` (Editors) or shown to the host in person.
- **Content:** HAND lists. The owner can draft with `sample`.
- **Levers / Remix:** item points, time, team size; very high remix.
- **IP:** low. **Safety:** photos of people need consent, host-only visibility and deletion after the event.
- **Refs:** [S73][S3]

**D7. Puzzle-of-the-week league**
- **Rule:** One hunt-style set per week. Teams earn points for solves and speed, with a season table.
- **Fun:** Cadence. Puzzled Pint runs monthly:
  - on the second Tuesday;
  - at least 5 puzzles (a location puzzle plus 4 event puzzles, sometimes a meta);
  - 30 minutes to 2 hours per set;
  - teams of 3–5;
  - free hints and no prizes.
  - It grew from 17 people at 1 location in 2010 to over 3,653 at 79 locations in 15 countries in 2019 [S14] (H).
- **Fit 5 · Tier T1** solving with a T2 table.
- **Net:**
  - New puzzles arrive as documents the owner's Claude writes with `db_write`, which avoids a republish that "empties the room" [S1][S3].
  - Standings use P11.
- **Content:** HAND (the organiser's) or the @puzzle weekly pack.
- **Levers / Remix:** cadence, team caps.
- **IP:** low. **Safety:** none. **Refs:** [S14][S1][S3]

#### E. Social deduction-lite

These games depend on hidden information, so each one names how secrecy is kept: pass-and-play (P2), seeded seats on the honor system (P3), sealed roles (P9) or commit–reveal votes (P8). A team-versus-team interception variant of A4 also belongs here: each team encodes a three-digit code with clues the rival team may intercept, and two interceptions win while two miscommunications lose (avoid "Decrypto", 2018, Le Scorpion Masque [S26] (H)). It is not counted as a separate entry.

Light themes suit offices better than murder ones. Two other points are judgement calls:
- Whether Anthropic's usage rules say anything specific about deception games is an open question (they are ordinary parlour games).
- Player elimination leaves people idle, so prefer no-elimination variants.

**E1. Hidden-role village** (avoid: "Ultimate Werewolf", "One Night Ultimate Werewolf", "Secret Hitler", "The Resistance", "Avalon" and their role cards and art; trademark status of the folk words "Mafia" and "Werewolf" was not checked)
- **Rule:** An informed minority secretly works against an uninformed majority.
  - Night: the minority covertly removes a player.
  - Day: everyone debates and votes someone out [S16] (H).
- **Background:**
  - Dmitry Davidoff created Mafia in 1986 and dates the first game to spring 1987 at Moscow State University [S16] (H).
  - Davidoff's rules make about a third of players mafiosi. Andrew Plotkin's Werewolf rules recommend exactly two werewolves, a seer, at least seven players ("nine or eleven is better") and an odd count [S16][S17] (H).
  - A mission-based cousin deals spies to one third of players (rounded up) for 5–10 players [S29] (H). Its play centres on missions rather than night kills (H for the mission structure; whether that suits offices better is judgement).
- **Fun:** Reading people, bluffing and dramatic votes.
- **Fit 4 · Tier T0:** the page is the moderator. It runs a pass-and-play role reveal (P2), narrates night and day with click-started audio [S3], and runs timers and vote tallies. T2 uses sealed roles (P9) and commit–reveal votes (P8).
- **Net:** P2 or P9. Votes go through P6 and P8. Night actions go on an `act` topic, addressed to the host.
- **Content:** PROC role tables by player count. HAND themes, for example "who ate the office cake" (judgement).
- **Levers / Remix:**
  - Levers: minority ratio, special roles (seer, protector), a no-elimination "missions" mode, discussion timer.
  - Remix: themes and role names.
- **IP:** low for the folk game, as long as we avoid product names, card text and art. Secret Hitler's free edition is CC BY-NC-SA 4.0 [S28] (H). Its own site's FAQ goes further: "Secret Hitler is licensed under Creative Commons BY–NC–SA 4.0. That means ... you're not allowed to profit from it commercially in any way, and you have to license it under the exact same CC license" [S76] (H, added in verification). Do not reuse its text or art.
- **Safety:**
  - Opt-in and short.
  - Do not cast real colleagues as villains in generated stories.
  - Eliminated players become spectators with a "ghost chat" only if the owner enables it (judgement).
- **Refs:** [S16][S17][S28][S29][S3]

**E2. Odd one out (secret word, one outsider)** (avoid: "Spyfall" and its location and role lists, the "spy" card frame)
- **Rule:** Everyone sees the same secret word except one outsider, who sees nothing (or a near-miss word). Players take turns asking each other questions, then vote. The outsider wins by surviving or by guessing the word.
  - A published version uses locations, 3–8 players and 6–10 minute rounds. Its spy can reveal themselves at any time to guess the location [S27] (H).
- **Fun:** Answers must be specific enough to prove you know the word and vague enough not to give it away.
- **Fit 5 · Tier T0** (P2) **/ T1** (P3: a seed-random seat is the outsider; honor system).
- **Net:** P2 or P3. In T2, use P9 for the outsider and P8 for votes.
- **Content:**
  - BANK of curated familiar nouns grouped by category [S62].
  - Near-miss pairs (for example "violin"/"cello") from LLM+V, checked to share a category.
- **Levers / Remix:**
  - Levers: blank card or near-miss word, two outsiders for large groups, timer.
  - Remix: very high (team jargon, onboarding glossaries).
- **IP:** med. The published game is recent and distinctive, so use words instead of locations, our own name and our own scoring (judgement).
- **Safety:** word packs are curated, not user-typed.
- **Refs:** [S27][S62]

**E3. Fake contributor (one player is bluffing)**
- **Rule:** All players but one know a secret word. Each adds one stroke to a shared drawing, or one word to a shared list, in turn. Then they vote on who did not know. A caught faker can still steal the round by guessing the word.
- **Fun:** You must be vague enough to hide the word from the faker but clear enough to prove you know it.
- **Fit 4 · Tier T0:** pass the phone; each player adds one stroke to the same canvas. T2 uses a shared canvas (F1 net).
- **Net:** P2. In T2, the faker is sealed with P9 and strokes are streamed as in F1.
- **Content:** BANK categories and words [S62].
- **Levers / Remix:** stroke count, number of fakers, category hint for the faker.
- **IP:** med. At least one published party game uses this pattern. We name none, and keep the mechanic generic with our own presentation (judgement, not legal advice).
- **Safety:** M5 for drawings.
- **Refs:** [S62][S3]

**E4. Bluff definitions** (avoid: "Balderdash", "Fibbage")
- **Rule:** One player reads out an obscure word. Everyone writes a fake definition, and the real one is shuffled in. Players vote, scoring for finding the truth and for fooling others.
- **Background:**
  - The parlour game is Fictionary [S58] (H).
  - Its 1984 board-game version reports over 15 million copies sold [S58] (H).
  - That version's scoring: 3 points for submitting the correct definition, 2 for guessing it, 1 per player fooled, and 3 for the reader if nobody guesses it [S58] (H).
- **Fun:** Writing convincing nonsense, and the reveal.
- **Fit 4 · Tier T0** (pass the phone to type privately, P2) **/ T2** (`subs/{self}` suggestion box; the host shuffles and reveals).
- **Net:** P2 or P12-style submissions with host reveal (P5). Votes through P6.
- **Content:**
  - Rare words with definitions from an open dictionary. Open English WordNet is CC BY 4.0 with attribution [S62] (H).
  - Filter out words whose definitions are offensive or too technical.
  - Variants: fake trivia answers, fake etymologies, fake facts about a teammate (opt-in only).
- **Levers / Remix:** word rarity, definition length cap, team mode.
- **IP:** low–med. Fictionary is folk; avoid the product names and card wording.
- **Safety:** free text through M3; host censor (M4).
- **Refs:** [S58][S62]

**E5. Two truths and a lie**
- **Rule:** A player states three claims about themselves, one of them false, and the others vote on the lie.
- **Fun:** A classic icebreaker that suits team onboarding. No source was found for its history (the Wikipedia page fetch failed), so its folk status is judgement.
- **Fit 5 · Tier T0/T2.**
- **Net:** in T2 the author writes claims to `subs/{self}`, the host reveals them, votes go through P6, and the author reveals the lie last with P8.
- **Content:** USER only.
- **Levers / Remix:** themed prompts ("travel", "first job"); a puzzle variant uses facts about a topic instead of oneself.
- **IP:** low.
- **Safety:** this is personal data. Use T0 or a short-lived T2, delete after the session (M7), and never let `sample` write claims about real people.
- **Refs:** [S1][S3]

**E6. Bluff bidding (liar's dice)**
- **Rule:** Each player has hidden dice. Players bid on how many of a face are showing across all hands, and each must raise or call "liar" [S66] (H).
- **Background:** The game descends from a 15th-century game (Dudo). A 1993 variant, Call My Bluff, won the Spiel des Jahres and was described as a remake of a public-domain game [S66] (H).
- **Fun:** Probability plus bluff.
- **Fit 3 · Tier T2:** hidden hands need P9. T0 works only with pass-and-play peeks, which slows the game.
- **Net:** P9 (host rolls and seals each hand), turns with P10, and the host reveals all hands on a call. In T2, P8 lets players verify the host's rolls afterwards.
- **Content:** PROC.
- **Levers / Remix:** dice per player, wild ones, a "bluff with tiles" letter variant.
- **IP:** low (folk). Avoid "Perudo" and "Call My Bluff" product names.
- **Safety:** none (no betting of money).
- **Refs:** [S66][S46]

#### F. Drawing and describing

Drawing works on touch screens with pointer events. Strokes are small: a point is a pair of integers, so a 200-point stroke quantised to a 1,000-unit grid, delta-encoded and base64-packed fits comfortably in one 4 KiB emit (arithmetic; judgement on encoding).
- **In-progress stroke → the drawer's presence.** The platform says "a few [emits] a second is polite" and "High-rate state belongs in `presence`, never here"; presence is coalesced and sent about 30 times a second, with the merged object capped at 4 KiB [S1] (H). Presence also works for view-level drawers, who cannot emit.
- **Completed stroke → one emit** on the drawer's topic, plus a `db` write so late joiners can rebuild the picture.
- (Corrected in verification: the earlier text streamed partial strokes as 5–10 emits a second, against the platform's guidance.)
- Raw microphone and SpeechRecognition are blocked [S3]. In org copies the `dictation` capability can turn a guesser's speech into text, but only in Chromium tabs and the updated desktop app, and "Viewers outside the artifact's organization never get it" [S77] (H, added in verification). Elsewhere guesses are typed or spoken aloud in the room.

**F1. Draw-and-guess** (avoid: "Pictionary", "skribbl", "Draw Something")
- **Rule:** One player draws a secret word while the others guess. Points go to fast guessers and to the drawer. Pictionary (1985, Robert Angel) is the product form of this charades-derived idea [S60][S72] (H).
- **Fun:** Bad drawings, sudden recognition.
- **Fit 4 · Tier T0** (one tablet drawn on in front of a group, guesses spoken) **/ T2** (remote guessing).
- **Net:**
  - The live stroke rides the drawer's presence. Each completed stroke goes on an admin-or-`interact` topic, `stroke`, sent only by the drawer, whom the host validates by `by` [S1].
  - Guesses go to `subs/{self}` or a `guess` topic. The host checks them against the word, which lives in `answers` (P12) or is sealed to the drawer only (P9).
  - Fuzzy match with Levenshtein ≤1 (judgement).
- **Content:** BANK drawable nouns by difficulty [S62]. Themed packs from LLM+V with a "drawability" check by the owner.
- **Levers / Remix:** time, word difficulty, letter hints revealed over time, team mode.
- **IP:** low for the mechanic; product names avoided.
- **Safety:** M5. Drawings are the highest moderation risk in this atlas. Keep a host "clear canvas" and "hide drawing" control, and do not keep drawings after the round by default.
- **Refs:** [S60][S72][S1][S3]

**F2. Telephone drawing chain** (avoid: "Telestrations", "Gartic Phone", "Broken Picture Telephone", "Eat Poop You Cat" as a title)
- **Rule:** Write a phrase, the next player draws it, the next describes the drawing, and so on. Each player sees only the previous step. At the end the full chains are revealed.
- **Background:**
  - The paper game alternates captions and drawings, folding the paper so each player sees only the previous contribution [S18] (H).
  - The 2007 online version used 11 or more rounds, text first and last, a 10-minute limit per turn, and games that persisted for days [S18] (H).
  - Commercial versions followed in 2009, and Gartic Phone launched in December 2020 [S18] (H).
- **Fun:** The final reveal is reliably hilarious, and there are no losers.
- **Fit 4 · Tier T0:** pass one phone. The page shows only the previous step and keeps the chain. T2 runs async chains over days (`chains/<id>` documents, one slot per step, claimed with P10).
- **Net:** P2 (T0) or P10 + `db` (T2 async). The reveal slideshow is host-driven (P5).
- **Content:** USER, plus starter prompts (BANK or LLM+V).
- **Levers / Remix:** chain length, time per step, "animation" or "words only" modes; office themes.
- **IP:** low (folk game). Avoid product names and screen designs.
- **Safety:**
  - M3 and M5.
  - "In order to deter inappropriate user behavior", the 2007 site required registration with a valid email address, and users could flag games as mature [S18] (H; corrected in verification: the source gives no "after trolling" timeline). The platform equivalent: names come from `profiles()`, and the owner can delete chains.
- **Refs:** [S18][S3]

**F3. Fold-over drawing (exquisite corpse)**
- **Rule:** Each player draws one band of a figure (head, body, legs) seeing only a few pixels of the previous band's edge, then the full figure is revealed. A word version builds sentences from adjective, noun, verb slots.
- **Background:** The surrealists' technique dates from about 1925, and it is similar to the older parlour game Consequences [S61] (H).
- **Fun:** Absurd creatures, quick rounds, no skill barrier.
- **Fit 5 · Tier T0:** pass the phone. Bands are stored locally and only a thin seam is shown. T2 is possible.
- **Net:** P2. In T2, one band per player in `subs/{self}`, revealed by the host.
- **Content:** USER, plus prompts.
- **Levers / Remix:** band count, seam width, themes (robots, mascots).
- **IP:** low (folk). **Safety:** M5.
- **Refs:** [S61]

**F4. Forbidden-words describing** (avoid: "Taboo", "Catch Phrase")
- **Rule:** Describe the target word so your team guesses it, without saying the word or a short list of forbidden words. The product version forbids five words per card [S60] (H).
- **Fun:** Verbal agility under pressure.
- **Fit 5 · Tier T0:** one phone shows the card to the describer, and a teammate opponent "buzzes" violations. The microphone is blocked, so judging is by humans [S3].
- **Net:** none needed. T2 is a remote variant with the card sealed to the describer (P9).
- **Content:** target words plus forbidden lists. Generate forbidden words automatically from co-occurrence or WordNet relations, then check them by hand or with LLM+V. Do not copy product card text.
- **Levers / Remix:** number of forbidden words, time, team jargon decks (a strong onboarding remix).
- **IP:** med for card contents; low for the mechanic.
- **Safety:** curated decks.
- **Refs:** [S60][S62][S3]

#### G. Quiz shows

Shared rules for this family:
- In T2, questions and answers sit in `answers` (owner-read) until the host reveals them (P5, P12).
- Players answer through `subs/{self}`, a topic, or presence (P6).
- Score by self-timed elapsed time (P14).
- Open Trivia DB content is CC BY-SA 4.0, so keep it in a separate data file with a credit and licence notice. It held 5,299 verified questions on 2026-12-10 [S51][S62][S80] (H; the count was re-confirmed from the API count endpoint in verification).

**G1. Host-led quiz night**
- **Rule:** A host runs rounds of questions on a shared screen. Teams answer and the host reveals and scores.
- **Background:** Pub quizzes were popularised in the UK in the 1970s, with print mentions from 1959 [S67] (H).
- **Fun:** Team banter, category rounds, the leaderboard reveal.
- **Fit 4 · Tier T0** (TV or projector mode; teams answer on paper or by show of hands) **/ T2** (phones answer, host tab scores).
- **Net:** P5 + P12 + P14; P15 for team tables; P11 for a season table.
- **Content:**
  - BANK (OpenTDB, CC BY-SA [S51][S62]).
  - The owner's own questions through an editor.
  - LLM+V with a cited source per item (word-trivia atlas policy [S62]).
- **Levers / Remix:**
  - Levers: round types (picture, audio from the artifact's files [S3], estimate, letter), jokers (double points).
  - Remix: the best office remix (team trivia, onboarding facts).
- **IP:** low.
- **Safety:** questions about colleagues are opt-in. Keep answers out of the HTML in competitive mode.
- **Refs:** [S67][S51][S62][S3]

**G2. Speed-scored multiple choice** (avoid: "Kahoot!", its colour-and-shape answer tiles and "kahoot" as a noun)
- **Rule:** Multiple choice on a timer. Correct answers score more the faster they come.
- **Background:** Kahoot's documented formula is ⌊(1 − (t/T)/2)·P⌉, i.e. rounded to the nearest whole number:
  - P = 1,000 for single-select and 500 per correct option for multi-select;
  - full points under 0.5 s;
  - so a correct answer never scores below half of P (at t = T): with a 20 s timer, 10 s gives 750 and 20 s gives 500 (computed in the verify script);
  - a team scores the mean of its members [S35] (M: the copy sits on a third-party Zendesk instance, not a Kahoot domain; the official page returned 403 again in verification).
- **Fun:** Tension and reaction speed.
- **Fit 4 · Tier T2** for group play (solo practice is T0).
- **Net:** P5 + P14. Each client reports `t` measured from its own receipt of `go`, so latency does not decide scores [S40].
- **Content:** as G1.
- **Levers / Remix:** timer, streak bonus, points off.
- **IP:** low for the formula as a method [S52]; med for the look.
- **Safety:** M7 (aggregate scores for small groups).
- **Refs:** [S35][S40][S52]

**G3. Lockout buzzer with pyramidal clues**
- **Rule:** A question is revealed word by word, with the hardest clues first. The first buzz locks others out. A wrong answer may cost points, and the other team gets the rest of the question.
- **Background:** Quiz bowl uses a lockout buzzer, teams of usually four, tossup and bonus questions, and pyramidal tossups that run from hard to easy clues [S55] (H).
- **Fun:** It rewards deep knowledge over reaction time.
- **Fit 3 · Tier T2:**
  - Network jitter of 100–500 ms [S40] makes true lockout unfair.
  - Use "buzz = clue index plus local elapsed time", and let the host break near-ties (P14).
  - T0 works on one device with two big buzz buttons.
- **Net:** a `buzz` topic opened to `interact`; P14.
- **Content:** HAND pyramidal questions; LLM+V can draft them but needs human checks.
- **Levers / Remix:** reveal speed, negs, bonus rounds.
- **IP:** low ("quiz bowl" is a generic format).
- **Safety:** none.
- **Refs:** [S55][S40]

**G4. Category board** (avoid: "Jeopardy!", its blue board, "Daily Double", "answer in the form of a question" framing)
- **Rule:** A grid of categories × point values. Teams pick a cell, answer, and gain or lose its value.
- **Background:** The best-known show version debuted in 1964 and reverses question and answer [S74] (H).
- **Fun:** Strategy over which cells to pick, and comebacks.
- **Fit 4 · Tier T0** (one screen, host-run, great for TV) **/ T2.**
- **Net:** P5 (the host owns the board in `live/state`), G3 buzz for steals.
- **Content:** HAND or BANK; the editor lets owners fill the board.
- **Levers / Remix:** board size, wagers, final round; very high remix (office trivia boards are a known teacher and team staple; judgement).
- **IP:** med–high if the look and terms are copied; low with our own layout and names (judgement).
- **Safety:** none.
- **Refs:** [S74]

**G5. Office survey guess** (avoid: "Family Feud", "Survey says")
- **Rule:** Collect a quick anonymous poll from the group ("best lunch spot"). Teams then try to guess the most popular answers, scored by how many people gave them. The TV show has families "name the most popular answers to survey questions" [S75] (H).
- **Fun:** Learning about your own group.
- **Fit 3 · Tier T2:** needs a group poll first (`subs/{self}`, with the host clustering answers through `sample` or by hand), then a T0 or T2 guessing show.
- **Net:** suggestion box (P12 rules) + host clustering + P5.
- **Content:** USER (poll answers). LLM+V clusters synonyms; the host confirms.
- **Levers / Remix:** poll size, number of top answers, strikes.
- **IP:** med for the TV format's look and catchphrases; low for the generic idea (judgement).
- **Safety:**
  - Polls are personal data.
  - Timing can unmask anonymous answers [S1]. Show only aggregates with k ≥ 5 responses per answer (judgement), and delete raw answers after the show (M7).
- **Refs:** [S75][S1]

**G6. Closest estimate (Fermi questions)**
- **Rule:** Each player privately estimates a number ("How many piano tuners are in Chicago?" style), and the closest answer scores. Log-scale scoring for big numbers.
- **Background:** Fermi problems are order-of-magnitude estimation questions named after Enrico Fermi [S71] (H).
- **Fun:**
  - Everyone can play without trivia knowledge.
  - The reveal sparks debate.
  - Teams can reason out loud.
- **Fit 5 · Tier T0** (pass-and-play entry, P2) **/ T1** (everyone writes the answer; the page reveals and scores) **/ T2** (P8 commit, then reveal).
- **Net:** P2 or P8.
- **Content:**
  - BANK of quantities with a cited source per item.
  - Wikidata numeric properties are CC0 [S62] (H via the word-trivia atlas). Generate "population of X" or "height of Y" items with units.
  - LLM+V only with the source attached.
- **Levers / Remix:**
  - Levers: scoring (linear, log, interval bets), "closest without going over".
  - Remix: very high (office numbers such as "coffees drunk this year").
- **IP:** low. Avoid product names of estimation party games.
- **Safety:** office stats must be non-personal.
- **Refs:** [S71][S62]

**G7. Letter-category round** (avoid: "Scattergories", its 20-sided die look and lists)
- **Rule:** A random letter plus a list of categories. Players write an answer for each category starting with that letter, and only answers nobody else gave score.
- **Background:** The product version (Milton Bradley, 1988; based on the traditional game Categories) uses 12 categories and a 20-sided letter die, with up to three minutes [S60] (H).
- **Fun:** Creative recall, and arguments over unique answers.
- **Fit 5 · Tier T0** (paper plus the page as timer and letter generator) **/ T2** (answers in `subs/{self}`, the host groups duplicates).
- **Net:** P8 or `subs/{self}`; duplicate detection as in A8.
- **Content:** HAND category lists (write our own); letter weights exclude rare letters.
- **Levers / Remix:** categories, time, letter set; team-jargon lists.
- **IP:** low–med (avoid product lists and name).
- **Safety:** M3.
- **Refs:** [S60]

**G8. Elimination quiz (last one standing)**
- **Rule:** Everyone answers each question, and wrong answers are knocked out until a winner remains. Optionally, knocked-out players become an "audience" that votes.
- **Fun:** Rising stakes. Audiences keep eliminated players involved: Quiplash was "played by 3-8 core players" and "allows up to 10,000 participants in one game", where the earlier Lie Swatter "allowed up to 100 players" [S36] (H).
- **Fit 3 · Tier T2:** large groups need `room`. `peers()` is complete up to about 256 people [S1].
- **Net:** P5 + P6 (answers in presence for view-level members) + P8 to stop answer copying; the host writes survivors to `live/state`.
- **Content:** as G1.
- **Levers / Remix:** lives, revival rounds; all-hands use.
- **IP:** low.
- **Safety:** M7. Do not show the names of knocked-out players by default.
- **Refs:** [S36][S1]

#### H. One-phone party games

These are the default gallery experience: zero network, zero accounts, and big targets. Motion sensors, the raw microphone and Web Share are blocked [S3], so every gallery input is a tap. In org copies, `tts` can read cards or questions aloud in a Claude voice (outside viewers get `null`) and `dictation` can take a spoken guess [S77] (H, added in verification).

**H1. Forehead guess** (avoid: "Heads Up!", "Ellen")
- **Rule:** The guesser holds the phone to their forehead showing a word. Teammates describe or act it out, and the guesser says it. In the commercial app, "Created by Ellen DeGeneres" and developed by Warner Bros., players "Tilt down for correct answers and up to pass" [S64] (H: listing read in full in verification).
- **Fun:** Big laughs and fast rounds.
- **Fit 4 · Tier T0:** motion is blocked, so teammates tap big "Got it" and "Pass" zones at the screen edges, or the guesser taps blind. Fullscreen and audio work only from a click [S3].
- **Net:** none. Optionally, results go to a P11 board in copies.
- **Content:** BANK decks by theme [S62]. Owners can build decks in an editor or with LLM+V.
- **Levers / Remix:** time, deck, act-only or describe-only; very high remix (team decks).
- **IP:** low–med for the mechanic; avoid the name and deck art.
- **Safety:** curated decks.
- **Refs:** [S64][S3][S62]

**H2. Pass-and-play secret reveal (component)**
- **Rule:** A reusable screen that shows each player a secret (role, word, card) in turn, with press-and-hold reveal and a "pass to next" interstitial (P2).
- **Fun:** It makes E1, E2, E3, F4 and many board-game-style hidden-information games playable on one device.
- **Fit 5 · Tier T0.**
- **Net:** none.
- **Content:** n/a.
- **Levers / Remix:** reveal style (hold, swipe, cover), hide-on-blur.
- **IP:** n/a.
- **Safety:** label it "pass-and-play privacy".
- **Refs:** [S3]

**H3. Hot-potato timer**
- **Rule:** A hidden-length countdown runs while players pass the phone after each correct answer to a prompt (for example, a word containing the shown letters). Whoever holds it when it "explodes" loses a point.
- **Fun:** Panic and laughter.
- **Fit 5 · Tier T0.** A hidden random timer is honest only if the page never shows it.
- **Net:** none.
- **Content:** PROC letter pairs that have at least N ENABLE words, checked with a trie [S62]; categories.
- **Levers / Remix:** timer range, prompt type.
- **IP:** low–med. Commercial hidden-timer word games exist ("Catch Phrase" is a Hasbro product [S60]), so avoid names and look.
- **Safety:** filter prompts (M3).
- **Refs:** [S60][S62]

**H4. Yes/no deduction (twenty questions)**
- **Rule:** One player (or the page) thinks of something, and others ask yes/no questions to guess it within 20.
- **Background:** The game dates to at least the 1780s. Twenty halving questions can in principle distinguish 2²⁰ = 1,048,576 objects [S57] (H).
- **Fun:** Pure deduction, and anyone can play.
- **Fit 5 · Tier T0:**
  - A human answerer holds the phone, which shows the secret and a question counter.
  - In owner or org copies, `sample` can be the answerer, on the viewer's usage with consent [S3]. Keep the secret in the page so answers can be checked against structured attributes.
- **Net:** none, or `sample`.
- **Content:**
  - BANK objects with attribute tables (is it alive, bigger than a breadbox), which the page uses as a deterministic answerer in the gallery.
  - A decision tree also powers a "the page guesses your thing" reverse mode.
- **Levers / Remix:** question cap, categories (animal, vegetable, mineral); team topics.
- **IP:** low (folk).
- **Safety:** none.
- **Refs:** [S57][S3]

**H5. Charades deck**
- **Rule:** Act out a word or phrase without speaking while your team guesses, against a timer. Charades began as a French literary riddle in the 18th century [S72] (H).
- **Fun:** Physical comedy, open to all ages.
- **Fit 5 · Tier T0:** the page is a deck, timer and scorekeeper.
- **Net:** none.
- **Content:** BANK phrases with difficulty tags; public-domain titles only for "book/film" modes (judgement).
- **Levers / Remix:** time, categories, team scoring.
- **IP:** low (folk).
- **Safety:** curated decks.
- **Refs:** [S72]

### 6. Ranked top-15 for @puzzle

**Score** = Fun × Fit* × Remix × IP-safety, each 1–5.
- **Fit\*** is the entry's Fit, minus 1 when its social core needs T2. This is because Explore's Everyone viewers get no live features [S4].
- **IP-safety:** low risk = 5, low–med = 4, med = 3, med–high = 2, high = 1.
- **Ties** are ordered by (a) showcase value for @puzzle, (b) whether it works for signed-out gallery viewers, (c) build cost.

All scores are judgement calls informed by the entry evidence above.

| # | Entry | Fun | Fit* | Remix | IP | Score | One-line rationale |
|---|---|---|---|---|---|---|---|
| 1 | **D1 + D2 Mini hunt kit with answer-gated unlocks** | 5 | 4 | 5 | 5 | 500 | The densest "aha" format there is. It works signed out through P13, gains Game Control and team progress in org copies, and every other atlas's generators can feed it. |
| 2 | **A2 Split-clue logic** | 4 | 5 | 5 | 5 | 500 | Forces real conversation, needs no network (T1), and a per-seat uniqueness check gives endless procedural content. |
| 3 | **A10 Co-op escape room** | 5 | 4 | 5 | 5 | 500 | A proven genre since 2007 [S56]. Split-room seeds make it multi-device without a network, and onboarding or birthday rooms make strong remixes. |
| 4 | **C3 + C1 Daily seed, share card and challenge codes** | 4 | 5 | 5 | 5 | 500 | The wrapper every generator needs. The share-card growth loop is documented [S30], and it works for signed-out viewers. |
| 5 | **G6 Closest estimate** | 4 | 5 | 5 | 5 | 500 | Nobody needs trivia knowledge. Wikidata numbers are CC0, and commit–reveal keeps live play fair. |
| 6 | **A11 Relay cascade** | 4 | 5 | 5 | 5 | 500 | Turns any solo generator into a team baton race, with stages chained by answer-derived keys and no server. |
| 7 | **F2 Telephone drawing chain** | 5 | 4 | 4 | 5 | 400 | The funniest reveal with no losers. Pass-the-phone in the gallery, async chains in copies. |
| 8 | **F1 Draw-and-guess** | 5 | 4 | 4 | 5 | 400 | A universal party staple that one tablet can host. Drawing moderation keeps it below F2. |
| 9 | **G1 Host-led quiz night** | 4 | 4 | 5 | 5 | 400 | The definitive office remix: TV mode in the gallery, phones as answer pads in org copies. |
| 10 | **H4 Yes/no deduction** | 4 | 5 | 4 | 5 | 400 | Folk deduction. Attribute tables let the page answer in the gallery, and `sample` can answer in copies. |
| 11 | **C6 Puzzle postcard** | 4 | 4 | 5 | 5 | 400 | User-made puzzle gifts spread by code, and the uniqueness verifier comes from the logic atlas. |
| 12 | **B7 Team tug-of-war** | 4 | 5 | 4 | 5 | 400 | A split-screen T0 team battle that grows into `db`-aggregated department battles. |
| 13 | **F3 Fold-over drawing** | 4 | 5 | 4 | 5 | 400 | Cheapest to build, no skill barrier, a folk game. |
| 14 | **H1 Forehead guess (with H5 deck engine)** | 5 | 4 | 5 | 4 | 400 | A big-laugh one-phone game. Tap zones replace the blocked tilt, and decks are trivially remixable. |
| 15 | **E2 Odd one out** | 5 | 5 | 5 | 3 | 375 | The best deduction-lite game for one phone. It carries an IP discount because the product is recent and distinctive, which using words instead of locations reduces. |

**Just outside:**
- E1 hidden-role village: 320 (elimination and theme concerns).
- E4 bluff definitions: 320.
- G7 letter-category: 320.
- A8 no-echo clues: 300 (IP: recent award winner).
- G2 speed-scored multiple choice: 300 (T2-only).
- B3 code-break duel: 300.
- A1 shared-grid co-solve: 300.
- A9 dial guess: 250 (IP).
- A3 operator and handbook: 240.

A1 and A3 matter more strategically than their scores show. A1 is the clearest live demonstration of `room` + `db`, and A3 is the purest asymmetric co-op [S47]. Build them as org-copy flagships once the kit exists.

---

## Implications for @puzzle

1. **Build one shared `social.js` kit before any social template.**
   - It implements:
     - P1 (solo floor and late light-up);
     - P2 and H2 (pass-and-play reveal);
     - P3 and P4 (seeded seats, challenge codes with check characters);
     - P11 (leaderboard);
     - P14 (fair timing);
     - P8, P9 and P13 (WebCrypto helpers, run in a Web Worker so the UI stays smooth; workers from the page's own files or blob URLs work [S3]).
   - Every template then ships a T0/T1 gallery experience and lights up T2 only when `claude.use()` resolves [S3].
2. **Write gallery copy for the tier the viewer actually gets.**
   - Everyone viewers cannot use live features [S4], so titles, descriptions and `claude:search` text should promise "pass the phone", "play in the same room" or "challenge a friend", not "online multiplayer".
   - Live play is a "Make your own" upgrade. "Saved data is copied only from your organization's artifacts, and only what you can see", and "Comments aren't copied" [S4] (H), so a copy of a public artifact starts empty. Whether the capability declaration carries over is untested [S63].
3. **Ship thumbnails.** A page that uses the database "gets no picture" instead of an automatic gallery screenshot, so publish from files with `thumb.png` [S3][S78].
4. **Ship moderation defaults on.**
   - `textContent` only.
   - Length caps.
   - LDNOOBW filtering with a CC BY 4.0 credit line [S50].
   - Host censor, hide-code, player cap and start-from-host controls modelled on Jackbox's streamer settings [S37].
   - Ids only, with names resolved through `profiles()` [S3].
   - Delete raw answers after events, and state on screen what is stored (M7).
5. **Use honest security labels.** "Honor system", "pass-and-play privacy" and "spoiler protection" are accurate. "Secure" and "cheat-proof" are not, because every viewer gets identical HTML and the room delivers everything to everyone [S1][S3]. Only P12 (owner-only answers plus a host tab) actually keeps answers from players.
6. **Run an IP checklist for every working title.**
   - Keep the §4 product names out of titles, descriptions and `claude:search`.
   - Do not copy card text, decks, boards or colour schemes. Mechanics and methods are not protected by copyright, but expression and names are separate matters [S52].
   - Do not reuse CC BY-NC-SA material (Secret Hitler's print-and-play) in templates that might be monetised or remixed [S28].
   - Run trademark searches on final names. That is not done here.
7. **Content pipeline.**
   - Procedural generation first, then BANK files with licences recorded, then LLM+V with verifiers.
   - Hunts and escape rooms need human testsolving. gph-site's testsolve offsets show the established practice [S13].
   - Keep OpenTDB (CC BY-SA 4.0) in a separate credited data file [S51][S62].
8. **Event operations playbook for office templates.**
   - Never republish during an event ("empties the room") [S1].
   - Add puzzles mid-event with `db_write` instead [S3].
   - Keep the host tab open for P12.
   - Turn AI help off for competitive play [S12].
   - Plan capacity: about 256 peers before `peers()` becomes partial, 16 rooms per page, and 50 outside invitees per artifact on personal plans [S1][S5]. Above those sizes, move votes to `db` and split rooms.
9. **No peer-to-peer and no raw voice APIs.** WebRTC, the microphone and SpeechRecognition are refused [S3]. The voice "network" in T1 is the players' own voices in the room. Org copies can add the platform's `dictation` (speech to text, Chromium and desktop only) and `tts` (a Claude voice reading cards or questions); both return `null` for viewers outside the organization [S77] (added in verification). Jackbox's phones-as-controllers model [S38] maps to org copies, not to the public gallery.
10. **Handle shared-grid conflicts conservatively.** P7 per-cell writes are enough for crosswords, where conflicts are rare and Figma uses the same LWW idea [S39]. A CRDT library such as Yjs (MIT [S49]) is not needed unless rich text or long free-form drawing documents appear. That last point is judgement.
11. **Build order** (judgement):
   - kit;
   - daily seed and challenge codes on existing generators;
   - split-clue and relay cascade;
   - mini hunt kit;
   - escape room;
   - telephone, fold-over and draw-and-guess;
   - quiz night and closest estimate (T0 first, T2 second);
   - one-phone deck games;
   - org flagships (A1, A3, D3 Game Control, D5 tournaments).

## Open questions

1. **Live features for personal-plan invitees.** Does `room` admit email-invited guests on personal plans, and at which level? The capability text says "where the platform admits them" [S1]. A probe is needed with two accounts.
2. **"Make your own" copies.** Does the copy carry the original's capability declaration and `db` rules, and is the copier `isOwner()` in it? Only the data rule is documented: saved data is copied "only from your organization's artifacts, and only what you can see" [S4][S63].
3. **WebCrypto in clients.** Is `crypto.subtle` available in the artifact iframe in every client (web, desktop, mobile app)? What do PBKDF2 at 100k and 600k iterations cost on mid-range phones? Our numbers are from a server core [S70].
4. **Hash routing in Explore.** Does `#name` survive on the Explore page and in "Make your own" copies, and can a page learn its own share URL for challenge links [S3]?
5. **`db` `update()` under concurrency.** Is a concurrent `update()` to different fields of one document merged per field? P7 depends on it [S3].
6. **Room timing.** What are typical `room` latency and emit ordering guarantees between peers? This affects buzzer fairness (P14) and A6.
7. **Beyond 256 peers.** What happens above about 256 peers (presence truncation, emit delivery), and is there a hard cap on room size [S1]?
8. **`sample` for org viewers.** Can view-level org members use `sample` for H4 answerers and D4 hints, and how does the consent prompt behave on shared screens [S3]?
9. **Folk names.** What is the trademark status of the folk-game words "Mafia" and "Werewolf" in game titles? No search was run.
10. **Usage policy on deception games.** Do Anthropic's usage policies say anything specific about deception or social-manipulation party games? We assume ordinary parlour games are fine, but this was not checked.
11. **Hunt licences.** Do MIT Mystery Hunt and Puzzled Pint puzzle archives carry any licence? None was found, so we treat them as all rights reserved and use them only as design references [S8][S14].
12. **Primary sources.** The official Kahoot help page and the puzzles.wiki and NYT leaderboard (GamesBeat) pages could not be fetched (403 or bot checks), again in verification. Confirm [S35][S15][S65] against the primary pages.
13. **Network fallback.** In practice, how often do viewers get the ~30 s `db` refresh fallback instead of realtime, and does `room` have a similar degraded mode [S3]?
14. **Org admin switches.** The Team/Enterprise "Artifact presence" setting (on by default) shows who has an artifact open [S6]. Does turning it off also disable `room` presence or the whole capability? Probe in a test organisation before promising live play to office customers.
15. **Hidden-until-reveal without a host.** The `db` docs offer a host-free sealed-vote pattern: each viewer writes a pick under their own `data/users/<id>/` path and copies it to a shared path when they reveal [S2]. It may replace P8 for org copies where everyone is at Contributor or above. Which is simpler in practice is untested.

## Gaps

_Added in verification (2026-12-10)._

1. **Capability boosts beyond `room`/`db`/`sample` are thin.** The brief asks each entry for its platform boost, including `tts`, `downloads` and `assets`. The catalogue barely uses them. Obvious org-copy boosts that were not written into the entries:
   - `tts` as a quiz host or card reader for G1, G3, G4, H1 and H5, with several named voices in one reading [S77];
   - `dictation` for spoken guesses in F1, H1 and H4 (Chromium and desktop only) [S77];
   - `downloads` for a printable A3 handbook or a quiz answer sheet, since Commenters can "download any files the artifact offers" [S5].
   All three return `null` for viewers outside the organization, so none changes the gallery tier.
2. **No trademark searches.** No USPTO or EUIPO search was run on the product names flagged in §4, on the folk words "Mafia" and "Werewolf", or on our proposed generic names. The verification pass's web-search budget was exhausted, so this stays open.
3. **No live-runtime tests.** Only the WebCrypto parts (P8, P9, P13, Shamir) and the arithmetic were run, in Node. Every `room` and `db` sketch (P5–P7, P10–P12, P15) follows the documented contract but has not run on claude.ai. Open questions 1, 5, 6, 7 and 14 need a two-account probe artifact.
4. **No phone measurements.** All PBKDF2 costs come from one server core [S70]. P13 iteration counts need a mid-range phone benchmark before shipping.
5. **Deck content licences.** Spectrum pairs (A9), drawable nouns (F1), forbidden-word lists (F4), charades phrases (H5) and category lists (G7) are marked HAND or LLM+V. No openly licensed dataset was identified for them beyond the word-trivia atlas's word lists [S62].

## Sources

- [S1] Claude artifacts runtime, `describe_capabilities("room")` (runtime contract 0.2.109) — MCP tool `claude-artifacts.describe_capabilities`, queried 2026-12-10 — emit ≤4 KiB, ~40 msg/s shared budget, presence ≤4 KiB, peers() ~256, 16 rooms, "NOTHING persists", topics never open to Viewers, signed-out/public-link viewers cannot connect, republish empties the room — read: full
- [S2] Claude artifacts runtime, `describe_capabilities("db")` — MCP tool, queried 2026-12-10 — LWW, no transactions, `{self}` rules, suggestion-box and each-writes-own patterns, "self is a rule, not encryption", keep write:owner — read: full
- [S3] @puzzle platform reference, "capabilities-and-rules.md" — /home/user/puzzle/research/platform/capabilities-and-rules.md — compiled platform rules: identical HTML, ids only, blocked APIs, click-only clipboard/audio, hash rules, acquire lease, query limits, ~30 s fallback, `sample` consent, thumbnails — read: full
- [S4] Claude Help Center, "Use Explore to find and make your own artifacts" — https://support.claude.com/en/articles/18944521 — Everyone viewers cannot use live features, save or comment; signed-out visitors see no saved data — read: full
- [S5] Claude Help Center, "Share artifacts" — https://support.claude.com/en/articles/9547008-share-artifacts — link sharing, email invites (beta), Viewer/Commenter/Editor, 50 outside people per artifact, invitations expire after 30 days, Claude/connector parts don't work for invitees; invitees can't comment on an artifact also shared by link; signed-in link viewers can read but not change saved data — read: full (re-read in verification)
- [S6] Claude Help Center, "Artifacts admin guide for Team and Enterprise plans" — https://support.claude.com/en/articles/16994751-artifacts-admin-guide-for-team-and-enterprise-plans — Contributor role definition; "Artifact presence" admin setting — read: full (re-read in verification)
- [S7] Anthropic, Consumer Terms of Service — https://www.anthropic.com/legal/consumer-terms — users must be at least 18 — read: full
- [S8] Wikipedia, "MIT Mystery Hunt" — https://en.wikipedia.org/wiki/MIT_Mystery_Hunt — "over 200 teams and 5,000 contestants", "as many as 250 distinct puzzles", rounds since 1998 (the passage ends in a "citation needed" tag dated September 2007), metapuzzles — read: full
- [S9] MIT Mystery Hunt 2022, FAQ — https://web.mit.edu/activities/puzzle/2022/faq — 5 wrong guesses on a puzzle in "a fairly short time frame" → 5-minute block, "only one hint out across all puzzles at a time", one unlock per feeder solve (a new round opens with two feeders) — read: full (re-read with curl in verification)
- [S10] Wikipedia, "Puzzle hunt" — https://en.wikipedia.org/wiki/Puzzle_hunt — no direct instructions, extraction, shell vs pure metas — read: full
- [S11] Wikipedia, "Metapuzzle" — https://en.wikipedia.org/wiki/Metapuzzle — meta types incl. cascade, backsolving — read: full
- [S12] Key Clues Challenge (University of Waterloo), Rules — https://keyclueschallenge.uwaterloo.ca/rules — teams 3–6, 20 puzzles + meta in daily batches of 4 (Mon–Fri, meta with Friday's batch), 20 guesses, 3 hint tokens after 24 h, reply windows, LLM ban. In verification the page carried the February 2027 edition's dates; it is rewritten each year — read: full (re-read in verification)
- [S13] Galactic Puzzle Hunt, gph-site README and LICENSE — https://github.com/galacticpuzzlehunt/gph-site — MIT licence; unlock thresholds; 2019 time+solves unlocking; hint states; testsolve offsets — read: full
- [S14] Puzzled Pint, About and FAQ — https://puzzledpint.org/about/ ; https://puzzledpint.org/about/faq/ — monthly second Tuesday, 2010 founding, 17 → 3,653 players in 79 locations, ≥5 puzzles, teams 3–5, free hints, Game Control — read: full
- [S15] puzzles.wiki, "Australian hunt" — https://www.puzzles.wiki/wiki/Australian_hunt — SUMS 5→2 points over three timed hints; daily acts of four puzzles — read: snippet
- [S16] Wikipedia, "Mafia (party game)" — https://en.wikipedia.org/wiki/Mafia_(party_game) — Davidoff 1986/1987, informed minority, a third mafiosi vs Plotkin's two — read: full
- [S17] Andrew Plotkin, "Werewolf" — https://www.eblong.com/zarf/werewolf.html — ≥7 players, 9 or 11 better, odd count, moderator, two werewolves, seer — read: full
- [S18] Wikipedia, "Telephone game" (Telephone Pictionary, Broken Picture Telephone, Gartic Phone sections) — https://en.wikipedia.org/wiki/Telephone_game — fold-and-pass rules; BPT 2007, ≥11 rounds, 10 min per turn; 2009 commercial versions; Gartic Phone Dec 2020; moderation measures — read: full
- [S19] Wikipedia, "Codenames (board game)" — https://en.wikipedia.org/wiki/Codenames_(board_game) — 2015, 5×5 grid; Duet 15 agents, 9 per side, 3 overlap — read: full
- [S20] Wikipedia, "Hanabi (card game)" — https://en.wikipedia.org/wiki/Hanabi_(card_game) — 8 info tokens, 3 fuses, max 25, SdJ 2013 — read: full
- [S21] Wikipedia, "Just One (board game)" — https://en.wikipedia.org/wiki/Just_One_(board_game) — 3–7 players, 13 cards, SdJ 2019 — read: full
- [S22] Wikipedia, "The Mind (card game)" — https://en.wikipedia.org/wiki/The_Mind_(card_game) — cards 1–100, 12/10/8 levels — read: full
- [S23] Wikipedia, "Wavelength (game)" — https://en.wikipedia.org/wiki/Wavelength_(game) — five-slice target, play to 10 — read: full
- [S24] Wikipedia, "Keep Talking and Nobody Explodes" — https://en.wikipedia.org/wiki/Keep_Talking_and_Nobody_Explodes — defuser/manual asymmetry, procedural bombs, homophone modules — read: full
- [S25] Wikipedia, "Spaceteam" — https://en.wikipedia.org/wiki/Spaceteam — 2–8 player cooperative shouting game for phones — read: full
- [S26] Wikipedia, "Decrypto" — https://en.wikipedia.org/wiki/Decrypto — 2018, interception/miscommunication tokens — read: full
- [S27] Wikipedia, "Spyfall (card game)" — https://en.wikipedia.org/wiki/Spyfall_(card_game) — 2014, 3–8 players, 6–10 min, spy rules — read: full
- [S28] Wikipedia, "Secret Hitler" — https://en.wikipedia.org/wiki/Secret_Hitler — print-and-play under CC BY-NC-SA 4.0 (25 Nov 2015) — read: full
- [S29] Wikipedia, "The Resistance (game)" — https://en.wikipedia.org/wiki/The_Resistance_(game) — 5–10 players, one third spies rounded up, missions — read: full
- [S30] Wikipedia, "Wordle" — https://en.wikipedia.org/wiki/Wordle — 2,309 answers; 90 → 300,000 → 2 million players; 1.2 million shared results; emoji share — read: full
- [S31] Wikipedia, "Mastermind (board game)" — https://en.wikipedia.org/wiki/Mastermind_(board_game) — 1970; 1,296 codes; Knuth ≤5 guesses — read: full
- [S32] Wikipedia, "Bulls and cows" — https://en.wikipedia.org/wiki/Bulls_and_cows — folk game predating Mastermind — read: full
- [S33] Wikipedia, "Battleship (game)" — https://en.wikipedia.org/wiki/Battleship_(game) — WWI paper game, Salvo 1931, Milton Bradley 1967 — read: full
- [S34] Wikipedia, "Dots and boxes" — https://en.wikipedia.org/wiki/Dots_and_boxes — Édouard Lucas, 19th century — read: full
- [S35] Kahoot! help centre, "How points work" (Zendesk preview copy dated 2023-05-09; the official page was blocked) — https://z3n-irynaparahailo.zendesk.com/hc/en-us/articles/15168229444113 — speed formula, 1000/500 points, 0.5 s rule, team average — read: full (copy)
- [S36] PlayStation Blog, "Quiplash: New Party Game Expands 'Audience' Participation to 10,000" (2015-06-30) — https://blog.playstation.com/2015/06/30/quiplash-new-party-game-expands-audience-participation-to-10000/ — 3–8 players + up to 10,000 audience; Lie Swatter up to 100; jackbox.tv codes — read: full
- [S37] Jackbox Games, "The Jackbox Party Pack 5 Streamer's Guide" — https://jackboxgames.com/the-jackbox-party-pack-5-streamers-guide/ — VIP censoring, hidden room code, player limits, require Twitch login, extended timers, start from controller — read: full
- [S38] Jackbox Games, "How to play" — https://jackboxgames.com/how-to-play — phones as controllers via a room code; only the host owns the game — read: full
- [S39] Evan Wallace, "How Figma's multiplayer technology works" (Figma blog, 2019-10-16) — https://www.figma.com/blog/how-figmas-multiplayer-technology-works/ — per-property LWW, server authority — read: full
- [S40] Gabriel Gambetta, "Client-Server Game Architecture" — https://www.gabrielgambetta.com/client-server-game-architecture.html — don't trust the player; 100–500 ms latencies — read: full
- [S41] Mark E. Glickman, "Example of the Glicko-2 system" (2022-03-22) — https://www.glicko.net/glicko/glicko2.pdf — 1500/350/0.06 defaults, τ 0.3–1.2, 10–15+ games per period, r ± 2RD — read: full
- [S42] Wikipedia, "Swiss-system tournament" — https://en.wikipedia.org/wiki/Swiss-system_tournament — ⌈log₂ n⌉ rounds; Zürich 1895 — read: full
- [S43] Wikipedia, "Round-robin tournament" — https://en.wikipedia.org/wiki/Round-robin_tournament — circle method, n−1 rounds, byes — read: full
- [S44] Wikipedia, "Commitment scheme" — https://en.wikipedia.org/wiki/Commitment_scheme — hiding and binding — read: full
- [S45] Wikipedia, "Mental poker" — https://en.wikipedia.org/wiki/Mental_poker — fair dealing without a trusted third party — read: full
- [S46] MDN Web Docs, "SubtleCrypto", "SubtleCrypto: deriveKey()", "Pbkdf2Params", "Secure contexts" — https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto ; https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveKey ; https://developer.mozilla.org/en-US/docs/Web/API/Pbkdf2Params ; https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts — secure-context requirement, ECDH/PBKDF2 deriveKey, iteration guidance, iframe rule — read: full
- [S47] Harris, J. & Hancock, M., "To Asymmetry and Beyond! Improving Social Connectedness by Increasing Designed Interdependence in Cooperative Play", CHI 2019, DOI 10.1145/3290605.3300239 — https://uwaterloo.ca/touchlab/references/asymmetry-and-beyond-improving-social-connectedness — asymmetric co-op and connectedness — read: snippet (abstract only)
- [S48] Down for a Cross, README and LICENSE — https://github.com/downforacross/downforacross.com — MIT; real-time collaborative crosswords; Firebase — read: full
- [S49] Yjs, LICENSE — https://github.com/yjs/yjs — MIT licence — read: full
- [S50] LDNOOBW, "List of Dirty, Naughty, Obscene, and Otherwise Bad Words" README and LICENSE — https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words — CC BY 4.0; Shutterstock origin; many languages — read: full
- [S51] Open Trivia DB homepage — https://opentdb.com/ — 5,299 verified questions (2026-12-10); PIXELTAIL GAMES LLC — read: full
- [S52] U.S. Copyright Office, "Games" (registration guidance) — https://www.copyright.gov/register/tx-games.html — game ideas and methods of play not protected — read: full
- [S53] Wikipedia, "Twitch Plays Pokémon" — https://en.wikipedia.org/wiki/Twitch_Plays_Pok%C3%A9mon — Democracy mode ~30 s windows, 1.16 million participants, peak 121,000, supermajority switch — read: full
- [S54] Wikipedia, "r/place" — https://en.wikipedia.org/wiki/R/place — 2017: 1000×1000, 16 colours, 5–20 min cooldown, >1 million users, ~16 million pixels — read: full
- [S55] Wikipedia, "Quiz bowl" — https://en.wikipedia.org/wiki/Quiz_bowl — lockout buzzers, teams of four, tossup/bonus, pyramidal tossups — read: full
- [S56] Wikipedia, "Escape room" — https://en.wikipedia.org/wiki/Escape_room — Real Escape Game, Kyoto 2007, SCRAP — read: full
- [S57] Wikipedia, "Twenty questions" — https://en.wikipedia.org/wiki/Twenty_questions — 1780s; 2²⁰ = 1,048,576 — read: full
- [S58] Wikipedia, "Fictionary" and "Balderdash (game)" — https://en.wikipedia.org/wiki/Fictionary ; https://en.wikipedia.org/wiki/Balderdash_(game) — rules; 1984; 15 million copies; scoring — read: full
- [S59] Wikipedia, "Ghost (game)" — https://en.wikipedia.org/wiki/Ghost_(game) — rules; Superghost — read: full
- [S60] Wikipedia, "Scattergories", "Taboo (game)", "Pictionary" — https://en.wikipedia.org/wiki/Scattergories ; https://en.wikipedia.org/wiki/Taboo_(game) ; https://en.wikipedia.org/wiki/Pictionary — Milton Bradley 1988 / Categories, 12 categories, 20-sided die; Parker Brothers 1989, five taboo words, Catch Phrase; Robert Angel 1985 — read: full
- [S61] Wikipedia, "Exquisite corpse" and "Consequences (game)" — https://en.wikipedia.org/wiki/Exquisite_corpse ; https://en.wikipedia.org/wiki/Consequences_(game) — surrealist method c. 1925, fold-and-pass parlour game — read: full
- [S62] @puzzle atlas, "word-trivia.md" — /home/user/puzzle/research/atlas/word-trivia.md — ENABLE (public domain), Open English WordNet CC BY 4.0, Wikidata CC0, OpenTDB CC BY-SA 4.0 policy — read: full
- [S63] @puzzle platform research, "types-and-explore.md" — /home/user/puzzle/research/platform/types-and-explore.md — Make your own copies get no saved data; Explore not on mobile; capability carry-over untested — read: full
- [S64] Apple App Store, "Heads Up!" listing — https://apps.apple.com/us/app/id623592465 — "Created by Ellen DeGeneres" (Editors' Notes); developer Warner Bros.; "Tilt down for correct answers and up to pass" — read: full (in verification; was snippet)
- [S65] GamesBeat, "New York Times Games launches leaderboard to celebrate daily wins" (2025) — https://gamesbeat.com/new-york-times-games-launches-leaderboard-to-celebrate-daily-wins — friends leaderboard for Wordle, Connections, Spelling Bee, Mini — read: snippet
- [S66] Wikipedia, "Liar's dice" — https://en.wikipedia.org/wiki/Liar%27s_dice — 15th-century origin; Call My Bluff SdJ 1993, remake of a public-domain game — read: full
- [S67] Wikipedia, "Pub quiz" — https://en.wikipedia.org/wiki/Pub_quiz — 1970s UK popularisation, print mentions from 1959 — read: full
- [S68] Wikipedia, "Set (card game)" and "Dobble" — https://en.wikipedia.org/wiki/Set_(card_game) ; https://en.wikipedia.org/wiki/Dobble — 81 cards, 4 features; 55 cards, 8 symbols, one shared symbol — read: full
- [S69] Wikipedia, "Shamir's secret sharing" and "Key stretching" — https://en.wikipedia.org/wiki/Shamir%27s_secret_sharing ; https://en.wikipedia.org/wiki/Key_stretching — threshold reconstruction, no information below threshold; stretching slows brute force — read: full
- [S70] @puzzle measurement, Node v22 WebCrypto benchmark on a 2.3 GHz Xeon core (2026-12-10) — local script; re-implemented in verification as /home/user/puzzle/research/atlas/social-multiplayer.verify.js — first run: SHA-256 0.041 ms; PBKDF2 1.86/16.65/97.78 ms at 10k/100k/600k. Verification re-runs (3×, same machine): SHA-256 0.036–0.037 ms; PBKDF2 1.48–1.58 / 13.5–13.8 / 78.7–87.5 ms. ECDH P-256 raw public key 65 bytes = 88 base64 characters; AES-GCM role round trip (ciphertext = plaintext + 16-byte tag) — read: full (own data)
- [S71] Wikipedia, "Fermi problem" — https://en.wikipedia.org/wiki/Fermi_problem — order-of-magnitude estimation questions — read: full
- [S72] Wikipedia, "Charades" — https://en.wikipedia.org/wiki/Charades — 18th-century French literary riddle origin; mime rules — read: full
- [S73] Wikipedia, "Scavenger hunt" — https://en.wikipedia.org/wiki/Scavenger_hunt — teams racing a list — read: full
- [S74] Wikipedia, "Jeopardy!" — https://en.wikipedia.org/wiki/Jeopardy! — 1964 debut; answer/question reversal — read: full
- [S75] Wikipedia, "Family Feud" — https://en.wikipedia.org/wiki/Family_Feud — families name the most popular answers to survey questions — read: full
- [S76] Secret Hitler official site — https://www.secrethitler.com/ — "Secret Hitler is available for free under Creative Commons license BY–NC–SA 4.0"; FAQ: no commercial profit, same licence for derivatives — read: full (added in verification)
- [S77] Claude artifacts runtime, `describe_capabilities("dictation")` and `describe_capabilities("tts")` (runtime contract 0.2.109) — MCP tool, queried 2026-12-10 — dictation: speech to text, `null` outside Chromium tabs and the updated desktop app, never for viewers outside the organization; tts: Claude voices, up to 2,000 characters per call, outside viewers get `null` — read: full (added in verification)
- [S78] Claude artifacts guide, topic "pages" — MCP tool `claude-artifacts.guide`, queried 2026-12-10 — refused APIs (camera, microphone incl. SpeechRecognition, motion, Web Share, WebRTC, page-started downloads); click-only clipboard writeText, fullscreen, pointer lock, audio; "a page that uses the database ... gets no picture" — read: full (added in verification; corroborates [S3])
- [S79] Raw GitHub LICENSE files — https://raw.githubusercontent.com/galacticpuzzlehunt/gph-site/master/LICENSE ; https://raw.githubusercontent.com/downforacross/downforacross.com/master/LICENSE ; https://raw.githubusercontent.com/yjs/yjs/main/LICENSE ; https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/LICENSE — MIT (© 2020 Galactic Puzzle Hunt), MIT (© 2022 downforacross), MIT (© 2023 Kevin Jahns et al.), CC Attribution 4.0 International — read: full (added in verification)
- [S80] Open Trivia DB global count endpoint — https://opentdb.com/api_count_global.php — 21,751 total, 5,299 verified, 11,041 pending, 5,428 rejected (2026-12-10) — read: full (added in verification; the homepage itself reset the connection)

## Verification log

_Adversarial fact-check, 2026-12-10. Method: platform claims were re-read from the live MCP docs (`describe_capabilities` for room, db, user, ui, sample, dictation and tts, plus `guide("pages")`, runtime contract 0.2.109). Help Center articles were re-read in full with WebFetch. Every other page was re-fetched with curl and grepped for the exact passage (Wikipedia, web.mit.edu, uwaterloo.ca, puzzledpint.org, PlayStation Blog, glicko.net, copyright.gov, anthropic.com, secrethitler.com, Apple App Store, jackboxgames.com, gabrielgambetta.com, figma.com, raw GitHub LICENSE files, the OpenTDB count API). The arithmetic, the WebCrypto snippets and the benchmarks were re-run with `node social-multiplayer.verify.js` (Node v22.23.5, the same 2.3 GHz Xeon). The web-search budget was exhausted, so claims that needed a search to find a primary page stay as they were. Blocked hosts: support.kahoot.com (403 and DNS), opentdb.com homepage (connection reset), puzzles.wiki (403), gamesbeat.com (403)._

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | `room`: emit ≤4 KiB; emits + presence ~40/s (burst 80); merged presence ≤4 KiB; `peers()` complete to ~256; ≤16 named rooms; "NOTHING persists"; topics never open to Viewers; signed-out or public-link viewers cannot connect; "A new version reloads every view and empties the room" | **Confirmed**, all nine verbatim in the contract 0.2.109 type docs. **Added:** named rooms share the lobby's send budget and topic rights; room names must match `^[a-z0-9][a-z0-9_.-]{0,47}$` | [S1] |
| 2 | `db`: LWW, no transactions; `acquire` ttlMs default 30,000, clamped 1,000–600,000; 25,000 docs per artifact; ≤256 KiB per doc; `limit` 1–1000, ≤10 filters, one `orderBy`; ~30 s refresh fallback; "`self` is a rule, not encryption" | **Confirmed**, all verbatim. **Corrected:** the P10 code used a 60 s lease and wrote without re-reading. Leases have no release verb, so it would block the next player for up to a minute. It is now a 3 s lease with a re-read and turn check | [S2] |
| 3 | Share artifacts: ≤50 outside people per artifact (pending + accepted); pending invitations expire after 30 days; "Parts of the artifact that use Claude or your connectors don't work" for invitees | **Confirmed** verbatim. **Added:** invitees cannot comment on an artifact also shared by link; signed-in link viewers read but cannot change saved data | [S5] |
| 4 | Explore Everyone viewers cannot ask Claude, use live features, save changes or comment; signed-out visitors cannot see saved information | **Confirmed** verbatim. Also confirmed that Explore is not in Claude Mobile, and that saved data is copied into "Make your own" copies "only from your organization's artifacts" | [S4] |
| 5 | Contributor "lets someone use an artifact, save what they enter in it, and comment, without editing the artifact itself" | **Confirmed** verbatim. **Added:** the "Artifact presence" admin setting (Open question 14) | [S6] |
| 6 | Node 22 WebCrypto: SHA-256 ≈0.041 ms (172,820 words ≈7 s); PBKDF2 1.86/16.65/97.78 ms at 10k/100k/600k (≈4.69 CPU-h at 600k); ECDH P-256 raw key 65 B = 88 base64 chars | **Confirmed in magnitude; corrected in precision.** Three re-runs: SHA-256 0.036–0.037 ms; PBKDF2 1.48–1.58 / 13.5–13.8 / 78.7–87.5 ms (3.8–4.2 CPU-h). The text now gives ranges. The re-downloaded enable1.txt has 172,823 words (it said 172,820). 65 B / 88 chars reproduced exactly; the AES-GCM round trip works | [S70], verify script |
| 7 | MIT Mystery Hunt 2022 FAQ: 5 wrong guesses → 5-minute block; one outstanding hint per team; each feeder solve unlocks one puzzle | **Confirmed** verbatim. Precision fix: the limit is per puzzle ("five wrong answers on a puzzle in a fairly short time frame"). Also, when a solve opens a new round it unlocks two feeders | [S9] |
| 8 | Key Clues Challenge: teams 3–6; 20 puzzles + meta, 4 a day; 20 guesses per puzzle; 3 hint tokens after 24 h; LLM ban | **Confirmed** verbatim on the current page (2027 edition: five weekday batches, meta with Friday's batch; replies within 4 h by day and 12 h at night) | [S12] |
| 9 | gph-site MIT; Down for a Cross MIT; Yjs MIT; LDNOOBW CC BY 4.0; Secret Hitler print-and-play CC BY-NC-SA 4.0 (25 Nov 2015); OpenTDB CC BY-SA 4.0, 5,299 verified | **Confirmed.** Raw LICENSE files give MIT ×3 and CC BY 4.0. For Secret Hitler, Wikipedia gives the date and licence and the official site's FAQ applies BY-NC-SA 4.0 to the game generally [S76]. The OpenTDB count of 5,299 was re-read from the API. The OpenTDB licence could not be re-fetched (homepage reset); it rests on the word-trivia atlas's verified operator and API-page quotes [S62] | [S28][S76][S79][S80][S62] |
| 10 | Kahoot ⌊(1 − (t/T)/2)·P⌉; P = 1000 or 500 per correct option; full points under 0.5 s; team = average | **Confirmed against the same copy; primary unverifiable.** The text matches, but the copy is on a third-party Zendesk instance and support.kahoot.com stayed blocked. Kept at M | [S35] |
| 11 | Puzzled Pint: second Tuesday since 2010; 17 people at 1 location → 3,653 at 79 locations in 15 countries; ≥5 puzzles; teams 3–5; free hints | **Confirmed** verbatim (first event 13 Jul 2010; 3,653 at the July 2019 ninth anniversary; "no prizes"). **Corrected:** the TL;DR said "beginner teams ... get free hints"; hints are free for everyone | [S14] |
| 12 | Wordle: 90 players (1 Nov 2021) → >300,000 (2 Jan 2022) → >2 million a week later; 1.2 million shares 1–13 Jan; 2,309 curated answers | **Confirmed** verbatim on Wikipedia (secondary; it cites NYT and other press) | [S30] |
| 13 | Quiplash 3–8 players + audience to 10,000; Lie Swatter up to 100 (PS Blog 2015-06-30) | **Confirmed** verbatim | [S36] |
| 14 | Twitch Plays Pokémon: Democracy tallied ~30 s windows; supermajority to switch; ~1.16 million participants, peak 121,000 | **Confirmed** verbatim (the participant figures are Twitch's estimate) | [S53] |
| 15 | r/place 2017: 1000×1000, 16 colours, 5–20 min cooldown, >1 million users, ~16 million pixels | **Confirmed** verbatim. **Added:** conceived by Josh Wardle | [S54] |
| 16 | Codenames Duet 15 agents, 9 per side, 3 overlapping; Hanabi 8 info tokens, 3 fuses, max 25 | **Confirmed** verbatim (9 + 9 − 3 = 15). **Corrected nearby:** A5 said "four hands × 5 cards"; hands are 4 cards with 4–5 players | [S19][S20] |
| 17 | Plotkin Werewolf ≥7 players, 9 or 11 better, odd preferred, 2 werewolves + seer; Davidoff about a third mafiosi | **Confirmed** verbatim (Plotkin's count includes the moderator; Davidoff's third is rounded to the nearest whole number) | [S17][S16] |
| 18 | Glicko-2 1500 / 350 / 0.06; τ 0.3–1.2; ≥10–15 games per player per period; Swiss ⌈log₂ n⌉ rounds; Zürich 1895 | **Confirmed** verbatim (Glickman PDF dated 22 Mar 2022; Swiss assumes no draws). Also r ± 2RD | [S41][S42] |
| 19 | Refused: camera, microphone/SpeechRecognition, motion, Web Share, WebRTC, page-started downloads; clipboard writeText, audio and fullscreen only from a click; `db` pages get no automatic screenshot | **Confirmed** verbatim in `guide("pages")`. **Added:** the `dictation` and `tts` capabilities give org copies speech in and out (never for outside viewers); the F and H intros and Implication 9 were updated | [S78][S77][S3] |
| 20 | (own pick) Copyright Office: game ideas and methods of play are not protected | **Confirmed** verbatim; the page also says a game's "name or title" is not protected by copyright (names are a trademark matter) | [S52] |
| 21 | (own pick) Claude users must be 18+ | **Confirmed** ("at least 18 years old or the minimum age ... whichever is higher"). **Corrected implication:** Explore can be browsed signed out, so the gallery audience is not guaranteed adult (TL;DR and M1) | [S7][S4] |
| 22 | (own pick) Mystery Hunt: 200+ teams, 5,000+ contestants, up to ~250 puzzles; rounds since 1998 | Numbers **confirmed**. The 1998 claim was **downgraded to M**: the passage ends in a "citation needed" tag | [S8] |
| 23 | (own pick) Balderdash: 1984; >15 million copies; scoring 3/2/1/3 | **Confirmed** verbatim | [S58] |
| 24 | (own pick) Just One 3–7 players, 13 cards, max 13, SdJ 2019; The Mind 12/10/8 levels; Spyfall 2014, 3–8 players, 6–10 min | **Confirmed** verbatim | [S21][S22][S27] |
| 25 | (own pick) Dobble 55 cards × 8 symbols; SET 81 cards, designed 1974, published 1991; order-7 projective plane = 57 cards | **Confirmed** (57 = 7² + 7 + 1, computed) | [S68] |
| 26 | (own pick) Mastermind 1970; 1,296 codes; Knuth ≤5 guesses | **Confirmed.** The verify script reimplements Knuth's minimax from 1122 and reaches a worst case of exactly 5 | [S31] |
| 27 | (own pick) Heads Up!: created by Ellen DeGeneres, Warner Bros., tilt down = correct | **Confirmed**, upgraded from snippet to full read (H) | [S64] |
| 28 | (own pick) Broken Picture Telephone: 2007, ≥11 rounds, 10 min per turn; commercial 2009; Gartic Phone Dec 2020; email registration | **Confirmed. Corrected:** "after trolling" is not in the source ("In order to deter inappropriate user behavior") | [S18] |
| 29 | (own pick) The Resistance: one third spies, rounded up, 5–10 players | **Confirmed** (the 2/2/3/3/3/4 table matches ⌈n/3⌉) | [S29] |
| 30 | (own pick) Jackbox streamer tools; Gambetta "100, 200, even 500 ms"; Figma per-property LWW | **Confirmed** verbatim | [S37][S40][S39] |
| 31 | (own pick) Taboo (Parker Brothers 1989, now Hasbro; five forbidden words; Catch Phrase also Hasbro); Scattergories (Milton Bradley 1988, from Categories); Pictionary 1985; Real Escape Game Kyoto 2007; pub quiz 1959/1970s; quiz bowl teams of four | **Confirmed** | [S60][S56][S67][S55] |
| 32 | Code: P3 PRNG exactness; P8 commit–reveal; P9 ECDH + AES-GCM; P13 `deriveKey` snippet; Shamir k-of-n; Kahoot formula; 10×10 nonogram = 20 base36 chars | **Ran and confirmed** (the verify script prints each result) | verify script |
| 33 | F-family: stream partial strokes as 5–10 emits a second | **Corrected:** the platform calls "a few a second" polite and says high-rate state "belongs in `presence`, never here". In-progress strokes now go in presence; completed strokes are emitted once | [S1] |

Summary: 33 rows covering about 60 individual facts. All 19 author-flagged claims held at their core. Corrections were mostly precision and wording (benchmark ranges, ENABLE count, Puzzled Pint hints, per-puzzle throttling, Hanabi hand size, BPT moderation, gallery age). Two were design bugs in the sketches (P10 lease, stroke streaming). The two primary pages that stay unverifiable are Kahoot's official help page and the OpenTDB homepage licence (the latter is covered by the word-trivia atlas's verification).
