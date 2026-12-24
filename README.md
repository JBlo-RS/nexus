# Nexus — PS5 Games & Homebrew

An aggregator storefront that merges three community catalogs into one clean catalog:

| Source | What it contributes |
| --- | --- |
| [Overdrive](https://overdriveps5.dev/) (`MyLuxy/overdrive`) | Game metadata, art, size, region and provider index |
| [BlackBox](https://d3athly.github.io/) (`D3ATHLY/blackbox`) | Direct release links (PKG / exFAT / FFPFSC) with checksums |
| [ProsperoStore](https://prosperostore.net/) (`darkxex/ps5-homebrew-catalog`) | PS5 homebrew apps, games and tools |

Games from Overdrive and BlackBox are merged by PlayStation title ID, so a title that
exists on both sources becomes one entry listing every provider and direct release.

Nexus hosts no files — it is metadata and outbound links only.

## Stack

- **React + TypeScript + Vite**
- **Tailwind CSS v4** (dark "constellation" theme blending the three sources)
- **Python 3** (stdlib only) for the catalog pipeline

## Commands

```bash
npm install          # install frontend dependencies
npm run catalog      # refresh public/data from upstream catalogs (cached in .cache/)
npm run dev          # local dev server
npm run build        # type-check + production build to dist/
npm run preview      # serve the production build
```

`npm run catalog` writes:

- `public/data/games.json` — normalised, merged games
- `public/data/homebrew.json` — ProsperoStore apps + coming soon
- `public/data/meta.json` — counts, timestamp and attribution

## Project layout

```
scripts/build_catalog.py   data pipeline (fetch → normalise → merge)
public/data/*.json         generated catalog data
src/
  lib/                     catalog context, source labels, helpers
  components/              layout, cards, badges, images, states
  pages/                   Discover, Games, Game detail, Homebrew, Homebrew detail, Sources
.github/workflows/         scheduled catalog refresh + Pages deploy
```

## PS5 app tile

`ps5/` contains a small installer payload (built from the [ps5-payload-sdk](https://github.com/ps5-payload-dev/sdk))
that registers Nexus as a **web-app tile** on the PS5 dashboard (same mechanism as SVT Play / Launchpad):

- `titleId`: `BREW10042`, category `66048` (system web-app launcher)
- `webAppUri`: `https://jblo-rs.github.io/nexus/`
- Run `ps5/nexus-install.elf` once through elfldr (port 9021) — the **Nexus** tile appears in the Media tab.
  After that the tile launches without re-jailbreaking; the site updates every time the workflow deploys.

The GitHub workflow builds `nexus-install.elf` on every push (artifact `nexus-install-elf`).

## Attribution

- Overdrive by MyLuxy (ps5-react: GPL-3.0-or-later)
- BlackBox by D3ATHLY (GPL-3.0-or-later)
- PS5 Homebrew Catalog by darkxex (GPL-3.0)

Not affiliated with Sony Interactive Entertainment.
