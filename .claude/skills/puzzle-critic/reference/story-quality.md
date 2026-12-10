# Story quality checks (S01-S22)

Derived from `research/craft/narrative-puzzles.md` (§1 TL;DR, §4 writing rules, §5 architecture; read 2026-12-10).
Apply them when the page has any story: a `story` key, per-puzzle `beats`, a hook or solve line, clue lines that are
prose (deduction), a gift message, or a meta reveal. A page with no story gets only S01 (voice of all copy) and S21.
**must** = blocks GO; **stretch** = counted. Evidence: read `CONFIG` (story, beats, text), play to the win, read the
journal, and check the first-frame screenshots and share text for spoilers.

To count words and characters, run in the page folder:
`node -e 'const h=require("fs").readFileSync(process.argv[1],"utf8");const m=/<script id="config">([\s\S]*?)<\/script>/.exec(h);const vm=require("vm");const c=vm.createContext({});vm.runInContext("window=globalThis;"+m[1],c);const C=c.CONFIG;const w=s=>String(s).trim().split(/\s+/).filter(Boolean).length;const items=Object.values(C).find(v=>Array.isArray(v)&&v.some(x=>x&&x.beats))||[];for(const it of items){console.log(it.id,"hook",w(it.hook||""),"words",(it.hook||"").length,"chars");for(const b of it.beats||[])console.log("  ",b.id,b.on,b.key||"",w(b.text||""),"words",(b.text||"").length,"chars")}' index.html`

| # | Check | Pass threshold | Level |
|---|---|---|---|
| S01 | Voice | Plain present tense, second person for the player, verb first; British spelling; no exclamation marks, no emoji; never "AI", brain or health claims, "genius" or "fail"; never claims a generated puzzle was hand-made; "with help" after help (§4.1) | must |
| S02 | The solve is the story event | Every beat keyed to a puzzle state (start, unit, progress, node, mistake, hint, idle, solved, revealed, return), never a timer or a bare Next (§1.1) | must |
| S03 | Nothing to read before the first puzzle | First screen = board + hook line ≤12 words; no intro wall (§1.2) | must |
| S04 | Length caps | Title 2-4 words; hook ≤12 words/≤70 chars; intro ≤40 words/≤240; inline note ≤90 chars; clue line ≤92; beat card ≤60 words/≤320; ending ≤80 words over ≤2 cards; recap ≤25 words; buttons ≤18 chars verb first; ≤450 story words per 10-min episode (clues excluded), ≤40 per 3-min daily (§4.2) | must |
| S05 | Hook quality | A concrete place or object plus one oddity, present tense; no question at the player, no superlative, never the twist (§4.3) | must |
| S06 | Pacing | First solve-earned beat by 1:00; 3-5 escalating beats; the open question deepened at about two-thirds; never two cards in a row without play (except the ending) (§4.3) | stretch |
| S07 | Reveal planted twice | ≥2 earlier lines read differently after the reveal; you can write the player's "I should have realised" sentence (§4.4) | must if there is a twist |
| S08 | Show, then tell, at the solve | The board or scene changes first, then ≤2 cards; no mid-puzzle answer; no new character at the reveal (§4.4) | must if there is a twist |
| S09 | No spoilers outside | Twist and ending absent from title, `claude:search`, first frame, share text (★64, ★66) (§4.4) | must |
| S10 | Ending | Closes the hook's loop, returns to the opening image, one feeling, one soft door, one thing to do; after Reveal a quieter "with help" ending, no celebration; no loss copy (§4.5) | must |
| S11 | One register | Mood or warm humour, not both; no humour in hints or errors; no puns that break in translation; no in-jokes about other games (§4.6) | stretch |
| S12 | People | Names from many cultures, never ethnicity as the trait; no phonetic accents; disability, illness, age, body never the twist, clue or villain (§4.7) | must |
| S13 | Family-safe, fictional | House content all-ages (no murder); fictional places; no real people, brands, institutions or towns; quotes only public-domain (§4.7) | must |
| S14 | Marks in story strings | name-lint clean on every story string; never Clue/Cluedo/Murdle; no "X-style"; deduction UI is not a slotted scroll, fate book or clip archive (§4.7) | must |
| S15 | Skip and turn off | "Skip story" on every card; a Story setting full/short/off; text kept in a "Story so far" journal (§4.8) | must |
| S16 | Cards and announcements | Cards are dialogs (focus to heading, Esc/Continue closes); inline notes in the polite live region once; no auto-advance, no typewriter (§4.8) | must |
| S17 | Reduced motion and alternatives | Scene changes ≤150 ms crossfade or snap; each story-bearing scene change has a one-sentence alternative in `CONFIG.text` (§4.8) | must |
| S18 | Safe rendering | Story text rendered with `textContent`; `~~word~~` → `<s>` with hidden "crossed out:"; no HTML strings (§4.8, ★57) | must |
| S19 | Separation | Solvers, generators and graders never read `story`/`beats`; `story.mode: "off"` gives the identical puzzle; selfTest passes in full, short and off (§5.1) | must |
| S20 | Validation | A story fault (bad `who`, unknown `key`, over-long beat) produces a "CONFIG.path … Fix: …" message, plays story-off for viewers and lands in `__qa.errors` (§5.3) | must |
| S21 | Copy voice everywhere | Even without a story: win title, toasts, errors and help follow S01; errors say what to do next (game-feel copy voice) | must |
| S22 | Worth reading | A specific, surprising detail per beat (an object, a habit); characters have one verbal habit; the ending lands a feeling a tester can name in one word | stretch |

Score story as `musts passed / musts applicable` plus stretch count. Any must failure goes into the top-10 fixes with the
exact CONFIG path and a rewritten line that fits the cap.
