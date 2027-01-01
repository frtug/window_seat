# Window Seat

A memory game in seven rides, from a bicycle to an airplane. Watch the view for 30 seconds, then say what really passed.

## Run it

Needs Node 22.18 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run build` then `npm start` | Production build |
| `npm test` | Tests the game rules on 2,000 random rides, and that every language is complete |
| `npm run typecheck` | Checks types |
| `npm run assets` | Rebuilds `public/assets` from the drawings in `art/`, `scripts/build-scenes.mjs` and `scripts/build-dusk.mjs` |
| `npm run theme` | Rebuilds the Astryx theme after a change to `src/theme/window-seat.ts` |

## Where things are

| Path | What it holds |
|---|---|
| `src/game/` | Rules, levels and scoring. No React, so a server can run it too |
| `src/game/levels.ts` | Add a level here |
| `src/components/View.tsx` | The moving view, shared by the game and the dashboard |
| `src/components/Cabin.tsx` | What each vehicle's window looks like from inside |
| `src/components/dashboard/` | The campaign: stages, stars and play |
| `src/components/badge/` | The badge for clearing every level, and its share buttons |
| `src/game/badge.ts` | Reads a badge from its link, such as `/badge/332123` |
| `src/lib/share-image.tsx` | The picture shown when a link is shared |
| `src/game/win.ts` | Reads a shared win from its link, such as `/win/ship/8-1` |
| `src/components/Quiz.tsx` | The questions, one at a time |
| `src/lib/sound.ts` | Sound effects, made in the browser |
| `src/lib/ride-recordings.ts` | The background and the horn of each vehicle, also made in the browser. `BED_LEVEL` and `HORN_PEAK` set how loud they are |
| `src/components/home/` | The landing page and the how to play page |
| `src/app/[lang]/` | Every page. `[lang]` is the language |
| `src/app/[lang]/ride/[vehicle]/` | The page of each level |
| `src/i18n/` | Every text, one file per language |
| `src/lib/catalog.ts` | The only file that knows where pictures come from |
| `src/lib/progress.ts` | Best scores and open levels, saved in the browser for now |
| `pages` in `src/i18n/`, `src/lib/json-ld.ts`, `public/llms.txt` | What search engines and AI assistants read. Keep them true when the rules change |
| `src/app/tokens.css` | Every color, font and space |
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

## Levels

| Level | Seat | Place | In view |
|---|---|---|---|
| 1 | Bicycle | Kerala backwaters | 5 s |
| 2 | Scooter | Jaipur | 4.3 s |
| 3 | Ship | Fjords of Norway | 4 s |
| 4 | Bus | Mumbai seafront | 3.8 s |
| 5 | Train | Farm country | 3.3 s |
| 6 | Bullet train | Mount Fuji | 2.5 s |
| 7 | Airplane | Islands | 2 s |

70% right clears a level, earns a star and opens the next one. 85% earns two stars, and every answer right earns three. Set `NEXT_PUBLIC_UNLOCK_ALL=1` to open them all while testing.
The ship came later than the rest. Stages that were already open stay open, and six-star badge links still work.
Each scene in the catalog lists the `items` that belong there, so a camel never turns up in Japan.

## Languages

The game speaks 15 languages. English has no prefix (`/campaign`), the others do (`/es/campaign`).
`next.config.ts` sends addresses without a prefix to English, so old links keep working.

To change a text, edit it in `src/i18n/en.ts` and in every other file there. Words in braces, such as `{n}`, are filled in by the game.
To add a language:

1. Copy `src/i18n/es.ts` to a new file and translate it. `colors` holds each form a color can take, and `names` says which form a thing needs.
2. Add it to `LANGUAGES` in `src/i18n/languages.ts` and to `TEXT` in `src/i18n/text.ts`.
3. Run `npm run typecheck` and `npm test`. They fail if a text, a value or the name of a picture is missing.

A new picture shows its English name until each language file names it, and `npm test` tells you which.
The share pictures for Arabic and Hindi are in English, because the image renderer cannot shape those letters. Nicknames in online play are English everywhere.

## Online play

Two to five players share one ride. A ride leaves when five seats are taken, or after a minute with at least two players.
A player who is alone after a minute waits another one.

A private lobby has its own link, `/online/<code>`, and never mixes with public matches. The host starts it with two or more players, and five start it at once.
Playing again brings everyone back to the same link.

The queue is a few functions in Postgres (`supabase/migrations`), so there is no separate queue service.
To turn it on:

1. Run the files in `supabase/migrations` in the SQL editor of a Supabase project, in the order of their names, once each.
2. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` on the server, then deploy.

Without these two, the online buttons stay hidden. Browsers never talk to Supabase: `src/app/api/online/route.ts` does, and it checks every answer and its time.
The timetable, points and names are in `src/game/online.ts`.

## Search engines

`/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` and `/llms.txt` are public. Shared badges, wins and lobbies ask not to be listed.
To prove the site is yours, set `GOOGLE_SITE_VERIFICATION` or `BING_SITE_VERIFICATION` to the code they give you, and deploy.
After a real change to the pages, update `SITE_UPDATED` in `src/lib/site.ts`.

## Design tools

The game uses [Astryx](https://github.com/meta/astryx) for controls and [Hairline](https://github.com/lucasmarkes/hairline) for line figures.
The design skills for coding agents are not in git. To install them:

```bash
npx skills add nutlope/hallmark
npx skills add lucasmarkes/hairline
```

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
- Add its `id` to the `items` of every scene it belongs in.
- Give each item at least two colors, so it can be used for color-swap fakes.

For the built-in drawings, edit `art/` and run `npm run assets`. That overwrites `public/assets/catalog.json`.
