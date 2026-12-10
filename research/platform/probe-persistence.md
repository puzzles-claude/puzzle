# Persistence probe: saves, scores, streaks and conflicts by viewer tier

Date: 2026-12-10. Track: persistence probe for @puzzle (original English puzzle game templates on Claude Explore).

Scope: what a puzzle page can keep between visits, for whom, and how to fall back when it can't. Every "observed-in-emulator" result comes from the local artifact emulator with mocked backends. Nothing was published, shared, edited or deleted on the real service. All timings are **emulator (mock backend)** numbers. They are not production latency.

Labels used throughout:
- **observed-in-emulator**: measured in this run.
- **from-docs**: taken from `capabilities-and-rules.md`, which quotes the platform docs. Not measured here.
- **not-testable**: needs a real device, a real account or the real service. See section 7.

---

## TL;DR

1. **Who can save depends on the viewer's level, not on the page.**
   - In the emulator, owner, editor (`admin`) and viewer (`interact`, a Contributor-like level) can read and write the db.
   - view-only (`view`) can read, but every write is refused, including writes to its own `data/users/<id>/`.
   - Signed-out (anon) gets no `db` and no `user`: `use()` returns `null`.
   - Per the docs, Viewers, Commenters and every signed-in visitor from outside the owner's organization are at `view`. That covers most of the public Explore audience, so it behaves like the **view-only** row: it can see a leaderboard but cannot save progress to its account or submit a score. [observed-in-emulator + from-docs]
2. **Per-person progress and streaks for the public must live on the device.** Use `localStorage`, with an in-memory fallback.
   - The tested save layer (section 4.1) prefers the account, then the device, then memory, and tells the viewer which one is in use.
   - The final regression ran 10 scenarios and all passed: 5 tiers, blocked storage ×3, two tabs, and a republish in the middle of a save. A db outage, both at start and in the middle of a game, was checked in the earlier runs. [observed-in-emulator]
3. **Shared leaderboard: works.** Use one document per player, `scores/<uid>`, keep only the best score, and read it with `orderBy("best","desc").limit(10)`.
   - Ordering, filtering and ties are correct, and no index is needed.
   - Only `interact`-and-above viewers can write.
   - Without rules, any writer can overwrite anyone's row. Declare `scores` as read `view` / write `owner`, and `scores/{self}` as write `interact` (verified). [observed-in-emulator]
4. **The page has no `ifVersion`.**
   - `set(data, {ifVersion})` resolves; the option is ignored.
   - Writes are last-writer-wins, and a stale read-modify-write lost an update.
   - Design around this: per-person documents, keep-best writes, and `acquire()` leases when only one person may win (exactly one winner, observed). `ifVersion` exists only on Claude's `db_write` tool. [observed-in-emulator + from-docs]
5. **50 KB documents are fine:** 6 ms to write, 7 ms to read in the emulator.
   - The hard limit is about 256 KiB serialized: 255 KiB was accepted and 257 KiB refused.
   - At most 32 levels deep, with an object at the top level.
   - `Date` values are refused. [observed-in-emulator]
6. **Reload: db data and `localStorage` both survive a reload** in the emulator. After a republish, `claude.hot` handed over no state in the emulator; the device copy restored it. [observed-in-emulator]
7. **View-level viewers get leaderboard updates by polling, about every 30 s.** Writers see them in under 10 ms in the emulator. [observed-in-emulator + from-docs]
8. **Signed-out viewers: in the emulator, only single-file artifacts start.** A multi-file artifact failed to boot for anon. Production behaviour is not testable here. [observed-in-emulator]

---

## 1. What was tested and how

### 1.1 Setup

| Item | Value |
|---|---|
| Emulator | `frame-emulator` build 4eeb1880802e, contract 0.2.109, set up by the artifact-emulator skill's bootstrap |
| Ports | 5721 (shell), 5722 (content); only this track's own serve processes were started and stopped |
| Browser | the emulator's headless Chromium; Playwright `connectOverCDP` from a node heredoc (no proxy, no downloads, no `context.close()`) |
| Serve command | `frame-emulator serve <source> --port 5721 --content-port 5722 --viewer <tier> --caps artifact,user,db [--cap-config 'db={"rules":[…]}'] [--cap-config 'user={"scopes":["profile"]}']` |
| Rule sets | default rules (no `--cap-config`), and leaderboard rules `[{"path":"scores","read":"view","write":"owner"},{"path":"scores/{self}","write":"interact"}]` together with the `user` profile scope |
| Seeding | The harness wrote shared rows, for example `scores/seed-01 {best:950, day}`, through the emulator's `/_emu/db` control endpoint as the owner, then loaded the page as the tier under test |
| Reload | navigate the shell again in the same browser profile and the same serve process |
| Republish | the emulator's `/_emu/republish`, plus the page's own `artifact.publish` calls, which the emulator mocks |
| Faults | `localStorage`/`sessionStorage` made to throw with an init script in the frame; db offline through the emulator knob `dbOffline`, both at start and switched on mid-game; a second tab |
| Timing | `performance.now()` around each awaited op, 10 repetitions, median and p95 |

### 1.2 Tiers

The mapping comes from the emulator source and the docs' role table.

| Emulator `--viewer` | db level | Real-world counterpart (from-docs) |
|---|---|---|
| `owner` | `owner` | the artifact's owner; also whoever owns a "Make your own" copy |
| `editor` | `admin` | Editor, or a person granted Owner in the share menu |
| `viewer` | `interact` | Contributor; a member of the owner's organization who arrives by public link |
| `view-only` | `view` | Viewer or Commenter; **every signed-in visitor from outside the organization (most Explore viewers)** |
| `anon` | none | signed-out visitor |

### 1.3 Pages under test

