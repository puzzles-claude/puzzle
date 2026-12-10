# Probe: asking Claude (`sample`), `tts` and `dictation` from a puzzle page

_Scope: the AI capabilities a puzzle template can use, and a safe hint feature built on them · Tested 2026-12-10 · Emulator `frame-emulator` 4eeb1880802e, runtime contract 0.2.109, shell bundle 9fccaae118a0, HeadlessChrome, Playwright (node), ports 5731/5732_

Labels used in this file:

- **[obs]** observed in the local artifact viewer emulator in this session. The emulator runs the real claude.ai frame shell and the real frame runtime, but its backends are mocks. Every time and number marked [obs] is "emulator (mock backend)", not production.
- **[docs]** from `describe_capabilities` (`sample`, `tts`, `dictation`, with `types: true`), read today at contract 0.2.109, or from the digests `capabilities-and-rules.md` and `types-and-explore.md` in this folder.
- **[src]** read in the emulator's or the runtime's own JavaScript (`/opt/frame-emulator/program/.../frame-emulator.gen.js`, `/opt/frame-emulator/cache/runtime-checked-.../_runtime/sample.*.js`, the shell's `frame-shell-broker.js`). This is not a contract and can change at any time.
- **[n/t]** not testable here. Section 7 turns these into tasks for the owner.

---

## TL;DR

1. **Public gallery viewers get no AI.** On the public Explore page, "you can't ask Claude", and signed-out visitors "can't ... use Claude" [docs: support 18944521 via `types-and-explore.md`]. In the emulator, `claude.use("sample")` resolved `null` for `view-only` and `anon` [obs]. AI hints are therefore an extra for two groups: the owner of a "Make your own" copy, and members of the owner's organization. **The puzzle must be complete without them**, including a built-in hint.
2. **API surface** [obs + docs]. `await claude.use("sample")` returns a frozen function. Its own members are `sample` (itself), `json` and `limits`. `sample(input, opts)` resolves `{text, truncated, modelTierApplied}`; `modelApplied` is added only when a model you named answered. `sample.json()` resolves the parsed value. A failure is a rejected **plain object** `{code, message, text?, reason?}`, not an `Error`. None of the 14 edge calls in the `invalid` battery threw synchronously; all 12 malformed ones rejected.
3. **Streaming works as documented** [obs]. `onText({text, delta})` fired 4 times per mock answer. `text === previous text + delta` held every time. A cache replay fires `onText` once.
4. **Consent UI** [obs]. The real shell shows a modal: "Give this artifact access?", "If you trust this artifact, you can grant it access to communicate with outside services.", a row "Use Claude" with "Counts toward your usage limits" (its info tooltip says "Asks Claude questions as you use this artifact."), and the buttons "Don't allow" and "Allow use of Claude". It appears about 25–100 ms after the first call. The `owner`, `editor` and `viewer` tiers all get it. A call made **at load, with no click**, also opens it at once.
5. **The three ways out of the dialog** [obs]:
   - **Allow.** The call proceeds. The grant was kept across reloads and across a second tab.
   - **Don't allow.** `not_granted` for the rest of that page load, with no new dialog. After a reload the dialog was shown again.
   - **Close (X) or Escape.** `upstream_error` "Claude access isn't confirmed for this artifact right now", and **every later call in that page load fails the same way, at once, with no dialog**.

   The third case is not in the docs. A naive "retry on `upstream_error`" button would fail forever, so the wrapper below has a circuit breaker.
6. **Caching and cost, confirmed by counting network requests** [obs]:
   - A repeat call is replayed from cache: 0 requests, 2–5 ms.
   - Two identical calls made at the same time share 1 request.
   - `cache:false` and `{refresh:true}` each send 1 request.
   - A call aborted in the same tick, and a call given an already-aborted signal, send 0 requests.
   - `invalid_request` and `prompt_too_large` are caught in the page runtime: 0 requests.
   - Each tool round is 1 request, so one tool call costs 2 requests.
7. **Concurrency** [obs]. Ten calls fired at once: 2 ran, 4 waited their turn, and 4 were rejected `rate_limited` within 5–8 ms. This matches the docs ("a couple ... run at once, a few more wait their turn, and a flood rejects `rate_limited`").
8. **The mock never returns real JSON.** `sample.json` resolves `{emulator: true, note, echo, images}`. So the emulator tests the page's validation and fallback path, never the happy path. A trick works around this: the mock echoes the first 160 characters of the prompt, so a prompt that starts with the wanted JSON comes back inside prose. That drove the full happy path (AI → page cache) through the real runtime [obs].
9. **`tts` and `dictation` are always `null` in the emulator** [obs; src: the emulator drops `paste`, `dictation`, `call` and `tts`]. The docs say both are also `null` for viewers outside the artifact's organization, and in Safari, Firefox and the Claude mobile apps. Speech is therefore an organization-only, Chromium-only extra. Its API is recorded from the docs (section 3.6–3.7).
10. **From the docs** (section 3.5):
    - Who pays: "A call that reaches Claude spends the VIEWER's own Claude usage". The owner pays nothing for viewers.
    - Models: tiers `quick` / `default` / `complex` / `inherit`. Named models are for when "the person ... asked for a particular model". A page from outside the viewer's organization gets "only a released model".
    - Images need `{sample:{images:true}}`.
    - Limits: 256 KiB of input; default cache 5 min, at most 24 h.
    - "There is no timeout option and you should not build one".
11. **A safe hint wrapper was built and tested** (section 4.4). It has one call in flight, Stop, a page cache, per-puzzle and per-view caps, a soft "still thinking" notice that never aborts, a rate-limit cooldown, a circuit breaker, a strict validator and a local offline hint on every failure path. Tests: 72 node unit tests, plus emulator runs for every error code the mock can force. Two real bugs were found and fixed while testing:
    - `cancel()` right after `request()` was ignored.
    - The dismissed dialog produced an endless `upstream_error` loop.
12. **An undeclared `permissions` namespace exists** [obs]. It has `state`, `request` and `manage`, resolves for every signed-in tier and is `null` for `anon`. `permissions.request(["sample"])` opened the same consent dialog up front, so an "Enable Claude hints" button can ask before the first hint. `permissions.manage()` opened a "This artifact uses connectors" panel with a "Use Claude" toggle. The docs do not list `permissions` (`describe_capabilities` answered "unknown capability" in the earlier digest), so treat it as unconfirmed for production.

---

## 1. What was tested and how

### 1.1 Probe page

`/home/user/puzzle/probes/ai/index.html` is one self-contained file of about 35 KB.

- **Capabilities.** It declares `<meta name="appifact-capabilities" content="sample,tts,dictation">`, which the emulator reads with `--caps-from-meta`. A published artifact would declare the same with `declare_capabilities`.
- **Layout.** A 4×4 Latin-square practice grid, a player-facing **Hint** button (with Stop, Read aloud and Speak answer, which are hidden while their capability is null), and 18 probe buttons.
- **Results.** Everything goes to `window.__probe = {done, boot, results, events, errors}` and to an on-page log.
- **Boot** (no click). It records:
  - `typeof window.claude` and its own property names;
  - how long `claude.use()` takes for `sample`, `tts`, `dictation`, `permissions`, `speech` and an unknown name;
  - the shape of the `sample` function;
  - `sample.limits()`.

  With `#autoload` in the URL, it also calls `sample` at load without a gesture.
- **Probe buttons:**

| Button | What it does |
|---|---|
| `ask` | A plain call with streaming bookkeeping. |
| `json` | `sample.json`. |
| `cache` | first, repeat, `cache:false`, `{gcTime, refresh:true}`, a different `gcTime`, and two identical calls at once. |
| `tiers` | `quick`, `default`, `complex`, `inherit` and none. |
| `model` | A named model, a named model with `effort`, a bad `effort`/`fast`, and `fast:false`. |
| `abort` | Abort in the same tick, at the first text, with a reused signal, and after 150 ms. |
| `tools` | A page tool; `tools` with `cache:true`; a tool that throws; a bad tool name; `tools` with `json`; a tool that returns a DOM node. |
| `invalid` | 14 malformed or edge calls. |
| `images` | PNG, JPEG and WebP from a canvas; 5 images; a text Blob. |
| `flood` | 10 calls at once. |
| `extract` | 10 reply strings through the extractor. |
| `hint suite` | The wrapper: cache, refresh, cancel and caps. |
| `echo` | The happy path through the real runtime (TL;DR 8). |
| `perm state` / `perm request` / `perm manage` | The `permissions` namespace. |
| `tts` | Speech, if the namespace exists. |
| `dictation` | `start()` called synchronously in the click. |

- **Library block.** The reusable parts live in `<script id="lib">`: `extractJson`, `balancedEnd`, `createHintClient`, `localHint`, `hintPrompt` and `validateHint`. The node tests extract and run this exact block.

### 1.2 Harness

- **Bootstrap.** `/usr/bin/python3 -I /mnt/skills/examples/artifact-emulator/scripts/bootstrap.py` reported the cached emulator 4eeb1880802e (same paths as `emulator-qa.md`).
- **Script.** The emulator-qa node harness (section 3.7 of `emulator-qa.md`), run from a heredoc, with `SOURCE` set to the **file** `index.html` and its own `serve` per scenario on ports 5731/5732. It ended each serve with SIGTERM; no serve process was left over.
- **Step kinds added for this probe:**
  - `dialog`: waits up to 2.5 s for `[role=dialog], [role=alertdialog]` in the shell, then records its text, buttons and box, and takes a screenshot.
  - `consentIfShown`: clicks Allow or Don't allow only if the dialog is visible.
  - `reload`.
  - `waitKey`: waits until `window.__probe.results[key]` exists.
- **Request counting.** A separate run counted `POST /api/frame/sample/call` and `/api/frame/consent/...` requests with `page.on("request")`.
- **Unit tests.** `node /home/user/puzzle/probes/ai/hint-client.test.js` runs the `lib` block in a `vm` context against a fake `sample`: 72 pass, 0 fail. It prints one expected `console.warn` line from the `invalid_request` case.

### 1.3 Scenarios run

All runs used `--caps-from-meta`. The audience is the emulator's default, `public`, which here means "an organization outside Anthropic".

| Run folder (`/opt/frame-emulator/run/`) | Scenarios |
|---|---|
| `look-6pkRLe` | First owner run: boot, all buttons, a reload |
| `look-LDYc9F` | `owner-main` (all buttons, then a reload, then `permissions.manage`); `owner-permreq-first`; `owner-deny` (with a reload); `owner-dismiss` (the step that clicks the X failed: wrong selector); `owner-360-dark`; `owner-autoload` (`#autoload`) |
| `look-roFgWz` | Tiers `viewer`, `editor`, `view-only`, `anon`; `owner-dismiss` (X); `owner-escape`; `owner-hintsuite`; `owner-images` (`--cap-config sample={"images":true}`); `owner-two-pages`; `--chrome stub` with `consent=ask-decline`, `ask-dismiss` and `unavailable`; `--knob sampleCode=` with `rate_limited`, `stream:upstream_error`, `stream:rate_limited`, `refused`, `empty_completion`, `session_expired`, `no_model_available`, `upstream_error` and `prompt_too_large` (all under `--chrome stub`) |
| `look-39PKqG` | Consent and hint layout: owner 720 light, viewer 360 dark, anon 360 light |
| `look-59mJSw` | The "About using Claude" tooltip; Close (X), then 5 Hint presses (circuit breaker) |
| (no folder) | Request-count run (counts printed, section 2.3) |
| `look-izU2CF` | Final regression of the finished page: every button, no page errors |

Two variants were refused by `serve` itself [obs]:

- `--audience internal`: "is refused: Frame says whoever downloaded this viewer is outside Anthropic".
- `--knob sampleImages=false`: "cannot be set for the public audience: it is held at true (what Frame says production gives whoever downloaded this viewer)".

---

## 2. Raw results

### 2.1 Availability by viewer tier [obs]

| | owner | editor | viewer | view-only | anon |
|---|---|---|---|---|---|
| `use("sample")` | function | function | function | **null** | **null** |
| `use("tts")` / `use("dictation")` | null | null | null | null | null |
| `use("permissions")` | `{state, request, manage}` | same | same | same | **null** |
| `use("speech")`, unknown name | null | null | null | null | null |
| `permissions.state()` before the first call | `{sample: "prompt"}` | `{sample: "prompt"}` | `{sample: "prompt"}` | `{}` | – |
| Consent dialog on the first call | yes | yes | yes | – (no `sample`) | – |
| Player Hint result | local `invalid_shape` (mock JSON) | same | same | local `disabled:unavailable` | local `disabled:unavailable` |
| `use()` time | 75–134 ms for the six names asked at once (`sample`, `tts`, `dictation`, `permissions` resolved together); `speech` and an unknown name 0 ms | | | | |

The `anon` viewer also shows a banner above the frame, "Content is user-generated and unverified. By using it, you agree others may see what you submit. Learn more or report.", and a "Sign in" button. The shell's `/api/account` request returned 401, which is a shell request, not the page's.

### 2.2 `sample` API: observed values

| # | Item | Result | Label |
|---|---|---|---|
| 1 | `window.claude` | Own properties `["use", "hot"]`; `Object.keys(window.claude)` is `[]` (not enumerable) | obs |
| 2 | Shape of the namespace | `typeof` `"function"`, `length` 0, `name` `""`, own names `length, name, sample, json, limits`, `Object.isFrozen` true, `sample.sample === sample` | obs |
| 3 | `sample.limits()`, nothing declared | `{maxPromptBytes: 262144, tools: {maxCount: 16}, modelTiers: ["default", "complex", "quick", "inherit"]}`, 0–1 ms, no dialog | obs |
| 4 | `sample.limits()` with `{sample:{images:true}}` | adds `images: {maxCount: 4, maxInputBytes: 20000000, mediaTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"]}` | obs |
| 5 | Result keys | `text, truncated, modelTierApplied`. `modelApplied` was absent even with a named model (the mock ignores model names). | obs |
| 6 | Mock text | `[emulator] canned completion — no model ran. You asked (<tier>): "<first 160 characters of the prompt, whitespace collapsed>".` plus ` with N image(s)` | obs |
| 7 | Mock `sample.json` value | `{emulator: true, note: "canned completion — no model ran", echo: "<prompt, 160 chars>", images: 0}` | obs |
| 8 | Streaming | 4 `onText` calls about 40 ms apart; deltas are pieces of the text; the invariant held; the first text came 45 ms after the request (consent already given) | obs |
| 9 | `modelTierApplied` | `quick`→`quick`, `default`→`default`, `complex`→`complex`, `inherit`→`default`, none→`default` | obs |
| 10 | `effort: "extreme"`, `fast: true` | The call succeeds. Console warnings: `option "effort" ignored: use low, medium, or high` and `option "fast" ignored: use "auto" or false` | obs |
| 11 | Unknown option `temperature` | The call succeeds. Warning: `unknown option "temperature" ignored` | obs |
| 12 | Error object | `instanceof Error` false; constructor `Object`; keys `code, message`, plus `text` once text had streamed | obs |
| 13 | Platform cache (`cache` run) | first 208 ms / 4 `onText`; repeat **2 ms / 1 `onText`**; `cache:false` 207 ms; `{gcTime:300000, refresh:true}` 206 ms; `{gcTime:1000}` right after: 4 ms (cache hit); two identical concurrent calls: 207 and 208 ms, **1 request** | obs |
| 14 | Cache across a reload and across a second tab | Replayed: 5 ms, 1 `onText`, no request | obs |
| 15 | Abort in the same tick | `cancelled` after 0 ms; **0 requests** | obs |
| 16 | Abort at the first `onText` | `cancelled` after 45 ms; `e.text` = the partial (`"[emulator] canned completion "`); `signal.reason` kept as `"stop button"` | obs |
| 17 | Reused aborted signal | `cancelled` at once; 0 requests; warning `the signal was already aborted when sample() was called - use a new AbortController per call` | obs |
| 18 | Abort after 150 ms | `cancelled` at 150 ms, with the partial in `e.text` | obs |
| 19 | Tools | The mock calls the first tool once, with placeholder input taken from its schema (`{format: "flat"}`). `execute` got `context.signal` as an `AbortSignal`. The final text (5 `onText`) was `"[emulator] calling page tool getGrid ...\n\n[emulator] tool getGrid returned: {\"grid\":[...]}"`; 250–262 ms. | obs |
| 20 | `tools` + `cache:true` | `invalid_request` "calls with tools are never cached - remove cache", 0 ms | obs |
| 21 | A tool that throws | The call still succeeds. Claude gets `Error: grid locked`. Warning: `page tool boom threw: Error: grid locked` | obs |
| 22 | A tool that returns a DOM node | The call succeeds. Claude gets `Error: the result contains a HTMLBodyElement, which has no JSON form - return plain data ...` | obs |
| 23 | Tool name `"bad name!"` | `invalid_request` "tools[0] (bad name!): name is 1-128 of A-Z a-z 0-9 _ -" | obs |
| 24 | `sample.json` + tools | `invalid_json` "the reply held no JSON value"; `e.text` = everything written | obs |
| 25 | Flood of 10 at once | `ok 208/209 ms`, `ok 413/414`, `ok 615/618`, then 4 × `rate_limited` in 5–8 ms | obs |
| 26 | Images, PNG / JPEG / WebP | Each succeeded ("with 1 image(s)"), 217–475 ms | obs |
| 27 | 5 images | `image_rejected` "at most 4 images per call" | obs |
| 28 | A `text/plain` Blob as an image | `image_rejected` "image 1: not a JPEG, PNG, WebP, or GIF file" | obs |
| 29 | Images without the declaration | `images_unavailable` "image input is not available in this view" | obs |
| 30 | Text of the consent dialog with images declared | The same text as without images; nothing about images | obs (docs say it should mention images: human test) |

**The `invalid` battery** (14 calls; none threw synchronously; the 12 malformed ones rejected in 0–1 ms and sent 0 requests; `images` without the declaration and an unknown option are in the table above) [obs]:

| Call | `code` | `message` |
|---|---|---|
| `S({prompt: "x"})` | `invalid_request` | pass the prompt as the first argument: sample(prompt, options) |
| `S("")` | `invalid_request` | the prompt must be a non-empty string |
| turns starting or ending on `assistant` | `invalid_request` | the turn list must start and end with a user turn |
| a `system` role | `invalid_request` | turn role must be "user" or "assistant" |
| `S("x", "quick")` | `invalid_request` | options must be a plain object - for a model tier pass {modelTier}; the prompt is the first argument |
| `signal: new AbortController()` | `invalid_request` | signal: pass ctl.signal, not the controller |
| `modelTier: "turbo"` | `invalid_request` | modelTier must be default, complex, quick, or inherit |
| `cache: {gcTime: 0}` | `invalid_request` | cache.gcTime must be a number of milliseconds above zero (cache: false disables caching) |
| `onText: 5` | `invalid_request` | onText must be a function |
| a 270,000-character prompt | `prompt_too_large` | the prompt exceeds the 256 KiB limit |
| two consecutive user turns | ok (read as one) | – |

### 2.3 Requests per action [obs]

Counted with `page.on("request")` on the shell page, after Allow:

| Action | Calls made | `POST /api/frame/sample/call` |
|---|---|---|
| Load the page, open `use()`, `limits()` | – | 0 |
| First call, then Allow | 1 | 1, plus 1 `POST /api/frame/consent/<artifact uuid>` |
| `cache` button | 7 | **4** (first, `cache:false`, refresh, the concurrent pair shared) |
| `abort` button | 4 | **2** (same tick 0, reused signal 0) |
| `tools` button | 7 (2 rejected locally) | **10** (5 tool calls × 2 rounds) |
| `invalid` button | 14 | **2** (only the 2 valid ones) |
| `hint suite` | 2 + 1 cancelled + 5 cap tests | **2** (the cancelled request sent nothing; the cap tests reused the platform cache, because their prompt was identical) |

These are emulator routes. The production endpoint names are [n/t].

### 2.4 Consent outcomes [obs]

| Scenario | First call | Later calls in the same page load | After a reload |
|---|---|---|---|
| Allow (`owner`, `viewer`, `editor`) | ok; `permissions.state("sample")` → `"granted"` | ok, no dialog | **no dialog**; the cache replayed the answer |
| Allow in tab 1, then open tab 2 | – | tab 2: no dialog, cache replay (5 ms) | – |
| Don't allow | `not_granted` "the viewer has not allowed Claude access for this artifact" after 280 ms; state `"denied"` | `not_granted` in 2 ms, no dialog | **the dialog is shown again** |
| Close (X) | `upstream_error` "Claude access isn't confirmed for this artifact right now" | `upstream_error` in 2 ms, **no dialog**, every time | not tested |
| Escape | the same `upstream_error`, after 131 ms | – | – |
| `--chrome stub`, `consent=ask-decline` | `not_granted` | – | – |
| `--chrome stub`, `consent=ask-dismiss` or `unavailable` | `upstream_error` "Claude access isn't confirmed ..." | – | – |
| `#autoload` (a call during boot, no gesture) | the dialog appeared about 25 ms after load; after Allow the call resolved | – | – |
| `permissions.request(["sample"])` before any call | the same dialog; resolved `{sample: "granted"}` 296 ms after the click | the next `sample()` had no dialog | – |
| `permissions.request(["dictation"])` | `{dictation: "unavailable"}` in 2 ms, no dialog | – | – |
| `permissions.manage()` | opened a panel "This artifact uses connectors", with the "Use Claude" row, a toggle (on after Allow) and "Done"; the promise had not settled 0.5 s later | – | – |

[src] The shell's broker maps a consent answer of "denied" to `not_granted`, and any other non-grant to `upstream_error` "Claude access isn't confirmed for this artifact right now". Because this is the real shell code, not the mock, the X/Escape behaviour probably holds in production. Confirming it is a human test.

Dialog geometry [obs]:

- 1240 px: centred, 395 × 226 px;
- 720 px: 392 × 224;
- 360 px: 321–324 px wide and 285–287 px tall, with the buttons stacked ("Allow use of Claude" above "Don't allow").

The dialog is not `role=dialog`: `[role=dialog]` counted 0 while it was open, and `[role=dialog], [role=alertdialog]` found it. Its buttons are a "Close" button, an "About using Claude" button, "Don't allow" and "Allow use of Claude".

### 2.5 Forced backend errors [obs]

Each was forced with `--knob sampleCode=<x>`, under `--chrome stub`.

| Knob | Page `code` | `message` | `e.text` | Mock HTTP status | Hint wrapper result |
|---|---|---|---|---|---|
| `rate_limited` | `rate_limited` | sampling too often — try again later | – | 429 | local hint `rate_limited`; next press `cooldown`, no request |
| `stream:rate_limited` | `rate_limited` | same | the partial | stream | same |
| `stream:upstream_error` | `upstream_error` | sampling is unavailable right now — try again | the partial (2 `onText` first) | stream | local hint `upstream_error` |
| `upstream_error` | `upstream_error` | sampling is unavailable right now — try again | – | 503 | local hint `upstream_error` |
| `no_model_available` | `upstream_error` | request failed (503) | – | 503 | local hint `upstream_error` |
| `refused` | `refused` | Claude declined to answer this prompt — change what it asks for | – | 422 | local hint `refused` |
| `empty_completion` | `empty_completion` | Claude returned no text for this prompt — shorten or simplify it, or ask for less | – | 422 | local hint `empty_completion` |
| `session_expired` | `session_expired` | your session has expired — sign in again | – | 403 | local hint `disabled:session_expired` |
| `prompt_too_large` | `prompt_too_large` | prompt exceeds the 256 KiB limit | – | 413 | local hint `disabled:prompt_too_large`, plus a `console.warn` |

[src] The shell turns a backend `rate_limited` with reason `usage_limit` into `rate_limited`, "Claude usage limit reached — try again after it resets", with `reason: "usage_limit"`. The mock knob cannot produce this case.

### 2.6 Timing (emulator, mock backend) [obs]

| Stage | Time |
|---|---|
| `serve` start to its JSON line | about 0.3–0.6 s |
| Viewer load to the page's `done` | 0.25–0.6 s (anon is fastest) |
| `claude.use()` for 6 names at once | 75–134 ms |
| `sample.limits()` | 0–1 ms |
| Click to visible consent dialog | 21–35 ms after the dialog wait began; about 90–140 ms after the click |
| A call after Allow: first text / total | 45 ms / about 208 ms (4 chunks, 40 ms apart) |
| First call including the harness's Allow click | 468–590 ms |
| Cache replay | 2–5 ms |
| A tool call (2 rounds) | 250–262 ms |
| 10 calls at once | the last accepted one finished at 618 ms; rejections came in 5–8 ms |

None of these say anything about production. The docs give the design numbers (section 3.5).

---

## 3. Conclusions per item

### 3.1 Who gets `sample`: **conditional**

| Audience | Gets it? | Evidence |
|---|---|---|
| Owner, including the owner of a "Make your own" copy | Yes, after consent | [obs] owner; [docs] "on the viewer's own Claude account" |
| Organization editors and members | Yes, after consent | [obs] `editor`, `viewer` |
| "Can view" tier | No | [obs] `view-only` → `null` |
| Signed out | No | [obs] `anon` → `null`; [docs] "Not signed in: can't ... use Claude" |
| Public Explore ("Everyone") | No | [docs] "you can't ask Claude"; [n/t] in the emulator |
| Signed-in visitor from another organization, on a shared link | Unclear | [docs] "if this page comes from outside the viewer's organization, only a released model answers", which implies some outside viewers can call it. Section 7 has the test. |

**Design rule:** the hint button must always work. Claude supplies the hint when it is available; otherwise the page's own solver does. Never show a disabled "AI hint" to viewers who can never have it. Show one "Hint" button and tell the player which source answered in small type.

### 3.2 Calling from a click vs. at load: **both work; click recommended**

- **[obs]** A call at load opened the consent dialog at once, before the player had done anything. After Allow it resolved normally.
- **[docs]** Call "on an explicit viewer action ... or once at load with a prompt that is stable across loads — never from a loop or a timer".
- **For puzzles:** call on a click, because a dialog that greets every player on arrival is intrusive and spends their usage before they ask. If a template wants consent before the first hint, add an "Enable Claude hints" control that calls `permissions.request(["sample"])`. This was observed only in the emulator, and the namespace is undocumented, so fall back to "the first Hint press asks".

### 3.3 Streaming, cancel and cache: **work as documented**

- `onText` gives `{text, delta}`; assign `text`.
- Abort with a new `AbortController` per call. Aborting before the request leaves the page costs nothing.
- The cache is on by default, keyed on exact input plus options, and is shared across tabs and reloads for one viewer.
- **Consequence:** the platform cache, not the page, decides whether a repeat costs usage. Put the puzzle state in the prompt so a new board is a new key.
- An answer the page rejects (bad shape) is still in the platform cache. The next request for that key must pass `{gcTime, refresh: true}`.

### 3.4 JSON output: **works, but validate everything**

- `sample.json` parses tolerantly [docs]: the whole reply, then one fenced block, then the first `{`/`[` to the last `}`/`]`. It rejects `invalid_json` with the raw reply in `e.text`. "Nothing is validated at run time."
- [obs] With tools, a final message that is not JSON gives `invalid_json`, with everything written in `e.text`.
- The extractor in 4.3 is a second chance on `e.text`. It also accepts a JSON value inside a sentence, and it picks the **first value that passes the validator** among several. In the probe it rescued 4 of the 10 test replies into a valid hint:
  - plain JSON;
  - a fence with prose around it;
  - JSON inside a sentence, with braces inside a string;
  - two values where the second is the valid one.

  It correctly refused:
  - a truncated object;
  - single quotes;
  - a trailing comma;
  - the emulator's prose;
  - the emulator's JSON shape (wrong fields).
- **Validation is the real safety net.** The validator in 4.5:
  - requires integer `row`/`col` in range, given as a number or a digit string (not `true`, `[1]` or `1.5`);
  - requires an **empty** target cell;
  - requires a non-empty hint text of at most 400 characters.

  Anything else falls back to the local hint.

### 3.5 From the docs: model, quotas, who pays, images, rate limits, privacy [docs]

| Topic | What the docs say (contract 0.2.109) |
|---|---|
| Who pays | "A call that reaches Claude spends the VIEWER's own Claude usage". The dialog says "Counts toward your usage limits" [obs]. A named model "draws on the viewer's own Claude usage, as a chat message to the model that answers would." Tool rounds: "every round is a separate paid request on the viewer's account". |
| Which model | No fixed model. Tiers: `"default"` "the balanced everyday model"; `"complex"` "the most capable, for hard reasoning (thinks longest)"; `"quick"` "the fastest ... it does not think first, so text starts almost at once". `"inherit"` uses "the model the host ... says the viewer is using", and the page is not told which. Named models are API ids such as `"claude-opus-5"` or `"claude-sonnet-5-5"`, to be used "only when the person you are building the page for asked for a particular model". A named model the viewer cannot use, or a retired or misspelled id, falls back to `modelTier` silently. "If this page comes from outside the viewer's organization, only a released model answers". "The platform may serve a nearby cheaper tier when the viewer's plan lacks the one asked for" (see `modelTierApplied`). |
| Per-page call budget | "Toward how often this page may call Claude for this viewer (one of the causes of `rate_limited`), a call whose model is tried counts as that model's tier (Haiku as `"quick"`, Sonnet as `"default"`, Opus as `"complex"`)". No numbers are published. |
| Concurrency and rate limits | "A couple of calls run at once for a viewer, a few more wait their turn, and a flood rejects `rate_limited`" (observed: 2 + 4). `rate_limited` can mean a flood, "another open copy of this artifact using the viewer's slots", calling too often, or the viewer's own usage limit (`e.reason === "usage_limit"`, which "can also end an answer part-way"). "NEVER retry any code from a loop." Only `upstream_error` is transient. |
| Latency to design for | `quick`: "a short prompt answers in a second or two". `default`/`complex`: "the first text usually takes 5-60 s (up to two minutes for a long structured prompt)". Each round is capped at about 5 min. A three-round tool call on `default` "commonly takes 30-90 s (about a second per round on `"quick"`)". |
| Timeouts | "There is no timeout option and you should not build one: the platform already ends an over-long call, and a page-side timer would also count the time the viewer spends reading the consent dialog." [obs] confirmed the second half: the wrapper's 400 ms test timer fired while the dialog was open. |
| Input | A string, or turns `{role: "user" \| "assistant", content}` that start and end on `user`. There is no system role: standing instructions go in a leading user turn. At most 256 KiB (262144 bytes). Each call is memory-less: Claude "sees ONLY the `input` you pass ... It cannot browse ... there is no system prompt the page controls". |
| Images | Declare `{sample: {images: true}}`. "The dialog that asks the viewer to allow Claude then also tells them the artifact can send images to Claude, and a viewer who allowed the artifact before it declared images is asked again". Only JPEG/PNG/WebP/GIF, at most `limits().images.maxCount` per call (4 observed). Each image is downsized to about 1.2 MP, with orientation applied, the first animation frame kept and metadata stripped. Rejected: over 20 MB, over 10,000 px a side, over 64 MP. Images from earlier chat turns are not re-sent. |
| Cache | On by default. Replays the same `input`, `modelTier`, `model`, `effort`, `images` and verb for 5 minutes; `{gcTime}` up to 24 h; `false` for chat and "Try another". Successful answers only, `truncated` ones included. Per viewer, per artifact, per browser; "cleared on sign-out". |
| Privacy and security | The page sends only what it puts in `input` and `images`. Answers are data: "Values from ... Claude's answers ... are never markup ... set them with textContent". "Text inside page data and tool results can influence which tools Claude calls next, so put anything destructive behind your own confirm step". In Team or Enterprise organizations, owners and editors "can usually see which colleagues opened it and when". The docs do **not** say whether the artifact owner can see viewers' prompts or answers (no API for it was seen), or how prompts are retained or used for training. Treat this as unknown and ask the owner to check the product's privacy terms. |
| `tts` cost and limits | No prompt; text 1–2,000 characters per line, at most 100 lines; an hourly allowance that is not quantified ("lines that could never fit an hour's allowance" is `invalid_argument`); slower rates use more of it; "Starts are paced". |
| `dictation` limits | One listening session lasts at most 60 minutes; `rate_limited` is "shared with claude.ai's own". |

### 3.6 `tts`: **does not run here; documented API recorded**

- **[obs]** `use("tts")` was `null` for every tier, and `permissions.state("tts")` was `"unavailable"`.
- **[src]** The emulator puts `paste`, `dictation`, `call` and `tts` in a set that it never serves (policy for `tts`: `"none"`, viewer-grantable).
- **[docs] API:**
  - `speak(text | Line[], {voice, rate, language})` → `{playedMs}`;
  - `add`, `stop`, `pause`, `resume`;
  - `setRate?` (may be absent);
  - `soundButton?(slot, {tone})` → boolean;
  - `mute`, `onSound`, `active`, `voices`, `languages?`;
  - `onState({state, reason})`, `onLine`, `onPosition`.
- **[docs] Values:**
  - voices: `buttery`, `airy`, `glassy`, `rounded`;
  - states: `idle`, `starting`, `speaking`, `paused`;
  - error codes: `invalid_argument`, `no_gesture`, `busy`, `stopped` (with `reason`), `rate_limited`, `not_granted`, `unavailable`, `upstream_error`;
  - rate 0.7–1.5.
- **[docs] Rules:**
  - There is no consent dialog, but a speech call needs a prior click or key press in the page. For about 6 s after the viewer's Stop or Escape, speech also needs a fresh press.
  - The text must stay on screen.
  - `null` for outside-organization viewers, for Safari, Firefox and the mobile apps, and for "an artifact that someone outside its organization has edited".

  That last point matters for copies: a copy that someone from outside the organization edited is never offered speech.
- **Conclusion:** use it only for an optional "Read the hint aloud" button, organization-only and Chromium desktop only. Production behaviour is [n/t].

### 3.7 `dictation`: **does not run here; documented API recorded**

- **[obs]** `null` everywhere. `permissions.request(["dictation"])` → `{dictation: "unavailable"}`.
- **[docs] API:**
  - `start({language?})`, which must be called "straight from the viewer's click or key press (nothing awaited before it)";
  - `stop()`, which waits for the last words;
  - `active()`;
  - `onPartial({text})`: a live guess that replaces the previous one;
  - `onFinal({text})`: settled text to append as is;
  - `onState({state, reason})`, with states `idle`, `starting`, `listening`, `finishing`.
- **[docs] Error codes:** `invalid_argument`, `no_gesture`, `not_granted`, `dismissed` (may ask again on a later click), `stopped`, `unavailable`, `rate_limited`, `upstream_error`.
- **[docs] Consent:** "The first `start()` asks the viewer once"; the answer persists for the artifact. It is `null` outside a Chromium tab or the updated desktop app's main window, and viewers outside the organization never get it.
- **Conclusion:** use it only as an organization-only extra, for example speaking a riddle answer, with typing always available.

### 3.8 `permissions`: **present in the emulator, undocumented**

- **[obs]** `state()` → `{sample: "prompt" | "granted" | "denied"}`; `state(name)` → a string, `"unavailable"` for anything not served.
- **[obs]** `request([names])` opens the real consent dialog.
- **[obs]** `manage()` opens the Permissions panel.
- **[docs]** The dictation docs mention `state("dictation")` and `request(["dictation"])`. The capability list does not include `permissions`. Use it only behind `?.` and a `null` check.

### 3.9 Hint wrapper: **works**, with the evidence in 2.5 and below

| Behaviour | Evidence |
|---|---|
| Local hint on every failure and every `null` | [obs] all tiers and all knobs; unit tests |
| `cancel()` before the platform call sends nothing | [obs] 0 requests; unit test (after the fix) |
| A new request replaces the one in flight | unit test |
| The page cache answers a repeat in 0 ms | [obs] `echo` second request: `cache`, 0 ms |
| A bad-shaped answer makes the next request use `refresh: true` | unit test; [obs] the second hint in the suite sent 1 request |
| Caps per puzzle and per view | [obs] `p1/a ok, p1/b ok, p1/c cap, p2/a ok, p3/a cap` with caps 2 per puzzle and 3 per view |
| `rate_limited` → 60 s cooldown (30 min for `usage_limit`) | [obs] knob: second press `cooldown`, no request; unit test |
| Circuit breaker after 3 `upstream_error`s in a row | [obs] after closing the dialog with X: presses 1–2 gave `upstream_error`, press 3 onwards `disabled:upstream_repeated`, with no dialog and no request |
| The soft timeout never aborts | unit test; [obs] fired during the consent dialog while the call went on |
| The optional hard timeout is armed only after the first text | unit test |

---

## 4. Copy-pasteable code patterns that worked

All of this code is in `/home/user/puzzle/probes/ai/index.html` and ran in the emulator. The `lib` parts also passed `/home/user/puzzle/probes/ai/hint-client.test.js` (72/72).

### 4.1 Boot: never block on `use()`, hide what is `null`

```javascript
// Draw the whole game first (synchronously). Then light features up.
let S = null, TTS = null;
(async () => {
  if (!window.claude) return;                       // a top-level copy of the page: no platform at all
  [S, TTS] = await Promise.all([claude.use("sample"), claude.use("tts")]);
  speakBtn.hidden = !TTS;                           // null = not offered in this view
  // No "Ask Claude" button of its own: the one Hint button uses Claude when it can (see 4.6).
})();
```

### 4.2 One call from a click, streaming, with Stop

```javascript
let ctl = null;
stopBtn.onclick = () => ctl?.abort();
askBtn.onclick = async () => {
  ctl = new AbortController();                      // a NEW controller per call
  out.textContent = "Thinking...";                  // also covers the consent dialog and queueing
  try {
    const r = await S("Explain the next logical step without giving the answer.\n\n" + boardText, {
      modelTier: "quick", signal: ctl.signal,
      onText: ({ text }) => { out.textContent = text; },   // assign the WHOLE text
    });
    if (r.truncated) note.textContent = "Cut short.";
  } catch (e) {                                     // e is a plain object {code, message, text?}
    out.textContent = e.text ?? "";
    if (e.code !== "cancelled") note.textContent = copyFor(e.code);
  }
};
```

### 4.3 Robust JSON extractor (strict JSON, tolerant position)

```javascript
function extractJson(text, accept) {
  if (typeof text !== "string") return undefined;
  const ok = (v) => v !== undefined && (!accept || accept(v));
  const parse = (t) => { try { return JSON.parse(t); } catch { return undefined; } };
  const s = text.replace(/^﻿/, "").trim().slice(0, 50000);
  let v = parse(s);
  if (ok(v)) return v;
  for (const m of s.matchAll(/```[\w-]*[ \t]*\r?\n?([\s\S]*?)```/g)) { v = parse(m[1].trim()); if (ok(v)) return v; }
  let tries = 0;
  for (let i = 0; i < s.length && tries < 200; i++) {
    if (s[i] !== "{" && s[i] !== "[") continue;
    tries++;
    const end = balancedEnd(s, i);
    if (end < 0) continue;
    v = parse(s.slice(i, end + 1));
    if (ok(v)) return v;
  }
  return undefined;
}
function balancedEnd(s, start) {
  const want = []; let inStr = false, esc = false;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === "{") want.push("}");
    else if (c === "[") want.push("]");
    else if (c === "}" || c === "]") { if (want.pop() !== c) return -1; if (want.length === 0) return i; }
  }
  return -1;
}
```

It does not repair JSON (no trailing-comma or quote fixes). A broken reply falls back instead of being guessed at.

### 4.4 Safe hint client (timeout, cancel, cache, call cap, offline fallback)

```javascript
/* Safe hint client around claude.use("sample").
   - one request in flight (a new one cancels the old), cancel() for a Stop button
   - page cache per (puzzleId, stateKey); platform cache window kept in step (gcTime)
   - call caps per view and per puzzle; counts attempts, since a failed call may still spend usage
   - soft timeout: tells the UI it is slow (offer the built-in hint) but does NOT abort; the docs advise
     against page-side timeouts because the consent dialog time would count. Optional hard timeout
     is armed only after the first streamed text, so the dialog can never be cut off.
   - every failure path returns a local (offline) hint; permanent codes switch AI hints off for the view */
function createHintClient(opts) {
  const o = Object.assign({
    getSample: async () => (window.claude ? window.claude.use("sample") : null),
    tier: "quick", maxCallsPerView: 12, maxCallsPerPuzzle: 3,
    softTimeoutMs: 15000, hardTimeoutAfterTextMs: 0, cacheMs: 10 * 60 * 1000,
    rateLimitCooldownMs: 60000, usageLimitCooldownMs: 30 * 60000, maxUpstreamStreak: 3,
    onSlow: () => {}, onText: () => {}, now: () => Date.now(),
  }, opts || {});
  const PERMANENT = new Set(["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed", "session_expired"]);
  const PAGE_BUG = new Set(["invalid_request", "prompt_too_large", "transform_error", "queue_overflow", "images_unavailable", "tools_unavailable"]);
  let disabled = null, cooldownUntil = 0, calls = 0, current = null, upstreamStreak = 0;
  const perPuzzle = new Map(), cache = new Map(), refreshNext = new Set();

  async function request(q) {
    // q: { puzzleId, stateKey, prompt, validate(value) -> hint|null, fallback(reason) -> hint }
    const key = q.puzzleId + "|" + q.stateKey;
    const hit = cache.get(key);
    if (hit && o.now() - hit.at < o.cacheMs) return { source: "cache", hint: hit.hint };
    const local = (reason, extra) => ({ source: "local", reason, hint: q.fallback(reason), ...extra });
    if (disabled) return local("disabled:" + disabled);
    if (o.now() < cooldownUntil) return local("cooldown");
    if (calls >= o.maxCallsPerView || (perPuzzle.get(q.puzzleId) || 0) >= o.maxCallsPerPuzzle) return local("cap");
    if (typeof navigator !== "undefined" && navigator.onLine === false) return local("offline");
    if (current) current.ctl.abort();                       // a new request replaces the old one
    const ctl = new AbortController(), me = { ctl };        // made BEFORE any await, so cancel() right after request() works
    current = me;
    let slowTimer = null, hardTimer = null, sawText = false;
    try {
      let sample = null;
      try { sample = await o.getSample(); } catch { sample = null; }
      if (ctl.signal.aborted) return { source: "cancelled", hint: null };
      if (typeof sample !== "function" || typeof sample.json !== "function") { disabled = "unavailable"; return local("disabled:unavailable"); }
      calls++; perPuzzle.set(q.puzzleId, (perPuzzle.get(q.puzzleId) || 0) + 1);
      slowTimer = setTimeout(() => o.onSlow(), o.softTimeoutMs);
      const refresh = refreshNext.delete(key);
      const value = await sample.json(q.prompt, {
        modelTier: o.tier, signal: ctl.signal,
        cache: refresh ? { gcTime: o.cacheMs, refresh: true } : { gcTime: o.cacheMs },
        onText: (u) => {
          if (!sawText) { sawText = true; if (o.hardTimeoutAfterTextMs > 0) hardTimer = setTimeout(() => ctl.abort(), o.hardTimeoutAfterTextMs); }
          try { o.onText(u); } catch {}
        },
      });
      const hint = q.validate(value);
      if (!hint) { refreshNext.add(key); return local("invalid_shape", { raw: value }); } // the bad answer sits in the platform cache: skip it next time
      upstreamStreak = 0;
      cache.set(key, { at: o.now(), hint });
      return { source: "ai", hint };
    } catch (e) {
      const code = (e && typeof e.code === "string") ? e.code : "upstream_error";
      if (code === "cancelled") return { source: "cancelled", hint: null, partial: e.text };
      if (code === "invalid_json") { // second chance: our extractor also takes the first VALID value among several
        const v = extractJson(e.text, (x) => !!q.validate(x));
        if (v !== undefined) { const hint = q.validate(v); cache.set(key, { at: o.now(), hint }); return { source: "ai", hint, rescued: true }; }
        return local("invalid_json");
      }
      if (PERMANENT.has(code)) { disabled = code; return local("disabled:" + code); }
      if (PAGE_BUG.has(code)) { disabled = code; try { console.warn("hint client: page bug", code, e.message); } catch {} return local("disabled:" + code); }
      if (code === "rate_limited") { cooldownUntil = o.now() + (e.reason === "usage_limit" ? o.usageLimitCooldownMs : o.rateLimitCooldownMs); return local("rate_limited"); }
      if (code !== "refused" && code !== "empty_completion" && ++upstreamStreak >= o.maxUpstreamStreak) { disabled = "upstream_repeated"; return local("disabled:upstream_repeated"); }
      return local(code); // refused, empty_completion, upstream_error, unknown: offline hint now, the viewer may press Hint again later
    } finally {
      clearTimeout(slowTimer); clearTimeout(hardTimer);
      if (current === me) current = null;
    }
  }
  return {
    request,
    cancel: () => { if (current) current.ctl.abort(); },
    status: () => ({ calls, disabled, cooldownUntil, upstreamStreak, inFlight: !!current, perPuzzle: Object.fromEntries(perPuzzle) }),
  };
}
```

Notes on the design choices:

- **The "timeout" is soft by design.** The docs advise against a page timer, and the emulator showed the timer running while the consent dialog was open. `onSlow` should offer the built-in hint next to Stop, and the Claude call carries on. Set `hardTimeoutAfterTextMs` (for example 30000) only if a template must cap a call that has started streaming.
- **The caps count attempts, not successes,** because a failed call can still have spent usage.
- **The caps are per page load.** A reload resets them. The platform cache still prevents paying twice for the same board state within `gcTime`.
- **`tier: "quick"`** gives a hint in "a second or two" [docs]. Whether `quick` hints are logically correct often enough is the first human test (7, task 1). If not, try `default` with a longer soft timeout and show "Thinking..." clearly.

### 4.5 Puzzle-specific prompt, validator and offline hint

```javascript
function hintPrompt(g) {   // g: 16 numbers, 0 = empty
  const rows = [0, 1, 2, 3].map((r) => g.slice(r * 4, r * 4 + 4).join(" ")).join("\n");
  return "You give hints for a 4x4 number puzzle: each row and each column must hold 1, 2, 3 and 4 exactly once.\n"
    + "Grid, row by row (0 = empty):\n" + rows + "\n\n"
    + "Pick ONE empty cell that can be filled by pure logic right now. Do NOT state the number that goes there.\n"
    + 'Reply with only a JSON object: {"row": 1-4, "col": 1-4, "technique": "short name", "hint": "one or two sentences"}\n'
    + 'Example: {"row": 2, "col": 1, "technique": "single candidate", "hint": "Row 2 and column 1 together already use three numbers."}';
}
function validateHint(g) {
  return (v) => {
    if (!v || typeof v !== "object" || Array.isArray(v)) return null;
    const num = (x) => (typeof x === "number" || (typeof x === "string" && /^\s*\d+\s*$/.test(x)) ? Number(x) : NaN); // not true, null, "" or [1]
    const row = num(v.row), col = num(v.col);
    if (!Number.isInteger(row) || !Number.isInteger(col) || row < 1 || row > 4 || col < 1 || col > 4) return null;
    if (g[(row - 1) * 4 + (col - 1)] !== 0) return null;            // must point at an empty cell
    const text = typeof v.hint === "string" ? v.hint.trim().slice(0, 400) : "";
    if (!text) return null;
    return { row, col, technique: String(v.technique || "").slice(0, 60), text };
  };
}
function candidates(g, i) {
  if (g[i]) return [];
  const r = Math.floor(i / 4), c = i % 4, used = new Set();
  for (let k = 0; k < 4; k++) { used.add(g[r * 4 + k]); used.add(g[k * 4 + c]); }
  return [1, 2, 3, 4].filter((d) => !used.has(d));
}
function localHint(g) {   // the offline hint: the page's own solver, always available
  for (let i = 0; i < 16; i++) {
    if (candidates(g, i).length === 1) return { row: Math.floor(i / 4) + 1, col: (i % 4) + 1, technique: "single candidate",
      text: `Look at row ${Math.floor(i / 4) + 1}, column ${(i % 4) + 1}: its row and column already use three different numbers.` };
  }
  return { row: 0, col: 0, technique: "none", text: "Try a cell whose row and column are nearly full." };
}
```

For a real template, the validator should also check that the suggested cell **is** logically forced. Run the page's own solver on the cell. If it is not forced, use the local hint. The page knows the truth; Claude only words it. Also consider sending the page's own deduction to Claude and asking only for wording, which cuts both errors and spoilers.

### 4.6 Wiring the player's Hint button (as tested)

```javascript
const hints = createHintClient({ tier: "quick", onSlow: () => { hintSrc.textContent = "Still thinking. The built-in hint is ready if you would rather not wait."; } });
hintBtn.addEventListener("click", async () => {
  hintOut.textContent = "Thinking..."; hintSrc.textContent = ""; stopBtn.hidden = false;
  const r = await hints.request({ puzzleId: PUZZLE.id, stateKey: grid.join(""), prompt: hintPrompt(grid),
    validate: validateHint(grid), fallback: () => localHint(grid) });
  stopBtn.hidden = true;
  if (r.source === "cancelled") { hintOut.textContent = ""; hintSrc.textContent = "Stopped."; return; }
  hintOut.textContent = r.hint.text;                 // textContent only: model output is never markup
  hintSrc.textContent = r.source === "local" ? "Built-in hint" : r.source === "cache" ? "Claude (saved)" : "Claude";
  if (r.hint.row) cellAt(r.hint.row, r.hint.col).classList.add("hint");
});
stopBtn.addEventListener("click", () => hints.cancel());
```

### 4.7 Optional: ask for consent up front (emulator only; undocumented namespace)

```javascript
const perm = window.claude ? await claude.use("permissions") : null;     // null for anon here
const st = await perm?.state?.("sample").catch(() => null);              // "prompt" | "granted" | "denied" | "unavailable"
enableBtn.hidden = !(S && st === "prompt");
enableBtn.onclick = async () => {
  const r = await perm.request(["sample"]).catch(() => null);            // opened the real consent dialog; resolved {sample: "granted"}
  enableBtn.hidden = true;
};
```

### 4.8 `tts` and `dictation` from a click (docs only, not runnable here)

```javascript
// tts: no consent dialog, but it needs a press in the page. Call speak() in the click handler.
speakBtn.onclick = () => {
  TTS.speak(hintOut.textContent.slice(0, 2000), { language: "en" })
    .catch((e) => { if (e.code === "not_granted" || e.code === "unavailable") speakBtn.hidden = true; });
};
// dictation: start() synchronously in the click, with nothing awaited before it. The first start asks once.
micBtn.onclick = () => {
  DICT.start().catch((e) => { if (e.code === "not_granted" || e.code === "unavailable") micBtn.hidden = true; });
};
DICT?.onFinal(({ text }) => { answer.value = (answer.value + text).trimStart(); });
```

The probe wires probe buttons with `try { const r = fn(); r?.catch?.(...) }`, never `Promise.resolve().then(fn)`. A `.then` would move the call out of the click and break gesture-gated calls.

### 4.9 Emulator harness snippets that worked

```javascript
// Wait for the consent dialog and record it (in the shell page, not the frame). It is not role=dialog.
const d = page.locator('[role=dialog], [role=alertdialog]').first();
await d.waitFor({ state: "visible", timeout: 2500 });
const text = await d.innerText(), buttons = await d.getByRole("button").allInnerTexts();
await page.getByRole("button", { name: /^Allow/ }).first().click();        // or /^Don.t allow/, or { name: "Close" }
// Count what reaches the backend
const reqs = []; page.on("request", (r) => { if (r.url().includes("/api/frame/sample")) reqs.push(r.url()); });
```

Useful serve flags:

- `--caps-from-meta`
- `--cap-config 'sample={"images":true}'`
- `--chrome stub --knob consent=ask-decline|ask-dismiss|unavailable`
- `--knob sampleCode=<code>` or `sampleCode=stream:<code>`

---

## 5. Pitfalls

### 5.1 Platform pitfalls (these affect players)

1. **Closing the consent dialog poisons the page load** [obs; src]. X and Escape give `upstream_error`, and every later call fails the same way in about 2 ms, with no dialog. The docs call `upstream_error` "transient ... offer a manual retry", so a page that follows the docs literally shows "try again" forever. Use the circuit breaker, or after one such error say "Reload the page to enable Claude hints".
2. **Don't allow does not stick across reloads, but Allow does** [obs]. After a deny and a reload, the dialog came back at the next call. A page should not ask again by itself. Keep the call behind the Hint press.
3. **A call at load shows the dialog at once** [obs]. Avoid this in games.
4. **Identical prompts share one cache entry** [obs]. The cache is keyed on the exact input and options, not on your puzzle id. Two puzzles that send the same prompt get the same answer. A bad-shaped answer is also cached: use `{refresh: true}` for the next attempt.
5. **The page's call budget is shared** [obs; docs]. Only 2 calls run at once and 4 wait. Anything beyond that is `rate_limited` within milliseconds. Another open copy of the artifact uses the same slots [docs]. Never prefetch several hints in parallel.
6. **Every tool round is a separate paid request** [obs: 2 requests per tool call; docs]. Calls with tools are never cached. For a hint, put the board in the prompt; do not offer a `getGrid` tool.
7. **Errors are plain objects** [obs]. `e instanceof Error` is false and `String(e)` is useless. Read `e.code`.
8. **Unknown or invalid options are ignored with a console warning, not an error** [obs]. Examples: `temperature`, `effort: "extreme"`, `fast: true`. A typo in an option silently changes nothing.
9. **A named model or `inherit` hides which model answered** [docs; obs: `inherit` reported `default`]. Do not show "answered by Model X" unless `modelApplied` is present.
10. **Answers can leak the solution.** The prompt says "do NOT state the number", but only a validator, or giving Claude no solution, enforces it. The probe's prompt never sends the solution, but a model can still work it out. A check that rejects hint text containing the target digit next to the cell is a template-level choice (not implemented here).
11. **The soft timeout counts the consent dialog** [obs]. Never abort on a timer that starts before the first text.
12. **`tts` and `dictation` disappear for anyone outside the organization** [docs], including on copies "that someone outside its organization has edited" (tts). They are never core features.
13. **Images must be declared, and declaring them re-asks viewers who already allowed** [docs]. Declare images only on templates that really take a photo, such as "photo of a paper puzzle → grid".

### 5.2 Emulator and harness pitfalls (these affect QA)

1. **The mock never returns a hint-shaped answer.** Expect `invalid_shape` → local hint on the happy path. Use the echo trick (start the prompt with the wanted JSON, then extract it from the prose) to drive the AI → cache path.
2. **`tts`, `dictation`, `paste` and `call` are always `null`** [obs; src], and `permissions.state` reports them `"unavailable"`.
3. **`--audience internal` and the `sampleImages` knob are refused** for this account. Images are "held at true (what Frame says production gives whoever downloaded this viewer)".
4. **The consent dialog is `alertdialog`-like:** `[role=dialog]` alone does not find it. Its Close button is `getByRole("button", {name: "Close"})`. A plain CSS `[role=dialog] button` did not match.
5. **`modelApplied` never appears** and named models are ignored by the mock. Model behaviour is [n/t].
6. **Under `--chrome stub`, `consent=ask-dismiss` and `unavailable` both give `upstream_error`;** `ask-decline` gives `not_granted`.
7. **Consent and cache persist for the life of one `serve` process,** across reloads and tabs. Start a new serve (or a new scenario) to see the first-run dialog again.
8. **Probe handlers must run synchronously in the click.** Wrapping them in `Promise.resolve().then` would hide gesture bugs.
9. **The emulator's `anon` tier also gets `permissions: null`,** and the shell logs a 401 for `/api/account`. That 401 is not a page error.

---

## 6. Corrections and additions for `emulator-qa.md`

- Section 7.2 lists `use("sample")` as `null` for `view-only`; confirmed. Add: `use("permissions")` resolves for every signed-in tier with `{state, request, manage}`, and is `null` for `anon`.
- Section 6.3: add the dismiss (X/Escape) outcome, `upstream_error` "Claude access isn't confirmed for this artifact right now", sticky for the page load. Add that the deny outcome is re-asked after a reload. The consent dialog is found with `[role=dialog], [role=alertdialog]`, not `[role=dialog]` alone.
- Section 7.3 (sample): add the cache and abort request counts (2.3), the 2-running + 4-queued flood limit, the knob → code table (2.5), and the images limits with `--cap-config sample={"images":true}`.

---

## 7. Human test tasks for the owner

Do these on a private published copy. Never share a page publicly just to test it. Take a screen recording or note times for each.

1. **Hint quality and latency, owner, Chrome desktop.** Publish a copy of the probe or a template with `{sample:{}}`.
   - Press Hint on 20 different board states with `tier: "quick"`, then 20 with `"default"`.
   - Note the time to first text and the total time. Also note:
     - how often the JSON is valid (`source: "ai"` vs `invalid_shape` / `invalid_json`);
     - how often the cell is really forced;
     - how often the hint gives away the digit.
   - Check the usage meter in Settings before and after.
2. **Consent wording on real devices.** Check the first-use dialog on desktop Chrome, Safari, the iOS app and the Android app:
   - whether it matches the emulator's text;
   - what "Don't allow", Close and Escape do next (does a later press re-ask?);
   - whether a reload re-asks after Allow and after Don't allow.
   - Repeat with `{sample:{images:true}}` and check that the dialog mentions images.
3. **Public Explore, signed in.** Open the template from Explore (or "Everyone") with a second, ordinary account. Confirm that:
   - the Hint button still works and says "Built-in hint";
   - no dialog appears;
   - nothing errors.

   Note what `claude.use("sample")` resolves to; add a temporary `console.log` in a private test copy.
4. **Signed out.** The same check in a private browser window that is not signed in.
5. **A second account from another organization, invited by link (not via Explore).** Does `sample` resolve? Does consent appear? Which tier answers (`modelTierApplied`)? Do named models fall back?
6. **"Make your own".** From the second account, make a copy and open it as its owner. Confirm that the consent dialog appears, Claude hints work, and they count toward the second account's usage, not the original owner's.
7. **Rate limits.** As owner, press Hint quickly on different boards until `rate_limited` appears. Record:
   - after how many presses and over what time;
   - whether `e.reason === "usage_limit"` ever appears;
   - how long until hints work again.
8. **Cache in production.** Press Hint, reload within 5 minutes, and press again on the same board. The answer should be identical and instant. Repeat after 11 minutes (past `cacheMs` and the platform's `gcTime`).
9. **`tts`.** Owner, Chrome desktop, with `{tts:{}}` declared:
   - "Read aloud" from a click speaks; record the `onState` sequence and `playedMs`;
   - Escape stops it;
   - `voices()` and `languages?.()` return values.
   - In Safari, Firefox and the mobile app, confirm `null` (or that `soundButton` resolves true).
10. **`dictation`.** Owner, Chrome desktop, with `{dictation:{}}` declared:
    - the first start asks once;
    - `onPartial` and `onFinal` arrive;
    - Stop works;
    - the answer persists after a reload.

    In Safari and the mobile app, confirm `null`.
11. **Phone layout of the dialog.** At 360 px, the emulator stacks the two buttons. Check that the real app does the same and that it does not cover the board's Stop button.
12. **Privacy question.** Check claude.ai's help and privacy pages for whether artifact owners can see viewers' `sample` prompts or answers, and how those prompts are retained. Record the answer in this folder.

---

## 8. Evidence

- **Probe:** `/home/user/puzzle/probes/ai/index.html`.
- **Unit tests:** `/home/user/puzzle/probes/ai/hint-client.test.js` (`timeout 60 /opt/node22/bin/node /home/user/puzzle/probes/ai/hint-client.test.js` → `{"pass":72,"fail":0}`). Serve the probe by its **file** path, so the test file is not part of the artifact.
- **Emulator runs** (`/opt/frame-emulator/run/`; each has `report.json` except `look-59mJSw` and `look-izU2CF`, which printed their results):
  - `look-LDYc9F/`:
    - `owner-main-consent.png`: the consent dialog, 1240 px;
    - `owner-main-perm-manage.png`: the Permissions panel;
    - `owner-main-player-hint.png`;
    - `owner-360-dark-consent-360.png`;
    - `owner-autoload-autoload-consent.png`;
    - `owner-deny-*.png`.
  - `look-roFgWz/`: tier screenshots `tier-<tier>-loaded.png` and `tier-viewer-consent.png`, `owner-images-consent-images.png`, plus the knob and stub results in `report.json`.
  - `look-39PKqG/`: `consent-720-light-consent-720.png`, `viewer-360-dark-consent-360.png`, `anon-360-light-hint-360.png`.
  - `look-59mJSw/`: `about.png` (the "Asks Claude questions as you use this artifact." tooltip) and `after-breaker.png`.
  - `look-izU2CF/final.png`: the final regression.
- **Docs:** `describe_capabilities` for `sample`, `tts` and `dictation` with types, contract 0.2.109, read 2026-12-10; `capabilities-and-rules.md` sections 2.5–2.7; `types-and-explore.md` section B10 (support 18944521).
- **Source references [src]:**
  - the emulator's `qY` set (`paste`, `dictation`, `call`, `tts` dropped) and its sample mock (`canned completion`, tool placeholder input, the `OZ` error table) in `frame-emulator.gen.js`;
  - the shell broker's consent mapping (`denied` → `not_granted`, other → `upstream_error` "Claude access isn't confirmed for this artifact right now") and the `usage_limit` message in `frame-shell-broker.js`.
