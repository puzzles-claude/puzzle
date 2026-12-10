# Room probe: live co-op grid solving among current viewers

Date: 2026-12-10. Track: room probe for @puzzle (original English puzzle templates on Claude Explore).

**Scope.** This probe covers:
- what `room` (realtime among the people who have the page open right now) can carry for a puzzle;
- who gets it;
- how fast it is;
- how a shared grid stays consistent when messages are dropped.

It ends with a co-op protocol that was tested, and a fallback that needs no network.

Every "observed-in-emulator" result comes from the local artifact viewer emulator, whose backends are mocked. Nothing was published, shared, edited or deleted on the real service. **All timings are emulator (mock backend) numbers.** Every page ran in one headless Chromium on one machine, so these numbers say nothing about production latency.

Labels used throughout:
- **observed-in-emulator**: measured in this run.
- **observed-in-emulator (source)**: read in the runtime bundle the emulator serves (`_runtime/room.BmlHnWH2.js`) or in the emulator program, not measured. This is real runtime code, but it can change with the runtime.
- **from-docs**: from `capabilities-and-rules.md` 2.4 and 2.0.4–2.0.5, which quote `describe_capabilities("room")`, contract 0.2.109. Not measured here.
- **not-testable**: needs real devices, real accounts or the real service. See section 6.

---

## TL;DR

1. **Room is for signed-in people the platform admits, and only they get it.**
   - In the emulator, `owner`, `editor` and `viewer` (Contributor level, `interact`) got a room. `view-only` and `anon` got `null` from `claude.use("room")`.
   - Per the docs, public-link visitors from outside the organization and signed-out visitors cannot connect. That is most of the Explore gallery audience.
   - **A co-op template must therefore be fully playable solo.** Co-op lights up for the owner of a "Make your own" copy, their organization, and invited guests. [observed-in-emulator + from-docs]
2. **Sending is gated per topic; receiving is not.**
   - Topics are admin-only (Editor and up) unless declared open, for example `{room:{topics:{cell:"interact"}}}`.
   - A Contributor (`viewer` tier) without opened topics still connects, sets presence and receives everything, but every `emit` rejects with `not_permitted`.
   - Per the docs, topics can never be opened to Viewers. [observed-in-emulator + from-docs]
3. **Broadcast and receipt work and are fast in the emulator.**
   - Emit A→B: p50 3.0 ms, p95 3.4 ms, max 8.7 ms (n=50).
   - Presence A→B: 37–39 ms. Presence is coalesced, so it is slower than emit.
   - Your own messages come back to you with `isMe && sameTab`. [observed-in-emulator, emulator (mock backend)]
4. **Size limit: 4096 bytes of UTF-8 JSON, both per `emit` and per merged presence object.**
   - 1 KB and 4 KB pass. 4097 bytes and 8 KB reject with `invalid_argument` and nothing is sent.
   - A rejected presence patch is not applied.
   - The limit counts bytes, not characters: 2,063 JS characters of `é` came to 4,097 bytes and were rejected. [observed-in-emulator]
5. **Rate: about 40/s sustained, with a burst of 80. Above the budget, `emit()` still resolves, but the message is silently dropped.**
   - 200 emits in 71 ms: 80 delivered.
   - Sustained for 6 s: 40/s delivered 239/239; 60/s delivered 317/374; 100/s delivered 318/599.
   - The page also gets one `Uncaught Error: window.claude.room: rate limit - dropping emits …` per page load. [observed-in-emulator]
6. **Order: no reordering and no duplicates in any run.** Two interleaved senders produced the same total order on both pages. Do not rely on this in production: the protocol below does not need it. [observed-in-emulator; production order not-testable]
7. **Disconnects lose messages silently.**
   - While the socket is down, emits resolve and vanish: 8 of 119 were lost in a server drop.
   - Reconnect took 0.3–0.4 s in the emulator.
   - Your own echo proves only that the server got the message, not that the other players did.
   - A co-op page therefore needs an outbox plus state reconciliation, not just event forwarding. [observed-in-emulator]
8. **Late joiners: nothing is replayed.**
   - With `db`, the board was on screen at load: 12 cells merged from the first snapshot, with no wait for peers.
   - Without `db`, one elected peer sent the whole board about 40 ms after the newcomer was ready (650–717 ms from opening the page). [observed-in-emulator]
9. **The protocol that worked** (section 4):
   - each cell is a last-writer-wins register stamped with a Lamport pair `(n, peer)`;
   - local edits apply at once;
   - an outbox re-sends each edit until its own echo arrives;
   - presence carries the cursor, the board code and a digest of the state;
   - the lowest-labelled editor re-sends the full state to anyone whose digest differs (anti-entropy);
   - each player has their own `db` document, for late joiners and empty rooms.
   - Concurrent edits on 2–3 pages always converged. The naive "apply what you hear" version diverged on 12 of 12 contested cells. [observed-in-emulator]
10. **Fallback with no network: a 6-character seed code (`L6-XXXXXX`) in the `#hash`** rebuilds the same board for everyone.
    - An optional base-62 progress suffix carries the filled cells.
    - The hash survives only `[A-Za-z0-9-_.~:]`, up to 128 characters. Anything else arrives as an empty hash.
    - The page cannot build a claude.ai link, so share the code as text. [observed-in-emulator; the suffix codec was tested in node only]
11. **Not available in the emulator:**
    - `join(name)` (named rooms) rejects with `not_permitted`: "named rooms are not available to this page; don't retry".
    - `by` was always `null`, even with `user` declared.
    - `canSendToClaudeSession()` returns `"no_session"`.
    - So multiplex boards inside the one page room by a `b` field. [observed-in-emulator]
12. **Republish:** every frame reloaded within 218 ms, but the emulator did **not** empty the room. The docs say "A new version reloads every view and empties the room". Design for the docs: restore from `db`. [observed-in-emulator vs from-docs]

---

## 1. What was tested and how

### 1.1 Setup

- **Emulator.** `frame-emulator` program `4eeb1880802e`, with runtime `runtime-checked-8c27e07157be02c7` (room bundle `_runtime/room.BmlHnWH2.js`). Contract 0.2.109.
- **Ports.** Only this probe's own ports were used: `--port 5741 --content-port 5742`. One serve process ran at a time, and it was stopped with SIGTERM in `finally`.
- **Serve flags:**
  ```
  serve /home/user/puzzle/probes/room --viewer <tier> --quiet --caps user,db,room
        --cap-config 'room={"topics":{"cell":"interact","sync":"interact","probe":"interact","lat":"interact","echo":"interact"}}'
        --cap-config 'db={"rules":[{"path":"coop","read":"view","write":"owner"},{"path":"coop/{self}","write":"interact"}]}'
  ```
  Some runs left out `--cap-config room=…` (topics not opened) or used `--caps db,room` (no `user`).
- **Two to five pages.** Each page came from `browser.contexts()[0].newPage()`, and all of them opened the same `shellUrl`, so they shared one room. All pages are the same viewer with the same uid, because one serve process has one viewer id. Different tiers ran in separate serve processes, one after another.
- **Emulator controls.** These were reached with a same-origin `fetch` from the shell page. A fetch from node is refused with 403 ("requires the X-Emu-Control secret or a same-origin request from the shell page").
  - `/_emu/room` injects fake-peer presence, messages and leaves: `{peer, presence}`, `{peer, topic, data}`, `{peer, gone:true}`.
  - `/_emu/reset` closes every sync socket with code 1012 (a server-side drop) and resets storage, which also wipes the mock db.
  - `/_emu/republish` creates a new version.
  - `/_emu/db` with `{verb:"set", path, data, owner:true}` seeds the db.
