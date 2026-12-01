# How to write a tip for the Leonida Field Guide

The app is a personal GTA VI (released 19 Nov 2026) tips website. Each tip is one JSON file in `src/data/tips/<id>.json`.
The schema is `Tip` in `src/types.ts`. Read it, plus these two finished examples:
- `src/data/tips/luxury-watches-34.json` (checklist tip built from video chapters)
- `src/data/tips/chapter-1-barn-18k.json` (fully written step-by-step tip)

## Source material
Raw research lives in `research/raw/*.json`. Each file has `videos[]` with `id, url, title, channel, publishDate, description, chapters[]`.
This is ONLY metadata (titles, descriptions, chapter timestamps). We cannot see the video picture or hear the audio.
- You may use `node scripts/yt-collect.mjs "<query>" 5` (prints JSON to stdout) to research a gap. Save anything useful under `research/raw/<name>.json`.
- Ignore videos published before 2026-11-18. They are pre-release speculation.

## Hard rules
1. **Never invent facts.** Every name, location, number, price, reward and chapter must come from a title, description or chapter list in the research. If you don't know where something is, say the video shows it and set `"detail": "video"` and `video.start` to the timestamp. A wrong tip is worse than no tip.
2. **Be careful with low-quality sources.** Some channels are clickbait or keyword-stuffed (descriptions full of unrelated keywords), or look AI-generated. Prefer facts that appear in two or more independent creators, or in an established creator's own chapter list or description. Skip claims that seem dubious or come from a keyword-stuffed description. Skip money "glitches" that need exploits that could get patched or corrupt saves. Legit "money method" tips are fine.
3. **Rewrite in your own words.** Never copy a description sentence for sentence. Short proper names (mission names, item names, chapter titles) are fine to use as-is.
4. **Credit every source** in `sources[]`: `{creator, title, url, platform: "youtube", published: "YYYY-MM-DD"}`, taken from the research JSON.
5. Write for a player: clear, short sentences, practical steps. Use plain English. Spell it "Key Lento".
6. `dateAdded`: "2026-11-29". `id`: kebab-case, unique, and it must match the filename.
7. Field use:
   - `category`: one of story, side, collectibles, missables, weapons, vehicles, watches, money, activities, beginner, cheats
   - `missable: true` + `missableBefore` (e.g. "During Chapter 2") only when a source says the thing can be missed
   - `chapter`: a number, only if known
   - `region`: only one of "Vice City", "Leonida Keys", "Grassrivers", "Port Gellhorn", "Ambrosia", "Mount Kalaga", "All regions". Leave it out if unsure. Put free-text places in `location`.
   - `items[]`: use this for lists (missions in a chapter, collectible locations, cars on a list). Each item is `{name, time?, group?, note?}`, where `time` is a timestamp from that same tip's `video`.
   - `video`: `{id, start?}` for the single best video for the tip
   - `detail`: "full" if the text steps alone get you there, "video" if the player needs the video to find the exact spot
   - `summary`: one sentence. `description`: 1–2 short paragraphs, separated with "\n\n". `steps`: 3–7 items.
   - `tags`: lower-case search words (item names, characters, places)
8. Don't duplicate tips that already exist in `src/data/tips/`. Read the file names first. Story-mission chapter lists ARE wanted even if a missables tip mentions the chapter.
9. After writing, validate every file you created: `node -e 'JSON.parse(require("fs").readFileSync(process.argv[1]))' <file>`, and check that required fields exist (id, title, category, summary, description, steps, detail, sources, dateAdded).