**`/home/user/puzzle/probes/persistence/index.html`: the probe.**
- At load it runs read-only checks: capability objects, `user`, `localStorage`/`sessionStorage`, and reload markers (a `localStorage` counter and a db read-back of earlier writes).
- Its suite, started by the harness, checks:
  - writes to a shared document and to the viewer's own document, and reads them back;
  - game save and load;
  - the leaderboard: write, keep-best, top 10, filters and ordering;
  - the streak;
  - conflicts: concurrent `set`, `ifVersion`, lost update, `acquire` leases, a claim race;
  - sizes, nesting depth and value types;
  - `artifact.publish` in both forms;
  - timings, each op 10 times.
- `probe-seed.json`, 2 records, is the file the file-read checks use.

**`/home/user/puzzle/probes/persistence/save-pattern.html`: a single-file demo.**
- A 3×3 lights game that uses the copy-paste save layer, status line and top-10 table from section 4.
- It exposes `window.__qa` for the harness.

### 1.4 Evidence

Screenshots and `report.json` files are under `/opt/frame-emulator/run/`.

| Folder | Contents |
|---|---|
| `look-XE9o5m` | main matrix: probe × 5 tiers on default rules, probe × owner/viewer/view-only on leaderboard rules, pattern × 8 scenarios |
| `look-lkUMXa` | anon isolation: a single file, a one-file folder, a multi-file folder, and a folder without the artifact capability |
| `look-GHnqYy` | anon reload, view-only with pre-seeded scores, HTML-form publish and hot hand-off per tier |
| `look-aITzQh` | pattern after fixes, including db offline at start |
| `look-L9IAh0` | pattern recheck: anon, with and without storage |
| `look-V2Atoy` | final pattern regression. All 10 scenarios behaved as expected: 5 tiers, blocked storage ×3, two tabs, republish in the middle of a save |

Harness output: `/tmp/claude-0/s/745098434361/scratchpad/persist/run1.out` to `run5.out` (scratch).

---

## 2. Raw results

### 2.1 Per-tier matrix

All rows in this table are **observed-in-emulator** unless the label column says otherwise.

| # | Check | owner | editor (admin) | viewer (interact) | view-only (view) | anon | Label |
|---|---|---|---|---|---|---|---|
| A1 | `claude.use("db")`, `use("user")`, `use("artifact")`, `use("self")` | frozen object, ~0.2–1 ms | same | same | same | all `null` | observed-in-emulator |
| A2 | `use("nonexistent_cap")` | `null` | `null` | `null` | `null` | `null` | observed-in-emulator |
| A3 | `db` members | get, query, set, update, delete, acquire, subscribe, unsubscribe, doc, collection | same | same | same | n/a | observed-in-emulator |
| A4 | `user` members | id, isOwner, canEdit, can, me, profiles, name, avatarUrl, search, email | same | same | same | n/a | observed-in-emulator |
| A5 | `user.isOwner()` | true | false | false | false | n/a | observed-in-emulator |
| A6 | `user.canEdit()` | true | true | false | false | n/a | observed-in-emulator |
| A7 | `user.can("data.write")` | true | true | true | **false** | n/a | observed-in-emulator |
| A8 | `can("files.write")`, `can("assets.write")` | true | true | false | false | n/a | observed-in-emulator |
| A9 | `can("people.add")`, `can("bogus")` | false | false | false | false | n/a | observed-in-emulator |
| A10 | `user.id()` | `"u_…"`, 24 chars, URL-safe | same shape | same shape | same shape | n/a (docs: `null` when signed out) | observed-in-emulator |
| A11 | `user.me()` | `{id, name:"", avatarUrl:data:svg, color, email:null, isOwner, canEdit}` | same | same | same | n/a | observed-in-emulator |
| A12 | `name()` / `avatarUrl()` / `email()` | `""` / `null` / `null`; with profile scope, a non-empty name and an avatar URL | same | same | same | n/a | observed-in-emulator |
| A13 | `profiles([id])`, `search("")` | roles null, guest false, isMe true; search 0 results (1 for the owner with profile scope) | same | same | same | n/a | observed-in-emulator |
| A14 | read a shared doc | ok | ok | ok | ok | no db | observed-in-emulator |
| A15 | write a shared doc (default rules) | ok | ok | ok | refused `invalid_argument` | no db | observed-in-emulator |
| A16 | write own `data/users/<id>/…` | ok | ok | ok | refused `invalid_argument` | no db | observed-in-emulator |
| A17 | write another person's `data/users/<id>/…` | refused `invalid_argument` | refused | refused | refused | no db | observed-in-emulator |
| A18 | game save: `set` 273 B, then `get` | equal; data frozen; `metadata {fromCache:false, hasPendingWrites:false}` | same | same | refused | `localStorage` only | observed-in-emulator |
| A19 | leaderboard: write own row (default rules) | ok | ok | ok | refused | no db | observed-in-emulator |
| A20 | leaderboard rules: own row `scores/<uid>` | ok | not run | ok | refused | no db | observed-in-emulator |
| A21 | leaderboard rules: another row | ok (owner can moderate) | not run | refused | refused | no db | observed-in-emulator |
| A22 | top-10 query | ok | ok | ok | ok | no db | observed-in-emulator |
| A23 | sees another writer's new row live | 4–7 ms | 4–7 ms | 4–7 ms | nothing within 2 s; doc listener after 23.6 s, query after 31.8 s; `get()` sees it at once | no db | observed-in-emulator |
| A24 | streak: read, bump, write, read back | ok | ok | ok | write refused | device only | observed-in-emulator |
| A25 | 50 KB document | write 6 ms, read 7 ms | ok | ok | read ok, write refused | no db | observed-in-emulator |
| A26 | `localStorage` | works, survives reload | works | works | works, survives reload | works, survives reload | observed-in-emulator |
| A27 | `artifact.publish` files form | resolves `{version:"v2"…}` | resolves | `capability_disabled` "publishing files is not available in this view" | `capability_disabled` | no artifact | observed-in-emulator |
| A28 | `artifact.publish` HTML form | resolves; frame reloads to the new version | resolves | `not_granted` "this viewer does not have write access" | `not_granted` | no artifact | observed-in-emulator |
| A29 | emulator republish (`/_emu/republish`) | frame swapped in 208 ms; `hot` `{gen:0, data:{}}` | not run | not run | stayed on v1 for 20 s | not run | observed-in-emulator |
| A30 | page starts | yes | yes | yes | yes | single-file only; multi-file gave `kernel-missing`/`fallback-reveal`; fetches of its own files gave 403 | observed-in-emulator |
| A31 | save pattern: mode it chose | account | account | account | device (`read-only-viewer`) | device (`no-db`) | observed-in-emulator |
| A32 | save pattern: moves restored after reload | 3 of 3 | 3 of 3 | 3 of 3 | 3 of 3 (device) | 3 of 3 (device) | observed-in-emulator |
| A33 | save pattern: storage blocked | account; on reload, the account copy is adopted | not run | not run | memory; moves back to 0 after reload | memory; moves back to 0 after reload | observed-in-emulator |
| A34 | real public-link outsider; real signed-out page | — | — | — | — | — | not-testable |