- **Built-in fake peers.** The emulator adds two peers, "[emulator] peer 1" and "[emulator] peer 2", with presence `{name, hue, emulator}`. They re-send their presence every 20 s. Peer 1 answers any topic starting with `echo` 80 ms later with `{echo: data, from}`.
- **Latency.** Measured as the receiver's `performance.timeOrigin + performance.now()` minus the sender's timestamp carried in the data. Both ends share the same machine and the same clock.

### 1.2 Tiers

| Emulator `--viewer` | Level | Real-world counterpart (from-docs, see `probe-persistence.md` 1.2) | `use("room")` |
|---|---|---|---|
| `owner` | `owner` | artifact owner; the owner of a "Make your own" copy | namespace |
| `editor` | `admin` | Editor, or a person granted Owner in the share menu | namespace |
| `viewer` | `interact` | Contributor; an organization member arriving by public link | namespace |
| `view-only` | `view` | Viewer or Commenter; signed-in outsider from the public gallery | `null` |
| `anon` | none | signed-out visitor | `null` |

Docs vs emulator: per docs, an **organization** Viewer or Commenter (`view`) can connect, with presence only. The emulator's `view-only` tier gets `null` instead, which matches the public-link outsider. The org-Viewer case is therefore not-testable here (section 6).

### 1.3 Page under test

The page is `/home/user/puzzle/probes/room/index.html`. It is a 6×6 Latin-square co-op board ("every row and column holds 1 to 6"). The givens are derived from the board code, and no solution is stored.

- Declares `<meta name="appifact-capabilities" content="user,db,room">`.
- UI:
  - a "Here now" list (name, "(you)" / "(your other tab)", and the cursor position);
  - peer cursors drawn on cells;
  - a board code with **Copy code**, **New board** and **Open a code**;
  - a "Probe log" with a **Test connection** button for the human tests.
- Light and dark themes (`prefers-color-scheme` and `[data-theme]`), with 44 px targets.
- Exposes `window.__probe`, holding marks, connection edges, the peer log, received messages and errors. A test API `__probe.t` provides `sizes`, `presenceSizes`, `burst`, `sustained`, `paced`, `presenceFlood`, `rx`, `seqOrder`, `peersNow`, `misc`, `edit`, `injectLocal`, `counters`, `select`, `emitCellRaw`, `open` and `saveNow`.

### 1.4 Evidence (all under `/opt/frame-emulator/run/`)

| Folder | What |
|---|---|
| `look-mRfwbX/` | Owner main run, 2 pages: join, presence, latency, sizes, rate, ordering, conflicts, late join, leave (`owner.json`, `owner-A.png`, `owner-B.png`) |
| `look-po8FJQ/` | Fake peers, server drop (`/_emu/reset`), republish, hash, first screenshots |
| `look-V5CM3r/` | Tier matrix (`run3.json`, `tier-*.png`) |
| `look-qCjFRl/` | Room-only late join, hash length and charset, view-only reading a seeded db |
| `look-z6ykbE/`, `look-td9OEn/` | Five-page late-join sync debugging; background-page `requestAnimationFrame` |
| `look-HC0vNs/` | Final regression: room-only, db+room, spectator (`final.json`, `spectator-viewer.png`) |
| `look-0ulHOo/` | Restore from db when alone; layout matrix light/dark × 360/720/1240 (`final2.json`, `coop-*.png`) |
| `look-VNKhyw/` | Test connection button for owner, view-only and anon (`ping-*.png`) |

---

## 2. Raw results

### 2.1 Join, presence list, namespace

| # | Item | Result | Label |
|---|---|---|---|
| J1 | `claude.use("room")` (with `user` and `db` in parallel) | Resolved 64–130 ms after script start | observed-in-emulator |
| J2 | `connected()` | `true` at 94–182 ms after script start. `onConnection` delivered `false`, then `true` | observed-in-emulator |
| J3 | First `onPeers` | 4–14 ms after connect. Includes self (`sameTab: true`) | observed-in-emulator |
| J4 | Fake peers join | About 240 ms after self | observed-in-emulator |
| J5 | Page A sees page B join | 28 ms after B connected | observed-in-emulator |
| J6 | First `onPeers` delivery | Presents everyone already in the room as `joined` | observed-in-emulator + from-docs |
| J7 | `onPeers` batching | Fires at most once per animation frame. It is flushed via `requestAnimationFrame` and re-armed on `visibilitychange` to visible | observed-in-emulator (source) + from-docs |
| J8 | `window.claude` keys | `hot`, `use` | observed-in-emulator |
| J9 | Room namespace | Frozen. Keys: `canSendToClaudeSession, connected, emit, followControls, join, on, onConnection, onFollow, onPeers, peers, presence, sendToClaudeSession`. `followControls` and `onFollow` are not in the documented types | observed-in-emulator |
| J10 | Sender fields on every message and peer | `by: null` (with or without `user` declared), `kind: "viewer"`, `guest: false`. Own echo: `isMe: true, sameTab: true`. Same account in another tab: `isMe: true, sameTab: false` | observed-in-emulator |
| J11 | Leave | A closed page was seen as `left` by the other page after 41 ms. A fake peer `gone` was seen after 7 ms | observed-in-emulator |
| J12 | Silent peers | Dropped after 150 s without traffic (checked every 15 s). Keepalive every 20 s. `maxPeers` 256 | observed-in-emulator (source) |

### 2.2 Broadcast, receipt, latency (emulator, mock backend)

| # | Item | Result | Label |
|---|---|---|---|
| L1 | Emit A→B (front page, paced) | p50 3.0 ms, p95 3.4 ms, max 8.7 ms (n=50) | observed-in-emulator |
| L2 | Own echo | p50 2.9 ms | observed-in-emulator |
| L3 | Fake peer `echo` round trip, minus its 80 ms delay | p50 3.9 ms | observed-in-emulator |
| L4 | Presence A→B | 37–39 ms (n=15). Presence is sent coalesced, every `ceil(1000/30)` = 34 ms | observed-in-emulator + (source) |
| L5 | Latency inside a burst of 80 | p50 21 ms | observed-in-emulator |
| L6 | Test connection button (owner, 10 pings, 200 ms apart) | 10/10 echoed. Echo round trip p50 3 ms, max 4 ms. Page B heard 10 | observed-in-emulator |
| L7 | `latencyMs.room` knob | Not measured. Room traffic goes over the sync websocket, not the HTTP routes the knob delays | not-testable (here) |
| L8 | Real cross-device latency | – | not-testable |

### 2.3 Message size

| # | Payload | Result | Label |
|---|---|---|---|
| S1 | emit, 1024 B ASCII | ok, received intact | observed-in-emulator |
| S2 | emit, 4000 B / 4096 B ASCII | ok, received intact | observed-in-emulator |
| S3 | emit, 4097 B / 8192 B ASCII | `invalid_argument`: "emit data serializes over 4096 bytes". Not delivered | observed-in-emulator |
| S4 | emit, `é` padding: 4095 B (2,062 JS chars) / 4097 B (2,063 JS chars) | ok / `invalid_argument` | observed-in-emulator |
| S5 | emit, `😀` padding: ≤4096 B (2,061 JS chars) / 4100 B (2,063 JS chars) | ok / `invalid_argument` | observed-in-emulator |
| S6 | presence, merged object 1024 B / 4096 B | ok | observed-in-emulator |
| S7 | presence, merged 4097 B / 8192 B | `invalid_argument`: "your merged presence object serializes over 4096 bytes - the patch was not applied". The own presence was unchanged | observed-in-emulator |
| S8 | Runtime limits | `maxBytes` 4096 by default. Boot config can set 1024–65536; the emulator boots with 4096 | observed-in-emulator (source) |

