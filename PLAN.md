# GTA VI Tips & Tricks — Build Plan

**Status (2026-12-01):** 276 tips, all pass `npm run validate`. **Every PowerPyx mission walkthrough is done:**
- 149 story missions (Prologue to Chapter 5) and 44 Strangers & Freaks side quests. 173 of the 193 have a video.
- Writing them took one helper per chapter: about 635k tokens in total.
- Possible next steps:
  - merge overlapping side-quest tips (the earlier YouTube-based ones and the newer PowerPyx walkthroughs, e.g. Kirk / Skunk Ape)
  - more beginner tips and watch tips
  - commit to git
- Steps per chapter N:
  1. One lower-cost helper writes `mission-*.json` from `research/web/powerpyx/<slug>.txt`.
  2. `node scripts/find-mission-videos.mjs N`
  3. `node scripts/link-missions.mjs`
  4. `npm run validate`
**Decisions so far:** website · personal use (you and friends) · no yt-dlp

---

## 1. What the app is
A website that runs on your computer and works on both phone and PC. It collects GTA VI tips in one place. You can search them, filter them, and tick them off as you go.

### Pages
| Page | What it does |
|---|---|
| **Home** | Search bar, category tiles, "Missable — get these first!" strip, recently added tips |
| **Category list** | Tips in one category, with filters for chapter, region and "missable" |
| **Tip detail** | Title, short description, numbered steps, reward, region/chapter, embedded YouTube video, credit link to the creator |
| **Checklist** | Tick off collectibles, missions and missables, with a progress bar per category. Saved in your browser. |

### Categories
1. **Story missions**, by chapter, with step-by-step walkthroughs
2. **Side missions & questlines**, e.g. Shirley's questline
3. **Collectibles**, e.g. WAiNK sculptures and No Flusher tags, grouped by region
4. **Missables**, items, cars, weapons and quests you lose if you progress too far
5. **Weapons**, including where to get variant and unique weapons
6. **Vehicles**, including where to find rare and unique cars
7. **Luxury watches & valuables**
8. **Money making**, e.g. robberies, fences and car theft
9. **Activities**, e.g. racing, hunting, diving and the gym
10. **Beginner tips, settings & known bugs**
11. **Cheats & trophies** (if and when they're confirmed)

### Map regions (used as a filter)
Vice City · Leonida Keys · Grassrivers · Port Gellhorn · Ambrosia · Mount Kalaga

---

## 2. How each tip is stored
Each tip is a small data file, so adding more later is easy:

```
title, category, region, chapter, missable (yes/no),
description, steps [1, 2, 3…], reward,
videoUrl (YouTube embed), sources [{creator, link}], dateAdded
```

---

## 3. Where the content comes from
| Source | Use |
|---|---|
| YouTube (titles, descriptions, chapter lists) | Main source for what exists and where. The video is embedded on the tip page and the creator is credited. |
| Written guide sites that allow reading (e.g. GTA6Fans) | Step-by-step detail |
| GameSpot, Push Square | ⚠️ They block automated reading (HTTP 403), so I only use what shows up in search results |
| Instagram | You paste Reel links you like and I write those tips up by hand |

**Rules I'll follow:** every tip is rewritten in my own words. Nothing is copied word for word and no clips are re-uploaded. Every tip links back to its source creator.

**Accuracy caveat:** the game has only been out for about 10 days. Some guides are early or incomplete, and I can't check anything in the game myself. Each tip shows its source and date so you can judge it.

---

## 4. Tech (kept simple)
- **Vite + React + TypeScript**, a fast and modern web setup
- **Tailwind CSS** with a dark, GTA-style neon theme
- **Fuse.js** for instant search
- Tips stored as JSON files in the project. No database or server needed.
- Checklist progress saved in your browser
- Run with `npm run dev` and open it in your browser. It can be put online later if you change your mind.

---

## 5. Build steps
| Phase | What gets done | Result |
|---|---|---|
| **1. App skeleton** | Pages, search, filters, checklist, theme | A working site with ~10 sample tips |
| **2. Research script** | A small script that collects YouTube search results (titles, descriptions, chapters) for a list of searches into a raw-notes folder | A pool of material to write from |
| **3. First content batch** | I write the tips from the research: missables, story missions Ch. 1–3, collectibles, weapons, cars, watches, money | Roughly 60–100 tips |
| **4. Review with you** | You try it, I fix what you don't like, and you send any Instagram links | Polished v1 |
| **5. Later (optional)** | More chapters and categories as creators post them | Growing library |

After each phase I'll show you the result before moving on.