### 2.2 Other findings

| # | Finding | Label |
|---|---|---|
| B1 | `update()` deep-merges nested objects (`{opts:{a}}` + `{opts:{b}}` gives `{opts:{a,b}}`) and replaces arrays. `update()` on a missing doc gives `invalid_argument`. | observed-in-emulator |
| B2 | `get()` on a missing doc: `exists:false`, `data()` returns `undefined`. `add()` makes a 20-char id. | observed-in-emulator |
| B3 | Snapshots carry `{id, exists, data(), metadata}` and **no version**. | observed-in-emulator |
| B4 | `orderBy(desc)` breaks ties by id ascending. Without `orderBy`, results come in id order. Docs missing the field sort last in both directions. | observed-in-emulator (matches docs) |
| B5 | `where(day==today)+orderBy(best)`, `where(best>=500)+orderBy`, `in`, `array-contains`, and two filters with `orderBy` on a third field all work without an index. | observed-in-emulator |
| B6 | Two `orderBy` calls: the last one wins silently. The docs allow at most one. | observed-in-emulator + from-docs |
| B7 | `limit(0)` and `limit(1001)` give `invalid_argument` "Invalid limit." The docs allow 1–1000. | observed-in-emulator + from-docs |
| B8 | Keep-best submit with an existing best of 870: 400 left 870, 350 left it, 910 was written. | observed-in-emulator |
| B9 | Two `set()` calls at once on one doc: the one issued second won 5 times out of 5. | observed-in-emulator |
| B10 | `set(data,{ifVersion:999})` and `update(data,{ifVersion:999})` resolved and stored the data; the option is dropped. | observed-in-emulator |
| B11 | Two stale read-modify-writes (each adds 1): expected 2, stored 1. **Lost update.** | observed-in-emulator |
| B12 | `acquire({holder, ttlMs})`: A gets `acquired:true`; B gets `acquired:false` without the holder's name; A's renewal succeeds; `version` is always 0; after A's lease expires, B acquires at 3.4 s. Lease fields do not appear in the doc body. | observed-in-emulator |
| B13 | Claim race (acquire, then set only if the slot is empty): exactly one winner ("A: won", "B: busy"). | observed-in-emulator |
| B14 | Size: 50, 200, 250 and 255 KiB strings were accepted (255 KiB serializes to 261,119 bytes). 257 KiB was refused by the server in 7 ms; 300 KiB was refused client-side in 0.1 ms. Both said "This is too large. Make it smaller and try again." | observed-in-emulator; limit 256 KiB from-docs |
| B15 | 32 levels deep is accepted; 33 is refused with "The document body nests too deeply." A top-level array is refused with "A document body must be a plain object." | observed-in-emulator + from-docs |
| B16 | `undefined` is dropped and `NaN` is stored as `null`. A `Date` is refused client-side with "arguments must be plain JSON data within the store's limits". | observed-in-emulator |
| B17 | Within one emulator process, a reload keeps the db data, `localStorage` and `sessionStorage`. The owner's read-back after a reload found the save (moves 209), the streak, the marker, 25 score docs and 1 probe-run record. | observed-in-emulator |
| B18 | A new emulator process starts with an empty db and a fresh browser profile. This is an emulator property and says nothing about production. | observed-in-emulator |
| B19 | Files-form publish: the running view's `fetch` of the newly published file returned 404 until a reload; after the reload it was served. | observed-in-emulator |
| B20 | Files-form publish with a stale `ifMatch` gives `conflict`, with the live version and the paths. | observed-in-emulator |
| B21 | `claude.hot`: the runtime has a snapshot hand-off (limit 262,144 bytes in its source), but after a republish or an HTML-form publish the new frame got `gen 0` and empty data in every run. | observed-in-emulator |
| B22 | Republish during the 600 ms save delay: before the fix the moves were lost; after the fix (an immediate device write) they were restored (2 of 2) and uploaded later. | observed-in-emulator |
| B23 | Two tabs, same account: tab 2 adopted tab 1's 3 moves, made a 4th, and tab 1 updated live to 4; a reload showed 4. | observed-in-emulator |
| B24 | db offline at start: reading the account failed with `unavailable` after about 2.3 s; the game kept playing on the device copy. db switched off mid-game: one retry, then a switch to the device copy 2.7 s after the click, with the text "Couldn't reach your account…". | observed-in-emulator |
| B25 | Signed out: the docs say "`me()` works, id null". In the emulator, `use("user")` returned `null`. Code must handle both. | from-docs vs observed-in-emulator |
| B26 | Signed-in outsiders: the docs say `can()` returns `null` for them. The emulator has no outsider tier, so this is not-testable here; the pattern treats `null` as "try, and let a refusal decide". | from-docs; not-testable |
| B27 | Refused publish code: the docs say `not_writer`; the emulator returned `not_granted`. Treat both as read-only. | from-docs vs observed-in-emulator |
| B28 | View-level delivery: the docs say "falls back to periodic refresh (about 30 s foreground)". Observed 23.6–31.8 s. | from-docs + observed-in-emulator |
| B29 | "Make your own" copies start without the source's saved data. | from-docs (roadmap claim); not-testable |
| B30 | Quotas: 25,000 docs per artifact database; 64 active subscriptions per view; 10 filters per query; `in` lists of at most 30. | from-docs |
| B31 | Per-viewer call-rate limits exist (`resource_exhausted`); no numbers are given. | from-docs; not-testable |
| B32 | `localStorage` on the iOS and Android Claude apps, and whether it is kept per artifact. | not-testable |
| B33 | Production latency of every op. | not-testable |
| B34 | Harness note: CDP `Storage.clearDataForOrigin(contentOrigin)` did **not** clear the frame's `localStorage`/`sessionStorage` here (a boot counter went 1, 2, 3). Clearing from inside the frame did. | observed-in-emulator |