### 2.4 Rate

| # | Test | Sent | Delivered to B | Promises | Label |
|---|---|---|---|---|---|
| R1 | Burst, 200 emits in 71 ms | 200 | 80 (seq 0–79) | 200 × resolved | observed-in-emulator |
| R2 | Sustained 20/s for 6 s | 119 | 119 | all resolved | observed-in-emulator |
| R3 | Sustained 40/s for 6 s | 239 | 239 | all resolved | observed-in-emulator |
| R4 | Sustained 60/s for 6 s | 374 | 317 | all resolved | observed-in-emulator |
| R5 | Sustained 100/s for 6 s | 599 | 318 | all resolved | observed-in-emulator |
| R6 | Report on overflow | One window `error` event per page load: "Uncaught Error: window.claude.room: rate limit - dropping emits sent faster than the budget (about 40/s; the page keeps working; high-rate state belongs in presence; this is reported once per page load)" | – | – | observed-in-emulator |
| R7 | Budget mechanism | Token bucket, 40/s refill, burst 80, shared by emits and presence | – | – | observed-in-emulator (source) + from-docs |
| R8 | Presence flood: 249 `presence()` calls at 120 Hz over 2 s | 249 | 42 updates (about 21/s). Gap p50 50 ms, min 32 ms. The last value (248) arrived | – | observed-in-emulator |

### 2.5 Ordering

| # | Test | Result | Label |
|---|---|---|---|
| O1 | Every stream above (paced, burst, sustained) | 0 inversions, 0 duplicates | observed-in-emulator |
| O2 | Two senders × 40, interleaved | Both pages saw the same total order: 80/80, 3 sender switches | observed-in-emulator |
| O3 | Ordering guarantee in production | Not documented | not-testable |

### 2.6 Disconnect and reconnect

| # | Test | Result | Label |
|---|---|---|---|
| D1 | CDP `Network.emulateNetworkConditions` offline | **No effect** on the room websocket: `connected()` stayed `true` | observed-in-emulator |
| D2 | Server drop (`/_emu/reset`) while streaming 20/s | `connected()` became `false` 22 ms after the reset and `true` again at +309 ms and +410 ms (two pages) | observed-in-emulator |
| D3 | Messages during the drop | 8 of 119 lost (seq 30–37). All 119 promises resolved. No echo came back for the lost ones | observed-in-emulator |
| D4 | Identity after reconnect | Peer label unchanged. The other page saw no `left` or `joined` for it | observed-in-emulator |
| D5 | Edit made while down (page A) | A's own echo arrived once A was back, but page B was still reconnecting and missed it. The pages converged 6.1 s later through anti-entropy (`ae-up`, section 4.8) | observed-in-emulator |
| D6 | Docs | "`emit` while disconnected: the moment is DROPPED (never queued)". `connected()` false at load is normal and true "within about a second". A disconnect is a true-to-false edge that persists about 2 s | from-docs |
| D7 | Airplane mode, mobile background, network switch | – | not-testable |

### 2.7 Late joiner, with and without db

| # | Setup | Result | Label |
|---|---|---|---|
| LJ1 | db+room, others present, db up to date | Board on screen when the page was ready: 12 cells merged from the first `onSnapshot` (454 ms after script start; page load 599 ms). The room join sync arrived later and was redundant | observed-in-emulator |
| LJ2 | db+room, the others' debounced saves not yet written | Converged 730 ms from open, through the room join sync (8 cells). The db snapshot had nothing newer | observed-in-emulator |
| LJ3 | room only (no db), 3–5 pages | Exactly one join sync per newcomer, from the elected peer, about 40 ms after the newcomer was ready. Converged 650–717 ms from open (page load 482–608 ms) | observed-in-emulator |
| LJ4 | db, everyone else gone, reload alone | Restored from db 684 ms from open (load 678 ms, 5 cells). A db save took 14–20 ms | observed-in-emulator |
| LJ5 | view-only, db seeded before load | Board read from db (cell 2 = 5). No room, so the board does not update live | observed-in-emulator |
| LJ6 | Docs | "NOTHING persists, messages drop: what late joiners need is a db doc". Without db, re-emit on `onPeers` joined, with an epoch in the data | from-docs |

### 2.8 Concurrent edits (conflict resolution)

| # | Test | Stamped LWW (section 4.4) | Naive "apply what you hear" | Label |
|---|---|---|---|---|
| C1 | 2 pages, 12 cells, both edit the same cell at the same time | Converged, identical stamps | Diverged on 12/12 cells | observed-in-emulator |
| C2 | 3 pages, 10 contested cells | Converged within 5 ms of the last message | 3 different boards | observed-in-emulator |
| C3 | db+room, 8 cells | Converged (1 ms) | – | observed-in-emulator |
| C4 | Anti-entropy, the leader is ahead (a cell set locally and never sent) | Converged in 4.0 s with one `ae` broadcast | – | observed-in-emulator |
| C5 | Anti-entropy, a follower is ahead | Converged in 5.6 s: 2 `ae` broadcasts from the leader had no effect, then `ae-up` from the follower fixed it | – | observed-in-emulator |

### 2.9 Tiers (separate serve per tier)

| Tier and config | `room` | Sending | Other |
|---|---|---|---|
| `owner`, topics opened | namespace | All emits ok, including the unopened topic `move` | `canEdit()` true, `can("data.write")` true |
| `editor`, topics opened | namespace | All ok, including `move` | `canEdit()` true |
| `viewer`, topics opened | namespace | Opened topics ok. `move` rejects `not_permitted`: "this viewer may not send on that topic — open it in the declaration or gate the control on user.canEdit()" | `canEdit()` **false**, `can("data.write")` **true**. Presence ok |
| `viewer`, no topics opened | namespace | Every emit `not_permitted`. The page shows "Watching live…" | Presence ok; receives everyone. Before the spectator fix, its edits still reached others through db writes |
| `view-only` | `null` | – | `user` ok, `db` ok. db read works; db write `invalid_argument`. Solo |
| `anon` | `null` | – | `user`, `db` and `room` all `null`. One 401 console line from the shell. Solo |
| `owner`, `--caps db,room` (no `user`) | namespace | ok | `use("user")` still resolved, but `id()` returned `null`, so there is no per-player db doc |

All tiers above: observed-in-emulator. Topic rules (admin-only unless opened, never opened to Viewers, at most 16): from-docs. The emulator's config parser also accepts the level `"everyone"` for topics (observed-in-emulator (source)); the docs say never, so do not use it.

### 2.10 Named rooms, Claude hand-off, republish

| # | Item | Result | Label |
|---|---|---|---|
| N1 | `room.join("probe-1")` | `not_permitted`: "named rooms are not available to this page; don't retry". The runtime default is `maxRooms: 0`; the emulator boot config sets none | observed-in-emulator + (source) |
| N2 | `room.join("Bad Name")` | `invalid_argument` | observed-in-emulator |
| N3 | `room.canSendToClaudeSession()` | `"no_session"` | observed-in-emulator |
| N4 | `/_emu/republish` with 2 pages and 2 fake peers | Frames reloaded within 218 ms. Peer labels unchanged. **Room not emptied** (4 peers afterwards). Cells restored from db. Hash kept | observed-in-emulator |
| N5 | Docs on republish | "A new version reloads every view and empties the room." | from-docs |
| N6 | Validation | Bad topic `Bad:Topic`, a function, a `Date`, nesting depth 30, `presence([1])` → `invalid_argument`. `on("BAD")` → `onError` with `invalid_argument`. `emit("probe")` with no data: ok for owner, `not_permitted` for a viewer on an unopened topic. `presence({k:null})` deletes the key | observed-in-emulator |

