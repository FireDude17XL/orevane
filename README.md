# OREVANE

*Silence has presence.* A concept website for a fictional luxury fashion house and its first collection, No. 01, Blue Hour.

OREVANE is not a real company. Nothing is for sale, and the site takes no orders, payments or personal data.

## The idea: set the hour

One control moves the site from 17:00 to 18:00. It relights the opening photograph in real time (a small WebGL shader reads the picture's tones as relief and moves one light across it), takes every gallery from frost to midnight, and swaps each product from its studio photograph to its after-dark one. The hour is remembered between visits. Without WebGL the photograph is shown as it is.

## Run it

Needs Node 22 or later.

```bash
npm ci
npm run dev
```

Open the address it prints, ending in `/orevane/`. To check the production build at the same path GitHub Pages uses:

```bash
npm run build
npm run preview
```

| Command | What it does |
| --- | --- |
| `npm run images` | Rebuilds `public/images` from the originals in `source-images` |
| `npm run lint` | ESLint |
| `npm test` | Drives the production build in installed Google Chrome. Run `npm run build` first |

## Layout

- `src/data` product, lookbook and image data
- `src/lib` router, bag, hour and the small persisted store behind them
- `src/components`, `src/pages`, `src/styles/site.css`
- `scripts/images.mjs` responsive WebP; `scripts/prerender.mjs` one HTML file per route, so direct links work on Pages

React is the only runtime dependency besides the two font packages.

## Deploying to GitHub Pages

1. In Settings, Pages, choose **GitHub Actions** as the source. On a free plan this requires a public repository.
2. Add the repository variable `PAGES_ENABLED` with the value `true`.
3. Run the "Deploy to GitHub Pages" workflow, or push to `main`.

The base path comes from Pages itself. To build for another path locally, set `BASE_PATH`, for example `BASE_PATH=/ npm run build`.

## Imagery and credits

- Shots are defined in `src/data/shots.json`, and the prompts are in `IMAGE-PROMPTS.md`. Any shot without an original in `source-images` uses a generated tonal placeholder and is marked `"placeholder": true` in `src/data/images.json`. **All 18 are currently placeholders.**
- To replace one, save it as `source-images/<shot>.png` (or jpg, webp) and run `npm run images`. Originals are not committed; the optimized files are.
- The wordmark and emblem were drawn for this project (`src/components/Logo.tsx`).
- Bodoni Moda and Jost are self-hosted from Fontsource under the SIL Open Font License 1.1.