### 2.3 Timing: emulator (mock backend)

Median / p95 in ms over 10 repetitions. "refused" means the write is not allowed at that tier. These are not production numbers.

| Op | owner | editor | viewer | view-only |
|---|---|---|---|---|
| `set` 1 KB | 4.2 / 7.1 | 3.5 / 6.2 | 3.8 / 4.9 | refused |
| `get` 1 KB | 3.4 / 5.1 | 3.3 / 5.6 | 3.4 / 8.5 | 3.3 / 5.6 |
| `update` | 3.9 / 5.1 | 3.4 / 5.4 | 3.8 / 6.9 | refused |
| query top 10 (`orderBy`+`limit`) | 3.9 / 6.8 | 3.2 / 5.7 | 3.3 / 4.4 | 3.7 / 13.4 |
| query today's top 10 (`where`+`orderBy`) | 3.5 / 7.8 | 3.1 / 6.7 | 2.9 / 3.6 | 3.0 / 4.2 |
| streak `get`+`set` | 8.0 / 13.9 | 6.1 / 6.6 | 5.8 / 6.1 | refused |
| `set` 50 KB | 7.3 / 10.9 | 4.4 / 5.1 | 4.3 / 5.7 | refused |
| `get` 50 KB | 6.6 / 18.1 | 4.4 / 7.0 | 5.3 / 6.5 | 2.9 / 4.8 |
| `acquire` (renew) | 3.8 / 5.9 | 2.7 / 5.0 | 2.7 / 3.8 | refused |
| `set` then `delete` (both timed) | 12.0 / 17.6 | 5.6 / 7.4 | 6.8 / 9.9 | refused |
| `onSnapshot` local echo | 1.2 / 4.9 | 1.2 / 4.2 | 1.0 / 2.1 | n/a |
| `onSnapshot` server-confirmed | 4.5 / 7.0 | 3.4 / 5.9 | 3.4 / 7.1 | n/a |
| `localStorage` set 1 KB | ~0 / 0.2 | ~0 / 0.1 | ~0 / 0.2 | ~0 / 0.2 |
| `localStorage` get + `JSON.parse` 1 KB | ~0 | ~0 | ~0 | ~0 |
| `localStorage` set 50 KB | 0.1–0.2 / 0.3–1.4 | same range | same range | same range |
| `user.id()`, `user.me()` | ~0 | ~0 | ~0 | ~0 |

Boot, also emulator (mock backend):
- The probe's boot finished in 460–1006 ms.
- The first five db reads at boot took 39–314 ms.
- The pattern page connected to the account 0.5–0.6 s after it was ready.
- With leaderboard rules the numbers were similar (for example, viewer `set` 6.4 / 19.2).

---

## 3. Conclusions per item

| Item | Verdict | Evidence and notes |
|---|---|---|
| Capability detection | **works** | `use(name)` resolves to an object or `null` in ~1 ms (A1, A2). Detect a capability by testing for `null`, never by catching an error. Wrap the call in a timeout anyway (section 4.1). |
| `user` identity | **works** for signed-in viewers; **conditional** for names | `id()` is stable and URL-safe (A10). `name()` is empty without the profile scope (A12). Never show a name as the player's only label; fall back to "You" or "Player N". Signed out: no `user` in the emulator, and `me()` with a null id per the docs (B25). |
| Reads | **works** for every signed-in tier | A14, A22, A25. View-level viewers can read the leaderboard. |
| Writes | **conditional**: `interact` and above | A15–A17. `view` gets `invalid_argument` on every write; there is no "permission denied" code (B27). Check `user.can("data.write")` first; a refusal is the final word. |
| Game save and load | **conditional** | Account for owner, editor and viewer. Device for view-only and signed out. Memory when storage throws (A31–A33). The pattern restored progress after a reload in every tier with storage. |
| Shared leaderboard | **conditional** | Everyone signed in can read the top 10 (A22). Only `interact`+ can write (A19). With the leaderboard rules each player can write only their own row and the owner can moderate (A20, A21). Ordering, filters and limits are correct (B4–B7). For the public Explore audience the leaderboard is **view-only**. |
| Per-person daily streak | **conditional** | The logic is correct (1,2,2,3,1 over 5 days; best 3). The db round trip works where writes are allowed (A24). For view-level and signed-out viewers, keep it on the device inside the save state. |
| Conflict control (`ifVersion`) | **doesn't** on the page | The option is ignored (B10). Last writer wins (B9). A lost update was observed (B11). |
| Conflict-safe alternatives | **works** | Per-person documents (no shared writes); keep-best writes (B8); an `acquire` lease for one-winner claims (B12, B13); the save store adopts the newest `savedAt` across tabs (B23). |
| 50 KB document | **works** | 6–7 ms in the emulator (A25). The ceiling is about 256 KiB (B14). |
| Survives reload | **works** (emulator) | db data and `localStorage` (B17, A26, A32). Production persistence across days and devices is not-testable. |
| `claude.hot` across a republish | **doesn't** (emulator) | No state was handed over in any run (B21). The device copy covered it (B22). Treat `hot` as a bonus, never as the save. |
| Live leaderboard updates | **conditional** | Writers: under 10 ms (A23). View: polling at ~24–32 s (A23, B28). Say "updates every half minute" only if it matters; never promise "live". |
| `artifact.publish` as a player save | **doesn't** for players | Only owner and editor may publish (A27, A28). A new file is not visible to the running view until a reload (B19). Use it only for owner tools, such as a level editor in a "Make your own" copy. |
| Signed-out play | **conditional** | Device saves work (A26, A32). In the emulator only a single-file artifact starts for anon (A30). Keep each game a single `index.html` until a real signed-out check proves multi-file pages work (section 7). |

