# StoryCorps Companion Microsite

Coded prototype for the More in Common × StoryCorps companion report site. Static SvelteKit app (GitHub Pages–ready) sitting alongside client materials in `admin/`.

## Run locally

```sh
npm install
npm run dev
```

Production build:

```sh
npm run build
npm run preview
```

Optional subdirectory base path (GitHub Pages / storycorps.org path):

```sh
BASE_PATH=/your-subdir npm run build
```

See `.env.example`.

## What’s in the scaffold

| Area | Location |
| --- | --- |
| Scroll report (17 section stubs) | `src/routes/+page.svelte` |
| Videos / materials page | `src/routes/videos/+page.svelte` |
| ArchieML copy fixture | `src/content/copy.aml` |
| Parse + Google Doc stub | `src/lib/content/loadCopy.server.ts`, `fetchDoc.ts` |
| UI components | `src/lib/components/` |
| Palette tokens | `src/lib/styles/tokens.css` |
| Media optimize log | `scripts/optimize-media.md` |

Copy is **not** hardcoded in components. Components render data from ArchieML. Missing client copy/media uses obvious `[Placeholder: …]` text or generic SVG/color placeholders.

`admin/` is untouched (SOW, storyline doc, logos, videos). Large video masters are gitignored.

## ArchieML / Google Doc pipeline

1. Keep the website copy Google Doc in ArchieML shape (see fixture for expected keys: `nav.*`, `[.sections]`, `[.videos]`, nested `[.quotes]` / `[.bars]` / `[.cards]` / `[.markets]`).
2. At build time, fetch the doc (Docs API or “publish to web” plain text) — stub in `src/lib/content/fetchDoc.ts`.
3. Write/overwrite `src/content/copy.aml` (or point `loadCopy` at the fetched string).
4. Set `COPY_GOOGLE_DOC_ID` and/or `COPY_PUBLISHED_URL` when wiring the real fetch (see stub).

Until then, `loadCopy()` always uses the local fixture so the site builds offline.

## Stack

- SvelteKit + `@sveltejs/adapter-static` (`fallback: 404.html`, `prerender`, `trailingSlash: 'always'`)
- Configurable `paths.base` via `BASE_PATH`
- `archieml` for copy parsing

## Project docs (Agent Store)

User-facing prototype notes live in the Project store:

- `docs/prototype-scaffold.md` — what was scaffolded
- `docs/prototype-todo.md` — actionable next steps for Jared
- `docs/client-notes.md` — asset/licensing asks for client check-in
