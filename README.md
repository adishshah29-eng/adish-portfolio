# Adish Shah, portfolio

React + Vite. Two pages: `/` (the scroll-driven paper-and-ink portfolio) and `/projects`.

```
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
```

- `src/pages/` V2 (the home page), Projects
- `src/v2/Art.jsx` the engraved SVG illustrations
- `src/data/claudeUsage.json` aggregated Claude usage totals (refresh: `npx ccusage daily --json > usage.json && node scripts/build-usage.mjs usage.json`)
- `src/data/projects.js` the project list
- `public/assets/` resume, icons and live-site screenshots

Deploys on Vercel as a Vite app (`vercel.json` sends every route to the app).