### 2.11 Hash fallback and layout

| # | Item | Result | Label |
|---|---|---|---|
| H1 | Hash at load | `shellUrl + "#L6-ABCDEF"` gave the frame `location.hash === "#L6-ABCDEF"` | observed-in-emulator |
| H2 | Allowed characters | `[A-Za-z0-9-_.~:]` passes, up to 128 characters after `#` | observed-in-emulator |
| H3 | Refused | 129+ characters, or any of `& = + % / ? , ! * ' ( ) ; @ $ é`: the frame gets an **empty** hash (no error) | observed-in-emulator |
| H4 | Frame `history.replaceState(null,"","#"+code)` | Mirrored into the shell URL | observed-in-emulator |
| H5 | Shell-side hash change | Reaches the frame as `hashchange` | observed-in-emulator |
| H6 | Frame `location.href` | The content origin `…/_f/…` frame URL, not the viewer's address. A page cannot build a claude.ai link | observed-in-emulator |
| H7 | Progress-code codec (section 4.10) | 0 failures in 10,000 round trips. Longest codes: 6×6 values 0–6 → 18 chars; 9×9 values 0–9 → 46; 15×15 binary → 38; 10×10 values 0–9 → 56 | tested in node only |
| H8 | Layout, light/dark × 360/720/1240 | No horizontal scroll, no targets under 44 px, no page errors. Backgrounds: rgb(246,246,244) light, rgb(21,23,27) dark. Fake-peer cursors visible | observed-in-emulator |
| H9 | Hash and "Copy link" on the real claude.ai viewer | – | not-testable |

### 2.12 Background pages

| # | Item | Result | Label |
|---|---|---|---|
| B1 | Pages not in front (headless, `visibilityState` still `"visible"`) | `requestAnimationFrame` ran about 2/s. `onPeers` lagged 0.86–1.0 s. `on()` messages still arrived in 4 ms | observed-in-emulator |
| B2 | Screenshots of a background page | Hung for 30 s until `page.bringToFront()` | observed-in-emulator |
| B3 | A truly hidden tab or a backgrounded phone app | – | not-testable |

---

## 3. Conclusions per item

| Item | Verdict | Evidence and condition |
|---|---|---|
| Join | **works** | Connected within 0.2 s, and `onPeers` includes self (J1–J5). Render the board before `use()` resolves: `connected()` false at load is normal. |
| Presence list | **works** | `onPeers` gives `joined`, `left`, `updated` and `peers` (J3, J6, J11). It is rAF-batched (J7, B1), so do not use it for anything time-critical. |
| Cursor presence | **works** | Presence A→B in 37–39 ms (L4). Updates are coalesced and the last value always arrives (R8). Set it from selection events, never per frame. |
| Broadcast of a move | **works for editors and opened topics; conditional for Contributors; doesn't for Viewers or outsiders** | Owner and editor: ok on any topic. Contributor: only on topics declared `interact`. view-only and anon: no room (section 2.9). |
| Receipt on the other page | **works** | Delivered intact, p50 3.0 ms (L1, S1–S2). Everyone in the room receives everything, spectators included. |
| Ordering | **works in the emulator** | No inversions or duplicates (O1–O2). Not promised by the docs, so the protocol is order-independent. |
| Size 1 KB | **works** | S1, S6 |
| Size 4 KB | **works up to 4096 bytes of UTF-8** | S2, S4–S6. Chunk full-state messages to ≤3500 bytes. |
| Size 8 KB | **doesn't** | Rejected with `invalid_argument` and not sent (S3, S7). |
| Rate | **conditional** | Delivered in full at ≤40/s; bursts up to 80. Above that, messages are silently dropped while the promise still resolves (R1–R6). Keep a co-op page under about 20/s. |
| Disconnect and reconnect | **conditional** | Reconnects by itself (D2), but anything sent while down is lost without an error (D3). It needs the outbox and anti-entropy (D5: converged after 6.1 s). |
| Late joiner with db | **works** | The board is there at load, from the db snapshot (LJ1, LJ4). The room sync covers saves that have not been written yet (LJ2). |
| Late joiner, room only | **works with an elected sender** | One sync per newcomer, about 40 ms after ready (LJ3). Without the election and the settle window, every peer answered, and the newcomer answered the whole room. |
| Conflict resolution | **works with Lamport LWW** | C1–C3 converged. The naive approach diverged. |
| Tiers | **conditional** | See section 2.9. A Contributor's db write and room send are separate permissions: gate edits on the room hello as well as on db. |
| Named rooms (`join`) | **doesn't (here)** | N1 says "don't retry". Multiplex boards with a `b` field inside the page room. |
| `by` identity | **doesn't (here)** | Always `null` (J10). Use the `peer` label plus a presence nickname. |
| Claude hand-off | **doesn't (here)** | `no_session` (N3). |
| Republish | **conditional** | The emulator kept the room (N4); the docs say a new version empties it (N5). Rely on db plus a rejoin, which works in both cases. |
| No-network fallback | **works** | Seed code in the hash (H1–H5). The progress suffix fits in 18–56 characters (H7). Share it as text, not a link (H6). |

---

## 4. Copy-pasteable patterns that worked (the co-op protocol)

All code below ran in `/home/user/puzzle/probes/room/index.html` in the emulator. Instrumentation (`__probe` counters and logs) has been removed; the logic is as tested.

### 4.1 Protocol at a glance

| Channel | Shape | Who sends | When |
|---|---|---|---|
| presence | `{b, cur:[r,c]\|null, who:{c,t}, nick, dg, ed?:1}` | everyone in the room, spectators included | On load, on select, on board switch, and 150 ms after any state change (`dg`). `ed:1` once sending is known to work |
| topic `cell` | `{b, i, v, n, t}` | editors | On each local edit, and again until the own echo arrives (2 s), and on reconnect |
| topic `cell` | `{hello:1}` | editors and would-be editors | Once after connecting, to learn whether this viewer may send |
| topic `sync` | `{b, to, why, part, of, c:[[i,v,n,p],…]}` | elected editor | Late join (`why:"join"`), anti-entropy (`"ae"` to `"*"`, `"ae-up"` to the leader) |
| db doc | `coop/<uid>` = `{b, c:[[i,v,n,p],…], at}` | each editor, own doc | 500 ms after a local edit, 3 s after a remote one. One write at a time, never on load |

Rules:
1. **State.** Each non-given cell is a register `{v, n, p}`:
   - `v` is the value, with 0 meaning empty, so an erase is an edit too;
   - `n` is a Lamport counter;
   - `p` is the editor's `peer` label.
2. **Merge.** Take the incoming `(n, p)` if `n > cur.n`, or if `n === cur.n && p > cur.p`. Always set `clock = max(clock, n)`.
   - Every page applies the same total order, so arrival order does not matter.
3. **Local edit.** Increment `clock`, apply at once (optimistic), put the edit in the outbox, then emit.
4. **Delivery.** The own echo (`isMe && sameTab`) clears the outbox entry. Anything not echoed after 2 s is sent again, at most 20 per second. After a reconnect, everything is sent again.
5. **Reconciliation.** Presence carries `dg`, a digest of the stamped state.
   - When a peer's `dg` has differed from ours for more than 2 s, the leader (the lowest `peer` label among editors on this board) broadcasts the full state, at most once every 3 s.
   - If the leader itself is the one behind, others send theirs up to it after 4 s, at most once every 6 s.
6. **Late join.**
   - With `db`: merge every `coop/*` doc from `onSnapshot`.
   - With or without `db`: the leader sends the full state to a newcomer at once. Others wait 1.5–2.5 s and skip if a sync for that newcomer has already been seen.
   - Ignore `joined` for 2 s after your own connect, because the first `onPeers` lists the whole room as joined.
