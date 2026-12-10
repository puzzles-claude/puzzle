# Artifact platform: capabilities and rules (reference)

Compiled 2026-12-10 from the platform's own documentation, read through the `claude-artifacts` MCP server.
Runtime contract reported by the server: **0.2.109**.

**Nothing was published or measured to write this file.** Every statement comes from the documentation unless it is tagged `[inference]` (my reading of several doc passages together) or `[not stated]` (the docs are silent). Measured numbers belong in the probe reports. Section 4 lists the questions only probes can answer.

## How this was gathered

Calls made in this run:

- `guide()` (topic list), `guide(topic)` for `pages`, `design`, `editorial`, `diagrams`, and `guide(intent: "other")`.
- `describe_capabilities()` (the list), then `describe_capabilities(capability, types: true)` for all 15 listed capabilities: `artifact`, `assets`, `comments`, `db`, `desktop`, `dictation`, `downloads`, `files`, `mcp`, `room`, `sample`, `self`, `tts`, `ui`, `user`.
- `describe_capabilities` for three names that other docs mention but the list does not: `permissions`, `speech`, `hot`. All three answered: `unknown capability: call describe_capabilities with no capability for the list`.
- I also read the tool descriptions (schemas) of `publish_files`, `publish_version`, `edit_version`, `declare_capabilities`, `read_declaration`, `get_artifact`, `read_artifact`, `list_files`, `read_file`, `copy_file`, `copy_asset`, `upload_asset`, `list_assets`, `read_asset`, `db_get`, `db_list`, `db_query`, `db_write`, `db_str_replace`, `db_usage`, `db_rules_get`, `db_whoami` and `db_profiles`. They state limits that the guides leave out.

Source tags used below:

| Tag | Source |
|---|---|
| `[pages]` | `guide(topic: "pages")` |
| `[design]` | `guide(topic: "design")`. It returns a section titled "Page rules" followed by a long "Design" section. |
| `[editorial]` | `guide(topic: "editorial")` |
| `[diagrams]` | `guide(topic: "diagrams")` |
| `[intent]` | `guide(intent: "other")` |
| `[cap:X]` | `describe_capabilities(capability: "X", types: true)`, covering the summary paragraph and the type definitions |
| `[cap-common]` | the preamble that every `describe_capabilities` answer repeats |
| `[tool:X]` | the MCP tool's own description or parameter schema |
| `[server]` | the claude-artifacts server instructions |

### Two corrections to the roadmap (`YOL-HARITASI.md` section 0.2)

- **The `artifact` capability does not save a player's game or progress.** It publishes a whole new version of the page, and every open view reloads to it. Only writers (Editors and the owner) can call it. Per-player progress belongs in `db` under `data/users/<id>/`, or in `localStorage` for public viewers.
- **`assets` does not accept audio.** The accepted set is: png, jpeg, gif, webp, svg+xml, mp4, webm, pdf, woff2, woff, ttf, otf, text/csv, text/markdown, application/json, text/plain, text/css, text/javascript. Ship sound as the artifact's own files instead (`.mp3` or `.wav` in a `publish_files` publish) or as `data:` URIs.

---

## 0. Ten facts to keep in mind for puzzle games

1. A page is one complete HTML document of at most 16 MiB, or a multi-file artifact. Anything not on the allowlist is **blocked silently**. `fetch`, XHR and WebSocket to other hosts are blocked. `[pages]`
2. These are refused or ignored: `alert`, `confirm`, `prompt`, `window.print`, page-started downloads, clipboard reads, camera, microphone, location, motion, screen capture, Web Share, service workers, WebRTC, and frames of other sites. `[pages]`
3. Audio playback, fullscreen, pointer lock and `navigator.clipboard.writeText` work **only from a click handler**, and the page must catch a refusal. `[pages]`
4. `localStorage`, `sessionStorage` and IndexedDB keep data in one viewer's browser. They "may be missing or throw", so wrap them in try/catch and treat them as conveniences only. `[pages]`
5. Only a plain `#name` passes between the artifact's URL and `location.hash`. `[pages]`
6. Public-gallery viewers get very little `[inference]`. The documented audience rules (section 2.0.4) mean a signed-in visitor from outside the owner's organization arriving by public link can **read** `db` but **never write** it. That visitor cannot join `room`, and gets `null` from `tts`, `dictation`, `comments` (full form), `mcp` and `files`. A signed-out visitor has no `db` at all. **A gallery template must therefore be fully playable with zero capabilities.** Capabilities can then light up for the owner of a copy and for their organization. The docs never mention "Make your own". The roadmap says copies taken from the public gallery do not carry saved data.
7. A game should register `window.claude?.hot?.snapshot(() => state)` so it survives a republish. `[design]` `[editorial]`
8. A page that uses the database gets **no automatic gallery screenshot**. A page published from files can set its own image with `<link rel="artifact-thumbnail" href="thumb.png">`. `[pages]`
9. Every new page needs a `<meta name="claude:search" content="...">` tag right after its `<title>`. `[pages]` `[design]`
10. Some files block review for sharing outside the organization: AVIF, HEIC or M4A media, a file with "several hundred" different `data:` URIs, or `<iframe srcdoc>` containing a `<head>`. **Then nobody outside the organization can open that version**, which rules out the public gallery. `[pages]`

---

## 1. Page rules: a do and don't checklist for games

### 1.1 What a page is `[pages]`

- DO: start with `<!DOCTYPE html>`. Quote: "One complete HTML document. Begin it with <!DOCTYPE html>: content that does not read as HTML is refused."
- DO: carry the page's own CSS, JavaScript, data and images. Quote: "A page published as one document carries its own CSS, JavaScript, data and images (data: URIs or inline SVG); only the libraries and fonts listed below load from outside. A page published from files may also load its own files by relative path."
- DO: give the page a `<title>` and pass the same words as `title` when publishing. On titles, `[design]` says: "The <title> is a two-to-four-word name for this page in sentence case, specific enough to find among many, with no explainer after a dash or colon".
- DO: add a viewport meta tag with `width=device-width`. `[design]`
- iOS: "Put viewport-fit=cover in its viewport meta only with env(safe-area-inset-*) padding: the Claude iOS app draws such a page under its top bar."
- Size: "A page can be up to 16 MiB." For data: "Where you can publish from files, put any dataset over about 100 KB beside the page as a .csv file, or a .json file of one array with a record per line, and fetch() it, since whoever changes the page next usually reads all its HTML." **For puzzle packs, put them in `puzzles.json` (one array, one record per line) and `fetch()` it.**
- DON'T: publish content that is not HTML, or that embeds an archive or a PDF. Both are refused. `[pages]`

### 1.2 Content security policy: what may load `[pages]`

Quote: "The page runs under a content security policy. Apart from the artifact's own files, anything not listed here is blocked by the browser, with no error on the page."

| Kind | Allowed sources (verbatim) |
|---|---|
| Scripts | "inline, or from cdnjs.cloudflare.com (preferred), cdn.jsdelivr.net/npm/, cdn.jsdelivr.net/pyodide/, cdn.jsdelivr.net/gh/python-visualization/, unpkg.com, cdn.tailwindcss.com, code.jquery.com, cdn.plot.ly." |
| Stylesheets | "inline, or from fonts.googleapis.com, cdnjs.cloudflare.com (preferred), cdn.jsdelivr.net/npm/ or unpkg.com. One from any other host must be inlined or shipped as one of the page's own files." |
| Fonts | "from fonts.gstatic.com (through a Google Fonts stylesheet), from cdnjs.cloudflare.com, cdn.jsdelivr.net/npm/ or unpkg.com (an icon library's stylesheet there gets its font files), or inlined as data: URIs." |
| Images and media | "data: and blob: URIs. A remote image does not load, even one named by a library's stylesheet, such as Leaflet's marker icons." The artifact's own files are also allowed, per the CSP sentence above. |
| Network | "fetch, XMLHttpRequest and WebSocket to other hosts are blocked." |

Game consequences:

- Draw sprites as inline SVG, canvas or `data:` URIs, or ship them as the artifact's own files. Remote image URLs never load.
- Sound can come from the artifact's own files (MP3 or WAV) or from `data:`/`blob:` URIs. Web Audio synthesis needs no files. Docs also list "Web Audio" among the web features the desktop app window supports `[cap:desktop]`.
- Load a library "as a UMD build pinned to an exact version at least two weeks old (any you already knew is old enough), placed before the script that uses it" `[design]`.
- `[not stated]`: whether `'unsafe-eval'` and `'wasm-unsafe-eval'` are allowed. Pyodide is on the allowlist, which hints that WASM works. This needs a probe.

### 1.3 The sandboxed frame: blocked, click-gated and working APIs `[pages]`

**Refused or ignored** (verbatim): "alert, confirm and prompt; window.print; downloads the page starts, by <a download> or by script; clipboard reads (the viewer's own paste works); camera, microphone (SpeechRecognition and getUserMedia with it), location, motion, screen capture and Web Share; service workers; WebRTC; <object>, <embed> and iframes of other sites."

- DON'T: use `confirm()` for "Restart puzzle?" or `prompt()` for a player name. Quote: "Build dialogs into the page, offer a Copy button where you would offer an export, and offer no button for the others unless a capability (last item) provides it."
- DON'T: use `window.open`. Quote: "Link to other sites with a plain <a href>, which the viewer opens outside the page; window.open fails for most viewers."
- DON'T: trust `mailto:` and `tel:`. Quote: "mailto:, tel: and other non-web links fail for many viewers: keep the link, show the address or number as text too, and never report a message as sent."
- DO: handle forms in script. Quote: "A form has nowhere to submit: handle submit in script, with preventDefault()."
- No service workers means no offline mode or PWA install `[inference]`. The `desktop` capability is the platform's own way to install an artifact as an app.

**Click-gated** (verbatim): "Call these only from a click handler, and catch a refusal: navigator.clipboard.writeText, fullscreen, pointer lock, audio playback."

- DO: create or resume the `AudioContext` and start the first sound inside a click or tap handler. Wrap it in try/catch and keep the game working silently if it fails.
- DO: put the "Copy result" share text (Wordle-style grids) behind a button, and show the text on screen as a fallback.
- DO: make "Fullscreen" a button that catches rejection. `tts` adds a related note: when the platform shows its own control, it first takes the page out of fullscreen `[cap:tts]`.

**Working** (verbatim): "file inputs and dropped files (use them in place of the camera and microphone), Web Workers from the page's own files or blob: URLs."

