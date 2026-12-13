# Adish Shah, portfolio

React + Vite. Three pages: `/` (scroll-driven WebGL portfolio), `/projects`, `/shapes` (shape picker).

```
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
```

- `src/pages/` Home, Projects, Shapes
- `src/lib/stage.js` the scroll + Three.js engine for the home page
- `src/lib/heroShapes.js` the six particle shapes (network, database, pipeline, bars, agent loop, plane)
- `src/data/projects.js` the project list
- `public/assets/` resume, icons and live-site screenshots

Deploys on Vercel as a Vite app (`vercel.json` sends every route to the app).