7. **Spectators** (cannot send): show the live board and others' cursors, block edits with a message, and still publish presence.
8. **Untrusted input.**
   - Validate every stamp and cap array lengths.
   - Only accept a colour matching `#rrggbb`. Cut names to 24 characters. Render with `textContent`.
9. **Boards.** Every message and doc carries `b` (the board code), so one page room holds several boards. Messages for other boards are ignored.

Budget: a person enters at most a few edits per second, plus one presence update per selection and at most one full sync every 3 s. That stays well under the measured 40/s.

### 4.2 Declaration

The page carries a meta tag. The emulator received the same set through `--caps` and `--cap-config`. When publishing, declare this object.

```html
<meta name="appifact-capabilities" content="user,db,room">
```

```js
{
  user: {},                                   // needed for user.id() → the per-player db doc
  db: { rules: [
    { path: "coop", read: "view", write: "owner" },   // everyone who can see the page can read the boards
    { path: "coop/{self}", write: "interact" }        // Contributors and up write only their own doc
  ] },
  room: { topics: { cell: "interact", sync: "interact", lat: "interact" } }  // let Contributors play; `lat` is the Test connection button
}
```

### 4.3 Boot: render the solo board first, then light up

```js
let room = null, db = null, user = null, lastSnap = null, myPresence = {};
const outbox = new Map(), mismatch = new Map();   // declare state BEFORE anything that renders (TDZ, section 5)
const S = { code: null, given: [], cells: [], clock: 0, sel: -1, me: { peer: null, uid: null, color: null }, peers: [], canSend: null };

openBoard(parseCode(location.hash) || randomCode(), "load");   // solo board is on screen before any capability answers
addEventListener("hashchange", () => { const c = parseCode(location.hash); if (c) openBoard(c, "hashchange"); });

let connectedAt = 0, everUp = false, helloState;
async function boot() {
  const cl = window.claude;
  if (!cl || typeof cl.use !== "function") return;                 // plain browser: stay solo
  const get = (name) => cl.use(name).catch(() => null);            // null = not available in this view
  [user, db, room] = await Promise.all([get("user"), get("db"), get("room")]);
  if (user) {
    try { S.me.uid = await user.id(); } catch {}                   // null without the user capability, or signed out
    try { const me = await user.me(); S.me.color = safeColor(me && me.color); } catch {}
  }
  if (db) {
    try { db.collection("coop").onSnapshot((snap) => { lastSnap = snap; mergeDbSnap(snap); }, (e) => console.warn("db", e && e.code)); } catch {}
  }
  if (room) {
    for (const topic of ["cell", "sync"]) room.on(topic, (m) => onMsg(topic, m), (e) => console.warn("on", topic, e && e.code));
    room.onConnection((up) => {
      if (up && !connectedAt) connectedAt = performance.now();
      if (up && everUp) flushOutbox(true);                         // reconnect: anything sent while down was dropped
      if (up) everUp = true;
      renderPeople();
    }, (e) => { console.warn("room", e && e.code); renderPeople(); });   // terminal code: carry on solo
    room.onPeers((ch) => {
      S.peers = ch.peers;
      const self = ch.peers.find((p) => p.sameTab);
      if (self && !S.me.peer) S.me.peer = self.peer;
      // the first deliveries present the room so far as "joined": answer only people who arrive later, on this board
      const settled = connectedAt && performance.now() - connectedAt > 2000;
      if (settled) for (const p of ch.joined) if (!p.sameTab && p.presence.b === S.code) onNewcomer(p);
      renderPeople(); drawAll();
    });
    setPresence({ ...myPresence, b: S.code, dg: digest(), who: { c: S.me.color || "#2f6fdf", t: Date.now() },
                  nick: "Player " + (fnv(String(Math.random())) % 90 + 10) });
    if (room.connected()) hello();
    else room.onConnection((up) => { if (up && helloState === undefined) { helloState = "pending"; hello(); } });
    renderPeople();
  }
}
setTimeout(boot, 0);
```

### 4.4 Presence, cursors and the people list

```js
function setPresence(patch) {                       // keep a local copy; null deletes a key
  for (const [k, v] of Object.entries(patch)) { if (v === null) delete myPresence[k]; else myPresence[k] = v; }
  if (room) room.presence(patch).catch((e) => console.warn("presence rejected", e && e.code));
}
function select(i) { S.sel = i; drawAll(); setPresence({ b: S.code, cur: [Math.floor(i / N), i % N] }); }

const safeColor = (c) => (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c) ? c : null);
const colorOf = (p) => safeColor(p.presence?.who?.c) || `hsl(${fnv(String(p.peer)) % 360} 70% 50%)`;
// in drawCell(i): peers on this board whose cursor is on cell i
const here = S.peers.filter((p) => !p.sameTab && Array.isArray(p.presence.cur) && p.presence.b === S.code
                                  && p.presence.cur[0] * N + p.presence.cur[1] === i);
// people list label (textContent only)
const name = typeof p.presence.nick === "string" ? p.presence.nick.slice(0, 24) : "Someone";
const tag = p.sameTab ? " (you)" : p.isMe ? " (your other tab)" : p.kind === "agent" ? " (Claude)" : p.guest ? " (guest)" : "";
```

### 4.5 Cell edits: the Lamport last-writer-wins register

```js
const newer = (n, p, cur) => n > cur.n || (n === cur.n && p > cur.p);
function merge(i, v, n, p) {
  if (!(i >= 0 && i < N * N) || S.given[i]) return false;
  S.clock = Math.max(S.clock, n);
  const cur = S.cells[i];
  if (!newer(n, p, cur)) return false;
  S.cells[i] = { v, n, p };
  drawCell(i); checkSolved(); stateChanged();
  return true;
}
const compact = () => S.cells.flatMap((c, i) => (c.n > 0 ? [[i, c.v, c.n, c.p]] : []));
const fnv = (s) => { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h; };
const digest = () => fnv(JSON.stringify(compact())).toString(36);
let dgTimer = 0;
function stateChanged() { clearTimeout(dgTimer); dgTimer = setTimeout(() => setPresence({ dg: digest() }), 150); }
const validStamp = (x) => Array.isArray(x) && x.length === 4
  && Number.isInteger(x[0]) && x[0] >= 0 && x[0] < N * N
  && Number.isInteger(x[1]) && x[1] >= 0 && x[1] <= N
  && Number.isInteger(x[2]) && x[2] > 0 && x[2] < 1e9
  && typeof x[3] === "string" && x[3].length <= 80;

function edit(i, v) {                                   // v = 0 erases
  if (S.given[i]) return;
  if (room && S.canSend === false) { setStatus("You are watching this board. Only people who can edit it change cells."); return; }
  S.clock += 1;
  merge(i, v, S.clock, S.me.peer || "solo");             // optimistic; "solo" is replaced by the peer label before sending
  if (room) { outbox.set(i, { i, v, n: S.clock, at: 0 }); flushOutbox(false); }
  scheduleSave(500);
}
```

### 4.6 Outbox: resend until the own echo comes back