---

## 4. Copy-pasteable patterns that worked

Sections 4.1–4.4 come from `/home/user/puzzle/probes/persistence/save-pattern.html`, the page tested in all tiers and fault cases above. The functions are verbatim. Two short snippets are trimmed from the demo: the "wire the store" snippet in 4.2 and the submit handler in 4.4. Their logic is unchanged and only demo bookkeeping was removed. Sections 4.5 and 4.6 come verbatim from the probe, `/home/user/puzzle/probes/persistence/index.html`.

### 4.1 Capability detection and the save layer (account, then device, then memory)

```js
/* ======================= SAVE LAYER (copy from here) =======================
   Order of preference: the viewer's account (db, data/users/<id>/save)
   -> this device (localStorage) -> memory (lost on close).
   The game renders at once from the device copy; the account lights up later. */
const SAVE_KEY = "pz.demo.save.v1";   // keep keys stable across republishes
const SAVE_DOC = "save";              // db document: data/users/<id>/save

function withTimeout(p, ms, code = "timeout") {
  let t;
  return Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej({ code, message: "no answer in " + ms + " ms" }), ms); })])
    .finally(() => clearTimeout(t));
}
async function useCap(name, ms = 15000) {           // null = not available in this view
  if (!window.claude || !window.claude.use) return null; // page opened outside a Claude viewer
  try { return await withTimeout(window.claude.use(name), ms); } catch { return null; }
}
function localBackend(key) {
  try { const k = key + ".t"; localStorage.setItem(k, "1"); localStorage.removeItem(k); }
  catch { return null; }                             // storage missing, disabled or throwing
  return {
    kind: "device",
    async load() { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; } },
    async save(state) { localStorage.setItem(key, JSON.stringify(state)); },
  };
}
function memoryBackend() {
  let kept = null;
  return { kind: "none", async load() { return kept; }, async save(state) { kept = JSON.parse(JSON.stringify(state)); } };
}
function cloudBackend(db, uid, docName) {
  const ref = db.doc("data/users/" + uid + "/" + docName);
  return {
    kind: "account",
    async load() { const snap = await withTimeout(ref.get(), 10000); return snap.exists ? snap.data() : null; },
    async save(state) { await ref.set(state); },     // whole-document replace
  };
}
const RETRYABLE = new Set(["unavailable", "timeout"]);

function createSaveStore({ key = SAVE_KEY, doc = SAVE_DOC, onChange = () => {}, onRemote = null } = {}) {
  const local = localBackend(key);
  let backend = local || memoryBackend();
  let writing = false, queued = null, lastJson = null, timer = 0, retried = false, lastSavedAt = 0, unwatch = null;
  const info = { mode: backend.kind, reason: local ? "" : "storage-blocked", canSubmit: false, uid: null };
  const changed = () => onChange({ ...info });
  const downgrade = (reason) => { if (unwatch) { unwatch(); unwatch = null; } backend = backend.kind === "account" && local ? local : memoryBackend(); info.mode = backend.kind; info.reason = reason; changed(); };
  const flushOnLeave = () => { if (queued !== null) { clearTimeout(timer); timer = 0; flush(); } };
  addEventListener("pagehide", flushOnLeave);
  addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushOnLeave(); });

  async function flush() {
    if (writing || queued === null) return;
    const state = queued; queued = null;
    const json = JSON.stringify(state);
    if (json === lastJson) return;                   // write only when the data changed
    writing = true;
    try {
      await backend.save(state);
      lastJson = json; retried = false;
      if (backend.kind === "account" && local) local.save(state).catch(() => {}); // device copy as a cache
    } catch (e) {
      const code = (e && e.code) || (e && e.name) || "error";
      if (backend.kind === "account" && RETRYABLE.has(code) && !retried) { retried = true; queued = queued || state; clearTimeout(timer); timer = setTimeout(() => { timer = 0; flush(); }, 2000); }
      else { downgrade((backend.kind === "account" ? "account-save-refused:" : "device-save-failed:") + code); queued = queued || state; }
    } finally { writing = false; }
    if (queued !== null && !timer) flush();
  }
  return {
    info,
    load: () => backend.load(),
    save(state, delay = 600) {
      lastSavedAt = Math.max(lastSavedAt, state.savedAt || 0);
      if (backend.kind === "account" && local) local.save(state).catch(() => {}); // device copy at once (sub-ms); the account write is debounced
      queued = state; clearTimeout(timer); timer = setTimeout(() => { timer = 0; flush(); }, backend.kind === "account" ? delay : 0);
    },
    flushNow() { clearTimeout(timer); timer = 0; return flush(); },
    async connect() {                                // call after the first render; never block on it
      const [user, db] = await Promise.all([useCap("user"), useCap("db")]);
      const uid = user ? await user.id() : null;
      const canWrite = user ? await user.can("data.write") : null;   // true | false | null (unknown)
      info.uid = uid;
      info.canSubmit = !!db && !!uid && canWrite !== false;          // null: let a refused write decide
      if (!db || !uid) { if (!db && info.mode !== "none") info.reason = "no-db"; changed(); return { user, db, uid, canWrite, remote: null }; }
      if (canWrite === false) { info.reason = "read-only-viewer"; changed(); return { user, db, uid, canWrite, remote: null }; }
      const cloud = cloudBackend(db, uid, doc);
      let remote = null;
      try { remote = await cloud.load(); }
      catch (e) { info.reason = "account-unreadable:" + ((e && e.code) || "error"); changed(); return { user, db, uid, canWrite, remote: null }; }
      backend = cloud; info.mode = "account"; info.reason = ""; changed();
      if (remote) lastSavedAt = Math.max(lastSavedAt, Math.min(remote.savedAt || 0, Date.now()));
      if (onRemote) unwatch = db.doc("data/users/" + uid + "/" + doc).onSnapshot((snap) => { // another tab or device saved
        if (!snap.exists || snap.metadata.hasPendingWrites) return;
        const d = snap.data();
        if ((d.savedAt || 0) <= lastSavedAt) return;                   // our own echo, or older
        lastSavedAt = d.savedAt; lastJson = JSON.stringify(d);
        if (local) local.save(d).catch(() => {});
        onRemote(d);
      }, () => {});
      return { user, db, uid, canWrite, remote };
    },
  };
}
```

