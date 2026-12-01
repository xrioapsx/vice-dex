# ViceDex — GTA VI Tips, Walkthroughs & Checklist

A personal GTA VI tips website: missables, collectibles, weapons, cars, watches and money, with a checklist.

## Run it
```bash
npm install
npm run dev
```
Then open http://localhost:5173. On your phone (same Wi-Fi), use the "Network" address Vite prints.

## Add a tip
Each tip is one JSON file in `src/data/tips/` (see `src/types.ts` for the fields). Add a file and it appears in the app.

## Research
`npm run collect -- "gta 6 <topic>" 5 > research/raw/<topic>.json` saves YouTube titles, descriptions and chapters as raw notes.
Tips are rewritten in our own words and always credit the source creator.
