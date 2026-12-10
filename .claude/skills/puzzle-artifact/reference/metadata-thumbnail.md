# Metadata and thumbnail: what the gallery sees

Sources: `research/SYNTHESIS.md` §7 checks 62-68 (and 52 for order), `research/synthesis/digest-platform.md` (CAP 1.9,
TYP B6, thumbnail facts), `research/synthesis/gap-4.md` (screenshot loss for large pages, U19), `research/craft/brightloom.md`
§7 lessons 13-15, `research/craft/global-exemplars.md` P1, W01. Script: `scripts/meta-check.mjs` (prints the card).

## 1. The four surfaces

| Surface | Rule | Check |
|---|---|---|
| `<title>` | 2-4 words, sentence case, **the coined name only** ("Lantern Beds", "Shade count"). No dash, colon or explainer. Same string as `CONFIG.text.title` | ★62 |
| Header subtitle (`CONFIG.text.subtitle`) | The plain genre or goal line ("Shade tiles until every number is right"); ≤45 chars if it is the instruction before play | 62, C03 |
| `<meta name="claude:search">` | Right after `<title>`. 2-4 plain sentences, <600 chars: what it is (name it), what you do (a verb), how it looks (board, material, colour), generic genre names. No third-party names, no "like X", no URLs, no private facts (people, teams, emails, towns), no AI-first framing. Update it on **every** edit that changes the game | ★63, 11 |
| Profile/collection description | 1-2 sentences, consistent with `claude:search`, generic genre only, no AI-first framing. Not in the file: put it in the report for the owner | 68 |

Template for `claude:search`:
> "<Name> is a <size/length> <genre> puzzle <where/what world>. <What you do, one sentence with the rule>. <How it looks
> and plays: material, light/dark, touch/keyboard/screen reader>."

Example (template page): "Shade count is a small logic puzzle on a five-by-five grid of tiles. Each number says how
many shaded tiles sit in its three-by-three block, itself included; tap or drag to shade tiles until every number is
right, with a new board every day. It plays with mouse, touch, keyboard or screen reader, in light and dark themes."

Translated remixes translate `<title>`, `claude:search`, `CONFIG.text` and the subtitle together (REMIX request 3).
Themed remixes (a holiday, a team) change the metadata only if the content changed; a colour-only remix leaves it alone.

## 2. The thumbnail is the start position (★64)

- **Single file, no `thumb.png`.** Multi-file artifacts failed for signed-out viewers in the emulator ("Couldn't load this
  Artifact"); the gallery's automatic screenshot of the first frame is the only thumbnail (brightloom 13; digest-platform
  vehicle row). A page that uses `db`, or a "very large" page (threshold unknown, U19), gets **no** automatic screenshot:
  keep the page small and do not declare `db` for gallery editions.
- **First frame = poster.** Before any interaction, in light **and** dark, the frame shows the board, the title and a
  readable goal line. No spinner, splash, dialog, empty state, tutorial modal or cookie-style overlay. Seeded content, so
  every load (and the gallery screenshot) shows the same composed board (P1, W01; C01).
- **Readable at card size.** View the 390 and 1240 first-frame screenshots as if ~400 px wide: the board and title must
  read; essential text must not fall below ~10 px at card size (brightloom 15). One saturated focal subject (the board);
  neutral chrome.
- **Gift and reveal templates** show a neutral poster, never the answer or the twist; nothing in the first frame, title,
  `claude:search` or share text spoils the story (story.md §3).
- **Anon first visit** shows the platform banner above a shorter frame (711 px at 360 wide in the emulator); the board
  must still be in view there (#35).
- If a thumbnail file ever becomes safe (after human test U1), the research spec is: 1200×630, ≤1 MB, ≤2048 px a side,
  tag in the first 8 KB, real UI re-staged, content centred with ≥230 px side margins so 4:3 and square crops survive,
  a dark variant (brightloom 14; digest-platform). Until then: no file.

How to check: `emu-qa.mjs` writes `<label>-<viewer>-<theme>-<width>.png` right after ready and before any input; those
are the first-frame shots. `meta-check.mjs <page> --shots <dir>` lists them; open each with the Read tool.

## 3. Share text (★66), identity (65) and provenance (67)

- Share is opt-in from the result card, non-modal, spoiler-free (no letters, numbers or positions of the answer),
  URL-free by default, using the contrast glyph set, with title, number, lane, time and an honest help count:
  `Lantern Beds #39 · Thu 11 Feb · Standard 4:12 · no hints · ◆◆◇`. `PZ.shell.shareText` builds it and returns an
  `.alt` for screen readers. Copy happens inside the click with a selectable fallback.
- A visible puzzle id or number, the date and a credit; links and codes rebuild the same board after a release (codes for
  generated layouts carry the layout itself, not only a seed).
- One honest provenance sentence in Help, e.g. "How these are made: every board is generated in your browser from a seed
  and checked by a solver, so each has exactly one answer." Lab items show their review date.

## 4. Report block for the owner

The final report (SKILL.md step 9) includes the card exactly as `meta-check.mjs` prints it:

```
title         <2-4 words>
subtitle      <genre/goal line>
claude:search <2-4 sentences>
description   <1-2 sentences for the profile/collection>
share sample  <one line>
title search  owed: USPTO + TMview, classes 9/16/28/41/42, "<coinage>" (unattended runs cannot search)
thumbnail     <paths of the light and dark first-frame shots at 390 and 1240>
```