```js
// an emit while disconnected, or past the rate budget, RESOLVES but is dropped,
// so anything not echoed within 2 s is sent again
function flushOutbox(force) {
  if (!room || S.canSend === false || !S.me.peer || !room.connected()) return;
  let sent = 0;
  for (const e of [...outbox.values()]) {
    const cur = S.cells[e.i];
    if (cur.n === e.n && cur.p === "solo") { cur.p = S.me.peer; stateChanged(); }   // edit made before the peer label was known
    if (cur.n !== e.n || cur.p !== S.me.peer) { outbox.delete(e.i); continue; }      // someone overwrote it: nothing to deliver
    if (!force && e.at && performance.now() - e.at < 2000) continue;
    if (sent >= 20) break;                                                           // stay far below 40/s
    e.at = performance.now(); sent++;
    room.emit("cell", { b: S.code, i: e.i, v: e.v, n: e.n, t: Date.now() }).catch((err) => {
      if (err && err.code === "not_permitted") { S.canSend = false; outbox.clear(); renderPeople(); }
    });
  }
}
setInterval(() => flushOutbox(false), 1000);
```

### 4.7 Receiving

```js
function onMsg(topic, m) {
  const d = m.data;
  if (topic === "cell") {
    if (!d || typeof d !== "object") return;                       // also ignores {hello:1}
    if (m.sameTab) { const e = outbox.get(d.i); if (e && e.n === d.n) outbox.delete(d.i); return; } // own echo = receipt
    if (d.b !== S.code || !validStamp([d.i, d.v, d.n, m.peer])) return;
    if (merge(d.i, d.v, d.n, m.peer)) scheduleSave(3000);          // the stamp's p is the SENDER's platform label, not a field it chose
  } else if (topic === "sync") {
    if (!d || d.b !== S.code || !Array.isArray(d.c)) return;
    if (typeof d.to === "string") syncSeen.set(d.to, performance.now());
    if (m.sameTab) return;
    for (const s of d.c.slice(0, N * N)) if (validStamp(s)) merge(s[0], s[1], s[2], s[3]);
  }
}
```

The `p` inside a `sync` part is whatever the sender wrote. That is acceptable for a co-op game: anyone who can send could also just send edits. Do not use these stamps as proof of who made a move.

### 4.8 Late-join sync and anti-entropy

```js
const syncSeen = new Map();          // newcomer peer -> when a sync addressed to it was seen
let lastFull = 0;
// the whole shared state, split so each message stays under the 4 KiB limit; merge is per cell, so parts need no reassembly
function sendFull(to, why) {
  const cells = compact();
  if (!cells.length || !room) return 0;
  const parts = []; let cur = [], bytes = 80;
  for (const c of cells) {
    const b = JSON.stringify(c).length + 1;
    if (bytes + b > 3500 && cur.length) { parts.push(cur); cur = []; bytes = 80; }
    cur.push(c); bytes += b;
  }
  if (cur.length) parts.push(cur);
  parts.forEach((c, k) => room.emit("sync", { b: S.code, to, why, part: k, of: parts.length, c }).catch(() => {}));
  lastFull = performance.now();
  return parts.length;
}
function onNewcomer(peer) {
  if (!room || S.canSend === false) return;
  const mates = S.peers.filter((p) => p.presence.b === S.code && p.peer !== peer.peer).map((p) => p.peer).sort();
  if (!mates.length || !S.me.peer) return;
  const leader = mates[0] === S.me.peer;
  const noticed = performance.now();   // onPeers is rAF-batched: another page's answer can arrive before we notice the join
  const send = () => { if ((syncSeen.get(peer.peer) || 0) > noticed - 5000) return; sendFull(peer.peer, "join"); };
  if (leader) send(); else setTimeout(send, 1500 + Math.random() * 1000);
}
// anti-entropy: whoever's digest has differed for 2 s gets the whole state from the leader
// (lowest peer label among editors on this board); if the leader is the one behind, others send up after 4 s
setInterval(() => {
  if (!room || S.canSend !== true || !S.me.peer || !room.connected()) return;
  const mine = digest(), t = performance.now();
  const onBoard = S.peers.filter((p) => !p.sameTab && p.presence.b === S.code && typeof p.presence.dg === "string");
  for (const p of onBoard) { if (p.presence.dg !== mine) { if (!mismatch.has(p.peer)) mismatch.set(p.peer, t); } else mismatch.delete(p.peer); }
  for (const k of [...mismatch.keys()]) if (!onBoard.some((p) => p.peer === k)) mismatch.delete(k);
  if (![...mismatch.values()].some((since) => t - since > 2000)) return;
  const editors = [S.me.peer, ...onBoard.filter((p) => p.presence.ed).map((p) => p.peer)].sort();
  if (editors[0] === S.me.peer) { if (t - lastFull > 3000) sendFull("*", "ae"); }
  else { const since = mismatch.get(editors[0]); if (since && t - since > 4000 && t - lastFull > 6000) sendFull(editors[0], "ae-up"); }
}, 1000);
```

The anti-entropy loop also catches a newcomer whose board code arrived in a later presence `updated` instead of in `joined`.

### 4.9 Per-player db doc: late joiners and empty rooms

```js
let saveTimer = 0, saving = false, dirty = false;           // one write at a time; only after an edit; never on load
function scheduleSave(ms) { if (!db || !S.me.uid) return; dirty = true; clearTimeout(saveTimer); saveTimer = setTimeout(save, ms); }
async function save() {
  if (!dirty || saving || !db || !S.me.uid) return;
  saving = true; dirty = false;
  try { await db.doc("coop/" + S.me.uid).set({ b: S.code, c: compact(), at: Date.now() }); }
  catch (e) { console.warn("save failed", e && e.code); }  // view level: invalid_argument → device-only, see probe-persistence.md
  finally { saving = false; if (dirty) scheduleSave(300); }
}
function mergeDbSnap(snap) {                                // every player's doc; merge by stamp, so order and staleness don't matter
  let applied = 0;
  for (const d of snap.docs) {
    const x = d.data();
    if (!x || x.b !== S.code || !Array.isArray(x.c)) continue;
    for (const s of x.c) if (validStamp(s) && merge(s[0], s[1], s[2], s[3])) applied++;
  }
  return applied;
}
// in openBoard(code): after resetting the cells → if (lastSnap) mergeDbSnap(lastSnap);
```

Notes:
- Each doc holds one board, `b`, so switching boards replaces it. For 6×6 the doc is under 1 KB. The db limit is about 256 KiB (`probe-persistence.md`).
- Two tabs of the same account write the same `coop/<uid>`. That is harmless: each write carries the merged state, and readers merge by stamp.

### 4.10 Spectator gating (the room hello)

```js
// learn whether this viewer may send on the shared topic, without changing the board (receivers ignore a cell message with no b)
const hello = () => room.emit("cell", { hello: 1 }).then(
  () => { if (S.canSend === null) S.canSend = true; setPresence({ ed: 1 }); flushOutbox(true); renderPeople(); },
  (e) => { if (e && e.code === "not_permitted") { S.canSend = false; renderPeople(); } });
// status line
setStatus(!room.connected() ? "Offline. Reconnecting… your edits stay here."
  : S.canSend === false ? `Watching live (${n} on this board). Your edits stay on this device.`
  : `Live: ${n} on this board.`);
```

Do not gate on `user.canEdit()` when topics are opened to `interact`. A Contributor gets `canEdit() === false` but can send on opened topics (section 2.9). Send the hello only once `connected()` is true.

### 4.11 No-network fallback: seed code (and optional progress) in the `#hash`

The seed code, as it ran in the probe:

```js
const ALPH = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";      // 31 symbols, no 0/1/I/L/O; hash-safe; 31^6 ≈ 887 million boards
const CODE_RE = new RegExp(`^\\s*#?\\s*(?:L6-)?([${ALPH}]{6})\\s*$`, "i");
const parseCode = (t) => { const m = CODE_RE.exec(String(t || "")); return m ? "L6-" + m[1].toUpperCase() : null; };
const randomCode = () => { const a = new Uint32Array(6); crypto.getRandomValues(a); return "L6-" + Array.from(a, (x) => ALPH[x % ALPH.length]).join(""); };
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function givensFor(code) {                            // same code -> same board on every device, no network
  const rnd = mulberry32(fnv(code));
  const perm = () => { const a = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rp = perm(), cp = perm(), sp = perm(), g = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) g.push(rnd() < 0.42 ? sp[(rp[r] + cp[c]) % N] + 1 : 0);
  return g;
}
function openBoard(code) {
  if (!code || code === S.code) return;
  S.code = code; S.given = givensFor(code); S.cells = Array.from({ length: N * N }, () => ({ v: 0, n: 0, p: "" })); S.sel = -1;
  try { history.replaceState(null, "", "#" + code); } catch {}
  outbox.clear(); mismatch.clear(); drawAll(); stateChanged();
  if (lastSnap) mergeDbSnap(lastSnap);
  setPresence({ b: code, cur: null });
}
// Copy code: share TEXT, not a link (the frame cannot see the claude.ai address)
navigator.clipboard.writeText(S.code).then(() => setStatus("Code copied."), () => setStatus("Copy blocked: select the code and copy it by hand."));
```

The optional progress suffix, `#L6-ABC234.<base62>`, hands over partial progress without a network. It was tested in node only (0 failures in 10,000 round trips); it is not yet in the probe page. `.` and base-62 characters are inside the hash-safe set (H2).

```js
const B62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
function encodeFills(values, maxV) {                  // cell values 0..maxV -> one BigInt -> base 62
  const base = BigInt(maxV + 1);
  let x = 1n;                                          // leading 1 keeps leading empty cells
  for (const v of values) { if (!Number.isInteger(v) || v < 0 || v > maxV) throw new RangeError("value out of range"); x = x * base + BigInt(v); }
  let s = ""; while (x > 0n) { s = B62[Number(x % 62n)] + s; x /= 62n; }
  return s;
}
function decodeFills(code, cells, maxV) {
  if (!/^[0-9A-Za-z]{1,128}$/.test(code)) return null;
  const base = BigInt(maxV + 1);
  let x = 0n; for (const ch of code) x = x * 62n + BigInt(B62.indexOf(ch));
  const out = new Array(cells);
  for (let i = cells - 1; i >= 0; i--) { out[i] = Number(x % base); x /= base; }
  return x === 1n ? out : null;                        // wrong size or tampered -> null
}
const HASH_RE = new RegExp(`^#?(?:L6-)?([${ALPH}]{6})(?:\\.([0-9A-Za-z]{1,110}))?$`, "i");
function parseHash(h, cells, maxV) {
  const m = HASH_RE.exec(String(h || "").trim());
  return m ? { code: "L6-" + m[1].toUpperCase(), fills: m[2] ? decodeFills(m[2], cells, maxV) : null } : null;
}
// "#L6-ABC234.tcgkXL98opjVUHVRZ" (28 chars) -> { code: "L6-ABC234", fills: [36 values] }
```

How it fits the co-op design:
- **Solo** players (Explore gallery, signed out, outsiders) get the seed board from the code.
- Players who **cannot connect** can still share the code (and progress) in chat.
- **Room** players use the same code as `b`, so a co-op board and a solo board with the same code are the same puzzle.

### 4.12 "Test connection" button (for the human tests)

```js
document.getElementById("b-ping").addEventListener("click", async () => {
  if (!room) { log("test: no live room in this view"); return; }
  const base = Math.floor(Math.random() * 1e6);
  log(`test: connected=${room.connected()} canSend=${S.canSend} peers=${room.peers().length}`);
  for (let k = 0; k < 10; k++) {
    room.emit("lat", { seq: base + k, src: "ping", t: performance.timeOrigin + performance.now() }).catch((e) => log("test emit rejected", e && e.code));
    await new Promise((r) => setTimeout(r, 200));
  }
  await new Promise((r) => setTimeout(r, 1500));
  // the on("lat") handler records {at, seq, st, src, sameTab, by}; count own echoes and others' pings, report p50/max of at - st
  room.join("probe-lobby").then((nr) => { log("named room: joined"); nr.leave(); }, (e) => log("named room:", e && e.code));
  room.canSendToClaudeSession().then((x) => log("canSendToClaudeSession:", x), (e) => log("rejected:", e && e.code));
});
```

Emulator output (owner): "10/10 echoed; echo round trip p50 3 ms, max 4 ms; by on own echo: null", the other page heard 10, "named room: not_permitted", "canSendToClaudeSession: no_session". On view-only and anon: "no live room in this view".

### 4.13 Emulator harness core: several pages in one room, plus server controls

Run it from a node heredoc. Use your own ports. Use `connectOverCDP`, never `launch`. Do not close the context.

```js
const serve = spawn(STEP1.command, ["serve", SOURCE, "--shell-dir", STEP1.shellDir, "--runtime-dir", STEP1.runtimeDir,
  "--port", "5741", "--content-port", "5742", "--viewer", viewer, "--quiet",
  "--caps", "user,db,room", "--cap-config", "room=" + TOPICS, "--cap-config", "db=" + RULES], { stdio: ["ignore", "pipe", "inherit"] });