How to use it:
- The state must be plain JSON, with no `Date` objects (B16).
- It must carry `savedAt: Date.now()`, set on every change. The store uses `savedAt` to choose between copies.
- Change `SAVE_KEY` per game, for example `pz.<game>.save.v1`.

### 4.2 Boot order: render first, connect later

```js
window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(() => state);

async function start(hotData) {
  const saved = (hotData && hotData.cells ? hotData : null) || (await store.load().catch(() => null));
  if (saved && Array.isArray(saved.cells)) state = saved;
  render(); qa.ready = true; document.documentElement.dataset.ready = "1"; log("ready", state.moves);
  store.info.canSubmit = false; renderSubmit(store.info); $("save").dataset.mode = store.info.mode; $("save").textContent = saveText(store.info) + (store.info.mode === "none" ? "" : " Checking your account…");
  ctx = await store.connect();
  log("connected", { db: !!ctx.db, user: !!ctx.user, uid: !!ctx.uid, canWrite: ctx.canWrite, remote: !!ctx.remote });
  if (ctx.remote && (ctx.remote.savedAt || 0) > (state.savedAt || 0)) { state = ctx.remote; render(); log("adopted", "account copy"); }
  else if (store.info.mode === "account" && (state.savedAt || 0) > ((ctx.remote && ctx.remote.savedAt) || 0)) store.save(state, 0); // device copy is newer: upload it once, after the read answered
  $("save").textContent = saveText(store.info);
  renderSubmit(store.info);
  // ...then start the leaderboard (4.4)
}
const hot = window.claude && window.claude.hot;
(hot && hot.ready ? hot.ready((d) => start(d).catch((e) => qa.errors.push(String(e)))) : start(hot && hot.data).catch((e) => qa.errors.push(String(e))));
```

Wire the store to the screen:

```js
const store = createSaveStore({ onChange(info) {
  $("save").dataset.mode = info.mode; $("save").textContent = saveText(info);
  renderSubmit(info);
}, onRemote(d) { if (Array.isArray(d.cells)) { state = d; render(); } } });
// on every move:
state = { ...state, /* changes */ savedAt: Date.now() }; render(); store.save(state);
```

### 4.3 The "this viewer cannot save" UI state

Status texts, verbatim. All six are tested.

```js
const SAVE_TEXT = {
  account: "Progress is saved to your account.",
  device: "Progress is saved on this device only.",
  none: "Progress isn't saved in this view. It lasts until you close the page.",
};
function saveText(info) {
  if (info.mode === "device" && info.reason === "read-only-viewer") return "You can play, but this view can't save to your account. Progress is kept on this device.";
  if (info.mode === "device" && /^account-(unreadable|save-refused):(unavailable|timeout)/.test(info.reason)) return "Couldn't reach your account. Progress is kept on this device.";
  if (info.mode === "device" && info.reason.startsWith("account-save-refused")) return "Saving to your account was refused. Progress is kept on this device.";
  return SAVE_TEXT[info.mode];
}
```

The submit button. It is hidden when there is no leaderboard, and disabled with one short note when the viewer can only read.

```js
function renderSubmit(info) {
  const b = $("submit"), n = $("submit-note"), noDb = !!ctx && !ctx.db;
  b.disabled = !info.canSubmit;
  b.hidden = noDb;                                   // no scores at all here: the board note says so once
  n.textContent = !ctx || noDb || info.canSubmit ? "" : "Scores are view-only for you here.";
}
```

Markup and style for the status line. It is a live region, with a coloured dot per mode.

```html
<p class="save" id="save" role="status" data-mode="device">Checking where progress can be kept…</p>
```
```css
.save{display:flex;gap:8px;align-items:center;margin:8px 0 14px;padding:8px 12px;border:1px solid var(--line);border-radius:8px;font-size:14px}
.save::before{content:"";width:10px;height:10px;border-radius:50%;background:var(--mute);flex:none}
.save[data-mode=account]::before{background:var(--ok)}
.save[data-mode=device]::before{background:var(--on)}
.save[data-mode=none]::before{background:var(--warn)}
```

What each tier saw (observed-in-emulator; screenshots in `look-V2Atoy`):

| Tier | Status line | Submit |
|---|---|---|
| owner, editor, viewer | "Progress is saved to your account." | enabled |
| view-only | "You can play, but this view can't save to your account. Progress is kept on this device." | disabled + "Scores are view-only for you here." |
| anon | "Progress is saved on this device only." | hidden; board note "Scores aren't available in this view." |
| storage blocked, no account | "Progress isn't saved in this view. It lasts until you close the page." | as per tier |
| db unreachable | "Couldn't reach your account. Progress is kept on this device." | as per tier |

### 4.4 Leaderboard: one row per player, keep the best, top 10

```js
/* One document per player: scores/<user id>. Keep the best; never a shared counter. */
async function submitBest(db, uid, score, extra = {}) {
  const ref = db.doc("scores/" + uid);
  const snap = await ref.get();
  const prev = snap.exists ? snap.data() : null;
  if (prev && typeof prev.best === "number" && prev.best >= score) return { written: false, best: prev.best };
  await ref.set({ ...(prev || {}), ...extra, best: score, at: Date.now() });
  return { written: true, best: score };
}
function watchTop10(db, onRows, onError) {        // subscribe once; 10 s loading limit
  let settled = false;
  const timer = setTimeout(() => { if (!settled) onError({ code: "timeout" }); }, 10000);
  return db.collection("scores").orderBy("best", "desc").limit(10).onSnapshot(
    (snap) => { settled = true; clearTimeout(timer); onRows(snap.docs.map((d) => ({ id: d.id, ...d.data() }))); },
    (e) => { settled = true; clearTimeout(timer); onError(e); });
}
```