- Run a puzzle generator or solver in a Worker (from a `blob:` URL or the artifact's own `.js` file), so the main thread stays smooth.
- Use a file input to take a photo of a paper puzzle. Then pass it to `sample` with `images` if declared.

**Carousels** (verbatim): "Build a carousel, gallery, slider or deck that moves sideways as a native scroller: overflow-x: auto with scroll-snap-type: x mandatory, one snap child per item, min-width: 0 on every flex or grid child that holds it, and Previous/Next buttons and left and right arrow keys that call scrollIntoView or scrollTo." This applies to level pickers.

**When a capability is needed** (verbatim): "Where this server lists a tool that describes page capabilities, call it before writing a page that needs downloads, a device, the viewer's speech as text (a mic button, dictation), state that must last, or data that other viewers or devices must see: a capability may provide it. If none does, tell the user what cannot work, and do not fake it."

### 1.4 Storage `[pages]`

Quote: "localStorage, sessionStorage and IndexedDB keep data in one viewer's browser. It survives a republish, reaches no other viewer or device and not Claude, and may be missing or throw: use try/catch and render well without it. Use it only for one viewer's conveniences (a remembered tab or filter, an unsent draft), never for state that must last. When you change a page, what people have already saved must still load, on the same items: keep its keys and ids, or convert it. A log stays open for hours: stamp at save unless the time was edited; no field keeps load time."

- DO: wrap every storage access in try/catch, and render a complete game when storage is missing.
- DO: version the save keys (for example `puzzle.v1.progress`) and migrate them across republishes. Never rename keys silently.
- DO: key saved progress by a stable puzzle id, not by the puzzle's index in an array.
- Tension: for public-gallery players, `localStorage` is the *only* place progress can live (fact 6). The docs call it "never for state that must last". Template copy should say progress is kept "on this device" `[inference]`.
- `[not stated]`: whether storage is partitioned per artifact, whether it survives "Make your own", whether it works in the iOS and Android apps, and what the quotas are. These need probes.

Related platform-level state, `window.claude.hot`, quoted from `[design]` and `[editorial]`:

> "If viewers have state to lose (a game, a long form), register window.claude?.hot?.snapshot(()=>state), where state is plain JSON, and boot with window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{})." `[design]`

> "Keep a viewer's place across a republish. Open viewers move to a new version at their next quiet moment, normally keeping page scroll, and focus and inner scroll on elements with an id, but not form values or script state. A page with state to lose (a game, a long form) registers window.claude?.hot?.snapshot(() => state), where state is plain JSON, and boots through window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {}): start receives the last snapshot, or {} on a fresh load. hot is absent outside the viewer, hence the ?." `[editorial]`

`hot` is not a capability: `describe_capabilities("hot")` answers "unknown capability". It needs no declaration `[inference]`.

### 1.5 Hash routing `[pages]`

Quote: "Only a plain #name passes between the artifact's URL and location.hash, never #/path, #key=value, a pushState path or a query string. The address bar on the artifact's own page and Share's Copy link follow the page's hash; beside a chat, in a project or in an app the bar may not. Only where a page has several views worth bookmarking or sending, route on the hash: name each in ASCII letters, digits and hyphens such as #costs-emea (never settings, sidebar, customize, upgrade, downloads or comment-*, which claude.ai reserves) and show the one in location.hash, or the start view if none, on load and on hashchange. Keep other state in the page, and keys, tokens or private values out of the hash: it shows in history and copied links."

- DO: use routes like `#daily`, `#level-12`, `#p-8f3k2q` (a seed encoded in letters and digits) or `#editor`. Read `location.hash` on load and on `hashchange`.
- DON'T: use `#seed=123`, `#/level/12`, `?level=12` or `pushState`.
- DON'T: use the reserved names `settings`, `sidebar`, `customize`, `upgrade`, `downloads` or `comment-*`.
- DON'T: put solutions or other private values in the hash.

### 1.6 Size and count limits

| Limit | Value | Source |
|---|---|---|
| One page | up to 16 MiB | `[pages]`, `[tool:publish_version]` ("Content is capped at 16 MiB") |
| Dataset inline vs file | over ~100 KB goes in a separate `.csv` or `.json` file | `[pages]` |
| `publish_files`, one call | "256 files, 32 MiB a file, 64 MiB in all"; "Past 256 files, send the rest in later republishes." | `[tool:publish_files]` |
| `edit_version`, one call | 1 to 64 edits; "All old_text of one call together: at most 64 KiB." | `[tool:edit_version]` |
| `copy_file`, one call | up to 6 files of one artifact; all arguments ≤ 800 bytes of JSON | `[tool:copy_file]` |
| `upload_asset`, one call | "up to 25 files and 64 MiB a call, 32 MiB a file, less for some types" | `[tool:upload_asset]` |
| Files per artifact | `[not stated]` as a number. `artifact.publish` can reject `invalid_content` with `limit: { kind: "files"; max: number }`. | `[cap:artifact]` |
| Thumbnail | PNG or JPEG, about 1200×630, at most 2048 px a side and 1 MB; the tag must sit in the first 8 KB of `index.html` | `[pages]` |
| `claude:search` | 2 to 4 sentences, under 600 characters | `[pages]` |
| `data:` URIs per file | "several hundred different data: URIs" makes a file unreviewable outside the organization | `[pages]` |
| `read_artifact` | a document over ~1 MiB is served in parts (`offset`/`limit`) | `[tool:read_artifact]` |

### 1.7 Multi-file publishing `[pages]` `[tool:publish_files]`

- Quote: "Where this server lists a tool that publishes from files on disk and you can write files, that is the way to publish a page you write: write the page to a file in your working folder, then publish the file without stopping to ask, with title and icon."
- `publish_files` takes `files: [{as, path}]`. `as` is the served path (for example `index.html` or `css/site.css`) and "Its extension says what it is served as." `index.html` is required in a new artifact.
- Republish behaviour: "A republish changes only the files named and keeps the rest, which stay served: to take a file away, list it in remove. mode "replace" removes the artifact's own files that are not named." Before changing an existing artifact, call `list_files` and reuse each existing file's path as its `as`.
- `edit_version` with `path` edits another text file in place. "A JSON file must still parse after the edits, or nothing is published." `[tool:edit_version]`
- Quote: "Whole new page for an existing artifact: publish it as you would a new page, adding slug and base_version. Whichever way you publish it, the artifact's other files, if it has any, are kept and still served."
- Concurrency: `base_version` must name the live version, or the call is refused with a conflict. Quote: "never retry with the new version and your old content."
- `shared_live`: required on every republish whose `read` value is `users`, `org` or `public`. `artifact_title` is also required for `public`. `[pages]` `[tool:*]`
- The client may refuse to send some files: "such as a secrets file, a link or a path outside the working folder" `[tool:publish_files]`.
- File types served (from the `artifact.publish` content-type inference list): "html, htm, css, js, mjs, json, webmanifest, txt, md, xml, svg, png, jpg, jpeg, gif, webp, avif, ico, woff, woff2, ttf, otf, mp3, wav, mp4, webm, pdf, wasm"; "any other name needs an explicit contentType, and the artifact stores only servable web media types" `[cap:artifact]`. **`wasm` is servable.** **AVIF is servable but blocks outside-organization review** (1.10), so avoid it.
- An asset uploaded through `assets` is served at the root-relative path `"/_blob/" + id` from every page and version `[cap:assets]`.

### 1.8 Thumbnails `[pages]`

Quote: "A page published from files, and not made from a type, can set its gallery and link-preview image. Otherwise a screenshot is used, except for a page that uses the database or has very large or very many files, which gets no picture. Add or change a thumbnail only when the user asks, and keep one the page already has. To set one, publish a PNG or JPEG (about 1200×630, at most 2048 px a side and 1 MB) as one of its files and name it beside the title, in the first 8 KB of index.html: <link rel="artifact-thumbnail" href="thumb.png">. A second tag with media="(prefers-color-scheme: dark)" sets the dark-mode image."

- For @puzzle, the creator has asked for gallery-ready pages. That counts as the user asking. Ship `thumb.png` and `thumb-dark.png`, and use `publish_files`.
- **A `db` game gets no automatic screenshot. It must set a thumbnail or it shows no picture.**

### 1.9 The `claude:search` meta tag `[pages]` `[design]`

Quote: "Give every new page a <meta name="claude:search" content="..."> right after its <title>: two to four plain sentences, under 600 characters, on what the page is, what a person does in it, how it looks, and other names for it, such as its genre or a well-known thing it resembles. Every viewer can read it, so it names no person, place, condition or purpose that the page itself doesn't show, and no one's saved data. Every edit of the page's HTML, however small, also adds the tag if missing, or corrects what it made untrue, as the last of its edits. Files of an artifact made from a type get none."

- For puzzles, name the genre and the well-known relatives, for example "a sliding-block puzzle like Rush Hour" or "a logic grid in the style of Sudoku". `[not stated]`: whether the gallery search reads this tag. `[legal]` should decide whether trademarked names may appear in it.

### 1.10 Review for sharing outside the organization `[pages]`

Quote: "Each file of a version is reviewed for sharing outside the owner's organization. The review runs after publishing, so a successful publish doesn't mean people outside can open the version. If one file can't be reviewed, no one outside that organization can open the version, by invitation or public link. People inside still can. To fix it, change or remove the file and publish again. A file stays in the version until it's removed, even if the page stops using it. If the page is shared at an earlier version, viewers stay on it until the owner moves the shared version forward from the page's share menu on claude.ai."

Files that can't be reviewed (verbatim):

- "A file that embeds several hundred different data: URIs. The limit is per file, and few pages come near it. To stay under it, embed far fewer. Where you can publish from files, you can instead move some images into files of their own or spread them over several files."
- "Media in a format such as AVIF, HEIC, or M4A: use JPEG, PNG, GIF, or WebP for images, MP4 or WebM for video, and MP3 or WAV for audio."
- "An HTML document with a <head> tag held in an attribute, such as <iframe srcdoc>. Where you can publish from files, give the inner page its own file and load it with <iframe src>."

Game checklist:

- DON'T: inline hundreds of sprite PNGs as `data:` URIs in one file. Use one sprite sheet, inline SVG with `<use>`, or separate files.
- DON'T: use M4A or AVIF anywhere, including unused leftover files. Use MP3 or WAV, and PNG or WebP.
- DON'T: sandbox sub-games with `<iframe srcdoc>`. Use `<iframe src="game.html">`.
- DO: remove dead files with `remove` in `publish_files`.
- Other artifact-level rules on outsiders' writing, quoted under their capabilities: `tts` is `null` "an artifact that someone outside its organization has edited" `[cap:tts]`. `desktop` "full-access" requires an artifact "no one outside it has written in" `[cap:desktop]`. Copying files or assets from another organization "marks the artifact copied into as written from outside, for good" `[tool:copy_file]` `[tool:copy_asset]`.

### 1.11 Theme handling `[design]`

- Quote: "The viewer's theme is data-theme="dark" or "light" on the root, or nothing (then prefers-color-scheme decides); the page must read well in all three, with an explicit body background."
- Starter CSS (verbatim from `[design]`):

```css
:root{color-scheme:light dark;--bg:light-dark(#...,#...);--ink:light-dark(#...,#...)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:16px/1.55 ...;overflow-x:clip}
```

- Games may fix one palette. Quote: "A page that is one visual world (night scene, arcade screen, party poster) may fix one palette and its color-scheme." Also: "A named mood (dark, pastel, retro) or a night subject fixes one palette for the whole page in both themes" `[pages]` design section. And: "The dark theme is the same idea at night."
- Canvas needs resolved colours. Quote: "SVG takes var() in fill and stroke; canvas needs a resolved colour from getComputedStyle(el).color."
- DON'T: add a theme switch. It is on the "Leave out" list.
- `[not stated]`: whether `data-theme` changes while the page is running. A MutationObserver on `<html>` costs little.

### 1.12 Layout and robustness rules that bind games `[design]`

- Quote: "It must work at 400px wide, and beside a chat at about 700px, with no sideways page scroll: body margin 0, a side gutter of at least 16px, img max-width:100%, min-width:0 on grid and flex children holding text; every table, code block and wide diagram sits in its own overflow-x:auto wrapper. One-screen apps use height:100% on html and body, not 100vh."
- Quote: "A game has bright characterful sprites and a designed housing; at rest the board shows a posed, vivid moment of play with the prompt clear of the pieces; board, score and touch controls fit one phone screen."
- Quote: "A game, mock-up or illustration is the whole page, with no pitch around it."
- Quote: "Trackers, tools and games open mid-use, with rich example entries, so the first view shows them working."
- Quote: "Occasion (landing pages, invitations, games, children, art): an illustrated poster, exuberant or hushed as the subject is." And: "only children, games and parties want many bright colours."
- Quote: "When it is a working thing (board, list, form, chart of people, settings screen, timer, toy, game, card), that thing is the picture: it opens at the top of the first screen under a modest title, complete and beautifully made, with no hero, slogan or extra chart in front of it."
- Quote: "Controls belong to the idea: styled range tracks and thumbs, 44px targets, visible hover, focus and pressed states. Inputs are 16px with a visible edge".
- Quote: "One purposeful motion, tied to the picture or the person's action; complete at rest, off under prefers-reduced-motion."
- Quote: "Never animate filtered or blended elements; it stalls phones."
- Performance with many cells. Quote: "A sticky cell in every row, or a 3D flip on every card, stalls iPhones and iPads each time hundreds of them are rebuilt: past about 300 rows or cards, drop the sticky cell or the 3D, or show a page at a time." A 20×20 nonogram has 400 cells, so avoid 3D flips per cell.
- Quote: "Draw charts and diagrams at real pixel size": an svg in `.fig`, then `draw=()=>{const W=s.clientWidth,H=s.clientHeight;s.innerHTML=...};const ro=new ResizeObserver(draw);ro.observe(s)`. Use the same pattern for game boards.
- Script robustness. Quote: "One script error blanks every graphic: wrap the script in { }, declare before use, give every observer a name, write -(x**2), and keep fixed text in the HTML." The pages version adds "put your script last in <body>".
- Dates. Quote: "Today is the local date, never toISOString; date-only strings parse as UTC." This matters for daily puzzles: derive the day key from local `getFullYear/getMonth/getDate`.
- Script length differs between topics. `[pages]` design section: "about 240 to 320 lines plus the person's text, up to 450 for a website, game, form or mock-up". `[design]`: "About 240 to 320 lines, plus whatever text the person supplied".
- Libraries. Quote: "a library only if it does real work". Also: "A page with a library or large files puts its first words ahead of library scripts (Tailwind's stays in the head) and shows a long wait as real progress: bytes received, as csv and json come with no Content-Length."

### 1.13 Design rules (the subset that applies to games) `[design]` `[editorial]`

- Plan comment: open `<style>` with a six-line comment covering VOICE, IDEA, PICTURE, COLOUR, TYPE and LAYOUT `[design]`. The pages version says five lines.
- Editorial stance for games. Quote: "the client has already rejected proposals that felt templated, and is paying for a distinctive point of view. Make opinionated decisions, and take one real aesthetic risk where it serves the work." Also: "Put your boldness in one place; keep everything around it quiet."
- Type. Quote: "It comes from the subject's own lettering, from anywhere in Google Fonts". "Four sizes." "Body 16 to 17px ... nothing below 13px. Labels in sentence case."
- Leave out (verbatim): "tracked capitals or monospace eyebrows, a small line above the headline, 01/02/03, dot-separated meta lines, a coloured or italic word in the headline, accent bars on cards, big soft shadows, cream with a serif and a rust or forest accent, navy or black with amber or neon, purple gradients, Bricolage Grotesque, emoji icons, everything centred." Also "theme switches".
- Drawing. Quote: "Animals and people: geometric, side view or cropped close, parts overlapping so they join, one small touch of character." Also: "Richness comes from repetition: define once, stamp with <use> or a loop, vary size, angle and tone with a seeded random (s=s*16807%2147483647)."
- Phone composition. Quote: "The phone is a second composition, always in the order title, picture, controls, with the picture inside the first screen".
- Honesty. Quote: "Never invent testimonials, credentials or results for the person". "Write believable sample content in full ... and say once, in one small line, what is sample".
- Security. Quote: "Values the page loads from files, db, connectors or other people are text, never markup, even ids, numbers, dates and currency codes: use textContent, or escape & < > " ' before they join an HTML or SVG string." `[cap-common]` adds: "Link to a URL found in them only if it starts with https://; an asset's /_blob/ url is fine. JSON saved inside a <script> is the exception: leave it as JSON and write each < as <."
- Process. Quote: "Write, look at most once where this session offers a way ..., fix once, publish; no loops."

### 1.14 Artifact types `[intent]`

`guide(intent: "other")` lists 7 types for this account: Data, Design, Design System, Docs, Sheets, Slides and Whiteboard. **None is a game type, so puzzle games are plain pages.** The `Design System` type could hold an @puzzle design system for reference, as the roadmap suggests. An artifact made from a type cannot be published with `publish_version` or with `edit_version` without `path`. It has the type's files read-only, and gets no `claude:search` tag.

### 1.15 Publishing and declaration workflow `[cap-common]` `[pages]`

- Quote: "A page is given a capability with declare_capabilities, whose capabilities argument is the page's whole declaration; read_declaration shows what is stored. New page: publish it, then declare. Existing page gaining a capability: declare first, then publish the code that uses it. Page losing one: publish first, then declare."
- `declare_capabilities` publishes a new version: "The page is not sent: a new version is published with its content carried over, as on any republish, and the new declaration. capabilities is the whole declaration: a capability left out is no longer declared, and {} clears them all. Call read_declaration first." `[tool:declare_capabilities]`
- It also warns: "On a public artifact, anyone who has the link and is signed in can read db's shared data, except under a rule whose read level is above view." `[tool:declare_capabilities]`
- New artifacts are private: "A new artifact is visible to its owner only. This server cannot change who can see an artifact; the owner shares it from its page on claude.ai." `[pages]`
- After publishing, "say in one sentence what the page is ... and give the user the url" `[pages]`.
- An artifact can be installed as a Mac, Windows or Linux app "(menu bar/tray, hotkeys, local files)" `[server]`. See `desktop`.

---

## 2. Capabilities

### 2.0 Common contract (applies to every capability) `[cap-common]`

#### 2.0.1 Getting a namespace

Quote: "Capability namespaces live behind `claude.use(name)`: `const db = await claude.use("db")` resolves the capability's namespace, or `null` when this view cannot run it (not served, not granted, or failed to load — indistinguishable by design). Branch on `null` and design for absence. `window.claude` carries only `use`: no `window.claude.db`, `.room`, or `.artifact` member is ever promised, so never read one — render the page without them and light features up when the promise resolves (later, never within your script's first run, and unordered with DOMContentLoaded; `null` can take 60+ s if no viewer answers). The resolved namespace is frozen and platform-owned: call its functions and keep the reference; never assign to it, `defineProperty` on it, or replace a member (wrap it for your own helpers). Permission stays on the calls: a consent prompt, rate limit, or policy refusal arrives on the first call, never from `use()`. Awaiting `use("db")` again is free (memoized); an unknown name resolves `null`."

More availability detail:

- `[cap:sample]`: "Inside a viewer the page is framed and `window.claude` exists before any page script runs; served top-level by the platform on the artifact's own host it exists too, with every `use()` resolving `null` there for now, while any other top-level copy of the page has no `window.claude` at all." It also says `null` "where it never can (for example the page is framed by a host that is not a Claude viewer; decided about ten seconds after load)".
- `[cap:mcp]` is more permissive for top-level pages. On the artifact's own host, `use("mcp")` can resolve "only when the platform lets the artifact act as the signed-in viewer". It also says "an embedded-but-unserved frame resolves `use("mcp")` `null` within about 10 s (it can take 60 s or more in a viewer that never answers)."
- Boot pattern for games: render the full single-player game synchronously, then `claude.use(...)` in the background and add features when it resolves. Never block the first paint on `use()`.

#### 2.0.2 Error-code conventions (shared by most capabilities)

- Branch on `.code`, never on `.message`. Treat unknown codes as the capability's catch-all (`upstream_error` or `unavailable`).
- Lifecycle codes repeat across capabilities:
  - `not_granted`: the view did not grant it.
  - `capability_disabled`: granted but unusable, for example an old runtime or a module that failed to load.
  - `capability_removed`: the method is missing in this runtime.
  - `transform_error`: the arguments could not be prepared.
- Methods added later are feature-detected: `"metadata" in artifact`, `t.setRate?.(r)`, `t.soundButton?.(el)`, `t.languages?.()`, `"onSendToClaude" in comments`.

#### 2.0.3 Privacy notes that apply to every capability

- Quote: "In a Team or Enterprise organization, an artifact's owner and the editors in that organization can usually see which colleagues opened it and when each last did, and anyone who can read a db document can see when it was last written, so on a page with few visitors an answer saved without a name can be matched to a person by timing, and nothing tells visitors this unless the page does."
- Quote: "Every viewer receives IDENTICAL HTML: these reads change what you RENDER, never what a viewer can extract from source." `[cap:user]` **Never embed a solution you want hidden. Anyone can read it in the source.**

#### 2.0.4 Audience levels (from `[cap:db]`; reused by `room`, `assets` and `user`)

| Share-menu role / audience | Level | Notes (verbatim fragments) |
|---|---|---|
| The artifact's own owner | `owner` | "`owner` is only the artifact's own owner (`isOwner()`)". "The owner meets every level but `self`". On an artifact Claude made in a channel or project, owner is "the members of that channel or project who can post in it". |
| Editor; a person granted Owner in the share menu | `admin` | "A person granted Owner in the share menu holds `admin`, not `owner`" |
| Editor invited by email from outside the organization | `admin` | "an Editor from outside the organization, invited by email (where the menu offers that), holds it too, also on an artifact shared by link unless the platform has that switched off for its owner" |
| Contributor (on a person or on general access) | `interact` | "as does a member of the organization who arrives by a public link" |
| Viewer, Commenter | `view` | "it only ever widens reads, never writes" |
| Signed-in visitor from outside the organization (public link or email invitation), unless an outside Editor | `view` | "as does every signed-in visitor from outside the organization, by public link or email invitation, except the outside Editor above" |
| Signed-out visitor | none | "A signed-out visitor has no data at all." |

Also: "On an artifact a person owns, a member whom general access also admits (organization-wide, or by a public link) holds the higher of their own level and the level it gives".

#### 2.0.5 Who can use what (summary matrix)

Key: ✓ = available, R = read only, ✗ = `null` or refused, ? = `[not stated]`.

The "Public-link outsider" column means signed in and outside the owner's organization, which describes most public-gallery viewers `[inference]`.

| Capability | Owner | Org Editor | Org Contributor | Org Viewer/Commenter | Invited outside guest | Public-link outsider | Signed out |
|---|---|---|---|---|---|---|---|
| `artifact.publish` | ✓ | ✓ | ✗ `not_writer` | ✗ `not_writer` | ✓ if Editor, else ✗ | ✗; files form `capability_disabled` on public artifacts | ? |
| `db` read shared | ✓ | ✓ | ✓ | ✓ | ✓ (R) | ✓ (R) | ✗ `null` |
| `db` write (shared or own subtree) | ✓ | ✓ | ✓ (default rules) | ✗ | ✓ only as outside Editor | ✗ | ✗ |
| `user` | ✓ | ✓ | ✓ | ✓ | ids yes (unless "a guest the platform gives no identity"), emails never | ? (namespace resolves; can() → null for outsiders) | `me()` works, id null |
| `room` connect | ✓ | ✓ | ✓ | ✓ (presence only; topics admin-only) | ✓ "where the platform admits them" | ✗ cannot connect | ✗ |
| `room.emit` | ✓ | ✓ | only on topics opened to `interact` | ✗ | as their level | ✗ | ✗ |
| `sample` | ✓ consent | ✓ consent | ✓ consent | ✓ consent? | ? | ? (an outside page gets "only a released model") | ? |
| `tts` | ✓ (Chromium) | ✓ | ✓ | ✓? | ✗ | ✗ | ✗ |
| `dictation` | ✓ (Chromium) | ✓ | ✓ | ✓? | ✗ | ✗ | ✗ |
| `downloads` | ✓ | ✓ | ? | ? | ? | ? | ? |
| `comments` (full) | ✓ | ✓ | ✓ | ✗ by default for view-only | ✗ | ✗ | ✗ |
| `comments` (composer_only) | ✓ | ✓ | ✓ | ? | ? | ? | ? |
| `ui` | ✓ | ✓ | ✓ | ✓ | ? | ? (People state is `null` "for a public link's visitor") | ? |
| `assets` (manage) | ✓ | ✓ | ✗, or upload with `upload:"interact"` | ✗ | outside Editor: ✓ (deletes own only) | ✗ | ✗ |
| `assets` (display `/_blob/`) | ✓ | ✓ | ✓ | ✓ | "may be refused an asset" | "may be refused"; Contributor uploads never served | ? |
| `mcp` | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ |
| `files` | project members | project members | project members | project members | ✗ | ✗ | ✗ |
| `desktop` | ✓ | ✓ | ✓ | ✓ | same as a member; full-access usually refused | same as a member; full-access usually refused | ✗ `null` |

For every audience, `desktop` exposes only `install` outside the installed app's own window.

Puzzle consequence `[inference]`: in the public gallery, a template's live features are limited to local storage, `user.me()` (no name), possibly `sample`, possibly `downloads`, and reading `db` shared docs if signed in. Plan every feature as "lights up for the owner of a copy, and in an organization".

---

### 2.1 `artifact` (formerly `self`)

**Purpose.** The page writes to itself by publishing a new version. Quote: "Use `artifact` for pages that should remember what people do with them: polls, sign-up sheets, checklists, trackers, boards — the page is the record; data kept server-side, or seeded or read back by Claude, is `db`."

**Declare.** `capabilities: {artifact: {}}`. `{artifact: {publish: false}}` stops self-publishing for every viewer, writers included, while keeping `metadata()`.

**API** (verbatim signatures):

```ts
function publish(html: string): Promise<PublishResult>;
function publish(files: Record<string, PublishFile | PublishDelete | null>): Promise<PublishResult>;
function metadata(refs: readonly string[]): Promise<Record<string, ArtifactMetadata>>;
/** @deprecated */ function edit(ops: unknown[]): Promise<never>;
/** @deprecated */ function sync(fn: () => unknown): Promise<void>;

interface PublishResult { version: string; changed?: ChangedFile[]; shas?: Record<string, string>; }
interface ChangedFile { path: string; sha256: string | null; }
type PublishFile = string | Blob | { content: string | Blob; contentType?: string; ifMatch?: string | null; };
type PublishDelete = { delete: true; ifMatch?: string };
interface ArtifactMetadata { id: string; title: string; type: string | null; }
interface ArtifactError { code: ArtifactErrorCode; message: string; live?: string; paths?: ConflictPath[]; changed?: ChangedFile[]; limit?: { kind: "files"; max: number }; }
```

**Semantics.**

- HTML form. The argument must be the complete replacement page, starting with `<!doctype html>`. "Do not serialize the live DOM". Instead, "keep the page's canonical source in JS — for example a template function of the page's state". The publish is a compare-and-set against the running version. On success **every view reloads, this one included**, so stash anything that must survive in `sessionStorage` first.
- Files form. Only the changed files go up, mapping path to content (`null` deletes). "On success THIS view keeps running". The other views reload. "never publish per keystroke: debounce edits into one call ... a few seconds after the user pauses (or on an explicit Save)". It "rejects `capability_disabled`" where the host does not enable it, "or the artifact is shared publicly". Per-file `ifMatch` with sha256 lets two writers save different files without conflict.
- `conflict` is routine, so do not retry it. `not_writer` and `not_granted` mean read-only: hide write controls.
- Publishes run "with the VIEWER's authority and identity". Each version is attributed to that viewer.

**Error codes.** Routine: `conflict` and `not_writer`. Exceptional: `not_declared`, `too_large`, `invalid_content`, `read_only_path`, `rate_limited`, `upstream_error`. Legacy: `consent_required` (treat as `not_granted`). Lifecycle: `not_granted`, `capability_disabled`, `capability_removed`, `transform_error`. "retry only `upstream_error`, at most once after a short randomized delay; treat `rate_limited` as a signal to slow the page's own cadence".

**Who.** Writers only, meaning those for whom `user.canEdit()` is true: the owner and Editors, including outside Editors. "a read-only view still resolves the namespace, and its write verbs surface as rejection codes".

**Limits.** `too_large` exists but the size is `[not stated]`; the 16 MiB page cap probably applies `[inference]`. The file-count max comes from `limit.max` and is `[not stated]`. `rate_limited` thresholds are `[not stated]`.

**Latency and cost.** Every call "mints a full version". Every open view reloads, which also empties `room` `[cap:room]`.

**Privacy and security.** Every version is attributed. Anything embedded in the HTML is readable by every viewer.

**Puzzle uses.**

1. **Level editor in "Make your own" copies.** The copy's owner designs puzzles in an in-page editor, and Save calls `publish({"levels.json": json})` (files form). This needs a multi-file artifact and does not work while the artifact is public.
2. **Owner-curated "puzzle of the week".** The owner's admin panel republishes the page with the next puzzle embedded.
3. **Team puzzle-hunt board** (Editors only). A solved clue publishes the updated board, batched per solve. Use `db` instead if Contributors must write.
4. **Puzzle-series hub.** `metadata([...links])` shows the current titles of sibling puzzle artifacts on link chips, viewer-relative and never stored.
5. `{artifact: {publish: false}}` plus `metadata()`, for a hub page that only needs titles.

---

### 2.2 `db`

**Purpose.** Quote: "`db` keeps data outside the page: shared rows, per-person state, data Claude reads." It is a "persistent, realtime document store for this artifact, shared by its viewers", with JSON documents at slash paths. It survives "reloads, republishes, and sessions", is "created on the first write and erased when the artifact is deleted".

**Declare.** `capabilities: {db: {}, user: {}}`. `user` is needed for `id()`, which keys the private subtree. Rules are optional, for example `db: {rules: [{path: "votes", read: "view", write: "owner"}, {path: "votes/{self}", write: "interact"}]}`.

**Access rules** (verbatim essentials):

- Defaults: "By default everyone admitted reads shared documents, those at `interact` or above also write them, and each viewer's own `data/users/<id>/` subtree is private." The root defaults to `read: "view", write: "interact"`.
- Levels: `view` < `interact` < `admin` < `owner`. A fifth word, `self`, is held by nobody.
- "A rule applies to its path and everything below; a deeper rule overrides it there and may be stricter or looser. A level left unset inherits from the nearest rule above".
- "Writing implies reading: a rule's write level is never below its read level."
- `{self}` must be the last segment and works under any prefix. "A rule declared AT the prefix of a `{self}` rule ... must set BOTH `read` and `write`, or the declaration is rejected at publish".
- `self` patterns:
  - `read:"view", write:"self"` is a sign-off sheet.
  - `read:"admin", write:"self"` is a suggestion box.
  - `read:"self", write:"self"` is a private notebook.
  - "`self` is a rule, not encryption".
- Locking the root alone also locks every viewer's own subtree. Add `{ path: "data/users/{self}", write: "interact" }` to keep per-person saves.
- At most 64 rules.
- "The rules in force are those of the version readers are served, or the newest version's if that one declares no `db`".
- Below the minimum level, a read sees a non-existent document and a write rejects `invalid_argument`. There is "deliberately NO `permission-denied`".
- Gate controls with `user.can("data.write")`, `canEdit()` and `isOwner()`.

**Path grammar** (verbatim): "A document path has an EVEN number of slash-separated segments". Collections have an odd number. "Segments use letters, digits, and `_ - . ~ : @ +` only (never `.` or `..` alone); at most 200 bytes per segment, 1000 bytes and 16 segments per path." Builders throw `TypeError` synchronously on a bad path. Per-viewer layout:

- one document: `db.doc("data/users/" + uid + "/profile")`
- a list: `db.collection("data/users/" + uid).doc(key)`
- a sublist: `db.doc("data/users/"+uid+"/profile").collection("decks")`

**API** (verbatim shapes, abridged to the members):

```ts
type DB = { doc(path: string): DocumentReference; collection(path: string): CollectionReference; };
type DocumentReference = {
  id: string; path: string;
  get(): Promise<DocumentSnapshot>;
  set(data: Record<string, unknown>): Promise<void>;      // whole-document replace
  update(data: Record<string, unknown>): Promise<void>;   // merge; rejects invalid_argument if missing
  delete(): Promise<void>;
  acquire(options: AcquireOptions): Promise<AcquireResult>;
  onSnapshot(next: (snap: DocumentSnapshot) => void, error?: (e: DbError) => void): Unsubscribe;
  collection(path: string): CollectionReference;
};
type Query = {
  where(field: string, op: string, value: unknown): Query; // ==, !=, <, <=, >, >=, in, not-in, array-contains
  orderBy(field: string, dir?: "asc" | "desc"): Query;
  limit(n: number): Query;                                // 1-1000
  get(): Promise<QuerySnapshot>;
  onSnapshot(next: (snap: QuerySnapshot) => void, error?: (e: DbError) => void): Unsubscribe;
};
type CollectionReference = Query & { path: string; doc(id?: string): DocumentReference; add(data: Record<string, unknown>): Promise<DocumentReference>; };
type DocumentSnapshot = { id: string; exists: boolean; data(): Record<string, unknown> | undefined; metadata: SnapshotMetadata; };
type QuerySnapshot = { docs: DocumentSnapshot[]; size: number; empty: boolean; docChanges(): DocumentChange[]; metadata: SnapshotMetadata; };
type SnapshotMetadata = { fromCache: boolean; hasPendingWrites: boolean; };
type DocumentChange = { type: "added" | "modified" | "removed"; doc: DocumentSnapshot; oldIndex: number; newIndex: number; };
type AcquireOptions = { holder: string; ttlMs?: number; data?: Record<string, unknown>; };
type AcquireResult = { acquired: boolean; version?: number; expiresAt?: string; holder?: string; };
type DbError = { code: DbErrorCode; message: string; };
```

**Behaviour rules** (verbatim fragments):

- "`snap.exists` is a boolean, not a method ... `snap.data()` ... is frozen, so edit a copy."
- "Never save starter data on load, nor with an edit made before a read has answered: a timeout, an error, or nothing found with `metadata.fromCache` true does not mean that nothing is stored."
- "ONE WRITE AT A TIME per document, only when its data changed". Never write from render code, a snapshot callback or a timer.
- "Writes are last-writer-wins; there are no transactions." "Do NOT build monotonic counters from read-modify-update". For first-come claims, use the `acquire` lease pattern ("acquire the slot document ... get() it, and while you hold the lease set your claim only if it does not exist yet").
- "Subscribe once per query, never in render." Time-limit loading: "a 10 s timer, cleared on data or error; never reload."
- "Never hardcode seeds: `write_db` after publish; handle an empty db." On this server, `write_db` means `db_write`.
- "Without `orderBy`, results are ordered by document id (ascending)". "Documents missing the field sort last."
- Delivery: "Delivery rides a realtime stream when available and falls back to periodic refresh (about 30 s foreground)". When offline "the listener may hear nothing from it, not even an error".

**Error codes.** Store codes: `invalid_argument`, `resource_exhausted`, `quota_exceeded`, `unavailable` (retry verbs once; subscriptions handle it internally), `revoked` (terminal for the page load). Lifecycle: `not_granted`, `capability_disabled`, `capability_removed`, `transform_error`, plus `queue_overflow`.

**Who.** See 2.0.4. Quote: "`null` if signed out". Viewers and Commenters, and every signed-in outsider except an outside Editor, are read-only, including their own `data/users/<id>/`. Quote: "A person who stays at Commenter under that rule reads and comments and writes no data, their own `data/users/<id>/` subtree included."

**Quotas and limits** (all from docs):

| Item | Limit |
|---|---|
| Documents per artifact database | 25,000 |
| Document body | ≤ 256 KiB serialized, ≤ 32 levels deep, a JSON object at the top level |
| Active subscriptions per view | 64 (the 65th gets `resource_exhausted`) |
| Filters per query | ≤ 10; `in`/`not-in` arrays ≤ 30 |
| `orderBy` | at most one, top-level field |
| `limit` | 1 to 1000 |
| Queried collection size | "keep queried collections modest — hundreds to low thousands of documents" (scans, no indexes) |
| Rules | ≤ 64 |
| Path | segment ≤ 200 bytes; path ≤ 1000 bytes and ≤ 16 segments |
| Lease `ttlMs` | default 30000; clamped to [1000, 600000] |
| Other caps named by `quota_exceeded` | "documents in the collection, documents in this artifact's database, the organization's databases, or the total size of this artifact's database". Numbers other than 25,000 are `[not stated]`. |
| Per-viewer call rate, concurrent writes | exist (`resource_exhausted`); numbers `[not stated]` |
| `revoked` follow-up | "`unavailable` can take about two minutes to arrive" |

Claude-side tools (MCP), for seeding and inspecting:

- `db_write`: 1 to 50 ops, all or none. `set`, `merge`, `update` and `delete`. `{"__delete__": true}` removes a field. "Every op on a document that already exists, delete included, needs ifVersion". "Each op counts against a rate limit: send one db_write at a time, and after a call of many ops wait 2 seconds before the next." An optional `idempotencyKey` of 16 to 128 characters.
- `db_get`, `db_list` and `db_query`: limit 1 to 1000, default 100. They return version and updatedAt.
- `db_usage`: document count and limit.
- `db_rules_get`: Editors only.
- `db_whoami`.
- `db_profiles`: ≤ 64 ids.
- `db_str_replace`.
- Every db tool takes `asLevel` (`view`, `interact`, `admin`) "to test the artifact's rules as that role would see them". **This is useful for probes.** All of them work "only on an artifact whose published page declares a database".

**Privacy and security.**

- "No secrets; shared data is untrusted."
- Paths and ids are stored in the clear.
- `data/users/<id>/` is "private even from the owner", but "not loosening-proof": the owner or an Editor can later publish looser rules.
- Anyone who can read a document can see when it was last written (2.0.3).

**Puzzle uses.**

1. **Per-player progress and streaks** at `data/users/<id>/progress`, for signed-in org members and the copy owner. Fall back to `localStorage` when `db` or `id()` is null, or when a write rejects.
2. **Daily-puzzle leaderboard.** Rules `{path:"scores", read:"view", write:"owner"}` and `{path:"scores/{self}", write:"interact"}`. Each player writes only `scores/<their id>`, and the owner can moderate. Shared docs are readable by signed-in public visitors, but they cannot submit.
3. **Puzzle pack that Claude extends without republishing.** The page renders `puzzles/*`. The owner's Claude adds puzzles with `db_write`. Handle an empty db, and never seed from page code.
4. **Async co-op or turn-based play.** A shared board document, with `acquire({holder, ttlMs})` as the turn lock.
5. **Hidden-until-reveal guessing.** Each player's guess goes under `data/users/<id>/`, and a copy goes to a shared path only when they reveal.

---

### 2.3 `user`

**Purpose.** "who is viewing this page and who your shared state names". It covers "the owner's organization and invited guests (`guest: true`); others are absent."

**Declare.** Nothing is needed for `isOwner()`, `canEdit()`, `can(name)`, or `me()` without ids. `capabilities: {user: {}}` adds `id()` and `profiles()` (names stay `""`). `{user: {scopes: ["profile"]}}` adds names, avatars, `search()` and roles. `{user: {scopes: ["profile","email"]}}` adds email.

**API** (verbatim signatures):

```ts
function isOwner(): Promise<boolean>;
function canEdit(): Promise<boolean>;
function can(capability: string): Promise<boolean | null>; // "data.write" | "files.write" | "assets.write" | "people.add"
function me(): Promise<Viewer>;
function id(): Promise<string | null>;
function profiles(ids: readonly string[] | string, options?: { roles?: boolean }): Promise<Record<string, Profile>>;
function name(): Promise<string>;
function avatarUrl(): Promise<string | null>;
function search(query: string): Promise<Profile[]>;
function email(): Promise<string | null>;

interface Viewer { id: string | null; name: string; avatarUrl: string; color: string; email: string | null; isOwner: boolean; canEdit: boolean; }
interface Profile { id: string; name: string; avatarUrl: string; color: string; email: string | null; isMe: boolean; guest: boolean; roles: readonly string[] | null; }
```

**Rules** (verbatim fragments):

- "every read resolves a value and NEVER REJECTS".
- Names are `""` when unavailable, so "use `||` not `??`".
- "STORE ONLY IDS ... never a name, avatar, email or Profile object". Resolve names at render with `profiles(idsOnScreen)`, which is "cached ... call again freely".
- `can()` returns `null` when "the platform told this page nothing (for example an older host, a page opened top-level, a viewer from outside the organization, or no viewer)". When it returns null, "keep a shared-data control and let a refused write decide".
- `canEdit()` "does NOT mean 'may write SHARED db documents'".
- Ids: "an opaque token issued within one SCOPE -- today the organization that owns the artifact". They are stable within a scope and must never be compared across scopes. "Never shorten or show it".
- `color`: "stable for you across one organization's artifacts and sessions". "White text is not readable on every colour of it: pick the text colour by contrast."
- Email: "a guest reads no address, their own included; no viewer reads a guest's; and every email may be null once anyone outside that organization is invited to the artifact, can open it or has added to it."

**Limits.**

- `profiles(..., {roles:true})`: "At most 32 distinct ids per call, yours included; while the artifact stays open, 128 people and 100 lookups in all, at most one every 2 seconds".
- `search()`: "at most 8 Profiles". It returns `[]` "for a viewer who cannot edit after their 3,000th call in one page load", among other cases.

**When unavailable.** `null` namespace means "(no viewer here, or the view cannot run the capability)". `(await user?.isOwner()) ?? false`.

**Privacy.** Names differ per viewer. Never write names into `db` or into page source.

**Puzzle uses.**

1. `isOwner()` shows the level editor, the "publish pack" control and the admin reset only to the owner, which is typically the "Make your own" copier.
2. `id()` keys `db` saves and leaderboard rows. Names come from `profiles()` at render, with `"Someone"` as the fallback.
3. `me().color` and `avatarUrl` colour a player's cursor and pieces in co-op mode.
4. `can("data.write")` decides between showing "Submit score" and "Scores are read-only here".
5. `search()` powers an @-mention picker to "challenge a colleague", for org use.

---

### 2.4 `room`

**Purpose.** "reaches whoever has the page open RIGHT NOW". It has two arms. The first is `emit` and `on` for moments on topics, which are never stored and never replayed. The second is `presence`, a per-participant JSON object that is shared, handed to newcomers and cleared on leave. Named rooms come through `join(name)`. Separately, `sendToClaudeSession()` hands data to the viewer's own Claude.

**Declare.** `capabilities: {room: {}}`. To open topics to Contributors: `{room: {topics: {move: "interact"}}}`. That allows "at most 16 exact-match topics; a topic not listed stays admin-only". Topics can never be opened to Viewers.

**API** (verbatim signatures):

```ts
function emit(topic: Topic, data?: Json): Promise<void>;
function on(topic: Topic, handler: (msg: Message) => void, onError?: OnError): Unsubscribe;
function presence(patch: Record<string, Json | null>): Promise<void>;
function peers(): readonly Peer[];
function onPeers(handler: (change: PeersChange) => void, onError?: OnError): Unsubscribe;
function join(name: RoomName): Promise<NamedRoom>;
function connected(): boolean;
function onConnection(handler: (connected: boolean) => void, onError?: OnError): Unsubscribe;
function sendToClaudeSession(data: ToClaude, options?: SendToClaudeSessionOptions): Promise<SentTo>;
function canSendToClaudeSession(): Promise<CanSendToClaudeSession>;

interface Sender { peer: string; by: string | null; isMe: boolean; sameTab: boolean; kind: "viewer" | "agent"; guest: boolean; }
interface Message extends Sender { topic: Topic; data?: Json; }
interface Peer extends Sender { presence: Readonly<Record<string, Json>>; updatedAt: number; }
interface PeersChange { peers: readonly Peer[]; joined: readonly Peer[]; left: readonly Peer[]; updated: readonly Peer[]; }
interface NamedRoom { readonly name: RoomName; emit; on; presence; peers; onPeers; connected; onConnection; leave(): Promise<void>; }
type ToClaude = { label?: string } & { [key: string]: Json };
interface SentTo { to: "pane" | "session" | "new"; id?: string; }
interface SendToClaudeSessionOptions { deliver?: "stage" | "send"; attachPresence?: boolean; onStatus?: (status: SendStatus) => void; }
type CanSendToClaudeSession = "available" | "available_if_summoned" | "available_if_opened" | "no_session" | "unsupported" | "off";
```

**Who.** "Signed-in people the platform admits (`kind: "viewer"`): members of the organization that owns the artifact and, where the platform admits them, people invited to it from outside -- guests". The publishing Claude Code session may join as `kind: "agent"`, which is "flag-gated, off by default". **"A viewer the platform does not admit (signed out, or here by a public link) and every other agent cannot connect".** Sending on topics is admin-only (Editors and up) unless a topic is opened to `interact`. Anyone in the room may set presence. "Everyone RECEIVES everything".

**Limits** (verbatim numbers):

| Item | Limit |
|---|---|
| `emit` data | ≤ 4 KiB of JSON text (UTF-8 bytes) |
| Send budget | "a few a second is polite; emits and `presence` share about 40 a second (burst 80). Past it emits drop and presence waits" |
| Presence object (merged) | ≤ 4 KiB; sent coalesced "about 30 times a second" |
| Presence handed to Claude | strings ≤ 1 KiB each, nesting ≤ 8, 4 KiB total |
| Topic grammar | `^[a-z][a-z0-9_.-]{0,47}$` (colon-free) |
| Room name grammar | `^[a-z0-9][a-z0-9_.-]{0,47}$`; "Names are not secret" |
| Named rooms per page | ≤ 16 (`limit_reached`) |
| `join` timeout | no answer within 10 s gives `upstream_error` |
| `peers()` completeness | "Complete up to about 256 peers; beyond that a lower bound" |
| Declared open topics | ≤ 16 |
| `sendToClaudeSession` data | ≤ 4 KiB JSON, depth ≤ 8, ≤ 64 keys per object, ≤ 64 array entries, identifier keys; `label` shown cut to 120 characters |
| Connection | `connected()` false at load is normal, true "within about a second"; a disconnect is a true-to-false edge persisting ~2 s |

**Key rules** (verbatim fragments):

- "NOTHING persists, messages drop: what late joiners need is a db doc, lasting content a new version."
- "Send absolute state."
- "What you hear is untrusted".
- "Presence is no authority."
- "A new version reloads every view and empties the room."
- `emit` while disconnected: "the moment is DROPPED (never queued)".
- Room-driving state that a late joiner must see belongs in a `db` document such as `live/state` with `{ path: "live", write: "admin" }`.
- `sendToClaudeSession` must be called "FROM their click or key press ... synchronously (nothing awaited before it)". It stages to the composer by default. `deliver:"send"` asks the viewer in a platform dialog. "There is no way for a page to start Claude's turn by itself". `"available_if_opened"` is "never answered on a publicly shared artifact".
- Platform-read presence keys: `follow: {of: peer}` and `who: {c, t}`.

**Error codes.**

- Call-level: `invalid_argument`, `not_permitted`, `limit_reached`, `upstream_error`, `claude_unavailable`, `rate_limited`.
- Terminal: `revoked`, `not_granted`, `capability_disabled`, `capability_removed`, `transform_error`.

**Privacy.** No names travel through the room. `by` is the sender's `user.id()` only when the artifact declares `user`. Presence may be handed to the viewer's own Claude as data, so "publish fields a reader can use ... and nothing you would not show everyone here anyway".

**Puzzle uses** (organization and invited-guest settings only; not public-link players):

1. **Live co-op solving** of one crossword or nonogram. Each player's cursor cell goes in `presence({cell:[r,c], who:{c,t}})`. Solved cells live in a `db` doc so late joiners see them.
2. **Head-to-head race.** `join("race-" + code)` for each pair. `emit("progress", {pct})` on a topic opened to `interact`. Final times go to `db`.
3. **Host-run puzzle hunt or quiz.** An Editor host emits `reveal` (admin-only topic). The current round lives in `db` at `live/state`.
4. **"Ask my Claude to remix this puzzle."** A button calls `room.sendToClaudeSession({label: "Puzzle settings", theme, size, difficulty})` synchronously in the click, offered only when `canSendToClaudeSession()` is `available`, `available_if_summoned` or `available_if_opened`. This matches the "customize with your own Claude" template idea, but it is unavailable for public-link viewers (they cannot connect) `[inference: sendToClaudeSession "works while connected() is false", so this needs a probe]`.
5. **Spectator mode** using `presence({follow:{of: peer}})`.

---

### 2.5 `sample` (ask Claude from the page)

**Purpose.** "ask Claude from the published artifact, on the viewer's own Claude account". Each call is "independent and memory-less: Claude sees ONLY the `input` you pass ... It cannot browse, remembers nothing between calls, has no tools except the page functions you pass in `options.tools`, and there is no system prompt the page controls".

**Declare.** `capabilities: {sample: {}}`, or `{sample: {images: true}}` to send images. Declaring images makes the consent dialog tell viewers about them, and re-asks viewers who had allowed the page before images were declared.

**API** (verbatim signatures):

```ts
function sample(input: sample.SampleInput, options?: sample.SampleOptions): Promise<sample.SampleResult>;
namespace sample {
  function json<T = unknown>(input: SampleInput, options?: SampleOptions): Promise<T>;
  function limits(): Promise<SampleLimits>;
  type SampleInput = string | SampleMessage[];
  interface SampleMessage { role: "user" | "assistant"; content: string; }
  interface SampleOptions {
    onText?: (update: SampleTextUpdate) => void;   // {text: WHOLE answer so far, delta}
    signal?: AbortSignal;
    images?: Blob | Blob[] | FileList;
    modelTier?: ModelTier | "inherit";             // "default" | "complex" | "quick"
    model?: string;                                // only if the person asked for a specific model
    effort?: SampleEffort;                         // "low" | "medium" | "high"
    fast?: "auto" | false;
    cache?: boolean | SampleCacheOptions;          // {gcTime?, refresh?}
    tools?: SampleTool[];
  }
  interface SampleTool { name: string; description: string; inputSchema?: SampleToolInputSchema; execute(input: { [name: string]: unknown }, context: SampleToolContext): unknown; }
  interface SampleResult { text: string; truncated: boolean; modelTierApplied: ModelTier; modelApplied?: string; }
  interface SampleLimits { maxPromptBytes: number; images?: ImageLimits; tools?: ToolLimits; modelTiers?: (ModelTier | "inherit")[]; }
  interface ImageLimits { maxCount: number; maxInputBytes: number; mediaTypes: string[]; }
  interface ToolLimits { maxCount: number; }
  interface SampleError { code: SampleErrorCode; message: string; text?: string; reason?: "usage_limit"; }
}
```

Input rules: a string, or turns that start **and** end on `user`. There is no system role, so put standing instructions in a leading user turn. Quote: "put the instruction, the page's data and the output format you want in `input`."

`sample.json` parses tolerantly: the whole reply as JSON, else one fenced block, else the text from the first `{`/`[` to the last `}`/`]`. "nothing is validated at run time". A reply that fails to parse rejects `invalid_json` with the raw text in `e.text`, and is never cached.

**Consent and cost.** "A call that reaches Claude spends the VIEWER's own Claude usage, so the first call in a view asks the viewer to allow it; the call waits while they decide and a decline rejects `not_granted` for the rest of the view." "Consent is per call, not per `use()`". Call it "on an explicit viewer action ... or once at load with a prompt that is stable across loads — never from a loop or a timer".

**Who.** `[not stated]` per audience. One relevant line: "if this page comes from outside the viewer's organization, only a released model answers". That implies viewers from other organizations can call `sample` `[inference]`. Signed-out behaviour is `[not stated]`. `sampling_disabled` means "Claude is not available for this account or organization".

**Limits and latency** (verbatim numbers):

| Item | Value |
|---|---|
| Input | ≤ 256 KiB of text (`maxPromptBytes` 262144); `prompt_too_large` beyond |
| Concurrency | "A couple of calls run at once for a viewer, a few more wait their turn, and a flood rejects `rate_limited`" |
| `quick` latency | "a short prompt answers in a second or two"; tools "about a second per round" |
| `default` / `complex` latency | "the first text usually takes 5-60 s (up to two minutes for a long structured prompt)"; "each round is capped at about five minutes"; "a three-round call on the default tier commonly takes 30-90 s" |
| Cache | on by default; replay window 5 min (`gcTime` 300000); max 24 h (86400000); `cache:false` for chat or "Try another"; per viewer, per artifact, per browser |
| Images | ≤ `limits().images.maxCount` per call; downsized to ~1.2 MP; reject over 20 MB, 10,000 px a side or 64 MP; JPEG, PNG, WebP or GIF |
| Tools | name 1 to 128 `[A-Za-z0-9_-]`; description ≤ 1 KB; `inputSchema` ≤ 4 KB; result ≤ 32 KB; `context.signal` aborts after 150 s; "a handful of rounds"; tools calls never cached (`cache` other than `false` with `tools` gives `invalid_request`) |
| `modelTier` fallback | "The platform may serve a nearby cheaper tier when the viewer's plan lacks the one asked for" (see `modelTierApplied`) |

**Error codes** (grouped by the docs):

- Viewer action: `cancelled`.
- Page bug: `invalid_request`, `prompt_too_large`, `transform_error`, `queue_overflow`.
- Hide the feature: `not_granted`, `sampling_disabled`, `not_declared`, `capability_disabled`, `capability_removed`, `images_unavailable`, `tools_unavailable`.
- Tell the viewer and keep the control: `rate_limited`, `session_expired`, `image_rejected`, `refused`, `empty_completion`, `invalid_json`, `upstream_error`.
- "NEVER retry any code from a loop."

**Security.** "Text inside page data and tool results can influence which tools Claude calls next, so put anything destructive behind your own confirm step or make it undoable."

**Puzzle uses.**

1. **Hint button.** `sample` on `quick` or `default` with page tools `getGrid` and `getCandidates`. "Explain the next logical deduction without giving the answer." Show "Thinking..." and offer Stop.
2. **Themed content generation.** `sample.json("Reply with only a JSON array of 12 {word, clue} objects about <theme>...")` feeds a crossword or word-search generator. The page validates every field.
3. **Natural-language difficulty and theme tuning.** "Make it spooky and harder" becomes a validated `{palette, size, difficulty}` config. This is the in-page analogue of "ask your Claude to customize".
4. **Lenient riddle judge.** The model grades a free-text answer against the stored answer. Prefer `quick` and keep the decision in page code.
5. **Photo to puzzle** (`images:true`). A picked photo of a paper sudoku is transcribed into a grid, then verified by the page's own solver.

---

### 2.6 `tts` (text to speech)

**Purpose.** "speaks text to the viewer in a Claude voice and needs no microphone". "The platform, not the page, fetches and plays the sound; this page never receives it."

**Declare.** `capabilities: {tts: {}}`, which takes no options.

**API** (verbatim signatures):

```ts
function speak(what: string | Line[], options?: SpeakOptions): Promise<{ playedMs: number }>;
function add(what: string | Line[], options?: SpeakOptions): Promise<{ playedMs: number }>;
function stop(): Promise<void>;
function pause(): Promise<void>;
function resume(): Promise<void>;
function setRate(rate: number): Promise<void>;           // may be absent: t.setRate?.(r)
function soundButton(slot: Element | null, options?: { tone?: "light" | "dark" }): Promise<boolean>; // may be absent
function mute(): Promise<void>;
function onSound(handler: (e: { drawn: boolean; on: boolean }) => void): Unsubscribe;
function active(): boolean;
function voices(): Promise<Voice[]>;
function languages(): Promise<string[]>;                 // may be absent: t.languages?.()
function onState(handler: (e: { state: State; reason?: EndReason }) => void): Unsubscribe;
function onLine(handler: (e: { line: number; id?: string }) => void): Unsubscribe;
function onPosition(handler: (e: { ms: number; line: number; id?: string }) => void): Unsubscribe;
type Voice = "buttery" | "airy" | "glassy" | "rounded";
type State = "idle" | "starting" | "speaking" | "paused";
interface Line { text: string; voice?: Voice; rate?: number; language?: string; id?: string; }
interface SpeakOptions { voice?: Voice; rate?: number; language?: string; }
```

**Who and where.** `null` in "Safari, Firefox, the Claude mobile apps, the desktop app's pop-out windows and the Code tab's Artifacts pane, a viewer the platform does not admit, an artifact that someone outside its organization has edited, or a page that did not declare it". "Viewers outside the artifact's organization are never offered it (`null`), so they read the text."

**Consent and gesture.** There is no prompt: "a page they have clicked or typed in may speak". The viewer can turn it off in the artifact's Permissions menu. Rejections:

- `no_gesture`: before the first click or keypress, and for about 6 s after the viewer presses Stop or Escape.
- `busy`: while the platform uses the mic.
- `not_granted`: "hide your speaker control, do not retry on your own and do not say the text another way (the browser's own voice would override their choice)".

**Limits.**

- Text 1 to 2,000 characters per string or line, and ≤ 100 lines.
- Line `id` ≤ 64 characters.
- Rate 0.7 to 1.5, clamped.
- "lines that could never fit an hour's allowance" is `invalid_argument`. The hourly allowance is not quantified.
- A reading left paused "minutes, not hours" ends with `time_limit`.
- `onPosition` fires at ≤ ~10 events/s.
- On platform-button surfaces, a click-triggered `speak()` "waits up to 30 seconds for the viewer".
- "Starts are paced: hand over a paragraph or a turn per line, not a sentence per call."
- Markdown marks are dropped, and "HTML tags are read as written".

**Escape key.** While a reading is under way, an unclaimed Escape ends it. Call `preventDefault()` only on the Escape that closes the page's own menu.

**Error codes.** `invalid_argument`, `no_gesture`, `busy`, `stopped` (with `reason`), `rate_limited`, `not_granted`, `unavailable`, `upstream_error`. End reasons: `completed`, `stopped`, `replaced`, `viewer_stopped`, `interrupted`, `hidden`, `time_limit`, `rate_limited`, `not_granted`, `unavailable`, `upstream_error`.

**Puzzle uses** (organization viewers on Chromium desktop; always keep the text on screen):

1. Read the current clue aloud (crossword or riddle) for accessibility.
2. A story-puzzle narrator, with several voices as `Line[]` with named `voice`s.
3. An audio "listen and spell" word game. The text is on screen only after the answer, and still exists in the DOM for accessibility.
4. Speak the hint that `sample` returned, on request.
5. Announce "Level complete" with the time, only when the player enabled the speaker control.

---

### 2.7 `dictation` (speech to text)

**Purpose.** "the viewer speaks, the page receives their words as text". It uses "Anthropic's speech-to-text (the same service claude.ai chat's dictation uses)". The platform holds the microphone and shows its own "Listening" control.

**Declare.** `capabilities: {dictation: {}}`.

**API** (verbatim signatures):

```ts
function start(options?: StartOptions): Promise<void>;   // StartOptions { language?: string } e.g. "es", "es-MX"
function stop(): Promise<void>;
function active(): boolean;
function onPartial(handler: (e: { text: string }) => void): Unsubscribe; // replaces the last guess
function onFinal(handler: (e: { text: string }) => void): Unsubscribe;   // settled; append as is
function onState(handler: (e: { state: State; reason?: EndReason }) => void): Unsubscribe;
type State = "idle" | "starting" | "listening" | "finishing";
```

**Who and where.** `null` "outside a Chromium browser tab and the updated desktop app, which offers it only in its main window, beside a chat too". It is also `null` for "Safari, Firefox, the Claude mobile apps, ... a viewer the platform does not admit or whose browser's language dictation does not serve". "Viewers outside the artifact's organization are never offered it".

**Consent.** "The first `start()` asks the viewer once". The answer persists per artifact. `start()` must be called "straight from the viewer's click or key press (nothing awaited before it)". After `not_granted`, keep typing and do not ask again. `dismissed` may be retried on a later click.

**Limits.** "one listening session lasts at most 60 minutes". `rate_limited` is "shared with claude.ai's own".

**Error codes.** `invalid_argument`, `no_gesture`, `not_granted`, `dismissed`, `stopped`, `unavailable`, `rate_limited`, `upstream_error`.

**Unlisted names.** Docs mention a `permissions` capability (`state("dictation")`, `request(["dictation"])`) and a `speech` capability ("Prefer this over `speech`"). Neither is listed, and `describe_capabilities` answers "unknown capability" for both.

**Puzzle uses** (organization viewers on Chromium; always keep typing):

1. Speak the answer to a riddle or trivia puzzle.
2. A spelling-bee mode where the player says the word and the page checks the spelling.
3. Voice commands for a grid ("row three column five seven"), parsed by the page.
4. Hands-free word-chain or "say a word starting with..." games.

---

### 2.8 `downloads`

**Purpose.** "lets a published page offer a generated file to the viewer". "Frame code never downloads directly."

**Declare.** `capabilities: {downloads: true}`. Note that the value is `true`, not `{}`.

**API** (verbatim):

```ts
function save(request: SaveRequest): Promise<SaveResult>;
interface SaveRequest { filename: string; data: string | Blob | ArrayBuffer | ArrayBufferView; request?: string; }
interface SaveResult { status: "saved" | "delivered"; }
```

**Behaviour.**

- "The viewer usually sees a confirmation and may decline". "Where the platform allows it, one small file of a common type saved during the viewer's click or key in the page may skip the confirmation".
- "One undecided prompt at a time (first-wins)."
- "MIME comes from the extension".
- An `ArrayBuffer` is transferred (detached), so pass `buf.slice(0)` if you still need it.

**Extension allowlist** (verbatim): "`gif png jpg jpeg webp mp4 webm mov txt json md` and `docx pptx epub csv ttf html svg pdf xlsx zip fig ics mp3 m4a tif tiff otf woff2 psd ai sketch`". The platform may switch the second list off, which gives `extension_not_enabled`. A `mov` your own code encodes "is refused in claude.ai every time".

**Limits.**

- Filename: non-string or more than 512 characters gives `bad_request`. It is sanitized to ≤ 240 bytes of UTF-8.
- Ordinary saves have "no size limit", except more than 200 MiB in the Claude Android app.
- Export answers (`request` set) are limited to 32 MiB.
- "never cap, trim, or re-encode a download up front".

**Error codes.** `rejected_extension`, `extension_not_enabled`, `too_large`, `declined`, `rate_limited`, `bad_request`, `request_unknown`, `not_signed`, `host_unavailable` ("some Claude Android apps"), `unavailable`, and lifecycle codes.

**Who.** `[not stated]` per audience. `null` means unavailable, so hide the control.

**Puzzle uses.**

1. "Print this puzzle": a generated PDF, or a PNG from `canvas.toBlob()`, of the blank grid and its solution page.
2. Save a solved-grid share image (PNG).
3. Export or import a custom puzzle pack as `.json`, with a file input to load it back.
4. An `.ics` daily-puzzle reminder.
5. Export the board as `.svg` for print-and-play.

Without this capability, a page can only offer a Copy button (`[pages]`).

---

### 2.9 `comments`

**Purpose.** "wires a page's own commenting UI to the artifact's shared comment store". It is WRITE-ONLY: "nothing lists, reads, or edits threads. The shell shows every thread, so never build the page's own list."

**Declare.**

- `{comments: {composer_only: true}}` grants `openComposer`, `anchorFor` and `onSendToClaude`, with "Never asks for consent".
- `{comments: {}}` adds every write verb, "acting as the viewer under consent".
- `"customAnchors": true` in either form adds `customAnchors()`. Invented anchor names (canvas, WebGL, video) "need the full form".

**API** (verbatim signatures):

```ts
interface Comments {
  openComposer(target: { element: Element } | { range: Range }): Promise<{ opened: boolean }>;
  anchorFor(el: Element): Promise<Anchor>;
  create(opts: { anchor: Anchor; text: string }): Promise<{ threadId: string; commentId: string }>;
  reply(threadId: string, text: string): Promise<{ commentId: string }>;
  sendToClaude(target: { anchor: Anchor; text: string } | { threadId: string; text: string }): Promise<{ threadId: string; commentId: string }>;
  canSendToClaude(): Promise<"available" | "writers_only" | "no_session" | "off">;
  onSendToClaude?(listener: (req: { text: string; anchor: string | null; label?: string }, ctx: { signal: AbortSignal }) => { handled: boolean; reply?: string } | Promise<...>): () => void;
  resolve(threadId: string, resolved: boolean): Promise<void>;
  delete(threadId: string): Promise<void>;
  customAnchors(callbacks: CustomAnchorsCallbacks): Promise<CustomAnchors>;
}
```

`CustomAnchors` provides `compose(anchor, at, opts?)`, `open(id, at)`, `placed(map)`, `domAnchor(el, ev?)`, `exitMode()`, `release()` and `readonly areas: boolean`. Its callbacks are `mode(on)`, `threads(list)`, `reveal(id)`, `composing?(open)` and `move?(id, at)`.

**Who.** Full form: "Available only to the owner plus, on a plan with other members (such as Team or Enterprise), the members who can open the artifact (by default not those whose sharing level is view-only). Anyone else, such as a public-link visitor or a person invited by email, gets `null`." Composer-only per audience is `[not stated]`.

**Limits.**

- Text ≤ 4 KiB of UTF-8, with no control characters other than newline and tab.
- Anchor name ≤ 256 bytes.
- `label` keeps 128 bytes and `detail` keeps 512 bytes; both are ≤ 1024 UTF-16 units.
- The `threads` list holds ≤ 256 entries.
- An `onSendToClaude` reply is ≤ 500 bytes. A listener that has not answered after "about 130 seconds" means the comment goes to Claude.
- `move` must answer "within about two seconds".
- There is an artifact-wide thread and reply limit (number `[not stated]`): "do not write one thread per element".
- "@Claude" in comment text does NOT bring Claude in.

**Error codes.** `consent_required` (routine), `forbidden` (routine), `invalid`, `not_found`, `rate_limited`, `unavailable`, `upstream_error`, `claude_unavailable`, and lifecycle codes.

**Attributes.** `data-comment-target` (comment-mode clicks inside it anchor to that element) and `data-uncommentable`.

**Puzzle uses** (playtesting inside an organization):

1. A "Report a problem with this level" button calls `openComposer({element: levelCard})` (composer_only, no consent).
2. Canvas boards use `customAnchors` with anchors such as `"level-12/cell-4-7"`, so playtesters pin comments to exact cells.
3. `onSendToClaude` lets the page handle "make this level easier" itself (with `sample`) before Claude is brought in.
4. Designers review a puzzle pack, with one thread per level (not per cell).

---

### 2.10 `ui`

**Purpose.** It removes or relocates the platform's row of Share, Comment and who-is-here controls. Quote: "Declare it unasked for an app, tool or game, not a page to read".

**Declare.**

- `{ui: {claims: "all"}}` takes all three controls.
- `{ui: {claims: ["share"]}}` (or `"comment"`, `"people"`) takes only those. "the row goes when nothing is left in it. The platform still shows the artifact's labels."

**Tags** (no script needed): `<claude-header>` is a row holding the page's own content followed by any controls not drawn elsewhere. `<claude-share>`, `<claude-comment>` and `<claude-people>` draw one control each.

- Styling: `--claude-color`, `--claude-background`, `--claude-radius`, `--claude-height`, `--claude-font-family`.
- A tag wrapped around the page's own button drives that button. "put `hidden` on the tag".
- Tags "hide while not offered".
- "It needs a box, so don't give it `display: contents`".

**API** (verbatim):

```ts
function share(options: Options<Share>): Promise<Control>;
function comment(options: CommentOptions): Promise<Control<CommentPatch>>;
function people(options: Options<People>): Promise<Control>;
interface Options<State> { at?: HTMLElement; change(state: State | null): void; }
interface Control<Patch = { open: boolean }> { set(patch: Patch): Promise<void>; release(): void; }
interface Share { action: "share" | "export" | "copy"; access?: "owner" | "users" | "org" | "public"; label: string; description?: string; open: boolean; disabled?: string; badge?: string; }
interface People { faces: { claude?: true; color?: string; name?: string; initials?: string; photo?: string; }[]; total: number; label: string; open: boolean; }
```

Opening a control "needs the viewer's own click or key press". `People` is "Null while nobody else is here, and for a public link's visitor."

**Puzzle uses.**

1. `claims: "all"` with a `<claude-header>` that holds the game's title, score and moves, followed by the platform controls. The game gets the whole frame.
2. A "Challenge a friend" button wrapped in `<claude-share hidden>` opens the platform Share sheet.
3. `<claude-people>` shows faces in a co-op lobby.
4. Hide the comment control during play and show it on the level-select screen.

---

### 2.11 `assets`

**Purpose.** It stores uploaded files for this artifact and returns durable ids. Accepted types: image, SVG, video, PDF, font, CSS, JS, CSV, Markdown, JSON, text. **No audio.**

**Declare.** `capabilities: {assets: {}}` (Editors and up only), and also declare `db` to store the ids. `{assets: {upload: "interact"}}` lets organization Contributors upload "where enabled"; it is "not switched on everywhere yet".

**API** (verbatim):

```ts
interface Assets {
  upload(blob: Blob, options?: { type?: string }): Promise<{ id: string; url: string; sizeBytes: number; contentType: string }>;
  list(): Promise<{ assets: Asset[]; usage: { files: number; bytes: number; maxFiles: number; maxBytes: number } }>;
  delete(ref: string): Promise<{ deleted: boolean }>;
}
interface Asset { id: string; url: string; contentType: string; sizeBytes: number; createdAt: string; }
```

**Rules.**

- "Store the `id` in `db` rows as the durable pointer". Display with `"/_blob/" + id`, "the one root-relative path the platform serves".
- SVG displays only through `<img>` or CSS. It is "sanitized on upload" (scripts, `<style>`, animation elements and more are removed).
- Text types must be exact MIME types in valid UTF-8.
- With `upload:"interact"`, a page must "never run one as code ... load one as a stylesheet ... or insert its text as HTML".
- `delete` is "IRREVERSIBLE and artifact-wide".

**Limits.**

- 32 MiB per file; SVG 2 MiB.
- Per-artifact `maxFiles` and `maxBytes` exist in `usage`, but the numbers are `[not stated]`.
- Accepted set: png, jpeg, gif, webp, svg+xml, mp4, webm, pdf, woff2, woff, ttf, otf, text/csv, text/markdown, application/json, text/plain, text/css, text/javascript.

**Who.** Editors and up, including an outside Editor (who deletes only their own). Contributors only under `upload:"interact"`, organization members only, and "their files show only in the organization". For display, "one outside the owner's organization may be refused an asset". A Contributor's upload "is served only to members of the owner's organization who open the artifact signed in".

**Error codes.** `invalid_request`, `too_large`, `unsupported_type`, `quota_or_state`, `not_uploader`, `rate_limited`, `upstream_auth`, `capability_disabled`, `store_unavailable` (retry once), `upstream_error`, and lifecycle codes.

**Claude-side.** `upload_asset` (≤ 25 files, ≤ 64 MiB a call) and `list_assets` / `read_asset` / `copy_asset`. Upload "must declare the assets capability" on the live version.

**Puzzle uses** (mostly for the copy owner):

1. **Picture jigsaw or sliding puzzle from the owner's own photo.** Upload once, store the id in `db`, and render from `/_blob/<id>`. Public outsiders "may be refused an asset", so this needs a probe.
2. A custom sprite sheet or background art for a remixed template.
3. A custom display font (woff2) for a themed edition.
4. A large word list (CSV or JSON) for word games, uploaded by the owner. A file shipped with `publish_files` is simpler for template content.
5. Organization team wall: Contributors upload photos for a "guess the colleague" picture puzzle (`upload:"interact"`, organization only).

**Template guidance `[inference]`.** Content that ships with the template (sprites, sounds, word lists) should be the artifact's own files published with `publish_files`, not assets. Assets are for content added after publishing. Audio must be a file or a `data:` URI.

---

### 2.12 `mcp` (the viewer's connectors)

**Purpose.** "lets a page call the viewer's claude.ai connectors ... calls use the viewer's credentials, never exposing tokens."

**Declare.** `capabilities: {mcp: {servers: [{server: "<display name>", tools: ["<tool>"]}]}}`. `server` is the connector's display name, or `host:NAME` for a local MCP server on the viewer's device (Claude app only, owner only "for now"). "Keep the manifest minimal: a viewer-consented grant".

**API** (verbatim signatures):

```ts
function callTool(server: string, tool: string, input?: unknown, options?: CallToolOptions): Promise<CallToolResult>;
function watchTool(server: string, tool: string, input: unknown, handler: (ev: WatchEvent) => void, options?: { cache?: { staleTime?: number; gcTime?: number }; refetchInterval?: number }): Unsubscribe;
function invalidate(server?: string, tool?: string, input?: unknown): Promise<void>;
function listTools(server?: string): Promise<ListToolsResult>;
function server(name: string): Promise<ServerHandle>;
function describeTool(server: string, tool: string): Promise<ToolDescription>;
interface CallToolResult { content: ContentBlock[]; structuredContent?: unknown; payload?: unknown; cache?: { storedAt: number; revalidating: boolean }; }
type WatchEvent = { type: "data"; result: CallToolResult } | { type: "error"; error: McpError };
interface McpError { code: McpErrorCode; server?: string; message: string; retryable?: boolean; retryAfterMs?: number; result?: unknown; }
```

**Who.** "outside viewers get `null`". Host servers are owner only. Consent is per connector, readable through the `permissions` capability's `"mcp:<server>"` names. That capability is unlisted (see 2.7).

**Limits.**

| Item | Value |
|---|---|
| Watches per view | 64 |
| `refetchInterval` | floor about 30 s |
| Cache | `staleTime` and `gcTime` capped at 7 days |
| Tool input | 1 MiB |
| `FileArgument` | ≤ 16 MiB |
| `retryAfterMs` | clamped to 60 s |
| Reply budget | about 130 s, then `upstream_error` |
| Oversized answers | `response_too_large` |

**Error codes.** `needs_reauth`, `server_not_connected`, `selection_required`, `server_not_found`, `server_unavailable` (retryable), `not_in_manifest`, `blocked_by_policy`, `self_only`, `approval_required`, `tool_error`, `bad_request`, `cancelled`, `response_too_large`, `rate_limited` (reserved), `upstream_error`. Lifecycle: `not_granted`, `capability_disabled`, `capability_removed`, `transform_error`, `held_export`. Top-level only: `consent_required`, `user_changed`.

**Notable.**

- A page that declared `db` can reach Claude's own `artifacts_data` server (`kind: "artifact"`) through `mcp.server("artifacts_data")`, with no manifest entry and no consent.
- Claude Docs from a page: it can only "`read` the Claude Sheets its VIEWER can open, and create a NEW Doc they own with `batch`".
- The artifacts connector works from a page only on the page's own artifact (`self_only`).

**Puzzle relevance.** Low for public templates, since outsiders get `null`.

1. An organization "puzzle of the day" that reads a team Sheet of custom clues through Claude Docs `read`.
2. A "Save my results as a Doc" button (Claude Docs `batch` create, on an explicit click).
3. Add a daily-puzzle reminder to the viewer's calendar connector.

---

### 2.13 `files` (a Claude Code project's files)

**Purpose.** It reads a Claude Code project's files as the viewer.

**Declare.** `capabilities: {files: {project: "chan_..."}}`, "only when you know the project's id". "Only project members can publish an artifact declaring files."

**API** (verbatim):

```ts
function list(options?: { path?: string; recursive?: boolean; cursor?: string }): Promise<{ entries: Entry[]; cursor?: string }>;
function read(path: string, options?: { offset?: number; length?: number }): Promise<{ bytes: Uint8Array; size: number; revision: string }>;
function download(path: string): Promise<{ status: "saved" }>;
function asSampleTools(): Promise<SampleTool[]>; // list_project_files, read_project_file (~12 KB per call)
interface Entry { path: string; isDirectory: boolean; size: number; createdAt?: string; }
```

**Who.** `null` for "a viewer outside the organization". A member who cannot open the project's files gets `not_found`. A member who can is asked once.

**Limits.**

- `list` returns ≤ 500 entries per page.
- `read` returns ≤ 25 MiB (26214400 bytes) per call.
- `download` handles ≤ 512 MiB, or about 210 MB on Android. Some types (`.exe`, `.js`, `.bat`) are refused.
- New or just-edited files "can lag a few seconds".

**Privacy.** "Don't copy file contents into the artifact's data, assets or versions unless the user asks: anyone it's shared with can read them."

**Error codes.** `not_found`, `not_granted`, `changed`, `rate_limited` (with `retryAfterMs`), `too_large`, `declined`, `bad_request`, `unavailable`, and lifecycle codes.

**Puzzle relevance.** For internal tooling only, never for public templates.

1. A private QA dashboard that loads generated puzzle packs from the @puzzle Claude Code project and runs the solver on each.
2. A difficulty-calibration viewer that reads solver logs.
3. `asSampleTools()` lets `sample` browse generator output and summarize difficulty outliers.

---

### 2.14 `desktop`

**Purpose.** It lets the person "install this artifact as a desktop app from the Claude desktop app, with its own window and icon". Inside that window it adds menus, an icon, and (permission-gated) files, processes, a terminal, floating windows, global shortcuts, notifications and a menu-bar or tray item.

**Declare.** `capabilities: {desktop: {}}`, plus an in-HTML manifest that lists permissions:

```html
<script type="application/json" id="claude-artifacts-manifest">{"permissions": ["notifications", "menu-bar"]}</script>
```

The permissions are `"full-access"`, `"overlay"`, `"shortcuts"`, `"notifications"` and `"menu-bar"`. "One that is not listed there is refused without asking the person".

**API outside the app window.** Only `install`. Test `desktop?.fs`, then use `install.state()`, `install.request()` and `install.open?.()`.

```ts
interface Install { state(): Promise<"available" | "installed" | "unavailable">; request(): Promise<"installed" | "cancelled" | "unavailable" | "failed">; open?(): Promise<"opened" | "cancelled" | "unavailable" | "failed">; }
```

**API inside the window.**

- Modules: `permissions`, `window`, `Menu`, `app.dock`, `fs`, `childProcess`, `pty`, `os`, `shell`, `screen`, `globalShortcut`, `notification` and `tray`.
- The full typed surface is in the `desktop` answer. Key signatures: `notification.show({body})` (≤ 300 characters), `tray.set({icon?, iconIsTemplate?, title?, toolTip?, menu?, click?})`, `globalShortcut.register(accelerator, cb): Promise<boolean>`, `app.dock.setIcon(pngDataUrl)`, `app.dock.setBadge(text)` (≤ 24 characters), `window.setOptions(WindowOptions)`, `window.place(placement)` and `window.print()`.
- Errors are `Error`s whose message starts with an errno-style code: `ENOENT`, `EINVAL`, `EPERM`, `EAGAIN`, `ENOSYS`, `ENOTSUP`, `EBUSY`, `ECANCELED`, `ESRCH`, `EEXIST`, `EISDIR`, `EFBIG`.

**Who.**

- `null` for signed-out visitors, for orgs or people with desktop apps off, and for top-level pages.
- "A signed-in person from another organization who opens the artifact by its public link or an invitation gets the same result as a member ... though `"full-access"` is usually refused".
- `"full-access"` needs "an artifact of the person's own organization that no one outside it has written in, or, for outsiders, one written only by an owner Anthropic has approved".

**Limits.**

- 32 shared slots for processes, shortcuts, menus and the tray item.
- Icon: a square PNG of 16 to 1024 px, under 256 KB.
- App name: the `<title>` cut to 50 characters.
- Tray title ≤ 30 characters, tooltip ≤ 100.
- Global shortcuts need two or more modifiers. Windows and Wayland add restrictions.
- An Allow lasts until a newer published version loads, then the page asks again. A "Don't allow" holds for every version.
- Web APIs inside the app window: `getUserMedia`, geolocation (if declared in the capability list), `clipboard.writeText` after a click, Web Audio. Refused: `readText`, wake locks, idle detection.

**Puzzle uses** (for owners or organization members who install; not for public discovery):

1. A **menu-bar daily puzzle** (`menu-bar`) showing the streak in the title, where clicking opens the window.
2. A **daily reminder notification** (`notifications`), such as "Today's puzzle is ready".
3. A **global shortcut** (`shortcuts`), for example `Alt+Shift+P`, to pop up a quick mini puzzle.
4. A **floating mini-puzzle widget** (`overlay`: `frame:false`, `alwaysOnTop`).
5. A **Dock badge** with the number of unsolved puzzles. A custom icon drawn on a canvas.

---

### 2.15 `self`

This is the former name of `artifact`, renamed at 0.2.0. Quote: "Both spellings resolve permanently". "Do not use it in new pages: declare `capabilities: {artifact: {}}` and obtain the namespace with `await claude.use("artifact")`".

---

## 3. Runtime contract versioning

- The current contract is **0.2.109**. Every `describe_capabilities` answer starts with `Runtime contract 0.2.109`. `[cap-common]`
- Each artifact carries a contract version. `describe_capabilities(slug)` returns docs "at that artifact's runtime-contract version" (tool description: "An artifact of the user's the answer is for: it is then given at that artifact's runtime-contract version. Omit for a new page.").
- The version is readable through `read_declaration` ("its runtime-contract version and each capability") and `get_artifact` ("runtime-contract version").
- Setting it:
  - `publish_version` and `publish_files` take an optional `contract` in MAJOR.MINOR.PATCH form: "Leave it out to keep the current one. Pass one only when the user asks for a different version, or this server's answer says to."
  - A yanked contract: "If the publish is rejected because the contract is yanked or out of the supported window, republish with an explicit "0.0.0" to clear the contract — omitting the argument is not a reliable recovery (the server may carry the stored contract forward, repeating the rejection)." `[tool:publish_version]`
  - `declare_capabilities`: "A page with no runtime-contract version gets the current one, which the result names." `[tool:declare_capabilities]`
- Evidence of breaking changes within 0.x:
  - `self` was renamed to `artifact` "at 0.2.0".
  - `sample`'s "0.2 `sample({prompt})` object form lands here" as `invalid_request`, because "the prompt goes first now".
  - `artifact.edit` and `sync` are deprecated.
  - `consent_required` on `artifact` is legacy.
- Two layers can lag. The in-frame **runtime** may predate a method (`capability_removed`, or a `TypeError` when called). The surrounding **shell** may be older: "Older shells ignore this option", or an older shell reports `bad_request` "unknown method". Pages feature-detect members (`"metadata" in artifact`, `t.setRate?.()`) and branch on codes, never on version numbers.
- `[not stated]`:
  - what the "supported window" is
  - whether published pages are ever migrated
  - whether "Make your own" copies keep the source's contract or get the current one
  - whether `window.claude` exposes its version to page code

---

## 4. Open questions only hands-on probes can answer

Each item names the probe that would settle it. P = public-link view from a second, outside account. S = signed out. O = owner. M = organization member, if available.

### 4.1 Frame, CSP and web APIs

1. Are `'unsafe-eval'` (`new Function`, `eval`) and `'wasm-unsafe-eval'` (`WebAssembly.instantiate`) allowed? (Probe: try both, report exceptions.)
2. Does `fetch('./puzzles.json')` of the artifact's own file work on every surface (web, desktop, iOS, Android, Explore)? What latency and caching?
3. Is `<audio src="sfx.mp3">` from the artifact's own files allowed, or only `data:`/`blob:`? Does `AudioContext` need `resume()` inside a click on each surface? What is the first-sound latency?
4. What is the frame origin (per artifact, per version, shared)? Is `localStorage` partitioned per artifact? Does it survive a republish (docs say yes), a "Make your own" copy, the iOS app and the Android app? What are the IndexedDB quota and `navigator.storage.estimate()`?
5. Is `crypto.getRandomValues` / `crypto.randomUUID` / `crypto.subtle` available (secure context)? Are `BroadcastChannel`, `SharedArrayBuffer` and `crossOriginIsolated` available?
6. Do Web Workers from `blob:` and from own `.js` files actually work, and does `OffscreenCanvas` in a Worker work?
7. Canvas 2D, WebGL and WebGL2 availability, frame rate, and `devicePixelRatio` on mobile frames. Is `requestAnimationFrame` throttled when the frame is off screen or the panel is hidden?
8. Keyboard: does the frame get key events before a click? Do arrow and space keys scroll the host page? Is focus trapped?
9. Touch and pointer: pointer events, `touch-action: none`, pinch-zoom and pull-to-refresh interference in the iOS and Android apps, long-press menus, `user-select`.
10. Which "refused or ignored" APIs fail silently and which throw: `alert`, `navigator.vibrate`, the Gamepad API, `screen.orientation.lock`, the Wake Lock and Notification APIs?
11. Fullscreen and pointer lock from a click: on which surfaces do they work?
12. `navigator.clipboard.writeText` from a click on web, desktop, iOS and Android.
13. Does `<dialog>` with `showModal()` work? (The tts docs mention a "modal <dialog>", which suggests yes.)
14. Does `prefers-reduced-motion` pass through? Is `data-theme` set at load, and does it change live?
15. What frame width and height does the page get beside a chat, in the Explore gallery card or preview, as a full page, and in mobile apps? Is height fixed or content-driven? Does `height:100%` fill the frame?
16. Google Fonts `@import` vs `<link>`, and does `font-display` work? Inline `data:` font size cost?

### 4.2 Hash, URL, sharing and gallery

17. Does `#level-12` survive Share's Copy link, the Explore gallery URL and "Make your own"? Does `hashchange` fire when the host changes it?
18. What does "Make your own" copy: files, the declaration (capabilities), db rules, db data, assets, thumbnail, `claude:search`, the contract version? Does the copy's owner become `isOwner() === true`? (Roadmap claim: copies from the public gallery carry no saved data.)
19. Does Explore read `claude:search`? Do thumbnails from `<link rel="artifact-thumbnail">` show in Explore? What happens for `db` pages without one?
20. Outside-organization review: how long does it take after publish, and how is a failed review visible to the owner? Where exactly is the "several hundred `data:` URIs" threshold?
21. Does `ui: {claims: "all"}` change what Explore viewers see? Which platform chrome remains?

### 4.3 Capabilities by audience (the matrix in 2.0.5 needs every `?` filled)

22. For P and S: what does `claude.use(name)` resolve for each capability (`null` or a namespace), and how long does `null` take (docs: up to 60+ s)?
23. `db` as P: does `get` of a shared doc work? Does `set` reject with `invalid_argument`? What does `user.can("data.write")` return (expected `null`)?
24. `user` as P: does `id()` return an id? What do `me().name` and `me().color` return? Is `guest` true?
25. `sample` as P and S: available? What do the consent dialog and per-viewer rate limits look like? What does each tier cost in quota? What is the measured latency for `quick` and `default`?
26. `downloads` as P and S: available? Is the confirmation skipped for a small PNG saved in a click?
27. `room` as P: confirm it cannot connect. Does `sendToClaudeSession` and `canSendToClaudeSession` still answer there?
28. `tts` and `dictation` as O on Chrome desktop: confirm they work. On Safari and the mobile apps: confirm `null`.
29. `comments` composer_only as P: `null` or working?
30. `assets` display as P: is `/_blob/<id>` for an owner upload served to an outside viewer?

### 4.4 Limits and performance

31. Real thresholds for `artifact.publish` `too_large` and `limit.max` files, `db` per-viewer write rate, `room` delivery latency, the per-artifact asset quota (`usage.maxFiles` / `maxBytes`), and the tts hourly allowance.
32. DOM performance with 400 to 900 grid cells (nonogram, word search) on iPhone and Android in the Claude apps. Canvas vs DOM for big grids.
33. Republish behaviour: does `window.claude.hot` snapshot and restore actually run? What size limit applies to the snapshot? What counts as a "quiet moment"?
34. Memory and CPU budget of a long-running Worker solver in the frame. Does it get killed when the panel is hidden?
35. Does the page get `visibilitychange` when the Claude panel closes or the tab is backgrounded, so the game can pause its timers?

---

## Appendix A. The `claude.use` boot skeleton implied by the docs

This was written from the docs and has not been run. Probes must verify it.

```js
{
  let state;
  function loadLocal(){ try { return JSON.parse(localStorage.getItem("pz.v1") || "null"); } catch { return null; } }
  function start(hotData){
    // 1) Render the whole single-player game first; hot snapshot wins, then local save, then a fresh game.
    state = (hotData && Object.keys(hotData).length ? hotData : null) ?? loadLocal() ?? newGame();
    render(state);
    lightUp();
  }
  // Boot form quoted from [design]/[editorial]:
  window.claude?.hot?.snapshot(() => state);              // state must be plain JSON
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});

  // 2) Light up capabilities later; never block on them (null can take 60+ s).
  async function lightUp(){
    const use = (n) => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
    const [user, db] = await Promise.all([use("user"), use("db")]);
    const uid = await user?.id();                          // needs capabilities {user:{}}; null: no private subtree
    if (db && uid) attachCloudSave(db, uid);               // else keep localStorage only
    if ((await user?.isOwner()) ?? false) showEditor();
  }
}
```

`newGame`, `render`, `attachCloudSave` and `showEditor` are placeholders. Unverified points: whether `hot.ready` calls `start` once with `{}` on a fresh load, and whether `snapshot` may be registered before `ready`.