const ready = JSON.parse((await once(readline.createInterface({ input: serve.stdout }), "line"))[0]);
const browser = await chromium.connectOverCDP(ready.cdp), ctx = browser.contexts()[0];
async function open(hash = "") {                      // every page on the same shellUrl joins the same room
  const page = await ctx.newPage();
  await page.goto(ready.shellUrl + hash);
  await page.waitForFunction(() => (window.__frameEmulator?.diag()?.marks ?? []).some((m) => m.ev === "ready"), null, { timeout: 15000 });
  const frame = page.frames().find((f) => f.url().startsWith(ready.contentOrigin + "/_f/"));
  await frame.waitForFunction(() => window.__probe?.ready === true, null, { timeout: 30000 });
  return { page, frame };
}
// emulator controls: same-origin fetch FROM the shell page (a node fetch gets 403)
const emu = (A, path, body) => A.page.evaluate(async ([p, b]) => (await fetch(p, b ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) } : {})).json(), [path, body]);
// await emu(A, "/_emu/reset", {});                                   // server-side drop of every room socket (code 1012); also wipes the mock db
// await emu(A, "/_emu/room", { peer: "zz1", topic: "cell", data });  // inject a message from a fake peer
// await emu(A, "/_emu/republish", {});                               // new version: every frame reloads
// before a screenshot of a background page: await page.bringToFront();
// finally: close your pages, then serve.kill("SIGTERM")
```

---

## 5. Pitfalls

1. **Dropped emits still resolve.** A promise from `emit()` resolves whether or not the message went out, both past the rate budget (R1, R4, R5) and while disconnected (D3). Only a rejection (`invalid_argument`, `not_permitted`) tells you anything. Never treat "resolved" as "sent".
2. **Your own echo proves only that the server received the message.** In D5 the sender got its echo while the other page was still reconnecting and never got the edit. Use anti-entropy on the state; do not trust per-message receipts.
3. **The rate-limit report is an uncaught error.** It appears once per page load as a window `error` event, "Uncaught Error: window.claude.room: rate limit …". Error counters in QA harnesses flag it. Pace at 20/s or less and it never appears.
4. **The limit is 4096 UTF-8 bytes, not `string.length`.** Accented letters and emoji count 2–4 bytes. Measure with `new TextEncoder().encode(JSON.stringify(data)).length` and chunk full state to ≤3500 bytes. Presence counts the **merged** object, so many small patches can still hit the limit.
5. **The first `onPeers` lists the whole room as `joined`.** If you answer every `joined`, a newcomer floods the room with syncs. Wait about 2 s after your own connect before treating `joined` as "new".
6. **`onPeers` is batched per animation frame.** On unfocused pages it lagged about 1 s in the emulator (B1). In a truly hidden tab, `requestAnimationFrame` stops; the runtime re-arms `onPeers` on `visibilitychange`, which is source-read and not testable here. Do time-critical work in `on()` handlers, which arrived in 4 ms even on unfocused pages.
7. **Late-join answers race.** Without an election and the "already seen a sync for this peer" check, every peer answered every newcomer. Elect the lowest `peer` label among editors on the board, and have followers wait 1.5–2.5 s and skip if they see an answer.
8. **Debounced db saves lag behind the room.** A newcomer that relies on db alone can miss the last few seconds of edits (LJ2). Use db plus the room join sync.
9. **`by` is `null`, even with `user` declared** (J10). Do not build identity on it; use the `peer` label and a presence nickname. `peer` is per tab, so two tabs of one person are two players (`isMe: true, sameTab: false`).
10. **Named rooms are unavailable here** (`not_permitted`, "don't retry"). Multiplex boards with `b` in the data and presence of the single page room. Do not plan "one room per race pair" until a real test shows `join` works (section 6).
11. **Contributors split their permissions.** In the `viewer` tier with no opened topics, db writes succeed while room sends fail. Before the fix, a "spectator" could still change the board through db. Gate edits on the room hello, and open the topics if Contributors should play.
12. **`user.canEdit()` is false for Contributors** even when they can send on opened topics. Do not use it to gate a co-op control on an opened topic. Use the hello result.
13. **Without the `user` capability, `user.id()` is `null`,** but `use("user")` still resolves. There is then no per-player db doc, and saves silently stop. Declare `user`.
14. **The hash survives only `[A-Za-z0-9-_.~:]` up to 128 characters.** Anything else, including `%`, `=`, `&` and `/`, arrives as an **empty** hash with no error. Design codes inside that set; never put JSON or URL-encoded data in the hash.
15. **The page cannot see the viewer's address.** `location.href` is the frame URL on the content origin. Offer **Copy code**, not "Copy link". Whether the real viewer mirrors `replaceState` into its address bar is not testable here.
16. **Republish emptied nothing in the emulator, but the docs say a new version empties the room.** Restore from db on load; rely on neither behaviour.
17. **CDP offline does not cut the room socket.** In tests, use `/_emu/reset` (a server drop). It also wipes the mock db, so re-seed after it.
18. **Fake peers are in every emulator room.** "[emulator] peer 1/2" appear in `peers()`. Peer 1 answers topics starting with `echo`. Filter them out when you count players in tests, and never name a production topic `echo…`.
19. **One serve process is one viewer id.** Every page in a run is the same account and writes the same `coop/<uid>`. Different-person db docs, `guest: true`, and `kind: "agent"` cannot be shown in one run.
20. **TDZ at boot.** A render-first page calls `openBoard()` before boot, so any `let` or `const` it touches (`lastSnap`, `outbox`, `mismatch`) must be declared above that call. Twice this broke the page before `ready`.
21. **Background screenshots hang.** Call `page.bringToFront()` first and set a 10 s timeout.
22. **Spectators receive everything.** Every viewer in the room receives every message and every presence object, and per the docs presence may be handed to a viewer's own Claude. Publish only a nickname, a colour and a cursor.

---

## 6. Human test tasks for the owner

Use a published copy of the probe page, or a game built from section 4, with the declaration in 4.2. Open **Probe log → Test connection** on each device and write down its lines. All of these are not-testable in the emulator.

### 6.1 Two signed-in org accounts: phone and desktop (the core co-op check)

1. Owner on desktop, and a second org member (Contributor or Editor) on a phone in the Claude app. Open the same artifact.
   - Expect: both appear in "Here now" within about 1 s.
   - Expect: tapping a cell shows your colour on the other screen.
2. Press **Test connection** on both.
   - Record "N/10 echoed", the echo p50 and max, and "heard from others".
   - Expect: 10/10, and the other device heard 10. **This is the real latency number;** the emulator's 3 ms is not.
3. Both type different digits into the same empty cell at the same moment, 5 times.
   - Expect: both screens end with the same digit every time.
4. Phone in airplane mode for 10 s. Make 3 edits on the phone and 3 on the desktop. Then turn airplane mode off.
   - Expect: "Offline. Reconnecting…", then both boards are identical within about 10 s.
5. Send the phone app to the background for 60 s while the desktop edits, then come back.
   - Expect: the board catches up, and "Here now" is correct after a moment.
6. Close the phone app, edit on the desktop, close the desktop tab, then reopen on the phone alone.
   - Expect: the board is restored from db.
7. Check that `by on own echo` in the Test connection line says "an id" or "null". In the emulator it was always null.

### 6.2 Signed-out browser (private window)

1. Open the artifact's public link while signed out.
   - Expect: a solo board, "Just you (solo)", and Test connection says "no live room in this view". No error message on the page.
2. Open the link with `#L6-ABC234` appended, and again with `#L6-ABC234.tcgkXL98opjVUHVRZ` (once the progress code is in the page).
   - Expect: the same givens as the owner sees for that code.
   - Note whether the hash survives the viewer's redirect or sign-in prompt.
3. Press **Copy code** and paste it somewhere.
   - Expect: `L6-…`. If the copy is blocked, the page should say so.

### 6.3 A second account outside the organization (the typical Explore viewer)

1. Signed in with a personal account, open the public link.
   - Expect, per the docs: no room, so a solo board. db is read-only, so a seeded board shows but your edits are not saved to the account.
2. Ask the owner to edit while you watch.
   - Expect: nothing live. Record whether a reload shows the owner's cells (db read) or not.
3. Invite the same account as a guest instead, if the share menu offers it, and repeat 6.1 steps 1–3.
   - Record `(guest)` in "Here now", and whether that account can send.

### 6.4 Roles inside the organization

1. Share as **Viewer** (or Commenter) with an org member.
   - The docs say they connect with presence only. The emulator gave them no room at all.
   - Record: do they appear in "Here now"? Do they see live edits? Does the status read "Watching live…"? Is an edit blocked with the spectator message?
2. Share as **Contributor** with the topics from 4.2 declared.
   - Expect: they can edit. Then remove `cell` from the topics, republish, and check that they become spectators.

### 6.5 Owner-side platform checks

1. With two people in the room, republish a new version. Record:
   - whether both views reload;
   - whether "Here now" empties and refills;
   - whether the board comes back from db.
   - The docs say the room empties; the emulator did not empty it.
2. After choosing **New board**, check whether the claude.ai address bar shows `#L6-…`, and whether the viewer's own "Copy link" includes it.
3. Record the **named room** line: if it says `joined`, named rooms are available on the real service and `join("race-" + code)` becomes an option.
4. Record the `canSendToClaudeSession` value in a normal chat-opened view and from the artifact page alone.
5. Mobile layout at phone width: no sideways scroll; cells and pad keys are easy to hit; the people list wraps.

---

## Files

- Probe page: `/home/user/puzzle/probes/room/index.html` (the only file in its folder).
- This report: `/home/user/puzzle/research/platform/probe-room.md`.
- Evidence: `/opt/frame-emulator/run/look-{mRfwbX,po8FJQ,V5CM3r,qCjFRl,z6ykbE,td9OEn,HC0vNs,0ulHOo,VNKhyw}/` (section 1.4).
- Progress-code codec and its node tests (scratch): `/tmp/claude-0/s/745098434361/scratchpad/roomprobe/codec/`.
- Related: `capabilities-and-rules.md` 2.4 (room docs), `probe-persistence.md` (db tiers and the save layer), `emulator-qa.md` (harness).
