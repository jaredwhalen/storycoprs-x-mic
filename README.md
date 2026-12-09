# StoryCorps × More in Common

Companion microsite for the StoryCorps × More in Common report. Built with SvelteKit and deployed as a static site.

## Development

```sh
npm install
npm run dev
```

```sh
npm run build
npm run preview
```

## Deploy (GitHub Pages)

The site is published from the `docs/` folder on `main` to:

https://jaredwhalen.github.io/storycoprs-x-mic/

```sh
make github
```

That builds with `BASE_PATH=/storycoprs-x-mic`, copies `build/` → `docs/`, adds `.nojekyll`, commits, and pushes. In the repo settings, set Pages source to **Deploy from a branch** → `main` / `/docs`.

## Copy

Site copy is authored in ArchieML and loaded at build time from `src/content/copy.aml`.

**Source of truth:** [StoryCorps × More in Common — web copy (Google Doc)](https://docs.google.com/document/d/1Y8958c-axEqEOVjDJdRsMdWQqbgJsOw6K5MGqMSVizE/edit?usp=sharing)

Sync the local fixture after editing the doc (doc must be shared as “Anyone with the link can view”):

```sh
npm run gdoc
```

That runs `tasks/fetch-google.js` using `google.config.js` and writes `src/content/copy.aml`.

## Project layout

| Path | Purpose |
| --- | --- |
| `src/routes/` | Home scrolly report and `/videos` collection |
| `src/content/copy.aml` | ArchieML copy fixture (from the Google Doc) |
| `src/content/layout.json` | Section presentation / media layout |
| `src/lib/components/` | Report sections and shared UI |
| `static/media/` | Optimized images, video, and brand assets |
| `admin/` | Client source materials (not part of the web build) |

## Stack

- SvelteKit with `@sveltejs/adapter-static`
- ArchieML (`archieml`) for copy
- `BASE_PATH` for subdirectory hosting