Submit handler. If the write is refused, the viewer is switched to read-only:

```js
try { qa.submit = await submitBest(ctx.db, ctx.uid, score, { day: new Date().toISOString().slice(0, 10) }); }
catch (e) { store.info.canSubmit = false; renderSubmit(store.info); $("submit-note").textContent = "Scores are view-only for you here."; }
```

A daily board (tested in the probe): `db.collection("scores").where("day", "==", today).orderBy("best", "desc").limit(10)`.

Leaderboard rules (tested in the emulator through `--cap-config`). In production, rules belong in the capability declaration, which this track did not call.

```json
{"rules": [
  {"path": "scores", "read": "view", "write": "owner"},
  {"path": "scores/{self}", "write": "interact"}
]}
```

Notes:
- `submitBest` is a read-modify-write. It is safe only because each row has a single writer: the player.
- Don't use it for a shared counter (B11).
- If the same player plays in two tabs at once, the lower score can overwrite the higher one. The window is tiny and it only affects that player's own row.

### 4.5 Per-person daily streak

```js
const pad = n => String(n).padStart(2, "0");
const dayKey = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const prevDay = k => { const d = new Date(k + "T12:00:00"); d.setDate(d.getDate() - 1); return dayKey(d); };
function bumpStreak(rec, day){
  if (!rec || !rec.last) return {last: day, count: 1, best: Math.max(1, (rec && rec.best) || 0)};
  if (rec.last === day) return rec;
  const count = rec.last === prevDay(day) ? rec.count + 1 : 1;
  return {last: day, count, best: Math.max(rec.best || 0, count)};
}
```

What was tested:
- The logic: days 12-08, 12-09, 12-09, 12-10, 12-12 give counts 1,2,2,3,1 and a best of 3.
- A db round trip on `data/users/<id>/streak`: `get`, bump, `set`, `get`.

Recommended use, untested as a composition:
- Keep the streak inside the game's save state, as `state.streak = bumpStreak(state.streak, dayKey())` on the first finished puzzle of the day.
- The save store then puts it in the account, on the device or in memory, as for the rest of the save, so view-level and signed-out viewers keep a device-only streak.
- `dayKey` uses the viewer's local day. Choose this on purpose; a UTC day would roll over mid-evening for some players.

### 4.6 One-winner claim with a lease (instead of `ifVersion`)

```js
const claim = async who => {
  const l = await ref.acquire({holder: who + "-" + runId, ttlMs: 5000});
  if (!l.acquired) return who + ": busy";
  const s = await ref.get();
  if (s.exists && s.data().owner) return who + ": already taken";
  await ref.set({owner: who, at: Date.now()});
  return who + ": won";
};
```

Two claimers racing gave exactly one "won" (B13). The lease's `version` is always 0, and `ttlMs` is clamped to 1–600 s (from-docs). Only `interact`+ viewers can call it (A-matrix: view-only refused).

### 4.7 Error codes and what the page should do

| Code seen | Where | Treat as |
|---|---|---|
| `null` from `use(name)` | anon (all), any missing capability | not available: device mode, hide db features |
| `user.can("data.write") === false` | view-only | read-only viewer: device save, disable submit |
| `user.can(...) === null` | outsiders (from-docs; not-testable) | unknown: try the write once; on refusal, switch to read-only |
| `invalid_argument` on a small, valid write | view-only; rows the rules forbid | refused: read-only (the emulator gives no permission code) |
| `invalid_argument` "This is too large…" / "nests too deeply" / "must be a plain object" | any tier | a bug in the page: shrink or reshape the data |
| `unavailable`, `timeout` | db offline | retry once after 2 s, then the device copy, with "Couldn't reach your account…" |
| `not_granted`, `not_writer`, `capability_disabled` | `artifact.publish` by non-editors | read-only: hide publish controls |
| `conflict` | files-form publish with a stale `ifMatch` | re-read, then decide; don't loop |

---

## 5. Pitfalls

1. **The public can't save to an account.**
   - Explore visitors from outside the org are `view`. Account saves, account streaks and score submits are owner, editor and Contributor features.
   - Design every game so device-only progress is the normal case, and say so in the status line.
2. **There is no `ifVersion` on the page.**
   - The option is silently dropped (B10). Two writers to one doc: the last one wins (B9). A read-modify-write loses updates (B11).
   - Never keep shared counters, "plays today" totals or a single shared top-10 document. Use one doc per player and aggregate with a query.
3. **Default rules let any writer overwrite any shared row.**
   - Under default rules a Contributor could set someone else's `scores/<id>`.
   - Declare the leaderboard rules in 4.4 (verified: A20, A21).
4. **View-level viewers poll.** New scores reach them after about 24–32 s (A23, B28). Don't say "live". A `get()` after their own action is instant, but they cannot write anyway.
5. **Saves delayed by a timer can be lost on a republish or a tab close.**
   - The account write waits 600 ms. Without the immediate device write in `save()`, a republish in that window lost moves (B22).
   - Keep the device write, and keep the `pagehide`/`visibilitychange` flush.
6. **`claude.hot` is not a save.** In the emulator it handed over nothing on a republish (B21). Restore from the device or account copy; use `hot` only when it actually has data.
7. **Don't seed or overwrite an account save before the read has answered.**
   - `connect()` uploads the device copy only if it is strictly newer than the account copy, and only after the account read succeeded.
   - A timeout must never be treated as "no save" (from-docs rule, and the design of 4.2).
8. **Two tabs overwrite each other** unless the newest `savedAt` is adopted. The store's own-doc `onSnapshot` fixed this (B23). Keep `savedAt` on every state change.
9. **Multi-file artifacts did not start for signed-out viewers in the emulator** (A30), and their file fetches returned 403. Ship each game as one `index.html` until the real signed-out test (7.2) says otherwise.
10. **`user.name()` is empty without the profile scope** (A12).
    - Leaderboards should show "You" for the viewer's own row and neutral labels for the rest.
    - Showing real names needs the profile scope and a privacy decision.
