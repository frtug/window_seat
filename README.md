# Window seat

A memory game. Watch the view from a train for 30 seconds, then mark what really passed.

## Run it

Needs Node 22.18 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run build` then `npm start` | Production build |
| `npm test` | Tests the game rules on 2,000 random rides |
| `npm run typecheck` | Checks types |
| `npm run assets` | Rebuilds `public/assets` from the drawings in `art/` |

## Where things are

| Path | What it holds |
|---|---|
| `src/game/` | Rules, levels and scoring. No React, so a server can run it too |
| `src/game/levels.ts` | Add a level here |
| `src/components/` | The train window, the chart, and the game that joins them |
| `src/lib/catalog.ts` | The only file that knows where pictures come from |
| `src/lib/best-score.ts` | Best score, saved in the browser for now |
| `art/` | Source drawings, colors, and the list of items |
| `public/assets/` | Built-in pictures and `catalog.json` |

## Branches

| Branch | Environment | How changes get in |
|---|---|---|
| `dev` | Local | Commit and push here |
| `staging` | Preprod | PR from `dev` on GitHub |
| `main` | Prod | PR from `staging` on GitHub |

PRs into `staging` and `main` run the type check, tests and build, and fail if they come from the wrong branch.
Merge with a merge commit, not a squash, so the branches keep a shared history.
Merging runs the Preprod or Prod workflow. These only check the code until a deploy job is added.

## Pictures from S3

The game reads one `catalog.json`, which lists every item, color and scenery layer.

1. Upload the folder:

   ```bash
   aws s3 sync public/assets s3://YOUR-BUCKET/window-seat
   ```

2. Make those files readable, ideally through CloudFront with the bucket kept private.
3. Copy `.env.example` to `.env.local`, set the address, and restart:

   ```bash
   CATALOG_URL=https://YOUR-CDN/window-seat/catalog.json
   ```

Picture paths in the catalog are relative to the catalog's folder. A changed catalog shows up within about
5 minutes. If it can't be loaded or has a mistake in it, the game logs the reason and uses the built-in pictures.
Browsers and CloudFront may keep old pictures, so give a changed picture a new file name.

## Pictures from an API

Point `CATALOG_URL` at any API that returns the same JSON as `public/assets/catalog.json`.
Set `CATALOG_API_KEY` if it needs a key (sent as a Bearer token, from the server only).
Set `ASSET_BASE_URL` if the pictures live somewhere else, or return full URLs.
Signed S3 links work if they stay valid for well over 5 minutes.

## Add an item

To use your own SVG or PNG, upload it and add an entry to `catalog.json`:

```json
{
  "id": "rickshaw", "lane": "near", "width": 150, "height": 100, "baseline": 0,
  "variants": [
    { "id": "yellow", "label": "Yellow rickshaw", "src": "sprites/rickshaw-yellow.png" },
    { "id": "blue", "label": "Blue rickshaw", "src": "sprites/rickshaw-blue.png" }
  ]
}
```

- `lane`: `sky`, `mid` (far away) or `near`.
- `width` and `height`: size in the window, which is always 500 units tall.
- `baseline`: how much of the picture sits below the ground, usually 0.
- Give each item at least two colors, so it can be used for color-swap fakes.

For the built-in drawings, edit `art/` and run `npm run assets`. That overwrites `public/assets/catalog.json`.