11. **Error codes differ from the docs** (B25, B27).
    - A refused write is `invalid_argument`, not a permission code.
    - A refused publish is `not_granted` in the emulator and `not_writer` in the docs.
    - Classify errors with section 4.7.
12. **Data types:** `Date` objects are refused, `undefined` vanishes and `NaN` turns into `null` (B16). Store `Date.now()` numbers and ISO day strings.
13. **Two `orderBy` calls do not fail.** The last one silently wins (B6). Use one `orderBy`, and filter with `where`.
14. **A files-form publish is invisible to the running view until a reload** (B19). It is not a way for a running page to share data, even for the owner.
15. **Size:** about 256 KiB per document; the client rejects anything over about 280 KiB before sending (B14). Keep saves small (a puzzle state is well under 1 KB) and never put level packs in a save doc.
16. **Harness caveat for other tracks.**
    - In this run, CDP `Storage.clearDataForOrigin` on the content origin did not clear the frame's partitioned `localStorage` (B34).
    - `emulator-qa.md` (its `CLEAN_STORAGE` row) says it does. That file was not edited by this track.
    - Where it matters, clear storage from inside the frame (`localStorage.clear()`, `sessionStorage.clear()`, `indexedDB.deleteDatabase(...)`), or start a new serve process.
17. **The emulator is not production.** Timings come from a mock backend. A new serve process is a new, empty world (B18). There is no outsider tier, no real phone and no "Make your own".

---

## 6. Recommended defaults for @puzzle games

These follow from the evidence above.

- **Save:**
  - Use the 4.1 store, with key `pz.<game>.save.v1` and doc `data/users/<id>/save`.
  - Keep the state under ~10 KB, with `savedAt` on every change.
  - Put the streak inside the state.
- **UI:** always show the 4.3 status line.
  - The submit control is enabled only when `canSubmit` is true, disabled with "Scores are view-only for you here." for read-only viewers, and hidden when there is no db.
- **Leaderboard:**
  - One doc per player, written with `submitBest`.
  - Declare the 4.4 rules.
  - Read the board through `watchTop10`.
  - Show "You" for the viewer's own row.
  - Accept that most public viewers can only read it.
- **Packaging:** a single `index.html` per game until 7.2 passes.

---

## 7. Human test tasks for the owner

These need a real device, the real service or a second account. Steps 1–3 need a private test artifact that the owner publishes. This track did not publish one.

Suggested test page:
- `/home/user/puzzle/probes/persistence/save-pattern.html`, published as a single file. It shows its own mode in the status line.
- Optionally the probe, `/home/user/puzzle/probes/persistence/index.html`, for the full table. It is diagnostic only, so keep it private.

### 7.1 Real phone (iOS and Android Claude apps, and mobile Safari/Chrome)

1. Open the published test page signed in as the owner. Make 3 moves. Fully close the app, reopen it and open the page again. Expected: Moves 3; status "Progress is saved to your account."
2. Turn on airplane mode, make 2 moves, then turn it off. Expected: the status first reads "Couldn't reach your account. Progress is kept on this device.", and the moves are kept.
3. Open the page in the app and in mobile Safari/Chrome on the same phone. Does the account save follow you? It should, because it is the same account. Does the device copy? Probably not.
4. Note whether `localStorage` persists across app restarts. This decides how well device-only progress holds up for the public.
5. Check that the 3×3 targets are easy to tap, the text fits at 360 px, and both themes are readable.

### 7.2 Signed-out browser (private window, not signed in to Claude)

1. Open the public link of a **single-file** test page. Expected: the page starts with "Progress is saved on this device only.", the submit button is hidden, and "Scores aren't available in this view." is shown.
2. Make 3 moves and reload. Expected: Moves 3. Close the private window and open a new one. Expected: back to 0.
3. Repeat with a **multi-file** artifact, for example the probe folder with `probe-seed.json`. Does it start at all? In the emulator it did not.
4. On the probe, record what `claude.use("user")` returns: `null`, as in the emulator, or an object whose `me()` works and whose `id()` is `null`, as the docs say.

### 7.3 A second account outside the organization (the typical Explore viewer)

1. Open the public link signed in as the second account. Expected per the docs: `view` level. The status line should read "You can play, but this view can't save to your account. Progress is kept on this device."; the board is visible and submit is disabled.
2. On the probe, record the value of `user.can("data.write")`: `false`, as in the emulator, or `null`, as the docs say for outsiders. If it is `null`, confirm that a submit attempt fails and the page then shows "Scores are view-only for you here."
3. With the owner account on another device, submit a new top score. Time how long it takes to appear on the second account's board. The emulator showed about 24–32 s.
4. Use "Make your own" from the second account on the copy. Check that the copy starts with no saved data and no scores (docs claim), that the copier is `isOwner() === true`, and that the copier can save to their account on the copy.

### 7.4 Owner-side checks

1. A member of the organization arriving by public link should be `interact` (docs): can they submit a score? Use a colleague's account if available.
2. Republish while a game is in progress in another tab. Does the open tab keep its progress? Does `claude.hot` carry it in production? In the emulator it did not; the device copy did.
3. Note rough production latencies for a move save and a score submit (perceived, or from the probe's timing table on the real service). Compare with the emulator (mock backend) numbers in 2.3, which are not production.

---

## Files

- Probe (modified): `/home/user/puzzle/probes/persistence/index.html`
- Probe seed (unchanged): `/home/user/puzzle/probes/persistence/probe-seed.json`
- Tested save pattern demo (new, single file): `/home/user/puzzle/probes/persistence/save-pattern.html`
- Evidence: `/opt/frame-emulator/run/look-XE9o5m`, `look-lkUMXa`, `look-GHnqYy`, `look-aITzQh`, `look-L9IAh0`, `look-V2Atoy`
